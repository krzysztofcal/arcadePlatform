/*! three.js 0.188.0, MIT License, Copyright (c) 2010-2026 three.js authors */
(()=>{var Hu="assets/",Vu=s=>{Hu=s},os=s=>Hu+s;var L0=0,Eh=1,D0=2;var gs=1,N0=2,mr=3,di=0,nn=1,Le=2,_s=0,gr=1,Ca=2,Th=3,Ah=4,U0=5;var xs=100,F0=101,O0=102,B0=103,k0=104,z0=200,H0=201,V0=202,G0=203,Rh=204,Ch=205,W0=206,X0=207,q0=208,Y0=209,Z0=210,J0=211,$0=212,K0=213,j0=214,Lo=0,Do=1,No=2,Ks=3,Uo=4,Fo=5,Oo=6,Bo=7,dl=0,Q0=1,td=2,fi=0,Ih=1,Ph=2,Lh=3,Dh=4,Ia=5,Nh=6,Uh=7,mh="attached",ed="detached",Fh=300,Ii=301,Yi=302,ys=303,Pa=304,ai=1e3,Bn=1001,js=1002,Oe=1003,fl=1004;var Oh=1005;var en=1006,nd=1007;var vs=1008;var bn=1009,Bh=1010,kh=1011,_r=1012,pl=1013,jn=1014,wn=1015,xn=1016,ml=1017,gl=1018,Ms=1020,zh=35902,Hh=35899,Vh=1021,Gh=1022,Sn=1023,oi=1026,pi=1027,_l=1028,xl=1029,Zi=1030,yl=1031;var vl=1033,La=33776,Da=33777,Na=33778,Ua=33779,Ml=35840,bl=35841,wl=35842,Sl=35843,El=36196,Tl=37492,Al=37496,Rl=37488,Cl=37489,Fa=37490,Il=37491,Pl=37808,Ll=37809,Dl=37810,Nl=37811,Ul=37812,Fl=37813,Ol=37814,Bl=37815,kl=37816,zl=37817,Hl=37818,Vl=37819,Gl=37820,Wl=37821,Xl=36492,ql=36494,Yl=36495,Zl=36283,Jl=36284,Oa=36285,$l=36286;var Qr=2300,ko=2301,Io=2302,gh=2303,_h=2400,xh=2401,yh=2402;var id=3200;var Ba=0,sd=1,Ln="",$e="srgb",ta="srgb-linear",ea="linear",ye="srgb";var Po=7680;var rd=519,ad=512,od=513,ld=514,Wh=515,cd=516,hd=517,Xh=518,qh=519,Yh=35044;var Zh="300 es",kn=2e3,Qs=2001;function cp(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}var hp={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(hp.Float16Array=Float16Array);function up(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}function tr(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function ud(){let s=tr("canvas");return s.style.display="block",s}var Gu={},er=null;function na(...s){let t="THREE."+s.shift();er?er("log",t,...s):console.log(t,...s)}function dd(s){let t=s[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=s[1];e&&e.isStackTrace?s[0]+=" "+e.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function Ut(...s){s=dd(s);let t="THREE."+s.shift();if(er)er("warn",t,...s);else{let e=s[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...s)}}function Ht(...s){s=dd(s);let t="THREE."+s.shift();if(er)er("error",t,...s);else{let e=s[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...s)}}function ri(...s){let t=s.join(" ");t in Gu||(Gu[t]=!0,Ut(...s))}function fd(s,t,e){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var pd={[Lo]:Lo,[No]:Oo,[Uo]:Uo,[Ks]:Fo,[Do]:Do,[Oo]:No,[Bo]:Bo,[Fo]:Ks},li=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let i=n[t];if(i!==void 0){let r=i.indexOf(e);r!==-1&&i.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let i=n.slice(0);for(let r=0,a=i.length;r<a;r++)i[r].call(this,t);t.target=null}}},ln=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Wu=1234567,Jr=Math.PI/180,fs=180/Math.PI;function Pi(){let s=crypto.getRandomValues(new Int32Array(1))[0],t=crypto.getRandomValues(new Int32Array(1))[0],e=crypto.getRandomValues(new Int32Array(1))[0],n=crypto.getRandomValues(new Int32Array(1))[0];return(ln[s&255]+ln[s>>8&255]+ln[s>>16&255]+ln[s>>24&255]+"-"+ln[t&255]+ln[t>>8&255]+"-"+ln[t>>16&15|64]+ln[t>>24&255]+"-"+ln[e&63|128]+ln[e>>8&255]+"-"+ln[e>>16&255]+ln[e>>24&255]+ln[n&255]+ln[n>>8&255]+ln[n>>16&255]+ln[n>>24&255]).toLowerCase()}function Zt(s,t,e){return Math.max(t,Math.min(e,s))}function Jh(s,t){return(s%t+t)%t}function dp(s,t,e,n,i){return n+(s-t)*(i-n)/(e-t)}function fp(s,t,e){return s!==t?(e-s)/(t-s):0}function $r(s,t,e){return(1-e)*s+e*t}function pp(s,t,e,n){return $r(s,t,1-Math.exp(-e*n))}function mp(s,t=1){return t-Math.abs(Jh(s,t*2)-t)}function gp(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*(3-2*s))}function _p(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*s*(s*(s*6-15)+10))}function xp(s,t){return s+Math.floor(Math.random()*(t-s+1))}function yp(s,t){return s+Math.random()*(t-s)}function vp(s){return s*(.5-Math.random())}function Mp(s){s!==void 0&&(Wu=s);let t=Wu+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function bp(s){return s*Jr}function wp(s){return s*fs}function Sp(s){return s>0&&Number.isInteger(s)&&2**Math.round(Math.log2(s))===s}function Ep(s){return Math.pow(2,Math.ceil(Math.log2(s)))}function ka(s){return Math.pow(2,Math.floor(Math.log2(s)))}function Tp(s,t,e,n,i){let r=Math.cos,a=Math.sin,o=r(e/2),l=a(e/2),c=r((t+n)/2),h=a((t+n)/2),u=r((t-n)/2),d=a((t-n)/2),f=r((n-t)/2),m=a((n-t)/2);switch(i){case"XYX":s.set(o*h,l*u,l*d,o*c);break;case"YZY":s.set(l*d,o*h,l*u,o*c);break;case"ZXZ":s.set(l*u,l*d,o*h,o*c);break;case"XZX":s.set(o*h,l*m,l*f,o*c);break;case"YXY":s.set(l*f,o*h,l*m,o*c);break;case"ZYZ":s.set(l*m,l*f,o*h,o*c);break;default:Ut("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function Kl(s){switch(s.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function $h(s,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return s;let e=Kl(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(s/e,-1)}function Kh(s,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return s;let e=Kl(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(s*e)}var De={DEG2RAD:Jr,RAD2DEG:fs,generateUUID:Pi,clamp:Zt,euclideanModulo:Jh,mapLinear:dp,inverseLerp:fp,lerp:$r,damp:pp,pingpong:mp,smoothstep:gp,smootherstep:_p,randInt:xp,randFloat:yp,randFloatSpread:vp,seededRandom:Mp,degToRad:bp,radToDeg:wp,isPowerOfTwo:Sp,ceilPowerOfTwo:Ep,floorPowerOfTwo:ka,setQuaternionFromProperEuler:Tp,normalize:Kh,denormalize:$h},iu=class iu{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Zt(this.x,t.x,e.x),this.y=Zt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Zt(this.x,t,e),this.y=Zt(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Zt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Zt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),i=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*i+t.x,this.y=r*i+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};iu.prototype.isVector2=!0;var yt=iu,ue=class{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,r,a,o){let l=n[i+0],c=n[i+1],h=n[i+2],u=n[i+3],d=r[a+0],f=r[a+1],m=r[a+2],x=r[a+3];if(u!==x||l!==d||c!==f||h!==m){let g=l*d+c*f+h*m+u*x;g<0&&(d=-d,f=-f,m=-m,x=-x,g=-g);let p=1-o;if(g<.9995){let y=Math.acos(g),w=Math.sin(y);p=Math.sin(p*y)/w,o=Math.sin(o*y)/w,l=l*p+d*o,c=c*p+f*o,h=h*p+m*o,u=u*p+x*o}else{l=l*p+d*o,c=c*p+f*o,h=h*p+m*o,u=u*p+x*o;let y=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=y,c*=y,h*=y,u*=y}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,i,r,a){let o=n[i],l=n[i+1],c=n[i+2],h=n[i+3],u=r[a],d=r[a+1],f=r[a+2],m=r[a+3];return t[e]=o*m+h*u+l*f-c*d,t[e+1]=l*m+h*d+c*u-o*f,t[e+2]=c*m+h*f+o*d-l*u,t[e+3]=h*m-o*u-l*d-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,i=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(i/2),u=o(r/2),d=l(n/2),f=l(i/2),m=l(r/2);switch(a){case"XYZ":this._x=d*h*u+c*f*m,this._y=c*f*u-d*h*m,this._z=c*h*m+d*f*u,this._w=c*h*u-d*f*m;break;case"YXZ":this._x=d*h*u+c*f*m,this._y=c*f*u-d*h*m,this._z=c*h*m-d*f*u,this._w=c*h*u+d*f*m;break;case"ZXY":this._x=d*h*u-c*f*m,this._y=c*f*u+d*h*m,this._z=c*h*m+d*f*u,this._w=c*h*u-d*f*m;break;case"ZYX":this._x=d*h*u-c*f*m,this._y=c*f*u+d*h*m,this._z=c*h*m-d*f*u,this._w=c*h*u+d*f*m;break;case"YZX":this._x=d*h*u+c*f*m,this._y=c*f*u+d*h*m,this._z=c*h*m-d*f*u,this._w=c*h*u-d*f*m;break;case"XZY":this._x=d*h*u-c*f*m,this._y=c*f*u-d*h*m,this._z=c*h*m+d*f*u,this._w=c*h*u+d*f*m;break;default:Ut("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],i=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],d=n+o+u;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(a-i)*f}else if(n>o&&n>u){let f=2*Math.sqrt(1+n-o-u);this._w=(h-l)/f,this._x=.25*f,this._y=(i+a)/f,this._z=(r+c)/f}else if(o>u){let f=2*Math.sqrt(1+o-n-u);this._w=(r-c)/f,this._x=(i+a)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+u-n-o);this._w=(a-i)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Zt(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,i=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+i*c-r*l,this._y=i*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-i*o,this._w=a*h-n*o-i*l-r*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,i=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(n=-n,i=-i,r=-r,a=-a,o=-o);let l=1-e;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+n*e,this._y=this._y*l+i*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+i*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},su=class su{constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Xu.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Xu.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*i,this.y=r[1]*e+r[4]*n+r[7]*i,this.z=r[2]*e+r[5]*n+r[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*i+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*i+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*i+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,i=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*i-o*n),h=2*(o*e-r*i),u=2*(r*n-a*e);return this.x=e+l*c+a*u-o*h,this.y=n+l*h+o*c-r*u,this.z=i+l*u+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i,this.y=r[1]*e+r[5]*n+r[9]*i,this.z=r[2]*e+r[6]*n+r[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Zt(this.x,t.x,e.x),this.y=Zt(this.y,t.y,e.y),this.z=Zt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Zt(this.x,t,e),this.y=Zt(this.y,t,e),this.z=Zt(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Zt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,i=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=i*l-r*o,this.y=r*a-n*l,this.z=n*o-i*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return zc.copy(this).projectOnVector(t),this.sub(zc)}reflect(t){return this.sub(zc.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Zt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};su.prototype.isVector3=!0;var I=su,zc=new I,Xu=new ue,ru=class ru{constructor(t,e,n,i,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c)}set(t,e,n,i,r,a,o,l,c){let h=this.elements;return h[0]=t,h[1]=i,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],f=n[5],m=n[8],x=i[0],g=i[3],p=i[6],y=i[1],w=i[4],b=i[7],E=i[2],M=i[5],_=i[8];return r[0]=a*x+o*y+l*E,r[3]=a*g+o*w+l*M,r[6]=a*p+o*b+l*_,r[1]=c*x+h*y+u*E,r[4]=c*g+h*w+u*M,r[7]=c*p+h*b+u*_,r[2]=d*x+f*y+m*E,r[5]=d*g+f*w+m*M,r[8]=d*p+f*b+m*_,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+i*r*c-i*a*l}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*a-o*c,d=o*l-h*r,f=c*r-a*l,m=e*u+n*d+i*f;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/m;return t[0]=u*x,t[1]=(i*c-h*n)*x,t[2]=(o*n-i*a)*x,t[3]=d*x,t[4]=(h*e-i*l)*x,t[5]=(i*r-o*e)*x,t[6]=f*x,t[7]=(n*l-c*e)*x,t[8]=(a*e-n*r)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-i*c,i*l,-i*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return ri("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Hc.makeScale(t,e)),this}rotate(t){return ri("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Hc.makeRotation(-t)),this}translate(t,e){return ri("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Hc.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}};ru.prototype.isMatrix3=!0;var Xt=ru,Hc=new Xt,qu=new Xt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Yu=new Xt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Ap(){let s={enabled:!0,workingColorSpace:ta,spaces:{},convert:function(i,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===ye&&(i.r=Ai(i.r),i.g=Ai(i.g),i.b=Ai(i.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===ye&&(i.r=$s(i.r),i.g=$s(i.g),i.b=$s(i.b))),i},workingToColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},colorSpaceToWorking:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Ln?ea:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,a){return i.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[ta]:{primaries:t,whitePoint:n,transfer:ea,toXYZ:qu,fromXYZ:Yu,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:$e},outputColorSpaceConfig:{drawingBufferColorSpace:$e}},[$e]:{primaries:t,whitePoint:n,transfer:ye,toXYZ:qu,fromXYZ:Yu,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:$e}}}),s}var se=Ap();function Ai(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function $s(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}var Ps,zo=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Ps===void 0&&(Ps=tr("canvas")),Ps.width=t.width,Ps.height=t.height;let i=Ps.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),n=Ps}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=tr("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let i=n.getImageData(0,0,t.width,t.height),r=i.data;for(let a=0;a<r.length;a++)r[a]=Ai(r[a]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Ai(e[n]/255)*255):e[n]=Ai(e[n]);return{data:e,width:t.width,height:t.height}}else return Ut("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Rp=0,nr=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Rp++}),this.uuid=Pi(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?r.push(Vc(i[a].image)):r.push(Vc(i[a]))}else r=Vc(i);n.url=r}return e||(t.images[this.uuid]=n),n}};function Vc(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?zo.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(Ut("Texture: Unable to serialize Texture."),{})}var Cp=0,Gc=new I,Ke=class s extends li{constructor(t=s.DEFAULT_IMAGE,e=s.DEFAULT_MAPPING,n=Bn,i=Bn,r=en,a=vs,o=Sn,l=bn,c=s.DEFAULT_ANISOTROPY,h=Ln){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Cp++}),this.uuid=Pi(),this.name="",this.source=new nr(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new yt(0,0),this.repeat=new yt(1,1),this.center=new yt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Xt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Gc).x}get height(){return this.source.getSize(Gc).y}get depth(){return this.source.getSize(Gc).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){Ut(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){Ut(`Texture.setValues(): property '${e}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Fh)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case ai:t.x=t.x-Math.floor(t.x);break;case Bn:t.x=t.x<0?0:1;break;case js:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case ai:t.y=t.y-Math.floor(t.y);break;case Bn:t.y=t.y<0?0:1;break;case js:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Ke.DEFAULT_IMAGE=null;Ke.DEFAULT_MAPPING=Fh;Ke.DEFAULT_ANISOTROPY=1;var au=class au{constructor(t=0,e=0,n=0,i=1){this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*i+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*i+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*i+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*i+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){let e=Zt(t.w,-1,1);this.w=2*Math.acos(e);let n=Math.sqrt(1-e*e);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/n,this.y=t.y/n,this.z=t.z/n),this}setAxisAngleFromRotationMatrix(t){let e,n,i,r,l=t.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],m=l[9],x=l[2],g=l[6],p=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-x)<.01&&Math.abs(m-g)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+x)<.1&&Math.abs(m+g)<.1&&Math.abs(c+f+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let w=(c+1)/2,b=(f+1)/2,E=(p+1)/2,M=(h+d)/4,_=(u+x)/4,v=(m+g)/4;return w>b&&w>E?w<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(w),i=M/n,r=_/n):b>E?b<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(b),n=M/i,r=v/i):E<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(E),n=_/r,i=v/r),this.set(n,i,r,e),this}let y=Math.sqrt((g-m)*(g-m)+(u-x)*(u-x)+(d-h)*(d-h));return Math.abs(y)<.001&&(y=1),this.x=(g-m)/y,this.y=(u-x)/y,this.z=(d-h)/y,this.w=Math.acos((c+f+p-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Zt(this.x,t.x,e.x),this.y=Zt(this.y,t.y,e.y),this.z=Zt(this.z,t.z,e.z),this.w=Zt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Zt(this.x,t,e),this.y=Zt(this.y,t,e),this.z=Zt(this.z,t,e),this.w=Zt(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Zt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};au.prototype.isVector4=!0;var ae=au,Ho=class extends li{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:en,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new ae(0,0,t,e),this.scissorTest=!1,this.viewport=new ae(0,0,t,e),this.textures=[];let i=n.count;for(let r=0;r<i;r++)this.textures[r]=new Ke({width:t,height:e,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:en,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let r=0,a=this.textures.length;r<a;r++){let o=this.textures[r],l=o.images?o.images[0]:o.image;l.width=t,l.height=e,l.depth=n,o.isData3DTexture!==!0&&(o.isArrayTexture=l.depth>1)}let i=this._depthTexture;this.textures.length===0&&i!==null&&i.renderTarget===this&&(i.image.width=t,i.image.height=e,i.image.depth=n),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let i=Object.assign({},t.textures[e].image);this.textures[e].source=new nr(i)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},mn=class extends Ho{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},ia=class extends Ke{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Oe,this.minFilter=Oe,this.wrapR=Bn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var Vo=class extends Ke{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Oe,this.minFilter=Oe,this.wrapR=Bn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var ul=class ul{constructor(t,e,n,i,r,a,o,l,c,h,u,d,f,m,x,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c,h,u,d,f,m,x,g)}set(t,e,n,i,r,a,o,l,c,h,u,d,f,m,x,g){let p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=i,p[1]=r,p[5]=a,p[9]=o,p[13]=l,p[2]=c,p[6]=h,p[10]=u,p[14]=d,p[3]=f,p[7]=m,p[11]=x,p[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new ul().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,i=1/Ls.setFromMatrixColumn(t,0).length(),r=1/Ls.setFromMatrixColumn(t,1).length(),a=1/Ls.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,i=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){let d=a*h,f=a*u,m=o*h,x=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=f+m*c,e[5]=d-x*c,e[9]=-o*l,e[2]=x-d*c,e[6]=m+f*c,e[10]=a*l}else if(t.order==="YXZ"){let d=l*h,f=l*u,m=c*h,x=c*u;e[0]=d+x*o,e[4]=m*o-f,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=f*o-m,e[6]=x+d*o,e[10]=a*l}else if(t.order==="ZXY"){let d=l*h,f=l*u,m=c*h,x=c*u;e[0]=d-x*o,e[4]=-a*u,e[8]=m+f*o,e[1]=f+m*o,e[5]=a*h,e[9]=x-d*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let d=a*h,f=a*u,m=o*h,x=o*u;e[0]=l*h,e[4]=m*c-f,e[8]=d*c+x,e[1]=l*u,e[5]=x*c+d,e[9]=f*c-m,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let d=a*l,f=a*c,m=o*l,x=o*c;e[0]=l*h,e[4]=x-d*u,e[8]=m*u+f,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=f*u+m,e[10]=d-x*u}else if(t.order==="XZY"){let d=a*l,f=a*c,m=o*l,x=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=d*u+x,e[5]=a*h,e[9]=f*u-m,e[2]=m*u-f,e[6]=o*h,e[10]=x*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Ip,t,Pp)}lookAt(t,e,n){let i=this.elements;return Cn.subVectors(t,e),Cn.lengthSq()===0&&(Cn.z=1),Cn.normalize(),Fi.crossVectors(n,Cn),Fi.lengthSq()===0&&(Math.abs(n.z)===1?Cn.x+=1e-4:Cn.z+=1e-4,Cn.normalize(),Fi.crossVectors(n,Cn)),Fi.normalize(),Ka.crossVectors(Cn,Fi),i[0]=Fi.x,i[4]=Ka.x,i[8]=Cn.x,i[1]=Fi.y,i[5]=Ka.y,i[9]=Cn.y,i[2]=Fi.z,i[6]=Ka.z,i[10]=Cn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],f=n[13],m=n[2],x=n[6],g=n[10],p=n[14],y=n[3],w=n[7],b=n[11],E=n[15],M=i[0],_=i[4],v=i[8],R=i[12],A=i[1],P=i[5],F=i[9],D=i[13],G=i[2],Y=i[6],W=i[10],z=i[14],U=i[3],V=i[7],j=i[11],ct=i[15];return r[0]=a*M+o*A+l*G+c*U,r[4]=a*_+o*P+l*Y+c*V,r[8]=a*v+o*F+l*W+c*j,r[12]=a*R+o*D+l*z+c*ct,r[1]=h*M+u*A+d*G+f*U,r[5]=h*_+u*P+d*Y+f*V,r[9]=h*v+u*F+d*W+f*j,r[13]=h*R+u*D+d*z+f*ct,r[2]=m*M+x*A+g*G+p*U,r[6]=m*_+x*P+g*Y+p*V,r[10]=m*v+x*F+g*W+p*j,r[14]=m*R+x*D+g*z+p*ct,r[3]=y*M+w*A+b*G+E*U,r[7]=y*_+w*P+b*Y+E*V,r[11]=y*v+w*F+b*W+E*j,r[15]=y*R+w*D+b*z+E*ct,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],i=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],d=t[10],f=t[14],m=t[3],x=t[7],g=t[11],p=t[15],y=l*f-c*d,w=o*f-c*u,b=o*d-l*u,E=a*f-c*h,M=a*d-l*h,_=a*u-o*h;return e*(x*y-g*w+p*b)-n*(m*y-g*E+p*M)+i*(m*w-x*E+p*_)-r*(m*b-x*M+g*_)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],i=t[8],r=t[1],a=t[5],o=t[9],l=t[2],c=t[6],h=t[10];return e*(a*h-o*c)-n*(r*h-o*l)+i*(r*c-a*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],d=t[10],f=t[11],m=t[12],x=t[13],g=t[14],p=t[15],y=e*o-n*a,w=e*l-i*a,b=e*c-r*a,E=n*l-i*o,M=n*c-r*o,_=i*c-r*l,v=h*x-u*m,R=h*g-d*m,A=h*p-f*m,P=u*g-d*x,F=u*p-f*x,D=d*p-f*g,G=y*D-w*F+b*P+E*A-M*R+_*v;if(G===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let Y=1/G;return t[0]=(o*D-l*F+c*P)*Y,t[1]=(i*F-n*D-r*P)*Y,t[2]=(x*_-g*M+p*E)*Y,t[3]=(d*M-u*_-f*E)*Y,t[4]=(l*A-a*D-c*R)*Y,t[5]=(e*D-i*A+r*R)*Y,t[6]=(g*b-m*_-p*w)*Y,t[7]=(h*_-d*b+f*w)*Y,t[8]=(a*F-o*A+c*v)*Y,t[9]=(n*A-e*F-r*v)*Y,t[10]=(m*M-x*b+p*y)*Y,t[11]=(u*b-h*M-f*y)*Y,t[12]=(o*R-a*P-l*v)*Y,t[13]=(e*P-n*R+i*v)*Y,t[14]=(x*w-m*E-g*y)*Y,t[15]=(h*E-u*w+d*y)*Y,this}scale(t){let e=this.elements,n=t.x,i=t.y,r=t.z;return e[0]*=n,e[4]*=i,e[8]*=r,e[1]*=n,e[5]*=i,e[9]*=r,e[2]*=n,e[6]*=i,e[10]*=r,e[3]*=n,e[7]*=i,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),i=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-i*l,c*l+i*o,0,c*o+i*l,h*o+n,h*l-i*a,0,c*l-i*o,h*l+i*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,r,a){return this.set(1,n,r,0,t,1,a,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){let i=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,u=o+o,d=r*c,f=r*h,m=r*u,x=a*h,g=a*u,p=o*u,y=l*c,w=l*h,b=l*u,E=n.x,M=n.y,_=n.z;return i[0]=(1-(x+p))*E,i[1]=(f+b)*E,i[2]=(m-w)*E,i[3]=0,i[4]=(f-b)*M,i[5]=(1-(d+p))*M,i[6]=(g+y)*M,i[7]=0,i[8]=(m+w)*_,i[9]=(g-y)*_,i[10]=(1-(d+x))*_,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){let i=this.elements;t.x=i[12],t.y=i[13],t.z=i[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let a=Ls.set(i[0],i[1],i[2]).length(),o=Ls.set(i[4],i[5],i[6]).length(),l=Ls.set(i[8],i[9],i[10]).length();r<0&&(a=-a),Wn.copy(this);let c=1/a,h=1/o,u=1/l;return Wn.elements[0]*=c,Wn.elements[1]*=c,Wn.elements[2]*=c,Wn.elements[4]*=h,Wn.elements[5]*=h,Wn.elements[6]*=h,Wn.elements[8]*=u,Wn.elements[9]*=u,Wn.elements[10]*=u,e.setFromRotationMatrix(Wn),n.x=a,n.y=o,n.z=l,this}makePerspective(t,e,n,i,r,a,o=kn,l=!1){let c=this.elements,h=2*r/(e-t),u=2*r/(n-i),d=(e+t)/(e-t),f=(n+i)/(n-i),m,x;if(l)m=r/(a-r),x=a*r/(a-r);else if(o===kn)m=-(a+r)/(a-r),x=-2*a*r/(a-r);else if(o===Qs)m=-a/(a-r),x=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,i,r,a,o=kn,l=!1){let c=this.elements,h=2/(e-t),u=2/(n-i),d=-(e+t)/(e-t),f=-(n+i)/(n-i),m,x;if(l)m=1/(a-r),x=a/(a-r);else if(o===kn)m=-2/(a-r),x=-(a+r)/(a-r);else if(o===Qs)m=-1/(a-r),x=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=m,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}};ul.prototype.isMatrix4=!0;var zt=ul,Ls=new I,Wn=new zt,Ip=new I(0,0,0),Pp=new I(1,1,1),Fi=new I,Ka=new I,Cn=new I,Zu=new zt,Ju=new ue,zn=class s{constructor(t=0,e=0,n=0,i=s.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let i=t.elements,r=i[0],a=i[4],o=i[8],l=i[1],c=i[5],h=i[9],u=i[2],d=i[6],f=i[10];switch(e){case"XYZ":this._y=Math.asin(Zt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Zt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Zt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Zt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Zt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-Zt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:Ut("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Zu.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Zu,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Ju.setFromEuler(this),this.setFromQuaternion(Ju,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};zn.DEFAULT_ORDER="XYZ";var sa=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Lp=0,$u=new I,Ds=new ue,Mi=new zt,ja=new I,Br=new I,Dp=new I,Np=new ue,Ku=new I(1,0,0),ju=new I(0,1,0),Qu=new I(0,0,1),t0={type:"added"},Up={type:"removed"},Ns={type:"childadded",child:null},Wc={type:"childremoved",child:null},Xc=!0,qc=!0,ke=class s extends li{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Lp++}),this.uuid=Pi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let t=new I,e=new zn,n=new ue,i=new I(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new zt},normalMatrix:{value:new Xt}}),this.matrix=new zt,this.matrixWorld=new zt,this.matrixAutoUpdate=Xc,this.matrixWorldAutoUpdate=qc,this.matrixWorldNeedsUpdate=!1,this.layers=new sa,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Ds.setFromAxisAngle(t,e),this.quaternion.multiply(Ds),this}rotateOnWorldAxis(t,e){return Ds.setFromAxisAngle(t,e),this.quaternion.premultiply(Ds),this}rotateX(t){return this.rotateOnAxis(Ku,t)}rotateY(t){return this.rotateOnAxis(ju,t)}rotateZ(t){return this.rotateOnAxis(Qu,t)}translateOnAxis(t,e){return $u.copy(t).applyQuaternion(this.quaternion),this.position.add($u.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Ku,t)}translateY(t){return this.translateOnAxis(ju,t)}translateZ(t){return this.translateOnAxis(Qu,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Mi.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?ja.copy(t):ja.set(t,e,n);let i=this.parent;this.updateWorldMatrix(!0,!1),Br.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Mi.lookAt(Br,ja,this.up):Mi.lookAt(ja,Br,this.up),this.quaternion.setFromRotationMatrix(Mi),i&&(Mi.extractRotation(i.matrixWorld),Ds.setFromRotationMatrix(Mi),this.quaternion.premultiply(Ds.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Ht("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(t0),Ns.child=t,this.dispatchEvent(Ns),Ns.child=null):Ht("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Up),Wc.child=t,this.dispatchEvent(Wc),Wc.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Mi.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Mi.multiply(t.parent.matrixWorld)),t.applyMatrix4(Mi),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(t0),Ns.child=t,this.dispatchEvent(Ns),Ns.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Br,t,Dp),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Br,Np,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,i=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*i,r[13]+=n-r[1]*e-r[5]*n-r[9]*i,r[14]+=i-r[2]*e-r[6]*n-r[10]*i}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}return n}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,i.name=this.name,i.castShadow=this.castShadow,i.receiveShadow=this.receiveShadow,i.visible=this.visible,i.frustumCulled=this.frustumCulled,i.renderOrder=this.renderOrder,i.static=this.static,i.matrixAutoUpdate=this.matrixAutoUpdate,i.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.pivot!==null&&(i.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(i.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(i.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(i.count=this.count),this.isInstancedMesh&&(i.type="InstancedMesh",i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(i.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(o=>({...o})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(t),i.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));i.material=o}else i.material=r(t.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];i.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),d=a(t.skeletons),f=a(t.animations),m=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),m.length>0&&(n.nodes=m)}return n.object=i,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let i=t.children[n];this.add(i.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return ri('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Xc}static set DEFAULT_MATRIX_AUTO_UPDATE(t){ri('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Xc=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return ri('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),qc}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){ri('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),qc=t}};ke.DEFAULT_UP=new I(0,1,0);var le=class extends ke{constructor(){super(),this.isGroup=!0,this.type="Group"}},Fp={type:"move"},ir=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new le,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new le,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new I,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new I),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new le,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new I,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new I,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let x of t.hand.values()){let g=e.getJointPose(x,n),p=this._getHandJoint(c,x);g!==null&&(p.matrix.fromArray(g.transform.matrix),p.matrix.decompose(p.position,p.quaternion,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=g.radius),p.visible=g!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,m=.005;c.inputState.pinching&&d>f+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=f-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Fp)))}return o!==null&&(o.visible=i!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new le;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},md={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Xn={h:0,s:0,l:0},ls={h:0,s:0,l:0};function Yc(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}var It=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=$e){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,se.colorSpaceToWorking(this,e),this}setRGB(t,e,n,i=se.workingColorSpace){return this.r=t,this.g=e,this.b=n,se.colorSpaceToWorking(this,i),this}setHSL(t,e,n,i=se.workingColorSpace){if(t=Jh(t,1),e=Zt(e,0,1),n=Zt(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=Yc(a,r,t+1/3),this.g=Yc(a,r,t),this.b=Yc(a,r,t-1/3)}return se.colorSpaceToWorking(this,i),this}setStyle(t,e=$e){function n(r){r!==void 0&&parseFloat(r)<1&&Ut("Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Ut("Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=i[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);Ut("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=$e){let n=md[t.toLowerCase()];return n!==void 0?this.setHex(n,e):Ut("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Ai(t.r),this.g=Ai(t.g),this.b=Ai(t.b),this}copyLinearToSRGB(t){return this.r=$s(t.r),this.g=$s(t.g),this.b=$s(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=$e){return se.workingToColorSpace(cn.copy(this),t),Math.round(Zt(cn.r*255,0,255))*65536+Math.round(Zt(cn.g*255,0,255))*256+Math.round(Zt(cn.b*255,0,255))}getHexString(t=$e){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=se.workingColorSpace){se.workingToColorSpace(cn.copy(this),e);let n=cn.r,i=cn.g,r=cn.b,a=Math.max(n,i,r),o=Math.min(n,i,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(i-r)/u+(i<r?6:0);break;case i:l=(r-n)/u+2;break;case r:l=(n-i)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=se.workingColorSpace){return se.workingToColorSpace(cn.copy(this),e),t.r=cn.r,t.g=cn.g,t.b=cn.b,t}getStyle(t=$e){se.workingToColorSpace(cn.copy(this),t);let e=cn.r,n=cn.g,i=cn.b;return t!==$e?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(Xn),this.setHSL(Xn.h+t,Xn.s+e,Xn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Xn),t.getHSL(ls),Xn.s===0&&(Xn.h=ls.h),ls.s===0&&(ls.h=Xn.h);let n=$r(Xn.h,ls.h,e),i=$r(Xn.s,ls.s,e),r=$r(Xn.l,ls.l,e);return this.setHSL(n,i,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,i=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*i,this.g=r[1]*e+r[4]*n+r[7]*i,this.b=r[2]*e+r[5]*n+r[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},cn=new It;It.NAMES=md;var ra=class extends ke{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new zn,this.environmentIntensity=1,this.environmentRotation=new zn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},qn=new I,bi=new I,Zc=new I,wi=new I,Us=new I,Fs=new I,e0=new I,Jc=new I,$c=new I,Kc=new I,jc=new ae,Qc=new ae,th=new ae,sr=class s{constructor(t=new I,e=new I,n=new I){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),qn.subVectors(t,e),i.cross(qn);let r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(t,e,n,i,r){qn.subVectors(i,e),bi.subVectors(n,e),Zc.subVectors(t,e);let a=qn.dot(qn),o=qn.dot(bi),l=qn.dot(Zc),c=bi.dot(bi),h=bi.dot(Zc),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;let d=1/u,f=(c*l-o*h)*d,m=(a*h-o*l)*d;return r.set(1-f-m,m,f)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,wi)===null?!1:wi.x>=0&&wi.y>=0&&wi.x+wi.y<=1}static getInterpolation(t,e,n,i,r,a,o,l){return this.getBarycoord(t,e,n,i,wi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,wi.x),l.addScaledVector(a,wi.y),l.addScaledVector(o,wi.z),l)}static getInterpolatedAttribute(t,e,n,i,r,a){return jc.setScalar(0),Qc.setScalar(0),th.setScalar(0),jc.fromBufferAttribute(t,e),Qc.fromBufferAttribute(t,n),th.fromBufferAttribute(t,i),a.setScalar(0),a.addScaledVector(jc,r.x),a.addScaledVector(Qc,r.y),a.addScaledVector(th,r.z),a}static isFrontFacing(t,e,n,i){return qn.subVectors(n,e),bi.subVectors(t,e),qn.cross(bi).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return qn.subVectors(this.c,this.b),bi.subVectors(this.a,this.b),qn.cross(bi).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return s.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return s.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,r){return s.getInterpolation(t,this.a,this.b,this.c,e,n,i,r)}containsPoint(t){return s.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return s.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,i=this.b,r=this.c,a,o;Us.subVectors(i,n),Fs.subVectors(r,n),Jc.subVectors(t,n);let l=Us.dot(Jc),c=Fs.dot(Jc);if(l<=0&&c<=0)return e.copy(n);$c.subVectors(t,i);let h=Us.dot($c),u=Fs.dot($c);if(h>=0&&u<=h)return e.copy(i);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),e.copy(n).addScaledVector(Us,a);Kc.subVectors(t,r);let f=Us.dot(Kc),m=Fs.dot(Kc);if(m>=0&&f<=m)return e.copy(r);let x=f*c-l*m;if(x<=0&&c>=0&&m<=0)return o=c/(c-m),e.copy(n).addScaledVector(Fs,o);let g=h*m-f*u;if(g<=0&&u-h>=0&&f-m>=0)return e0.subVectors(r,i),o=(u-h)/(u-h+(f-m)),e.copy(i).addScaledVector(e0,o);let p=1/(g+x+d);return a=x*p,o=d*p,e.copy(n).addScaledVector(Us,a).addScaledVector(Fs,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Jn=class{constructor(t=new I(1/0,1/0,1/0),e=new I(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Yn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Yn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Yn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,Yn):Yn.fromBufferAttribute(r,a),Yn.applyMatrix4(t.matrixWorld),this.expandByPoint(Yn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Qa.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Qa.copy(n.boundingBox)),Qa.applyMatrix4(t.matrixWorld),this.union(Qa)}let i=t.children;for(let r=0,a=i.length;r<a;r++)this.expandByObject(i[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,Yn),Yn.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(kr),to.subVectors(this.max,kr),Os.subVectors(t.a,kr),Bs.subVectors(t.b,kr),ks.subVectors(t.c,kr),!eh(Op,Os,Bs,ks,to)))return!1;Oi.subVectors(Bs,Os),Bi.subVectors(ks,Bs),cs.subVectors(Os,ks);let e=[0,-Oi.z,Oi.y,0,-Bi.z,Bi.y,0,-cs.z,cs.y,Oi.z,0,-Oi.x,Bi.z,0,-Bi.x,cs.z,0,-cs.x,-Oi.y,Oi.x,0,-Bi.y,Bi.x,0,-cs.y,cs.x,0];return eh(e,Os,Bs,ks,to)?(eo.crossVectors(Oi,Bi),e=[eo.x,eo.y,eo.z],eh(e,Os,Bs,ks,to)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Yn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Yn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Si[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Si[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Si[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Si[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Si[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Si[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Si[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Si[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Si),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Si=[new I,new I,new I,new I,new I,new I,new I,new I],Yn=new I,Qa=new Jn,Os=new I,Bs=new I,ks=new I,Oi=new I,Bi=new I,cs=new I,kr=new I,to=new I,eo=new I,hs=new I,Op=[1,0,0,0,1,0,0,0,1];function eh(s,t,e,n,i){for(let r=0,a=s.length-3;r<=a;r+=3){hs.fromArray(s,r);let o=i.x*Math.abs(hs.x)+i.y*Math.abs(hs.y)+i.z*Math.abs(hs.z),l=t.dot(hs),c=e.dot(hs),h=n.dot(hs);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var Ve=new I,no=new yt,Bp=0,re=class extends li{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Bp++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Yh,this.updateRanges=[],this.gpuType=wn,this.version=0,this._normalizationScale=t!==void 0?Kl(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)no.fromBufferAttribute(this,e),no.applyMatrix3(t),this.setXY(e,no.x,no.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Ve.fromBufferAttribute(this,e),Ve.applyMatrix3(t),this.setXYZ(e,Ve.x,Ve.y,Ve.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Ve.fromBufferAttribute(this,e),Ve.applyMatrix4(t),this.setXYZ(e,Ve.x,Ve.y,Ve.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Ve.fromBufferAttribute(this,e),Ve.applyNormalMatrix(t),this.setXYZ(e,Ve.x,Ve.y,Ve.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Ve.fromBufferAttribute(this,e),Ve.transformDirection(t),this.setXYZ(e,Ve.x,Ve.y,Ve.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):$h(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Kh(t,this.array)}};var aa=class extends re{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var oa=class extends re{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var Jt=class extends re{constructor(t,e,n){super(new Float32Array(t),e,n)}},kp=new Jn,zr=new I,nh=new I,gn=class{constructor(t=new I,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):kp.setFromPoints(t).getCenter(n);let i=0;for(let r=0,a=t.length;r<a;r++)i=Math.max(i,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;zr.subVectors(t,this.center);let e=zr.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(zr,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(nh.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(zr.copy(t.center).add(nh)),this.expandByPoint(zr.copy(t.center).sub(nh))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},zp=0,On=new zt,ih=new ke,zs=new I,In=new Jn,Hr=new Jn,ii=new I,io=new I,so=new I,de=class s extends li{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:zp++}),this.uuid=Pi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(cp(t)?oa:aa)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Xt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return On.makeRotationFromQuaternion(t),this.applyMatrix4(On),this}rotateX(t){return On.makeRotationX(t),this.applyMatrix4(On),this}rotateY(t){return On.makeRotationY(t),this.applyMatrix4(On),this}rotateZ(t){return On.makeRotationZ(t),this.applyMatrix4(On),this}translate(t,e,n){return On.makeTranslation(t,e,n),this.applyMatrix4(On),this}scale(t,e,n){return On.makeScale(t,e,n),this.applyMatrix4(On),this}lookAt(t){return ih.lookAt(t),ih.updateMatrix(),this.applyMatrix4(ih.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(zs).negate(),this.translate(zs.x,zs.y,zs.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let i=0,r=t.length;i<r;i++){let a=t[i];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Jt(n,3))}else{let n=Math.min(t.length,e.count);for(let i=0;i<n;i++){let r=t[i];e.setXYZ(i,r.x,r.y,r.z||0)}t.length>e.count&&Ut("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Jn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Ht("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new I(-1/0,-1/0,-1/0),new I(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){let r=e[n];In.setFromBufferAttribute(r),this.morphTargetsRelative?(io.addVectors(this.boundingBox.min,In.min),so.addVectors(this.boundingBox.max,In.max),this.boundingBox.expandByPoint(io),this.boundingBox.expandByPoint(so)):(this.boundingBox.expandByPoint(In.min),this.boundingBox.expandByPoint(In.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Ht('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new gn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Ht("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new I,1/0);return}if(t){let n=this.boundingSphere.center;if(In.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];Hr.setFromBufferAttribute(o),this.morphTargetsRelative?(io.addVectors(In.min,Hr.min),so.addVectors(In.max,Hr.max),In.expandByPoint(io),In.expandByPoint(so)):(In.expandByPoint(Hr.min),In.expandByPoint(Hr.max))}In.getCenter(n);let i=0;for(let r=0,a=t.count;r<a;r++)ii.fromBufferAttribute(t,r),i=Math.max(i,n.distanceToSquared(ii));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)ii.fromBufferAttribute(o,c),l&&(zs.fromBufferAttribute(t,c),ii.add(zs)),i=Math.max(i,n.distanceToSquared(ii))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&Ht('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Ht("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,i=e.normal,r=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new re(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(n.count);for(let R=0;R<n.count;R++)o[R]=new I,l[R]=new I;let h=new I,u=new I,d=new I,f=new yt,m=new yt,x=new yt,g=new I,p=new I;function y(R,A,P){c[R]=c[A]=c[P]=1,h.fromBufferAttribute(n,R),u.fromBufferAttribute(n,A),d.fromBufferAttribute(n,P),f.fromBufferAttribute(r,R),m.fromBufferAttribute(r,A),x.fromBufferAttribute(r,P),u.sub(h),d.sub(h),m.sub(f),x.sub(f);let F=1/(m.x*x.y-x.x*m.y);isFinite(F)&&(g.copy(u).multiplyScalar(x.y).addScaledVector(d,-m.y).multiplyScalar(F),p.copy(d).multiplyScalar(m.x).addScaledVector(u,-x.x).multiplyScalar(F),o[R].add(g),o[A].add(g),o[P].add(g),l[R].add(p),l[A].add(p),l[P].add(p))}let w=this.groups;w.length===0&&(w=[{start:0,count:t.count}]);for(let R=0,A=w.length;R<A;++R){let P=w[R],F=P.start,D=P.count;for(let G=F,Y=Math.min(t.count,F+D);G<Y;G+=3)y(t.getX(G+0),t.getX(G+1),t.getX(G+2))}let b=new I,E=new I,M=new I,_=new I;function v(R){M.fromBufferAttribute(i,R),_.copy(M);let A=o[R];b.copy(A),b.sub(M.multiplyScalar(M.dot(A))).normalize(),b.lengthSq()===0&&(Math.abs(_.x)<.9?b.set(1,0,0):b.set(0,1,0),b.crossVectors(_,b).normalize()),E.crossVectors(_,A);let F=E.dot(l[R])<0?-1:1;a.setXYZW(R,b.x,b.y,b.z,F)}for(let R=0,A=n.count;R<A;++R)c[R]&&v(R);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new re(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);let i=new I,r=new I,a=new I,o=new I,l=new I,c=new I,h=new I,u=new I;if(t)for(let d=0,f=t.count;d<f;d+=3){let m=t.getX(d+0),x=t.getX(d+1),g=t.getX(d+2);i.fromBufferAttribute(e,m),r.fromBufferAttribute(e,x),a.fromBufferAttribute(e,g),h.subVectors(a,r),u.subVectors(i,r),h.cross(u),o.fromBufferAttribute(n,m),l.fromBufferAttribute(n,x),c.fromBufferAttribute(n,g),o.add(h),l.add(h),c.add(h),n.setXYZ(m,o.x,o.y,o.z),n.setXYZ(x,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let d=0,f=e.count;d<f;d+=3)i.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),a.fromBufferAttribute(e,d+2),h.subVectors(a,r),u.subVectors(i,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)ii.fromBufferAttribute(t,e),ii.normalize(),t.setXYZ(e,ii.x,ii.y,ii.z)}toNonIndexed(){function t(o,l){let c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h),f=0,m=0;for(let x=0,g=l.length;x<g;x++){o.isInterleavedBufferAttribute?f=l[x]*o.data.stride+o.offset:f=l[x]*h;for(let p=0;p<h;p++)d[m++]=c[f++]}return new re(d,h,u)}if(this.index===null)return Ut("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new s,n=this.index.array,i=this.attributes;for(let o in i){let l=i[o],c=t(l,n);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){let d=c[h],f=t(d,n);l.push(f)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let i={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let f=c[u];h.push(f.toJSON(t.data))}h.length>0&&(i[l]=h,r=!0)}r&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let i=t.attributes;for(let c in i){let h=i[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],u=r[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Go=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=Yh,this.updateRanges=[],this.version=0,this.uuid=Pi()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let i=0,r=this.stride;i<r;i++)this.array[t+i]=e.array[n+i];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});let e=n0(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=this.array.slice(0).buffer);let n=new this.array.constructor(t.arrayBuffers[e]),i=new this.constructor(n,this.stride);return i.setUsage(this.usage),i}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});let e=n0(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:e,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function n0(s){return s.buffer._uuid===void 0&&(s.buffer._uuid=Pi()),s.byteOffset===0&&s.byteLength===s.buffer.byteLength?s.buffer._uuid:s.buffer._uuid+":"+s.byteOffset+":"+s.byteLength}var pn=new I,la=class s{constructor(t,e,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=i,this._normalizationScale=t!==void 0?Kl(t.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)pn.fromBufferAttribute(this,e),pn.applyMatrix4(t),this.setXYZ(e,pn.x,pn.y,pn.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)pn.fromBufferAttribute(this,e),pn.applyNormalMatrix(t),this.setXYZ(e,pn.x,pn.y,pn.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)pn.fromBufferAttribute(this,e),pn.transformDirection(t),this.setXYZ(e,pn.x,pn.y,pn.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=this._denormalize(e)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=this._denormalize(e)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=this._denormalize(e)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=this._denormalize(e)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i),r=this._normalize(r)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this.data.array[t+3]=r,this}clone(t){if(t===void 0){na("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[i+r])}return new re(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new s(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){na("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[i+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):$h(t,this.data.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Kh(t,this.data.array)}},sh=new I,Hp=new I,Vp=new Xt,Zn=class{constructor(t=new I(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let i=sh.subVectors(n,e).cross(Hp.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let i=t.delta(sh),r=this.normal.dot(i);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(i,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||Vp.getNormalMatrix(t),i=this.coplanarPoint(sh).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},Gp=0,$n=class extends li{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Gp++}),this.uuid=Pi(),this.name="",this.type="Material",this.blending=gr,this.side=di,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Rh,this.blendDst=Ch,this.blendEquation=xs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new It(0,0,0),this.blendAlpha=0,this.depthFunc=Ks,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=rd,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Po,this.stencilZFail=Po,this.stencilZPass=Po,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){Ut(`Material: parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){Ut(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector2&&n&&n.isVector2||i&&i.isEuler&&n&&n.isEuler||i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=i(t.textures),a=i(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new It().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new Zn().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new yt().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new yt().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let i=e.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},rr=class extends $n{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new It(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Hs,Vr=new I,Vs=new I,Gs=new I,Ws=new yt,Gr=new yt,gd=new zt,ro=new I,Wr=new I,ao=new I,i0=new yt,rh=new yt,s0=new yt,ca=class extends ke{constructor(t=new rr){if(super(),this.isSprite=!0,this.type="Sprite",Hs===void 0){Hs=new de;let e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Go(e,5);Hs.setIndex([0,1,2,0,2,3]),Hs.setAttribute("position",new la(n,3,0,!1)),Hs.setAttribute("uv",new la(n,2,3,!1))}this.geometry=Hs,this.material=t,this.center=new yt(.5,.5),this.count=1}intersectsFrustum(t){return t.intersectsSprite(this)}raycast(t,e){t.camera===null&&Ht('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Vs.setFromMatrixScale(this.matrixWorld),gd.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),Gs.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Vs.multiplyScalar(-Gs.z);let n=this.material.rotation,i,r;n!==0&&(r=Math.cos(n),i=Math.sin(n));let a=this.center;oo(ro.set(-.5,-.5,0),Gs,a,Vs,i,r),oo(Wr.set(.5,-.5,0),Gs,a,Vs,i,r),oo(ao.set(.5,.5,0),Gs,a,Vs,i,r),i0.set(0,0),rh.set(1,0),s0.set(1,1);let o=t.ray.intersectTriangle(ro,Wr,ao,!1,Vr);if(o===null&&(oo(Wr.set(-.5,.5,0),Gs,a,Vs,i,r),rh.set(0,1),o=t.ray.intersectTriangle(ro,ao,Wr,!1,Vr),o===null))return;let l=t.ray.origin.distanceTo(Vr);l<t.near||l>t.far||e.push({distance:l,point:Vr.clone(),uv:sr.getInterpolation(Vr,ro,Wr,ao,i0,rh,s0,new yt),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this.count=t.count,this}toJSON(t){let e=super.toJSON(t);return e.object.center=this.center.toArray(),e.object.count=this.count,e}};function oo(s,t,e,n,i,r){Ws.subVectors(s,e).addScalar(.5).multiply(n),i!==void 0?(Gr.x=r*Ws.x-i*Ws.y,Gr.y=i*Ws.x+r*Ws.y):Gr.copy(Ws),s.copy(t),s.x+=Gr.x,s.y+=Gr.y,s.applyMatrix4(gd)}var Ei=new I,ah=new I,lo=new I,co=new I,ar=class{constructor(t=new I,e=new I(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Ei)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Ei.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Ei.copy(this.origin).addScaledVector(this.direction,e),Ei.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){ah.copy(t).add(e).multiplyScalar(.5),lo.copy(e).sub(t).normalize(),co.copy(this.origin).sub(ah);let r=t.distanceTo(e)*.5,a=-this.direction.dot(lo),o=co.dot(this.direction),l=-co.dot(lo),c=co.lengthSq(),h=Math.abs(1-a*a),u,d,f,m;if(h>0)if(u=a*l-o,d=a*o-l,m=r*h,u>=0)if(d>=-m)if(d<=m){let x=1/h;u*=x,d*=x,f=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d<=-m?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c):d<=m?(u=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(ah).addScaledVector(lo,d),f}intersectSphere(t,e){if(t.radius<0)return null;Ei.subVectors(t.center,this.origin);let n=Ei.dot(this.direction),i=Ei.dot(Ei)-n*n,r=t.radius*t.radius;if(i>r)return null;let a=Math.sqrt(r-i),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(t.min.x-d.x)*c,i=(t.max.x-d.x)*c):(n=(t.max.x-d.x)*c,i=(t.min.x-d.x)*c),h>=0?(r=(t.min.y-d.y)*h,a=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,a=(t.min.y-d.y)*h),n>a||r>i||((r>n||isNaN(n))&&(n=r),(a<i||isNaN(i))&&(i=a),u>=0?(o=(t.min.z-d.z)*u,l=(t.max.z-d.z)*u):(o=(t.max.z-d.z)*u,l=(t.min.z-d.z)*u),n>l||o>i)||((o>n||n!==n)&&(n=o),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,Ei)!==null}intersectTriangle(t,e,n,i,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,u=t.x-a.x,d=t.y-a.y,f=t.z-a.z,m=e.x-a.x,x=e.y-a.y,g=e.z-a.z,p=n.x-a.x,y=n.y-a.y,w=n.z-a.z,b=Math.abs(l),E=Math.abs(c),M=Math.abs(h),_,v,R,A,P,F,D,G,Y,W,z,U;if(b>=E&&b>=M?(R=l,F=u,Y=m,U=p,l>=0?(_=c,v=h,A=d,P=f,D=x,G=g,W=y,z=w):(_=h,v=c,A=f,P=d,D=g,G=x,W=w,z=y)):E>=M?(R=c,F=d,Y=x,U=y,c>=0?(_=h,v=l,A=f,P=u,D=g,G=m,W=w,z=p):(_=l,v=h,A=u,P=f,D=m,G=g,W=p,z=w)):(R=h,F=f,Y=g,U=w,h>=0?(_=l,v=c,A=u,P=d,D=m,G=x,W=p,z=y):(_=c,v=l,A=d,P=u,D=x,G=m,W=y,z=p)),R===0)return null;let V=_/R,j=v/R,ct=1/R,ut=A-V*F,O=P-j*F,N=D-V*Y,Q=G-j*Y,nt=W-V*U,mt=z-j*U,at=nt*Q-mt*N,Rt=ut*mt-O*nt,te=N*O-Q*ut;if(i){if(at<0||Rt<0||te<0)return null}else if((at<0||Rt<0||te<0)&&(at>0||Rt>0||te>0))return null;let Ct=at+Rt+te;if(Ct===0)return null;let $t=ct*(at*F+Rt*Y+te*U);return(Ct>0?$t<0:$t>0)?null:this.at($t/Ct,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},un=class extends $n{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new It(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new zn,this.combine=dl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},r0=new zt,us=new ar,ho=new gn,a0=new I,uo=new I,fo=new I,po=new I,o0=new I,l0=new I,c0=new I,mo=new yt,go=new yt,_o=new yt,oh=new ae,xo=new ae,h0=new I,yo=new I,Yt=class extends ke{constructor(t=new de,e=new un){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,n){let i=this.geometry,r=i.attributes[t],a=i.morphAttributes[t],o=i.morphTargetsRelative;n.fromBufferAttribute(r,e);let l=this.morphTargetInfluences;if(a&&l){xo.setScalar(0);for(let c=0,h=a.length;c<h;c++){let u=l[c];u!==0&&(oh.fromBufferAttribute(a[c],e),o?xo.addScaledVector(oh,u):xo.addScaledVector(oh.sub(n),u))}n.add(xo)}return n}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ho.copy(n.boundingSphere),ho.applyMatrix4(r),us.copy(t.ray).recast(t.near),!(ho.containsPoint(us.origin)===!1&&(us.intersectSphere(ho,a0)===null||us.origin.distanceToSquared(a0)>(t.far-t.near)**2))&&(r0.copy(r).invert(),us.copy(t.ray).applyMatrix4(r0),!(n.boundingBox!==null&&us.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,us)))}_computeIntersections(t,e,n){let i,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let m=0,x=d.length;m<x;m++){let g=d[m],p=a[g.materialIndex],y=Math.max(g.start,f.start),w=Math.min(o.count,Math.min(g.start+g.count,f.start+f.count));for(let b=y,E=w;b<E;b+=3){let M=o.getX(b),_=o.getX(b+1),v=o.getX(b+2);i=vo(this,p,t,n,c,h,u,M,_,v),i&&(i.faceIndex=Math.floor(b/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{let m=Math.max(0,f.start),x=Math.min(o.count,f.start+f.count);for(let g=m,p=x;g<p;g+=3){let y=o.getX(g),w=o.getX(g+1),b=o.getX(g+2);i=vo(this,a,t,n,c,h,u,y,w,b),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}else if(l!==void 0)if(Array.isArray(a))for(let m=0,x=d.length;m<x;m++){let g=d[m],p=a[g.materialIndex],y=Math.max(g.start,f.start),w=Math.min(l.count,Math.min(g.start+g.count,f.start+f.count));for(let b=y,E=w;b<E;b+=3){let M=b,_=b+1,v=b+2;i=vo(this,p,t,n,c,h,u,M,_,v),i&&(i.faceIndex=Math.floor(b/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{let m=Math.max(0,f.start),x=Math.min(l.count,f.start+f.count);for(let g=m,p=x;g<p;g+=3){let y=g,w=g+1,b=g+2;i=vo(this,a,t,n,c,h,u,y,w,b),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}}};function Wp(s,t,e,n,i,r,a,o){let l;if(t.side===nn?l=n.intersectTriangle(a,r,i,!0,o):l=n.intersectTriangle(i,r,a,t.side===di,o),l===null)return null;yo.copy(o),yo.applyMatrix4(s.matrixWorld);let c=e.ray.origin.distanceTo(yo);return c<e.near||c>e.far?null:{distance:c,point:yo.clone(),object:s}}function vo(s,t,e,n,i,r,a,o,l,c){s.getVertexAttribute("position",o,uo),s.getVertexAttribute("position",l,fo),s.getVertexAttribute("position",c,po);let h=Wp(s,t,e,n,uo,fo,po,h0);if(h){let u=new I;sr.getBarycoord(h0,uo,fo,po,u),i&&(s.getVertexAttribute("uv",o,mo),s.getVertexAttribute("uv",l,go),s.getVertexAttribute("uv",c,_o),h.uv=new yt().addScaledVector(mo,u.x).addScaledVector(go,u.y).addScaledVector(_o,u.z)),r&&(s.getVertexAttribute("uv1",o,mo),s.getVertexAttribute("uv1",l,go),s.getVertexAttribute("uv1",c,_o),h.uv1=new yt().addScaledVector(mo,u.x).addScaledVector(go,u.y).addScaledVector(_o,u.z)),a&&(s.getVertexAttribute("normal",o,o0),s.getVertexAttribute("normal",l,l0),s.getVertexAttribute("normal",c,c0),h.normal=new I().addScaledVector(o0,u.x).addScaledVector(l0,u.y).addScaledVector(c0,u.z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let d={a:o,b:l,c,normal:new I,materialIndex:0};sr.getNormal(uo,fo,po,d.normal),h.face=d,h.barycoord=u}return h}var Xr=new ae,u0=new ae,d0=new ae,f0=new ae,qr=new ae,Mo=new I,lh=new gn,p0=new zt,ch=new ar,ha=class extends Yt{constructor(t,e){super(t,e),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=mh,this.bindMatrix=new zt,this.bindMatrixInverse=new zt,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let t=this.geometry;this.boundingBox===null&&(this.boundingBox=new Jn),this.boundingBox.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,Mo),this.boundingBox.expandByPoint(Mo)}computeBoundingSphere(){let t=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new gn),this.boundingSphere.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,Mo),this.boundingSphere.expandByPoint(Mo)}copy(t,e){return super.copy(t,e),this.bindMode=t.bindMode,this.bindMatrix.copy(t.bindMatrix),this.bindMatrixInverse.copy(t.bindMatrixInverse),this.skeleton=t.skeleton,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}raycast(t,e){let n=this.material,i=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),lh.copy(this.boundingSphere),lh.applyMatrix4(i),t.ray.intersectsSphere(lh)!==!1&&(p0.copy(i).invert(),ch.copy(t.ray).applyMatrix4(p0),!(this.boundingBox!==null&&ch.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(t,e,ch)))}getVertexAttribute(t,e,n){return super.getVertexAttribute(t,e,n),t==="position"?this.applyBoneTransform(e,n):(t==="normal"||t==="tangent")&&(qr.set(n.x,n.y,n.z,0),this.applyBoneTransform(e,qr),n.x=qr.x,n.y=qr.y,n.z=qr.z),n}bind(t,e){this.skeleton=t,e===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),e=this.matrixWorld),this.bindMatrix.copy(e),this.bindMatrixInverse.copy(e).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let t=new ae,e=this.geometry.attributes.skinWeight;for(let n=0,i=e.count;n<i;n++){t.fromBufferAttribute(e,n);let r=1/t.manhattanLength();r!==1/0?t.multiplyScalar(r):t.set(1,0,0,0),e.setXYZW(n,t.x,t.y,t.z,t.w)}}updateMatrixWorld(t){super.updateMatrixWorld(t),this.bindMode===mh?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===ed?this.bindMatrixInverse.copy(this.bindMatrix).invert():Ut("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(t,e){let n=this.skeleton,i=this.geometry;u0.fromBufferAttribute(i.attributes.skinIndex,t),d0.fromBufferAttribute(i.attributes.skinWeight,t),e.isVector4?(Xr.copy(e),e.set(0,0,0,0)):(Xr.set(e.x,e.y,e.z,1),e.set(0,0,0)),Xr.applyMatrix4(this.bindMatrix);for(let r=0;r<4;r++){let a=d0.getComponent(r);if(a!==0){let o=u0.getComponent(r);f0.copy(Xr).applyMatrix4(n.boneInverses[o]).applyMatrix4(n.bones[o].matrixWorld),e.addScaledVector(f0,a)}}return e.isVector4&&(e.w=Xr.w),e.applyMatrix4(this.bindMatrixInverse)}},or=class extends ke{constructor(){super(),this.isBone=!0,this.type="Bone"}},Hi=class extends Ke{constructor(t=null,e=1,n=1,i,r,a,o,l,c=Oe,h=Oe,u,d){super(null,a,o,l,c,h,i,r,u,d),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},m0=new zt,Xp=new zt,ua=class s{constructor(t=[],e=[]){this.uuid=Pi(),this.bones=t.slice(0),this.boneInverses=e,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let t=this.bones,e=this.boneInverses;if(this.boneMatrices=new Float32Array(t.length*16),e.length===0)this.calculateInverses();else if(t.length!==e.length){Ut("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,i=this.bones.length;n<i;n++)this.boneInverses.push(new zt)}}calculateInverses(){this.boneInverses.length=0;for(let t=0,e=this.bones.length;t<e;t++){let n=new zt;this.bones[t]&&n.copy(this.bones[t].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&n.matrixWorld.copy(this.boneInverses[t]).invert()}for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let t=this.bones,e=this.boneInverses,n=this.boneMatrices,i=this.boneTexture;for(let r=0,a=t.length;r<a;r++){let o=t[r]?t[r].matrixWorld:Xp;m0.multiplyMatrices(o,e[r]),m0.toArray(n,r*16)}i!==null&&(i.needsUpdate=!0)}clone(){return new s(this.bones,this.boneInverses)}computeBoneTexture(){let t=Math.sqrt(this.bones.length*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4);e.set(this.boneMatrices);let n=new Hi(e,t,t,Sn,wn);return n.needsUpdate=!0,this.boneMatrices=e,this.boneTexture=n,this}getBoneByName(t){for(let e=0,n=this.bones.length;e<n;e++){let i=this.bones[e];if(i.name===t)return i}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(t,e){this.uuid=t.uuid;for(let n=0,i=t.bones.length;n<i;n++){let r=t.bones[n],a=e[r];a===void 0&&(Ut("Skeleton: No bone found with UUID:",r),a=new or),this.bones.push(a),this.boneInverses.push(new zt().fromArray(t.boneInverses[n]))}return this.init(),this}toJSON(){let t={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};t.uuid=this.uuid;let e=this.bones,n=this.boneInverses;for(let i=0,r=e.length;i<r;i++){let a=e[i];t.bones.push(a.uuid);let o=n[i];t.boneInverses.push(o.toArray())}return t}},da=class extends re{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Xs=new zt,g0=new zt,bo=[],_0=new Jn,qp=new zt,Yr=new Yt,Zr=new gn,ci=class extends Yt{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new da(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,qp)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Jn),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Xs),_0.copy(t.boundingBox).applyMatrix4(Xs),this.boundingBox.union(_0)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new gn),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Xs),Zr.copy(t.boundingSphere).applyMatrix4(Xs),this.boundingSphere.union(Zr)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,a=t*r+1;for(let o=0;o<n.length;o++)n[o]=i[a+o]}raycast(t,e){let n=this.matrixWorld,i=this.count;if(Yr.geometry=this.geometry,Yr.material=this.material,Yr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Zr.copy(this.boundingSphere),Zr.applyMatrix4(n),t.ray.intersectsSphere(Zr)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,Xs),g0.multiplyMatrices(n,Xs),Yr.matrixWorld=g0,Yr.raycast(t,bo);for(let a=0,o=bo.length;a<o;a++){let l=bo[a];l.instanceId=r,l.object=this,e.push(l)}bo.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new da(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new Hi(new Float32Array(i*this.count),i,this.count,_l,wn));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<n.length;c++)a+=n[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=i*t;return r[l]=o,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},ds=new gn,Yp=new yt(.5,.5),wo=new I,hi=class{constructor(t=new Zn,e=new Zn,n=new Zn,i=new Zn,r=new Zn,a=new Zn){this.planes=[t,e,n,i,r,a]}set(t,e,n,i,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(i),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=kn,n=!1){let i=this.planes,r=t.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],u=r[5],d=r[6],f=r[7],m=r[8],x=r[9],g=r[10],p=r[11],y=r[12],w=r[13],b=r[14],E=r[15];if(i[0].setComponents(c-a,f-h,p-m,E-y).normalize(),i[1].setComponents(c+a,f+h,p+m,E+y).normalize(),i[2].setComponents(c+o,f+u,p+x,E+w).normalize(),i[3].setComponents(c-o,f-u,p-x,E-w).normalize(),n)i[4].setComponents(l,d,g,b).normalize(),i[5].setComponents(c-l,f-d,p-g,E-b).normalize();else if(i[4].setComponents(c-l,f-d,p-g,E-b).normalize(),e===kn)i[5].setComponents(c+l,f+d,p+g,E+b).normalize();else if(e===Qs)i[5].setComponents(l,d,g,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),ds.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),ds.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(ds)}intersectsSprite(t){ds.center.set(0,0,0);let e=Yp.distanceTo(t.center);return ds.radius=.7071067811865476+e,ds.applyMatrix4(t.matrixWorld),this.intersectsSphere(ds)}intersectsSphere(t){let e=this.planes,n=t.center,i=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let i=e[n];if(wo.x=i.normal.x>0?t.max.x:t.min.x,wo.y=i.normal.y>0?t.max.y:t.min.y,wo.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(wo)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},x0=new zt,Wo=class s{constructor(){this.coordinateSystem=kn,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let i=0;i<e.length;i++){let r=e[i];x0.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[i]===void 0&&(n[i]=new hi),n[i].setFromProjectionMatrix(x0,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let i=0;i<t._count;i++)e[i]===void 0&&(e[i]=new hi),e[i].copy(n[i]);return this._count=t._count,this}clone(){return new s().copy(this)}};var lr=class extends $n{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new It(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},y0=new zt,vh=new ar,So=new gn,Eo=new I,fa=class extends ke{constructor(t=new de,e=new lr){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),So.copy(n.boundingSphere),So.applyMatrix4(i),So.radius+=r,t.ray.intersectsSphere(So)===!1)return;y0.copy(i).invert(),vh.copy(t.ray).applyMatrix4(y0);let o=r/i.getMaxScaleOnAxis(),l=o*o,c=n.index,u=n.attributes.position;if(c!==null){let d=Math.max(0,a.start),f=Math.min(c.count,a.start+a.count);for(let m=d,x=f;m<x;m++){let g=c.getX(m);Eo.fromBufferAttribute(u,g),v0(Eo,g,l,i,t,e,this)}}else{let d=Math.max(0,a.start),f=Math.min(u.count,a.start+a.count);for(let m=d,x=f;m<x;m++)Eo.fromBufferAttribute(u,m),v0(Eo,m,l,i,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function v0(s,t,e,n,i,r,a){let o=vh.distanceSqToPoint(s);if(o<e){let l=new I;vh.closestPointToPoint(s,l),l.applyMatrix4(n);let c=i.ray.origin.distanceTo(l);if(c<i.near||c>i.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}var pa=class extends Ke{constructor(t=[],e=Ii,n,i,r,a,o,l,c,h){super(t,e,n,i,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Hn=class extends Ke{constructor(t,e,n,i,r,a,o,l,c){super(t,e,n,i,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Kn=class extends Ke{constructor(t,e,n=jn,i,r,a,o=Oe,l=Oe,c,h=oi,u=1){if(h!==oi&&h!==pi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:t,height:e,depth:u};super(d,i,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new nr(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},ma=class extends Kn{constructor(t,e=jn,n=Ii,i,r,a=Oe,o=Oe,l,c=oi){let h={width:t,height:t,depth:1},u=[h,h,h,h,h,h];super(t,t,e,n,i,r,a,o,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},ga=class extends Ke{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},Vi=class s extends de{constructor(t=1,e=1,n=1,i=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:r,depthSegments:a};let o=this;i=Math.floor(i),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],u=[],d=0,f=0;m("z","y","x",-1,-1,n,e,t,a,r,0),m("z","y","x",1,-1,n,e,-t,a,r,1),m("x","z","y",1,1,t,n,e,i,a,2),m("x","z","y",1,-1,t,n,-e,i,a,3),m("x","y","z",1,-1,t,e,n,i,r,4),m("x","y","z",-1,-1,t,e,-n,i,r,5),this.setIndex(l),this.setAttribute("position",new Jt(c,3)),this.setAttribute("normal",new Jt(h,3)),this.setAttribute("uv",new Jt(u,2));function m(x,g,p,y,w,b,E,M,_,v,R){let A=b/_,P=E/v,F=b/2,D=E/2,G=M/2,Y=_+1,W=v+1,z=0,U=0,V=new I;for(let j=0;j<W;j++){let ct=j*P-D;for(let ut=0;ut<Y;ut++){let O=ut*A-F;V[x]=O*y,V[g]=ct*w,V[p]=G,c.push(V.x,V.y,V.z),V[x]=0,V[g]=0,V[p]=M>0?1:-1,h.push(V.x,V.y,V.z),u.push(ut/_),u.push(1-j/v),z+=1}}for(let j=0;j<v;j++)for(let ct=0;ct<_;ct++){let ut=d+ct+Y*j,O=d+ct+Y*(j+1),N=d+(ct+1)+Y*(j+1),Q=d+(ct+1)+Y*j;l.push(ut,O,Q),l.push(O,N,Q),U+=6}o.addGroup(f,U,R),f+=U,d+=z}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},_a=class s extends de{constructor(t=1,e=1,n=4,i=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:t,height:e,capSegments:n,radialSegments:i,heightSegments:r},e=Math.max(0,e),n=Math.max(1,Math.floor(n)),i=Math.max(3,Math.floor(i)),r=Math.max(1,Math.floor(r));let a=[],o=[],l=[],c=[],h=e/2,u=Math.PI/2*t,d=e,f=2*u+d,m=n*2+r,x=i+1,g=new I,p=new I;for(let y=0;y<=m;y++){let w=0,b=0,E=0,M=0;if(y<=n){let R=y/n,A=R*Math.PI/2;b=-h-t*Math.cos(A),E=t*Math.sin(A),M=-t*Math.cos(A),w=R*u}else if(y<=n+r){let R=(y-n)/r;b=-h+R*e,E=t,M=0,w=u+R*d}else{let R=(y-n-r)/n,A=R*Math.PI/2;b=h+t*Math.sin(A),E=t*Math.cos(A),M=t*Math.sin(A),w=u+d+R*u}let _=Math.max(0,Math.min(1,w/f)),v=0;y===0?v=-.5/i:y===m&&(v=.5/i);for(let R=0;R<=i;R++){let A=R/i,P=A*Math.PI*2,F=Math.sin(P),D=Math.cos(P);p.x=-E*D,p.y=b,p.z=E*F,o.push(p.x,p.y,p.z),g.set(-E*D,M,E*F),g.normalize(),l.push(g.x,g.y,g.z),c.push(A+v,_)}if(y>0){let R=(y-1)*x;for(let A=0;A<i;A++){let P=R+A,F=R+A+1,D=y*x+A,G=y*x+A+1;a.push(P,F,D),a.push(F,G,D)}}}this.setIndex(a),this.setAttribute("position",new Jt(o,3)),this.setAttribute("normal",new Jt(l,3)),this.setAttribute("uv",new Jt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}},cr=class s extends de{constructor(t=1,e=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:i},e=Math.max(3,e);let r=[],a=[],o=[],l=[],c=new I,h=new yt;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=e;u++,d+=3){let f=n+u/e*i;c.x=t*Math.cos(f),c.y=t*Math.sin(f),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[d]/t+1)/2,h.y=(a[d+1]/t+1)/2,l.push(h.x,h.y)}for(let u=1;u<=e;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new Jt(a,3)),this.setAttribute("normal",new Jt(o,3)),this.setAttribute("uv",new Jt(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.segments,t.thetaStart,t.thetaLength)}},Gi=class s extends de{constructor(t=1,e=1,n=1,i=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;i=Math.floor(i),r=Math.floor(r);let h=[],u=[],d=[],f=[],m=0,x=[],g=n/2,p=0;y(),a===!1&&(t>0&&w(!0),e>0&&w(!1)),this.setIndex(h),this.setAttribute("position",new Jt(u,3)),this.setAttribute("normal",new Jt(d,3)),this.setAttribute("uv",new Jt(f,2));function y(){let b=new I,E=new I,M=0,_=(e-t)/n;for(let v=0;v<=r;v++){let R=[],A=v/r,P=A*(e-t)+t;for(let F=0;F<=i;F++){let D=F/i,G=D*l+o,Y=Math.sin(G),W=Math.cos(G);E.x=P*Y,E.y=-A*n+g,E.z=P*W,u.push(E.x,E.y,E.z),b.set(Y,_,W).normalize(),d.push(b.x,b.y,b.z),f.push(D,1-A),R.push(m++)}x.push(R)}for(let v=0;v<i;v++)for(let R=0;R<r;R++){let A=x[R][v],P=x[R+1][v],F=x[R+1][v+1],D=x[R][v+1];(t>0||R!==0)&&(h.push(A,P,D),M+=3),(e>0||R!==r-1)&&(h.push(P,F,D),M+=3)}c.addGroup(p,M,0),p+=M}function w(b){let E=m,M=new yt,_=new I,v=0,R=b===!0?t:e,A=b===!0?1:-1;for(let F=1;F<=i;F++)u.push(0,g*A,0),d.push(0,A,0),f.push(.5,.5),m++;let P=m;for(let F=0;F<=i;F++){let G=F/i*l+o,Y=Math.cos(G),W=Math.sin(G);_.x=R*W,_.y=g*A,_.z=R*Y,u.push(_.x,_.y,_.z),d.push(0,A,0),M.x=Y*.5+.5,M.y=W*.5*A+.5,f.push(M.x,M.y),m++}for(let F=0;F<i;F++){let D=E+F,G=P+F;b===!0?h.push(G,G+1,D):h.push(G+1,G,D),v+=3}c.addGroup(p,v,b===!0?1:2),p+=v}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var Vn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Ut("Curve: .getPoint() not implemented.")}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,i=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(i),e.push(r),i=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let n=this.getLengths(),i=0,r=n.length,a;e?a=e:a=t*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(i=Math.floor(o+(l-o)/2),c=n[i]-a,c<0)o=i+1;else if(c>0)l=i-1;else{l=i;break}if(i=l,n[i]===a)return i/(r-1);let h=n[i],d=n[i+1]-h,f=(a-h)/d;return(i+f)/(r-1)}getTangent(t,e){let i=t-1e-4,r=t+1e-4;i<0&&(i=0),r>1&&(r=1);let a=this.getPoint(i),o=this.getPoint(r),l=e||(a.isVector2?new yt:new I);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){let n=new I,i=[],r=[],a=[],o=new I,l=new zt;for(let f=0;f<=t;f++){let m=f/t;i[f]=this.getTangentAt(m,new I)}r[0]=new I,a[0]=new I;let c=Number.MAX_VALUE,h=Math.abs(i[0].x),u=Math.abs(i[0].y),d=Math.abs(i[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(i[0],n).normalize(),r[0].crossVectors(i[0],o),a[0].crossVectors(i[0],r[0]);for(let f=1;f<=t;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(i[f-1],i[f]),o.length()>Number.EPSILON){o.normalize();let m=Math.acos(Zt(i[f-1].dot(i[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(o,m))}a[f].crossVectors(i[f],r[f])}if(e===!0){let f=Math.acos(Zt(r[0].dot(r[t]),-1,1));f/=t,i[0].dot(o.crossVectors(r[0],r[t]))>0&&(f=-f);for(let m=1;m<=t;m++)r[m].applyMatrix4(l.makeRotationAxis(i[m],f*m)),a[m].crossVectors(i[m],r[m])}return{tangents:i,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}},xa=class extends Vn{constructor(t=0,e=0,n=1,i=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=i,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new yt){let n=e,i=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=i;for(;r>i;)r-=i;r<Number.EPSILON&&(a?r=0:r=i),this.aClockwise===!0&&!a&&(r===i?r=-i:r=r-i);let o=this.aStartAngle+t*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*h-f*u+this.aX,c=d*u+f*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},Xo=class extends xa{constructor(t,e,n,i,r,a){super(t,e,n,n,i,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function jh(){let s=0,t=0,e=0,n=0;function i(r,a,o,l){s=r,t=o,e=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){i(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let d=(a-r)/c-(o-r)/(c+h)+(o-a)/h,f=(o-a)/h-(l-a)/(h+u)+(l-o)/u;d*=h,f*=h,i(a,o,d,f)},calc:function(r){let a=r*r,o=a*r;return s+t*r+e*a+n*o}}}var M0=new I,b0=new I,hh=new jh,uh=new jh,dh=new jh,Ri=class extends Vn{constructor(t=[],e=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=i}getPoint(t,e=new I){let n=e,i=this.points,r=i.length,a=(r-(this.closed?0:1))*t,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=i[(o-1)%r]:(b0.subVectors(i[0],i[1]).add(i[0]),c=b0);let u=i[o%r],d=i[(o+1)%r];if(this.closed||o+2<r?h=i[(o+2)%r]:(M0.subVectors(i[r-1],i[r-2]).add(i[r-1]),h=M0),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,m=Math.pow(c.distanceToSquared(u),f),x=Math.pow(u.distanceToSquared(d),f),g=Math.pow(d.distanceToSquared(h),f);x<1e-4&&(x=1),m<1e-4&&(m=x),g<1e-4&&(g=x),hh.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,m,x,g),uh.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,m,x,g),dh.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,m,x,g)}else this.curveType==="catmullrom"&&(hh.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),uh.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),dh.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return n.set(hh.calc(l),uh.calc(l),dh.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(i.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let i=this.points[e];t.points.push(i.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(new I().fromArray(i))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function w0(s,t,e,n,i){let r=(n-t)*.5,a=(i-e)*.5,o=s*s,l=s*o;return(2*e-2*n+r+a)*l+(-3*e+3*n-2*r-a)*o+r*s+e}function Zp(s,t){let e=1-s;return e*e*t}function Jp(s,t){return 2*(1-s)*s*t}function $p(s,t){return s*s*t}function Kr(s,t,e,n){return Zp(s,t)+Jp(s,e)+$p(s,n)}function Kp(s,t){let e=1-s;return e*e*e*t}function jp(s,t){let e=1-s;return 3*e*e*s*t}function Qp(s,t){return 3*(1-s)*s*s*t}function tm(s,t){return s*s*s*t}function jr(s,t,e,n,i){return Kp(s,t)+jp(s,e)+Qp(s,n)+tm(s,i)}var qo=class extends Vn{constructor(t=new yt,e=new yt,n=new yt,i=new yt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new yt){let n=e,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(jr(t,i.x,r.x,a.x,o.x),jr(t,i.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Yo=class extends Vn{constructor(t=new I,e=new I,n=new I,i=new I){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new I){let n=e,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(jr(t,i.x,r.x,a.x,o.x),jr(t,i.y,r.y,a.y,o.y),jr(t,i.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Zo=class extends Vn{constructor(t=new yt,e=new yt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new yt){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new yt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Jo=class extends Vn{constructor(t=new I,e=new I){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new I){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new I){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},$o=class extends Vn{constructor(t=new yt,e=new yt,n=new yt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new yt){let n=e,i=this.v0,r=this.v1,a=this.v2;return n.set(Kr(t,i.x,r.x,a.x),Kr(t,i.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},ya=class extends Vn{constructor(t=new I,e=new I,n=new I){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new I){let n=e,i=this.v0,r=this.v1,a=this.v2;return n.set(Kr(t,i.x,r.x,a.x),Kr(t,i.y,r.y,a.y),Kr(t,i.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Ko=class extends Vn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new yt){let n=e,i=this.points,r=(i.length-1)*t,a=Math.floor(r),o=r-a,l=i[a===0?a:a-1],c=i[a],h=i[a>i.length-2?i.length-1:a+1],u=i[a>i.length-3?i.length-1:a+2];return n.set(w0(o,l.x,c.x,h.x,u.x),w0(o,l.y,c.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(i.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let i=this.points[e];t.points.push(i.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(new yt().fromArray(i))}return this}},em=Object.freeze({__proto__:null,ArcCurve:Xo,CatmullRomCurve3:Ri,CubicBezierCurve:qo,CubicBezierCurve3:Yo,EllipseCurve:xa,LineCurve:Zo,LineCurve3:Jo,QuadraticBezierCurve:$o,QuadraticBezierCurve3:ya,SplineCurve:Ko});var ui=class s extends de{constructor(t=[new yt(0,-.5),new yt(.5,0),new yt(0,.5)],e=12,n=0,i=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:i},e=Math.floor(e),i=Zt(i,0,Math.PI*2);let r=[],a=[],o=[],l=[],c=[],h=1/e,u=new I,d=new yt,f=new I,m=new I,x=new I,g=0,p=0;for(let y=0;y<=t.length-1;y++)switch(y){case 0:g=t[y+1].x-t[y].x,p=t[y+1].y-t[y].y,f.x=p*1,f.y=-g,f.z=p*0,x.copy(f),f.normalize(),l.push(f.x,f.y,f.z);break;case t.length-1:x.normalize(),l.push(x.x,x.y,x.z);break;default:g=t[y+1].x-t[y].x,p=t[y+1].y-t[y].y,f.x=p*1,f.y=-g,f.z=p*0,m.copy(f),f.x+=x.x,f.y+=x.y,f.z+=x.z,f.normalize(),l.push(f.x,f.y,f.z),x.copy(m)}for(let y=0;y<=e;y++){let w=n+y*h*i,b=Math.sin(w),E=Math.cos(w);for(let M=0;M<=t.length-1;M++){u.x=t[M].x*b,u.y=t[M].y,u.z=t[M].x*E,a.push(u.x,u.y,u.z),d.x=y/e,d.y=M/(t.length-1),o.push(d.x,d.y);let _=l[3*M+0]*b,v=l[3*M+1],R=l[3*M+0]*E;c.push(_,v,R)}}for(let y=0;y<e;y++)for(let w=0;w<t.length-1;w++){let b=w+y*t.length,E=b,M=b+t.length,_=b+t.length+1,v=b+1;r.push(E,M,v),r.push(_,v,M)}this.setIndex(r),this.setAttribute("position",new Jt(a,3)),this.setAttribute("uv",new Jt(o,2)),this.setAttribute("normal",new Jt(c,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.points,t.segments,t.phiStart,t.phiLength)}};var Ci=class s extends de{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};let r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(i),c=o+1,h=l+1,u=t/o,d=e/l,f=[],m=[],x=[],g=[];for(let p=0;p<h;p++){let y=p*d-a;for(let w=0;w<c;w++){let b=w*u-r;m.push(b,-y,0),x.push(0,0,1),g.push(w/o),g.push(1-p/l)}}for(let p=0;p<l;p++)for(let y=0;y<o;y++){let w=y+c*p,b=y+c*(p+1),E=y+1+c*(p+1),M=y+1+c*p;f.push(w,b,M),f.push(b,E,M)}this.setIndex(f),this.setAttribute("position",new Jt(m,3)),this.setAttribute("normal",new Jt(x,3)),this.setAttribute("uv",new Jt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.widthSegments,t.heightSegments)}};var va=class s extends de{constructor(t=1,e=32,n=16,i=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let l=Math.min(a+o,Math.PI),c=0,h=[],u=new I,d=new I,f=[],m=[],x=[],g=[];for(let p=0;p<=n;p++){let y=[],w=p/n,b=a+w*o,E=t*Math.cos(b),M=Math.sqrt(t*t-E*E),_=0;p===0&&a===0?_=.5/e:p===n&&l===Math.PI&&(_=-.5/e);for(let v=0;v<=e;v++){let R=v/e,A=i+R*r;u.x=-M*Math.cos(A),u.y=E,u.z=M*Math.sin(A),m.push(u.x,u.y,u.z),d.copy(u).normalize(),x.push(d.x,d.y,d.z),g.push(R+_,1-w),y.push(c++)}h.push(y)}for(let p=0;p<n;p++)for(let y=0;y<e;y++){let w=h[p][y+1],b=h[p][y],E=h[p+1][y],M=h[p+1][y+1];(p!==0||a>0)&&f.push(w,b,M),(p!==n-1||l<Math.PI)&&f.push(b,E,M)}this.setIndex(f),this.setAttribute("position",new Jt(m,3)),this.setAttribute("normal",new Jt(x,3)),this.setAttribute("uv",new Jt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var Ma=class s extends de{constructor(t=new ya(new I(-1,-1,0),new I(-1,1,0),new I(1,1,0)),e=64,n=1,i=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:n,radialSegments:i,closed:r};let a=t.computeFrenetFrames(e,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new I,l=new I,c=new yt,h=new I,u=[],d=[],f=[],m=[];x(),this.setIndex(m),this.setAttribute("position",new Jt(u,3)),this.setAttribute("normal",new Jt(d,3)),this.setAttribute("uv",new Jt(f,2));function x(){for(let w=0;w<e;w++)g(w);g(r===!1?e:0),y(),p()}function g(w){h=t.getPointAt(w/e,h);let b=a.normals[w],E=a.binormals[w];for(let M=0;M<=i;M++){let _=M/i*Math.PI*2,v=Math.sin(_),R=-Math.cos(_);l.x=R*b.x+v*E.x,l.y=R*b.y+v*E.y,l.z=R*b.z+v*E.z,l.normalize(),d.push(l.x,l.y,l.z),o.x=h.x+n*l.x,o.y=h.y+n*l.y,o.z=h.z+n*l.z,u.push(o.x,o.y,o.z)}}function p(){for(let w=1;w<=e;w++)for(let b=1;b<=i;b++){let E=(i+1)*(w-1)+(b-1),M=(i+1)*w+(b-1),_=(i+1)*w+b,v=(i+1)*(w-1)+b;m.push(E,M,v),m.push(M,_,v)}}function y(){for(let w=0;w<=e;w++)for(let b=0;b<=i;b++)c.x=w/e,c.y=b/i,f.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this.tangents=t.tangents,this.normals=t.normals,this.binormals=t.binormals,this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new s(new em[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};function bs(s){let t={};for(let e in s){t[e]={};for(let n in s[e]){let i=s[e][n];if(S0(i))i.isRenderTargetTexture?(Ut("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone();else if(Array.isArray(i))if(S0(i[0])){let r=[];for(let a=0,o=i.length;a<o;a++)r[a]=i[a].clone();t[e][n]=r}else t[e][n]=i.slice();else t[e][n]=i}}return t}function dn(s){let t={};for(let e=0;e<s.length;e++){let n=bs(s[e]);for(let i in n)t[i]=n[i]}return t}function S0(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function nm(s){let t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function Qh(s){let t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:se.workingColorSpace}var jl={clone:bs,merge:dn},im=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,sm=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,_n=class extends $n{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=im,this.fragmentShader=sm,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=bs(t.uniforms),this.uniformsGroups=nm(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let i in this.uniforms){let a=this.uniforms[i].value;a&&a.isTexture?e.uniforms[i]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[i]={type:"m4",value:a.toArray()}:e.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let i=t.uniforms[n];switch(this.uniforms[n]={},i.type){case"t":this.uniforms[n].value=e[i.value]||null;break;case"c":this.uniforms[n].value=new It().setHex(i.value);break;case"v2":this.uniforms[n].value=new yt().fromArray(i.value);break;case"v3":this.uniforms[n].value=new I().fromArray(i.value);break;case"v4":this.uniforms[n].value=new ae().fromArray(i.value);break;case"m3":this.uniforms[n].value=new Xt().fromArray(i.value);break;case"m4":this.uniforms[n].value=new zt().fromArray(i.value);break;default:this.uniforms[n].value=i.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},jo=class extends _n{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},_e=class extends $n{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new It(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new It(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ba,this.normalScale=new yt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new zn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};var ba=class extends $n{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new It(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new It(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Ba,this.normalScale=new yt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new zn,this.combine=dl,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},Qo=class extends $n{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=id,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},tl=class extends $n{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function qs(s,t){return!s||s.constructor===t?s:typeof t.BYTES_PER_ELEMENT=="number"?new t(s):Array.prototype.slice.call(s)}function To(s){return s!==void 0&&s.inTangents!==void 0&&s.outTangents!==void 0}var Wi=class{constructor(t,e,n,i){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,i=e[n],r=e[n-1];t:{e:{let a;n:{i:if(!(t<i)){for(let o=n+2;;){if(i===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=i,i=e[++n],t<i)break e}a=e.length;break n}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(i=r,r=e[--n-1],t>=r)break e}a=n,n=0;break n}break t}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(i=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,i)}return this.interpolate_(n,r,t,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=t*i;for(let a=0;a!==i;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},el=class extends Wi{constructor(t,e,n,i){super(t,e,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:_h,endingEnd:_h}}intervalChanged_(t,e,n){let i=this.parameterPositions,r=t-2,a=t+1,o=i[r],l=i[a];if(o===void 0)switch(this.getSettings_().endingStart){case xh:r=t,o=2*e-n;break;case yh:r=i.length-2,o=e+i[r]-i[r+1];break;default:r=t,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case xh:a=t,l=2*n-e;break;case yh:a=1,l=n+i[1]-i[0];break;default:a=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,m=(n-e)/(i-e),x=m*m,g=x*m,p=-d*g+2*d*x-d*m,y=(1+d)*g+(-1.5-2*d)*x+(-.5+d)*m+1,w=(-1-f)*g+(1.5+f)*x+.5*m,b=f*g-f*x;for(let E=0;E!==o;++E)r[E]=p*a[h+E]+y*a[c+E]+w*a[l+E]+b*a[u+E];return r}},nl=class extends Wi{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(n-e)/(i-e),u=1-h;for(let d=0;d!==o;++d)r[d]=a[c+d]*u+a[l+d]*h;return r}},il=class extends Wi{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t){return this.copySampleValue_(t-1)}},sl=class extends Wi{interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this.inTangents,u=this.outTangents;if(!h||!u){let m=(n-e)/(i-e),x=1-m;for(let g=0;g!==o;++g)r[g]=a[c+g]*x+a[l+g]*m;return r}let d=o*2,f=t-1;for(let m=0;m!==o;++m){let x=a[c+m],g=a[l+m],p=f*d+m*2,y=u[p],w=u[p+1],b=t*d+m*2,E=h[b],M=h[b+1],_=am(n,e,y,E,i);r[m]=_d(_,x,w,M,g)}return r}};function _d(s,t,e,n,i){let r=1-s;return r*r*r*t+3*r*r*s*e+3*r*s*s*n+s*s*s*i}function rm(s,t,e,n,i){let r=1-s;return 3*r*r*(e-t)+6*r*s*(n-e)+3*s*s*(i-n)}function am(s,t,e,n,i){let r=(s-t)/(i-t);for(let a=0;a<8;a++){let o=_d(r,t,e,n,i)-s;if(Math.abs(o)<1e-10)break;let l=rm(r,t,e,n,i);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var Pn=class{constructor(t,e,n,i){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=qs(e,this.TimeBufferType),this.values=qs(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:qs(t.times,Array),values:qs(t.values,Array)};let i=t.getInterpolation();i!==t.DefaultInterpolation&&(n.interpolation=i),To(t.settings)&&(n.settings={inTangents:qs(t.settings.inTangents,Array),outTangents:qs(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new il(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new nl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new el(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new sl(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Qr:e=this.InterpolantFactoryMethodDiscrete;break;case ko:e=this.InterpolantFactoryMethodLinear;break;case Io:e=this.InterpolantFactoryMethodSmooth;break;case gh:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Ut("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Qr;case this.InterpolantFactoryMethodLinear:return ko;case this.InterpolantFactoryMethodSmooth:return Io;case this.InterpolantFactoryMethodBezier:return gh}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]+=t;To(this.settings)&&(E0(this.settings.inTangents,t),E0(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]*=t;To(this.settings)&&(T0(this.settings.inTangents,t),T0(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,i=n.length,r=0,a=i-1;for(;r!==i&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==i){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Ht("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,i=this.values,r=n.length;r===0&&(Ht("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){Ht("KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){Ht("KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(i!==void 0&&up(i))for(let o=0,l=i.length;o!==l;++o){let c=i[o];if(isNaN(c)){Ht("KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===Io,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],h=t[o+1];if(c!==h&&(o!==1||c!==t[0]))if(i)l=!0;else{let u=o*n,d=u-n,f=u+n;for(let m=0;m!==n;++m){let x=e[u+m];if(x!==e[d+m]||x!==e[f+m]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let u=o*n,d=a*n;for(let f=0;f!==n;++f)e[d+f]=e[u+f]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,i=new n(this.name,t,e);return i.createInterpolant=this.createInterpolant,To(this.settings)&&(i.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),i}};function E0(s,t){for(let e=0,n=s.length;e!==n;e+=2)s[e]+=t}function T0(s,t){for(let e=0,n=s.length;e!==n;e+=2)s[e]*=t}Pn.prototype.ValueTypeName="";Pn.prototype.TimeBufferType=Float32Array;Pn.prototype.ValueBufferType=Float32Array;Pn.prototype.DefaultInterpolation=ko;var Xi=class extends Pn{constructor(t,e,n){super(t,e,n)}};Xi.prototype.ValueTypeName="bool";Xi.prototype.ValueBufferType=Array;Xi.prototype.DefaultInterpolation=Qr;Xi.prototype.InterpolantFactoryMethodLinear=void 0;Xi.prototype.InterpolantFactoryMethodSmooth=void 0;var rl=class extends Pn{constructor(t,e,n,i){super(t,e,n,i)}};rl.prototype.ValueTypeName="color";var al=class extends Pn{constructor(t,e,n,i){super(t,e,n,i)}};al.prototype.ValueTypeName="number";var ol=class extends Wi{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-e)/(i-e),c=t*o;for(let h=c+o;c!==h;c+=4)ue.slerpFlat(r,0,a,c-o,a,c,l);return r}},wa=class extends Pn{constructor(t,e,n,i){super(t,e,n,i)}InterpolantFactoryMethodLinear(t){return new ol(this.times,this.values,this.getValueSize(),t)}};wa.prototype.ValueTypeName="quaternion";wa.prototype.InterpolantFactoryMethodSmooth=void 0;var qi=class extends Pn{constructor(t,e,n){super(t,e,n)}};qi.prototype.ValueTypeName="string";qi.prototype.ValueBufferType=Array;qi.prototype.DefaultInterpolation=Qr;qi.prototype.InterpolantFactoryMethodLinear=void 0;qi.prototype.InterpolantFactoryMethodSmooth=void 0;var ll=class extends Pn{constructor(t,e,n,i){super(t,e,n,i)}};ll.prototype.ValueTypeName="vector";var zi={enabled:!1,files:{},add:function(s,t){this.enabled!==!1&&(A0(s)||(this.files[s]=t))},get:function(s){if(this.enabled!==!1&&!A0(s))return this.files[s]},remove:function(s){delete this.files[s]},clear:function(){this.files={}}};function A0(s){try{let t=s.slice(s.indexOf(":")+1);return new URL(t).protocol==="blob:"}catch{return!1}}var hr=class{constructor(t,e,n){let i=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(h){o++,r===!1&&i.onStart!==void 0&&i.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,i.onProgress!==void 0&&i.onProgress(h,a,o),a===o&&(r=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let f=c[u],m=c[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return m}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},xd=new hr,ps=class{constructor(t){this.manager=t!==void 0?t:xd,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(i,r){n.load(t,i,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};ps.DEFAULT_MATERIAL_NAME="__DEFAULT";var Ys=new WeakMap,cl=class extends ps{constructor(t){super(t)}load(t,e,n,i){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,a=zi.get(`image:${t}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(t),setTimeout(function(){e&&e(a),r.manager.itemEnd(t)},0);else{let u=Ys.get(a);u===void 0&&(u=[],Ys.set(a,u)),u.push({onLoad:e,onError:i})}return a}let o=tr("img");function l(){h(),e&&e(this);let u=Ys.get(this)||[];for(let d=0;d<u.length;d++){let f=u[d];f.onLoad&&f.onLoad(this)}Ys.delete(this),r.manager.itemEnd(t)}function c(u){h(),i&&i(u),zi.remove(`image:${t}`);let d=Ys.get(this)||[];for(let f=0;f<d.length;f++){let m=d[f];m.onError&&m.onError(u)}Ys.delete(this),r.manager.itemError(t),r.manager.itemEnd(t)}function h(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),zi.add(`image:${t}`,o),r.manager.itemStart(t),o.fetchPriority=this.priority,o.src=t,o}};var ur=class extends ps{constructor(t){super(t)}load(t,e,n,i){let r=new Ke,a=new cl(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(t,function(o){r.image=o,r.needsUpdate=!0,e!==void 0&&e(r)},n,i),r}},Sa=class extends ke{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new It(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}};var fh=new zt,R0=new I,C0=new I,Ea=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new yt(512,512),this.mapType=bn,this.map=null,this.mapPass=null,this.matrix=new zt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new hi,this._frameExtents=new yt(1,1),this._viewportCount=1,this._viewports=[new ae(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;R0.setFromMatrixPosition(t.matrixWorld),e.position.copy(R0),C0.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(C0),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,i){fh.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(fh,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,a=i?i.z/r.x:1,o=i?i.w/r.y:1,l=i?i.x/r.x:0,c=i?i.y/r.y:0;t.coordinateSystem===Qs||t.reversedDepth?e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),e.multiply(fh)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this.filterNode=t.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.autoUpdate=this.autoUpdate,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},Ao=new I,Ro=new ue,si=new I,Ta=class extends ke{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new zt,this.projectionMatrix=new zt,this.projectionMatrixInverse=new zt,this.coordinateSystem=kn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(Ao,Ro,si),si.x===1&&si.y===1&&si.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ao,Ro,si.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){let i=super.updateWorldMatrix(t,e,n);return this.matrixWorld.decompose(Ao,Ro,si),si.x===1&&si.y===1&&si.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ao,Ro,si.set(1,1,1)).invert(),i}clone(){return new this.constructor().copy(this)}},ki=new I,I0=new yt,P0=new yt,hn=class extends Ta{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=fs*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Jr*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return fs*2*Math.atan(Math.tan(Jr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){ki.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(ki.x,ki.y).multiplyScalar(-t/ki.z),ki.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(ki.x,ki.y).multiplyScalar(-t/ki.z)}getViewSize(t,e){return this.getViewBounds(t,I0,P0),e.subVectors(P0,I0)}setViewOffset(t,e,n,i,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Jr*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,r=-.5*i,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*i/l,e-=a.offsetY*n/c,i*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},Mh=class extends Ea{constructor(){super(new hn(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(t){let e=this.camera,n=fs*2*t.angle*this.focus,i=this.mapSize.width/this.mapSize.height*this.aspect,r=t.distance||e.far;(n!==e.fov||i!==e.aspect||r!==e.far)&&(e.fov=n,e.aspect=i,e.far=r,e.updateProjectionMatrix()),super.updateMatrices(t)}copy(t){return super.copy(t),this.focus=t.focus,this.aspect=t.aspect,this}toJSON(){let t=super.toJSON();return t.focus=this.focus,t.aspect=this.aspect,t}},Aa=class extends Sa{constructor(t,e,n=0,i=Math.PI/3,r=0,a=2){super(t,e),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(ke.DEFAULT_UP),this.updateMatrix(),this.target=new ke,this.distance=n,this.angle=i,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new Mh}get power(){return this.intensity*Math.PI}set power(t){this.intensity=t/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.angle=t.angle,this.penumbra=t.penumbra,this.decay=t.decay,this.target=t.target.clone(),this.map=t.map,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.angle=this.angle,e.object.decay=this.decay,e.object.penumbra=this.penumbra,e.object.target=this.target.uuid,this.map&&this.map.isTexture&&(e.object.map=this.map.toJSON(t).uuid),e.object.shadow=this.shadow.toJSON(),e}};var ms=class extends Ta{constructor(t=-1,e=1,n=1,i=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,r=n-t,a=n+t,o=i+e,l=i-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},bh=class extends Ea{constructor(){super(new ms(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},dr=class extends Sa{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(ke.DEFAULT_UP),this.updateMatrix(),this.target=new ke,this.shadow=new bh}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var ph=new WeakMap,Ra=class extends ps{constructor(t){super(t),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&Ut("ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&Ut("ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(t){return this.options=t,this}load(t,e,n,i){t===void 0&&(t=""),this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,a=zi.get(`image-bitmap:${t}`);if(a!==void 0){if(r.manager.itemStart(t),a.then){a.then(c=>{ph.has(a)===!0?(i&&i(ph.get(a)),r.manager.itemError(t),r.manager.itemEnd(t)):(e&&e(c),r.manager.itemEnd(t))});return}setTimeout(function(){e&&e(a),r.manager.itemEnd(t)},0);return}let o={};o.credentials=this.withCredentials||this.crossOrigin!=="anonymous"?"include":"same-origin",o.headers=this.requestHeader,o.priority=this.priority,o.cache=this.cache,o.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let l=fetch(t,o).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign({},r.options,{colorSpaceConversion:"none"}))}).then(function(c){return zi.add(`image-bitmap:${t}`,c),e&&e(c),r.manager.itemEnd(t),c}).catch(function(c){i&&i(c),ph.set(l,c),zi.remove(`image-bitmap:${t}`),r.manager.itemError(t),r.manager.itemEnd(t)});zi.add(`image-bitmap:${t}`,l),r.manager.itemStart(t)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var Zs=-90,Js=1,fr=class extends ke{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let i=new hn(Zs,Js,t,e);i.layers=this.layers,this.add(i);let r=new hn(Zs,Js,t,e);r.layers=this.layers,this.add(r);let a=new hn(Zs,Js,t,e);a.layers=this.layers,this.add(a);let o=new hn(Zs,Js,t,e);o.layers=this.layers,this.add(o);let l=new hn(Zs,Js,t,e);l.layers=this.layers,this.add(l);let c=new hn(Zs,Js,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,i,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===kn)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Qs)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;let x=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let g=!1;t.isWebGLRenderer===!0?g=t.state.buffers.depth.getReversed():g=t.reversedDepthBuffer,t.setRenderTarget(n,0,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,2,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,3,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,4,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.mipmapsAutoUpdate=x,t.setRenderTarget(n,5,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(u,d,f),t.xr.enabled=m,n.texture.needsPMREMUpdate=!0}},hl=class extends hn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}};var tu="\\[\\]\\.:\\/",om=new RegExp("["+tu+"]","g"),eu="[^"+tu+"]",lm="[^"+tu.replace("\\.","")+"]",cm=/((?:WC+[\/:])*)/.source.replace("WC",eu),hm=/(WCOD+)?/.source.replace("WCOD",lm),um=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",eu),dm=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",eu),fm=new RegExp("^"+cm+hm+um+dm+"$"),pm=["material","materials","bones","map"],Co=["__proto__","constructor","prototype"],wh=class{constructor(t,e,n){let i=n||Pe.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,i)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,r=n.length;i!==r;++i)n[i].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},Pe=class s{constructor(t,e,n){this.path=e,this.parsedPath=n||s.parseTrackName(e),this.node=s.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new s.Composite(t,e,n):new s(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(om,"")}static parseTrackName(t){let e=fm.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let r=n.nodeName.substring(i+1);pm.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=n(o.children);if(l)return l}return null},i=n(t.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)t[e++]=n[i]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,i=e.propertyName,r=e.propertyIndex;if(t||(t=s.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Ut("PropertyBinding: No target node found for track: "+this.path+".");return}if(Co.includes(n)||Co.includes(e.objectIndex)||Co.includes(i)||Co.includes(r)){Ht("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){Ht("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Ht("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Ht("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Ht("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Ht("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){Ht("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){Ht("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[i];if(a===void 0){let c=e.nodeName;Ht("PropertyBinding: Trying to update property for track: "+c+"."+i+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(i==="morphTargetInfluences"){if(!t.geometry){Ht("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Ht("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}if(a[r]===void 0){Ht("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",t);return}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=i;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Pe.Composite=wh;Pe.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Pe.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Pe.prototype.GetterByBindingType=[Pe.prototype._getValue_direct,Pe.prototype._getValue_array,Pe.prototype._getValue_arrayElement,Pe.prototype._getValue_toArray];Pe.prototype.SetterByBindingTypeAndVersioning=[[Pe.prototype._setValue_direct,Pe.prototype._setValue_direct_setNeedsUpdate,Pe.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Pe.prototype._setValue_array,Pe.prototype._setValue_array_setNeedsUpdate,Pe.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Pe.prototype._setValue_arrayElement,Pe.prototype._setValue_arrayElement_setNeedsUpdate,Pe.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Pe.prototype._setValue_fromArray,Pe.prototype._setValue_fromArray_setNeedsUpdate,Pe.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Iv=new Float32Array(1);var ou=class ou{constructor(t,e,n,i){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,i)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,i){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=i,this}};ou.prototype.isMatrix2=!0;var Sh=ou;var Ti=mm();function mm(){let s=new ArrayBuffer(4),t=new Float32Array(s),e=new Uint32Array(s),n=new Uint32Array(512),i=new Uint32Array(512);for(let l=0;l<256;++l){let c=l-127;c<-27?(n[l]=0,n[l|256]=32768,i[l]=24,i[l|256]=24):c<-14?(n[l]=1024>>-c-14,n[l|256]=1024>>-c-14|32768,i[l]=-c-1,i[l|256]=-c-1):c<=15?(n[l]=c+15<<10,n[l|256]=c+15<<10|32768,i[l]=13,i[l|256]=13):c<128?(n[l]=31744,n[l|256]=64512,i[l]=24,i[l|256]=24):(n[l]=31744,n[l|256]=64512,i[l]=13,i[l|256]=13)}let r=new Uint32Array(2048),a=new Uint32Array(64),o=new Uint32Array(64);for(let l=1;l<1024;++l){let c=l<<13,h=0;for(;(c&8388608)===0;)c<<=1,h-=8388608;c&=-8388609,h+=947912704,r[l]=c|h}for(let l=1024;l<2048;++l)r[l]=939524096+(l-1024<<13);for(let l=1;l<31;++l)a[l]=l<<23;a[31]=1199570944,a[32]=2147483648;for(let l=33;l<63;++l)a[l]=2147483648+(l-32<<23);a[63]=3347054592;for(let l=1;l<64;++l)l!==32&&(o[l]=1024);return{floatView:t,uint32View:e,baseTable:n,shiftTable:i,mantissaTable:r,exponentTable:a,offsetTable:o}}function gm(s){Math.abs(s)>65504&&Ut("DataUtils.toHalfFloat(): Value out of range."),s=Zt(s,-65504,65504),Ti.floatView[0]=s;let t=Ti.uint32View[0],e=t>>23&511;return Ti.baseTable[e]+((t&8388607)>>Ti.shiftTable[e])}function _m(s){let t=s>>10;return Ti.uint32View[0]=Ti.mantissaTable[Ti.offsetTable[t]+(s&1023)]+Ti.exponentTable[t],Ti.floatView[0]}var pr=class{static toHalfFloat(t){return gm(t)}static fromHalfFloat(t){return _m(t)}};function nu(s,t,e,n){let i=xm(n);switch(e){case Vh:return s*t;case _l:return s*t/i.components*i.byteLength;case xl:return s*t/i.components*i.byteLength;case Zi:return s*t*2/i.components*i.byteLength;case yl:return s*t*2/i.components*i.byteLength;case Gh:return s*t*3/i.components*i.byteLength;case Sn:return s*t*4/i.components*i.byteLength;case vl:return s*t*4/i.components*i.byteLength;case La:case Da:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Na:case Ua:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case bl:case Sl:return Math.max(s,16)*Math.max(t,8)/4;case Ml:case wl:return Math.max(s,8)*Math.max(t,8)/2;case El:case Tl:case Rl:case Cl:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Al:case Fa:case Il:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Pl:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Ll:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case Dl:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case Nl:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case Ul:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case Fl:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case Ol:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case Bl:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case kl:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case zl:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case Hl:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case Vl:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case Gl:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case Wl:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case Xl:case ql:case Yl:return Math.ceil(s/4)*Math.ceil(t/4)*16;case Zl:case Jl:return Math.ceil(s/4)*Math.ceil(t/4)*8;case Oa:case $l:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function xm(s){switch(s){case bn:case Bh:return{byteLength:1,components:1};case _r:case kh:case xn:return{byteLength:2,components:1};case ml:case gl:return{byteLength:2,components:4};case jn:case pl:case wn:return{byteLength:4,components:1};case zh:case Hh:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?Ut("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function zd(){let s=null,t=!1,e=null,n=null;function i(r,a){n=s.requestAnimationFrame(i),e(r,a)}return{start:function(){t!==!0&&e!==null&&s!==null&&(n=s.requestAnimationFrame(i),t=!0)},stop:function(){s!==null&&s.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function vm(s){let t=new WeakMap;function e(l,c){let h=l.array,u=l.usage,d=h.byteLength,f=s.createBuffer();s.bindBuffer(c,f),s.bufferData(c,h,u),l.onUploadCallback();let m;if(h instanceof Float32Array)m=s.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)m=s.HALF_FLOAT;else if(h instanceof Uint16Array)m=s.UNSIGNED_SHORT;else if(h instanceof Int16Array)m=s.SHORT;else if(h instanceof Uint32Array)m=s.UNSIGNED_INT;else if(h instanceof Int32Array)m=s.INT;else if(h instanceof Int8Array)m=s.BYTE;else if(h instanceof Uint8Array)m=s.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)m=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:f,type:m,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:d}}function n(l,c,h){let u=c.array,d=c.updateRanges;if(s.bindBuffer(h,l),d.length===0)s.bufferSubData(h,0,u);else{d.sort(i);let f=0;for(let m=1;m<d.length;m++){let x=d[f],g=d[m];g.start<=x.start+x.count+1?x.count=Math.max(x.count,g.start+g.count-x.start):(++f,d[f]=g)}d.length=f+1;for(let m=0,x=d.length;m<x;m++){let g=d[m];s.bufferSubData(h,g.start*u.BYTES_PER_ELEMENT,u,g.start,g.count)}c.clearUpdateRanges()}c.onUploadCallback()}function i(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),t.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);let c=t.get(l);c&&(s.deleteBuffer(c.buffer),t.delete(l))}function o(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let u=t.get(l);(!u||u.version<l.version)&&t.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let h=t.get(l);if(h===void 0)t.set(l,e(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,l,c),h.version=l.version}}return{get:r,remove:a,update:o}}var Mm=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,bm=`#ifdef USE_ALPHAHASH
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
#endif`,wm=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Sm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Em=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Tm=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Am=`#ifdef USE_AOMAP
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
#endif`,Rm=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Cm=`#ifdef USE_BATCHING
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
#endif`,Im=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Pm=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Lm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Dm=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Nm=`#ifdef USE_IRIDESCENCE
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
#endif`,Um=`#ifdef USE_BUMPMAP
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
#endif`,Fm=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Om=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Bm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,km=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,zm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Hm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Vm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Gm=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,Wm=`#define PI 3.141592653589793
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
} // validated`,Xm=`vec3 transformedNormal = objectNormal;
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
#endif`,qm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Ym=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Zm=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Jm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,$m="gl_FragColor = linearToOutputTexel( gl_FragColor );",Km=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,jm=`#ifdef USE_ENVMAP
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
#endif`,Qm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,tg=`#ifdef USE_ENVMAP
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
#endif`,eg=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,ng=`#ifdef USE_ENVMAP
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
#endif`,ig=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,sg=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,rg=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,ag=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,og=`#ifdef USE_GRADIENTMAP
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
}`,lg=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,cg=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,hg=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,ug=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,dg=`#ifdef USE_ANISOTROPY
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
#endif`,fg=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,pg=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,mg=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,gg=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,_g=`PhysicalMaterial material;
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
#endif`,xg=`uniform sampler2D dfgLUT;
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
}`,yg=`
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
#endif`,vg=`#if defined( RE_IndirectDiffuse )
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
#endif`,Mg=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,bg=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,wg=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Sg=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Eg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Tg=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Ag=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Rg=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Cg=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Ig=`#if defined( USE_POINTS_UV )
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
#endif`,Pg=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Lg=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Dg=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Ng=`#if defined( USE_MORPHCOLORS )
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
#endif`,Ug=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Fg=`#ifdef USE_MORPHTARGETS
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
#endif`,Og=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Bg=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,kg=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,zg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Hg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Vg=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Gg=`#ifdef USE_NORMALMAP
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
#endif`,Wg=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Xg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,qg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Yg=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Zg=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Jg=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,$g=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Kg=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,jg=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Qg=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,t1=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,e1=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,n1=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,i1=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,s1=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,r1=`float getShadowMask() {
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
}`,a1=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,o1=`#ifdef USE_SKINNING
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
#endif`,l1=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,c1=`#ifdef USE_SKINNING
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
#endif`,h1=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,u1=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,d1=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,f1=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,p1=`#ifdef USE_TRANSMISSION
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
#endif`,m1=`#ifdef USE_TRANSMISSION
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
#endif`,g1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,_1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,x1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,y1=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,v1=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,M1=`uniform sampler2D t2D;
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
}`,b1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,w1=`uniform float backgroundBlurriness;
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
}`,S1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,E1=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,T1=`#include <common>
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
}`,A1=`#if DEPTH_PACKING == 3200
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
}`,R1=`#define DISTANCE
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
}`,C1=`#define DISTANCE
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
}`,I1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,P1=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,L1=`uniform float scale;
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
}`,D1=`uniform vec3 diffuse;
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
}`,N1=`#include <common>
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
}`,U1=`uniform vec3 diffuse;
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
}`,F1=`#define LAMBERT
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
}`,O1=`#define LAMBERT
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
}`,B1=`#define MATCAP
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
}`,k1=`#define MATCAP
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
}`,z1=`#define NORMAL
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
}`,H1=`#define NORMAL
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
}`,V1=`#define PHONG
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
}`,G1=`#define PHONG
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
}`,W1=`#define STANDARD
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
}`,X1=`#define STANDARD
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
}`,q1=`#define TOON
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
}`,Y1=`#define TOON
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
}`,Z1=`uniform float size;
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
}`,J1=`uniform vec3 diffuse;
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
}`,$1=`#include <common>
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
}`,K1=`uniform vec3 color;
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
}`,j1=`uniform float rotation;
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
}`,Q1=`uniform vec3 diffuse;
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
}`,Vt={alphahash_fragment:Mm,alphahash_pars_fragment:bm,alphamap_fragment:wm,alphamap_pars_fragment:Sm,alphatest_fragment:Em,alphatest_pars_fragment:Tm,aomap_fragment:Am,aomap_pars_fragment:Rm,batching_pars_vertex:Cm,batching_vertex:Im,begin_vertex:Pm,beginnormal_vertex:Lm,bsdfs:Dm,iridescence_fragment:Nm,bumpmap_pars_fragment:Um,clipping_planes_fragment:Fm,clipping_planes_pars_fragment:Om,clipping_planes_pars_vertex:Bm,clipping_planes_vertex:km,color_fragment:zm,color_pars_fragment:Hm,color_pars_vertex:Vm,color_vertex:Gm,common:Wm,defaultnormal_vertex:Xm,displacementmap_pars_vertex:qm,displacementmap_vertex:Ym,emissivemap_fragment:Zm,emissivemap_pars_fragment:Jm,colorspace_fragment:$m,colorspace_pars_fragment:Km,envmap_fragment:jm,envmap_common_pars_fragment:Qm,envmap_pars_fragment:tg,envmap_pars_vertex:eg,envmap_physical_pars_fragment:dg,envmap_vertex:ng,fog_vertex:ig,fog_pars_vertex:sg,fog_fragment:rg,fog_pars_fragment:ag,gradientmap_pars_fragment:og,lightmap_pars_fragment:lg,lights_lambert_fragment:cg,lights_lambert_pars_fragment:hg,lights_pars_begin:ug,lights_toon_fragment:fg,lights_toon_pars_fragment:pg,lights_phong_fragment:mg,lights_phong_pars_fragment:gg,lights_physical_fragment:_g,lights_physical_pars_fragment:xg,lights_fragment_begin:yg,lights_fragment_maps:vg,lights_fragment_end:Mg,lightprobes_pars_fragment:bg,logdepthbuf_fragment:wg,logdepthbuf_pars_fragment:Sg,logdepthbuf_pars_vertex:Eg,logdepthbuf_vertex:Tg,map_fragment:Ag,map_pars_fragment:Rg,map_particle_fragment:Cg,map_particle_pars_fragment:Ig,metalnessmap_fragment:Pg,metalnessmap_pars_fragment:Lg,morphinstance_vertex:Dg,morphcolor_vertex:Ng,morphnormal_vertex:Ug,morphtarget_pars_vertex:Fg,morphtarget_vertex:Og,normal_fragment_begin:Bg,normal_fragment_maps:kg,normal_pars_fragment:zg,normal_pars_vertex:Hg,normal_vertex:Vg,normalmap_pars_fragment:Gg,clearcoat_normal_fragment_begin:Wg,clearcoat_normal_fragment_maps:Xg,clearcoat_pars_fragment:qg,iridescence_pars_fragment:Yg,opaque_fragment:Zg,packing:Jg,premultiplied_alpha_fragment:$g,project_vertex:Kg,dithering_fragment:jg,dithering_pars_fragment:Qg,roughnessmap_fragment:t1,roughnessmap_pars_fragment:e1,shadowmap_pars_fragment:n1,shadowmap_pars_vertex:i1,shadowmap_vertex:s1,shadowmask_pars_fragment:r1,skinbase_vertex:a1,skinning_pars_vertex:o1,skinning_vertex:l1,skinnormal_vertex:c1,specularmap_fragment:h1,specularmap_pars_fragment:u1,tonemapping_fragment:d1,tonemapping_pars_fragment:f1,transmission_fragment:p1,transmission_pars_fragment:m1,uv_pars_fragment:g1,uv_pars_vertex:_1,uv_vertex:x1,worldpos_vertex:y1,background_vert:v1,background_frag:M1,backgroundCube_vert:b1,backgroundCube_frag:w1,cube_vert:S1,cube_frag:E1,depth_vert:T1,depth_frag:A1,distance_vert:R1,distance_frag:C1,equirect_vert:I1,equirect_frag:P1,linedashed_vert:L1,linedashed_frag:D1,meshbasic_vert:N1,meshbasic_frag:U1,meshlambert_vert:F1,meshlambert_frag:O1,meshmatcap_vert:B1,meshmatcap_frag:k1,meshnormal_vert:z1,meshnormal_frag:H1,meshphong_vert:V1,meshphong_frag:G1,meshphysical_vert:W1,meshphysical_frag:X1,meshtoon_vert:q1,meshtoon_frag:Y1,points_vert:Z1,points_frag:J1,shadow_vert:$1,shadow_frag:K1,sprite_vert:j1,sprite_frag:Q1},Va=class extends mn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new pa(i),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},i=new Vi(5,5,5),r=new _n({name:"CubemapFromEquirect",uniforms:bs(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:nn,blending:_s});r.uniforms.tEquirect.value=e;let a=new Yt(i,r),o=e.minFilter;return e.minFilter===vs&&(e.minFilter=en),new fr(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,i=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,i);t.setRenderTarget(r)}},ec=class{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new fr(1,10,null),this._boxMesh=new Yt(new Vi(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let n;return t.mapping===Ii||t.mapping===Yi?(this._cubemapMaterial===null&&(this._cubemapMaterial=vd(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=yd(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=t,this.render(e,0,n),e}render(t,e,n){let i=this._boxMesh,r=this._cubeCamera;i.material=n,r.renderTarget=t,r.activeMipmapLevel=e;let a=t.width>>e;t.viewport.set(0,0,a,a),r.update(this._renderer,i),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=vd(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=yd(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function nc(s,t,e){return new Va(s,{minFilter:vs,generateMipmaps:t,type:xn,colorSpace:ta,depthBuffer:e})}function vr(s,t,e){return new _n({name:s,uniforms:t,vertexShader:Vt.cube_vert,fragmentShader:e,side:nn,blending:_s,depthTest:!1,depthWrite:!1})}function yd(s){return vr(s+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function vd(s){return vr(s+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var t_=256,Md=256,e_=512,hu=class{constructor(t){this._cubeMapGenerator=new ec(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,n=null){let i=e*9-1,r=(i<0?Math.max(i+1,0):Math.pow(2,i))/64,a=Math.min(Math.max(ka(6/r),16),t_),o=Math.min(2*a,Md),l=2/o,c=2/a,h=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=nc(a,!1,!1),n.texture.minFilter=en);let u=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=n_());let d=this._blurMaterial.uniforms;return d.envMap.value=u.texture,d.falloff.value=-.5/(h*h),d.level.value=Math.log2(u.width/o),d.sourceSize.value=o,d.radius.value=a>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){let e=t.image,i=t.mapping===Ii||t.mapping===Yi?e[0].width||e[0].image.width:e.width/8,r=Math.min(Math.max(ka(i),Md),e_);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=nc(r,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}};function n_(){return vr("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}var St={common:{diffuse:{value:new It(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Xt},alphaMap:{value:null},alphaMapTransform:{value:new Xt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Xt}},envmap:{envMap:{value:null},envMapRotation:{value:new Xt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Xt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Xt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Xt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Xt},normalScale:{value:new yt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Xt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Xt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Xt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Xt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new It(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new It(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Xt},alphaTest:{value:0},uvTransform:{value:new Xt}},sprite:{diffuse:{value:new It(16777215)},opacity:{value:1},center:{value:new yt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Xt},alphaMap:{value:null},alphaMapTransform:{value:new Xt},alphaTest:{value:0}}},gi={basic:{uniforms:dn([St.common,St.specularmap,St.envmap,St.aomap,St.lightmap,St.fog]),vertexShader:Vt.meshbasic_vert,fragmentShader:Vt.meshbasic_frag},lambert:{uniforms:dn([St.common,St.specularmap,St.envmap,St.aomap,St.lightmap,St.emissivemap,St.bumpmap,St.normalmap,St.displacementmap,St.fog,St.lights,{emissive:{value:new It(0)},envMapIntensity:{value:1}}]),vertexShader:Vt.meshlambert_vert,fragmentShader:Vt.meshlambert_frag},phong:{uniforms:dn([St.common,St.specularmap,St.envmap,St.aomap,St.lightmap,St.emissivemap,St.bumpmap,St.normalmap,St.displacementmap,St.fog,St.lights,{emissive:{value:new It(0)},specular:{value:new It(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Vt.meshphong_vert,fragmentShader:Vt.meshphong_frag},standard:{uniforms:dn([St.common,St.envmap,St.aomap,St.lightmap,St.emissivemap,St.bumpmap,St.normalmap,St.displacementmap,St.roughnessmap,St.metalnessmap,St.fog,St.lights,{emissive:{value:new It(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Vt.meshphysical_vert,fragmentShader:Vt.meshphysical_frag},toon:{uniforms:dn([St.common,St.aomap,St.lightmap,St.emissivemap,St.bumpmap,St.normalmap,St.displacementmap,St.gradientmap,St.fog,St.lights,{emissive:{value:new It(0)}}]),vertexShader:Vt.meshtoon_vert,fragmentShader:Vt.meshtoon_frag},matcap:{uniforms:dn([St.common,St.bumpmap,St.normalmap,St.displacementmap,St.fog,{matcap:{value:null}}]),vertexShader:Vt.meshmatcap_vert,fragmentShader:Vt.meshmatcap_frag},points:{uniforms:dn([St.points,St.fog]),vertexShader:Vt.points_vert,fragmentShader:Vt.points_frag},dashed:{uniforms:dn([St.common,St.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Vt.linedashed_vert,fragmentShader:Vt.linedashed_frag},depth:{uniforms:dn([St.common,St.displacementmap]),vertexShader:Vt.depth_vert,fragmentShader:Vt.depth_frag},normal:{uniforms:dn([St.common,St.bumpmap,St.normalmap,St.displacementmap,{opacity:{value:1}}]),vertexShader:Vt.meshnormal_vert,fragmentShader:Vt.meshnormal_frag},sprite:{uniforms:dn([St.sprite,St.fog]),vertexShader:Vt.sprite_vert,fragmentShader:Vt.sprite_frag},background:{uniforms:{uvTransform:{value:new Xt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Vt.background_vert,fragmentShader:Vt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Xt}},vertexShader:Vt.backgroundCube_vert,fragmentShader:Vt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Vt.cube_vert,fragmentShader:Vt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Vt.equirect_vert,fragmentShader:Vt.equirect_frag},distance:{uniforms:dn([St.common,St.displacementmap,{referencePosition:{value:new I},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Vt.distance_vert,fragmentShader:Vt.distance_frag},shadow:{uniforms:dn([St.lights,St.fog,{color:{value:new It(0)},opacity:{value:1}}]),vertexShader:Vt.shadow_vert,fragmentShader:Vt.shadow_frag}};gi.physical={uniforms:dn([gi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Xt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Xt},clearcoatNormalScale:{value:new yt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Xt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Xt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Xt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Xt},sheen:{value:0},sheenColor:{value:new It(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Xt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Xt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Xt},transmissionSamplerSize:{value:new yt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Xt},attenuationDistance:{value:0},attenuationColor:{value:new It(0)},specularColor:{value:new It(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Xt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Xt},anisotropyVector:{value:new yt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Xt}}]),vertexShader:Vt.meshphysical_vert,fragmentShader:Vt.meshphysical_frag};var Ql={r:0,b:0,g:0},i_=new zt,Hd=new Xt;Hd.set(-1,0,0,0,1,0,0,0,1);function s_(s,t,e,n,i,r){let a=new It(0),o=i===!0?0:1,l,c,h=null,u=0,d=null,f=new WeakMap,m=null;function x(E){let M=E.isScene===!0?E.background:null;if(M&&M.isTexture){let _=M.mapping;(_===Ii||_===Yi||_===ys||_===Pa)&&E.backgroundBlurriness>0&&M.isPMREMTexture===!1?M=g(E):M=t.get(M)}return M}function g(E){let M=E.background,_=f.get(E);_===void 0&&(_={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){_.texture.removeEventListener("dispose",_.onTextureDispose),_.texture=null,_.renderTarget.dispose(),_.renderTarget=null}},f.set(E,_));let v=E.backgroundBlurriness;if(_.texture!==M||_.version!==M.pmremVersion||_.blurriness!==v){let R=M.image;if(!(R&&(M.isCubeTexture===!0?R.length===6&&R.includes(void 0)===!1:R.height>0)))return null;m===null&&(m=new hu(s)),_.renderTarget=m.fromTexture(M,v,_.renderTarget),_.texture!==M&&(_.texture!==null&&_.texture.removeEventListener("dispose",_.onTextureDispose),M.addEventListener("dispose",_.onTextureDispose),_.texture=M),_.version=M.pmremVersion,_.blurriness=v}return _.renderTarget.texture}function p(E){let M=!1,_=x(E);_===null?w(a,o):_&&_.isColor&&(w(_,1),M=!0);let v=s.xr.getEnvironmentBlendMode();v==="additive"?e.buffers.color.setClear(0,0,0,1,r):v==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(s.autoClear||M)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function y(E,M){let _=x(M);_&&_.isCubeTexture?(c===void 0&&(c=new Yt(new Vi(1,1,1),new _n({name:"BackgroundCubeMaterial",uniforms:bs(gi.backgroundCube.uniforms),vertexShader:gi.backgroundCube.vertexShader,fragmentShader:gi.backgroundCube.fragmentShader,side:nn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(v,R,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=_,c.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(i_.makeRotationFromEuler(M.backgroundRotation)).transpose(),_.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Hd),c.material.toneMapped=se.getTransfer(_.colorSpace)!==ye,(h!==_||u!==_.version||d!==s.toneMapping)&&(c.material.needsUpdate=!0,h=_,u=_.version,d=s.toneMapping),c.layers.enableAll(),E.unshift(c,c.geometry,c.material,0,0,null)):_&&_.isTexture&&(l===void 0&&(l=new Yt(new Ci(2,2),new _n({name:"BackgroundMaterial",uniforms:bs(gi.background.uniforms),vertexShader:gi.background.vertexShader,fragmentShader:gi.background.fragmentShader,side:di,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=_,l.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,l.material.toneMapped=se.getTransfer(_.colorSpace)!==ye,_.matrixAutoUpdate===!0&&_.updateMatrix(),l.material.uniforms.uvTransform.value.copy(_.matrix),(h!==_||u!==_.version||d!==s.toneMapping)&&(l.material.needsUpdate=!0,h=_,u=_.version,d=s.toneMapping),l.layers.enableAll(),E.unshift(l,l.geometry,l.material,0,0,null))}function w(E,M){E.getRGB(Ql,Qh(s)),e.buffers.color.setClear(Ql.r,Ql.g,Ql.b,M,r)}function b(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),f=new WeakMap,m!==null&&(m.dispose(),m=null)}return{getClearColor:function(){return a},setClearColor:function(E,M=1){a.set(E),o=M,w(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(E){o=E,w(a,o)},render:p,addToRenderList:y,dispose:b}}function r_(s,t){let e=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=d(null),r=i,a=!1;function o(P,F,D,G,Y){let W=!1,z=u(P,G,D,F);r!==z&&(r=z,c(r.object)),W=f(P,G,D,Y),W&&m(P,G,D,Y),Y!==null&&t.update(Y,s.ELEMENT_ARRAY_BUFFER),(W||a)&&(a=!1,b(P,F,D,G),Y!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(Y).buffer))}function l(){return s.createVertexArray()}function c(P){return s.bindVertexArray(P)}function h(P){return s.deleteVertexArray(P)}function u(P,F,D,G){let Y=G.wireframe===!0,W=n[F.id];W===void 0&&(W={},n[F.id]=W);let z=P.isInstancedMesh===!0?P.id:0,U=W[z];U===void 0&&(U={},W[z]=U);let V=U[D.id];V===void 0&&(V={},U[D.id]=V);let j=V[Y];return j===void 0&&(j=d(l()),V[Y]=j),j}function d(P){let F=[],D=[],G=[];for(let Y=0;Y<e;Y++)F[Y]=0,D[Y]=0,G[Y]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:F,enabledAttributes:D,attributeDivisors:G,object:P,attributes:{},index:null}}function f(P,F,D,G){let Y=r.attributes,W=F.attributes,z=0,U=D.getAttributes();for(let V in U)if(U[V].location>=0){let ct=Y[V],ut=W[V];if(ut===void 0&&(V==="instanceMatrix"&&P.instanceMatrix&&(ut=P.instanceMatrix),V==="instanceColor"&&P.instanceColor&&(ut=P.instanceColor)),ct===void 0||ct.attribute!==ut||ut&&ct.data!==ut.data)return!0;z++}return r.attributesNum!==z||r.index!==G}function m(P,F,D,G){let Y={},W=F.attributes,z=0,U=D.getAttributes();for(let V in U)if(U[V].location>=0){let ct=W[V];ct===void 0&&(V==="instanceMatrix"&&P.instanceMatrix&&(ct=P.instanceMatrix),V==="instanceColor"&&P.instanceColor&&(ct=P.instanceColor));let ut={};ut.attribute=ct,ct&&ct.data&&(ut.data=ct.data),Y[V]=ut,z++}r.attributes=Y,r.attributesNum=z,r.index=G}function x(){let P=r.newAttributes;for(let F=0,D=P.length;F<D;F++)P[F]=0}function g(P){p(P,0)}function p(P,F){let D=r.newAttributes,G=r.enabledAttributes,Y=r.attributeDivisors;D[P]=1,G[P]===0&&(s.enableVertexAttribArray(P),G[P]=1),Y[P]!==F&&(s.vertexAttribDivisor(P,F),Y[P]=F)}function y(){let P=r.newAttributes,F=r.enabledAttributes;for(let D=0,G=F.length;D<G;D++)F[D]!==P[D]&&(s.disableVertexAttribArray(D),F[D]=0)}function w(P,F,D,G,Y,W,z){z===!0?s.vertexAttribIPointer(P,F,D,Y,W):s.vertexAttribPointer(P,F,D,G,Y,W)}function b(P,F,D,G){x();let Y=G.attributes,W=D.getAttributes(),z=F.defaultAttributeValues;for(let U in W){let V=W[U];if(V.location>=0){let j=Y[U];if(j===void 0&&(U==="instanceMatrix"&&P.instanceMatrix&&(j=P.instanceMatrix),U==="instanceColor"&&P.instanceColor&&(j=P.instanceColor)),j!==void 0){let ct=j.normalized,ut=j.itemSize,O=t.get(j);if(O===void 0)continue;let N=O.buffer,Q=O.type,nt=O.bytesPerElement,mt=Q===s.INT||Q===s.UNSIGNED_INT||j.gpuType===pl;if(j.isInterleavedBufferAttribute){let at=j.data,Rt=at.isInterleavedBuffer===!0?at.stride:at.itemSize,te=j.offset;if(at.isInstancedInterleavedBuffer||at.isInstancedBufferAttribute){for(let Ct=0;Ct<V.locationSize;Ct++)p(V.location+Ct,at.meshPerAttribute);P.isInstancedMesh!==!0&&G._maxInstanceCount===void 0&&(G._maxInstanceCount=at.meshPerAttribute*at.count)}else for(let Ct=0;Ct<V.locationSize;Ct++)g(V.location+Ct);s.bindBuffer(s.ARRAY_BUFFER,N);for(let Ct=0;Ct<V.locationSize;Ct++)w(V.location+Ct,ut/V.locationSize,Q,ct,Rt*nt,(te+ut/V.locationSize*Ct)*nt,mt)}else{if(j.isInstancedBufferAttribute){for(let at=0;at<V.locationSize;at++)p(V.location+at,j.meshPerAttribute);P.isInstancedMesh!==!0&&G._maxInstanceCount===void 0&&(G._maxInstanceCount=j.meshPerAttribute*j.count)}else for(let at=0;at<V.locationSize;at++)g(V.location+at);s.bindBuffer(s.ARRAY_BUFFER,N);for(let at=0;at<V.locationSize;at++)w(V.location+at,ut/V.locationSize,Q,ct,ut*nt,ut/V.locationSize*at*nt,mt)}}else if(z!==void 0){let ct=z[U];if(ct!==void 0)switch(ct.length){case 2:s.vertexAttrib2fv(V.location,ct);break;case 3:s.vertexAttrib3fv(V.location,ct);break;case 4:s.vertexAttrib4fv(V.location,ct);break;default:s.vertexAttrib1fv(V.location,ct)}}}}y()}function E(){R();for(let P in n){let F=n[P];for(let D in F){let G=F[D];for(let Y in G){let W=G[Y];for(let z in W)h(W[z].object),delete W[z];delete G[Y]}}delete n[P]}}function M(P){if(n[P.id]===void 0)return;let F=n[P.id];for(let D in F){let G=F[D];for(let Y in G){let W=G[Y];for(let z in W)h(W[z].object),delete W[z];delete G[Y]}}delete n[P.id]}function _(P){for(let F in n){let D=n[F];for(let G in D){let Y=D[G];if(Y[P.id]===void 0)continue;let W=Y[P.id];for(let z in W)h(W[z].object),delete W[z];delete Y[P.id]}}}function v(P){for(let F in n){let D=n[F],G=P.isInstancedMesh===!0?P.id:0,Y=D[G];if(Y!==void 0){for(let W in Y){let z=Y[W];for(let U in z)h(z[U].object),delete z[U];delete Y[W]}delete D[G],Object.keys(D).length===0&&delete n[F]}}}function R(){A(),a=!0,r!==i&&(r=i,c(r.object))}function A(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:o,reset:R,resetDefaultState:A,dispose:E,releaseStatesOfGeometry:M,releaseStatesOfObject:v,releaseStatesOfProgram:_,initAttributes:x,enableAttribute:g,disableUnusedAttributes:y}}function a_(s,t,e){let n;function i(l){n=l}function r(l,c){s.drawArrays(n,l,c),e.update(c,n,1)}function a(l,c,h){h!==0&&(s.drawArraysInstanced(n,l,c,h),e.update(c,n,h))}function o(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let d=0;for(let f=0;f<h;f++)d+=c[f];e.update(d,n,1)}this.setMode=i,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function o_(s,t,e,n){let i;function r(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){let _=t.get("EXT_texture_filter_anisotropic");i=s.getParameter(_.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function a(_){return!(_!==Sn&&n.convert(_)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(_){let v=_===xn&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(_!==bn&&_!==wn&&!v&&n.convert(_)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE))}function l(_){if(_==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";_="mediump"}return _==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(Ut("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),d=e.logarithmicDepthBuffer===!0&&u===!1;e.reversedDepthBuffer===!0&&u===!1&&Ut("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&u===!0&&Ut("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),m=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=s.getParameter(s.MAX_TEXTURE_SIZE),g=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),p=s.getParameter(s.MAX_VERTEX_ATTRIBS),y=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),w=s.getParameter(s.MAX_VARYING_VECTORS),b=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),E=s.getParameter(s.MAX_SAMPLES),M=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:u,maxTextures:f,maxVertexTextures:m,maxTextureSize:x,maxCubemapSize:g,maxAttributes:p,maxVertexUniforms:y,maxVaryings:w,maxFragmentUniforms:b,maxSamples:E,samples:M}}function l_(s){let t=this,e=null,n=0,i=!1,r=!1,a=new Zn,o=new Xt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||n!==0||i;return i=d,n=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,f){let m=u.clippingPlanes,x=u.clipIntersection,g=u.clipShadows,p=s.get(u);if(!i||m===null||m.length===0||r&&!g)r?h(null):c();else{let y=r?0:n,w=y*4,b=p.clippingState||null;l.value=b,b=h(m,d,w,f);for(let E=0;E!==w;++E)b[E]=e[E];p.clippingState=b,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,d,f,m){let x=u!==null?u.length:0,g=null;if(x!==0){if(g=l.value,m!==!0||g===null){let p=f+x*4,y=d.matrixWorldInverse;o.getNormalMatrix(y),(g===null||g.length<p)&&(g=new Float32Array(p));for(let w=0,b=f;w!==x;++w,b+=4)a.copy(u[w]).applyMatrix4(y,o),a.normal.toArray(g,b),g[b+3]=a.constant}l.value=g,l.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,g}}var bd=256,c_=3,h_=20,Vd=256,Gd=16,u_=3,d_=new I,f_=new It,yr=class s{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new ec(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,i=100,r={}){let{size:a=256,position:o=d_}=r,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);let u=l.autoClear,d=l.autoClearColor,f=l.autoClearDepth,m=l.autoClearStencil,x=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,x===null&&(t.background=l.getClearColor(f_));let g=new fr(n,i,h);return g.position.copy(o),g.update(l,t),l.autoClear=u,l.autoClearColor=d,l.autoClearDepth=f,l.autoClearStencil=m,t.background=x,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(bd,ka(t))}_fromTexture(t,e){t.mapping===Ii||t.mapping===Yi?this._setSize(t.image.length===0?bd:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let n=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let t=this._cubeSize,e=nc(t,!1,!1),n=Math.log2(t)-c_;for(let i=0;i<=n;i++)e.texture.mipmaps.push({width:t>>i,height:t>>i});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=nc(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=p_(),this._integrationMaterial=m_());let e=this._cubeSize,n=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/Gd);for(let a=0;a<=n;a++){let o=s.lodToRoughness(a,n);if(a>n-u_)r.roughness.value=o,this._cubeMapGenerator.render(t,a,this._integrationMaterial);else{let l=o>0?Math.log2(e)+.5*Math.log2(6/(Vd*Math.pow(o,4)))+.5:0;i.roughness.value=o,i.lodBias.value=l,this._cubeMapGenerator.render(t,a,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=g_());let n=this._blurMaterial,i=n.uniforms,r=this._sourceTarget;i.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,i.envMap.value=r.texture,this._cubeMapGenerator.render(t,0,n),i.envMap.value=t.texture,this._cubeMapGenerator.render(r,0,n)}};function p_(){return vr("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Vd}u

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
	`)}function m_(){return vr("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Gd}},`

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
	`)}function g_(){return vr("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${h_}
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
	`)}function __(s){let t=new WeakMap,e=new WeakMap,n=null;function i(d,f=!1){return d==null?null:f?a(d):r(d)}function r(d){if(d&&d.isTexture){let f=d.mapping;if(f===ys||f===Pa)if(t.has(d)){let m=t.get(d).texture;return o(m,d.mapping)}else{let m=d.image;if(m&&m.height>0){let x=new Va(m.height);return x.fromEquirectangularTexture(s,d),t.set(d,x),d.addEventListener("dispose",c),o(x.texture,d.mapping)}else return null}}return d}function a(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let f=d.mapping,m=f===ys||f===Pa,x=f===Ii||f===Yi;if(m||x){let g=e.get(d),p=g!==void 0?g.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==p)return n===null&&(n=new yr(s)),g=m?n.fromEquirectangular(d,g):n.fromCubemap(d,g),g.texture.pmremVersion=d.pmremVersion,e.set(d,g),g.texture;if(g!==void 0)return g.texture;{let y=d.image;return m&&y&&y.height>0||x&&y&&l(y)?(n===null&&(n=new yr(s)),g=m?n.fromEquirectangular(d):n.fromCubemap(d),g.texture.pmremVersion=d.pmremVersion,e.set(d,g),d.addEventListener("dispose",h),g.texture):null}}}return d}function o(d,f){return f===ys?d.mapping=Ii:f===Pa&&(d.mapping=Yi),d}function l(d){let f=0,m=6;for(let x=0;x<m;x++)d[x]!==void 0&&f++;return f===m}function c(d){let f=d.target;f.removeEventListener("dispose",c);let m=t.get(f);m!==void 0&&(t.delete(f),m.dispose())}function h(d){let f=d.target;f.removeEventListener("dispose",h);let m=e.get(f);m!==void 0&&(e.delete(f),m.dispose())}function u(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:i,dispose:u}}function x_(s){let t={};function e(n){if(t[n]!==void 0)return t[n];let i=s.getExtension(n);return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let i=e(n);return i===null&&ri("WebGLRenderer: "+n+" extension not supported."),i}}}function y_(s,t,e,n){let i={},r=new WeakMap,a=new FinalizationRegistry(m=>delete i[m]);function o(m){l(m.target)}function l(m){m.index!==null&&t.remove(m.index);for(let g in m.attributes)t.remove(m.attributes[g]);m.removeEventListener("dispose",o),delete i[m.id],a.unregister(m);let x=r.get(m);x&&(t.remove(x),r.delete(m)),n.releaseStatesOfGeometry(m),m.isInstancedBufferGeometry===!0&&delete m._maxInstanceCount,e.memory.geometries--}function c(m,x){return i[x.id]!==void 0||(x.addEventListener("dispose",o),i[x.id]=new WeakRef(x),a.register(x,x.id,x),e.memory.geometries++),x}function h(m){let x=m.attributes;for(let g in x)t.update(x[g],s.ARRAY_BUFFER)}function u(m){let x=m.index,g=m.attributes.position,p=0;if(g===void 0)return;let y=x!==null?x.count:g.count-1,w=g.count>=65535?oa:aa,b=new w(Math.ceil(y/3)*6,1),E=b.array;if(x!==null){let _=x.array;p=x.version;for(let v=0,R=0;v<y;v+=3){let A=_[v+0],P=_[v+1],F=_[v+2];E[R++]=A,E[R++]=P,E[R++]=P,E[R++]=F,E[R++]=F,E[R++]=A}}else{p=g.version;for(let _=0,v=0;_<y;_+=3){let R=_+0,A=_+1,P=_+2;E[v++]=R,E[v++]=A,E[v++]=A,E[v++]=P,E[v++]=P,E[v++]=R}}b.version=p;let M=r.get(m);M&&t.remove(M),r.set(m,b)}function d(m){let x=r.get(m);if(x){let g=m.index;g!==null&&x.version<g.version&&u(m)}else u(m);return r.get(m)}function f(){for(let m in i){let x=i[m].deref();x!==void 0&&l(x)}}return{get:c,update:h,getWireframeAttribute:d,dispose:f}}function v_(s,t,e){let n;function i(u){n=u}let r,a;function o(u){r=u.type,a=u.bytesPerElement}function l(u,d){s.drawElements(n,d,r,u*a),e.update(d,n,1)}function c(u,d,f){f!==0&&(s.drawElementsInstanced(n,d,r,u*a,f),e.update(d,n,f))}function h(u,d,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,u,0,f);let x=0;for(let g=0;g<f;g++)x+=d[g];e.update(x,n,1)}this.setMode=i,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function M_(s){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case s.TRIANGLES:e.triangles+=o*(r/3);break;case s.LINES:e.lines+=o*(r/2);break;case s.LINE_STRIP:e.lines+=o*(r-1);break;case s.LINE_LOOP:e.lines+=o*r;break;case s.POINTS:e.points+=o*r;break;default:Ht("WebGLInfo: Unknown draw mode:",a);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function b_(s,t,e){let n=new WeakMap,i=new ae;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,d=n.get(o);if(d===void 0||d.count!==u){let R=function(){_.dispose(),n.delete(o),o.removeEventListener("dispose",R)};d!==void 0&&d.texture.dispose();let f=o.morphAttributes.position!==void 0,m=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],p=o.morphAttributes.normal||[],y=o.morphAttributes.color||[],w=0;f===!0&&(w=1),m===!0&&(w=2),x===!0&&(w=3);let b=o.attributes.position.count*w,E=1;b>t.maxTextureSize&&(E=Math.ceil(b/t.maxTextureSize),b=t.maxTextureSize);let M=new Float32Array(b*E*4*u),_=new ia(M,b,E,u);_.type=wn,_.needsUpdate=!0;let v=w*4;for(let A=0;A<u;A++){let P=g[A],F=p[A],D=y[A],G=b*E*4*A;for(let Y=0;Y<P.count;Y++){let W=Y*v;f===!0&&(i.fromBufferAttribute(P,Y),M[G+W+0]=i.x,M[G+W+1]=i.y,M[G+W+2]=i.z,M[G+W+3]=0),m===!0&&(i.fromBufferAttribute(F,Y),M[G+W+4]=i.x,M[G+W+5]=i.y,M[G+W+6]=i.z,M[G+W+7]=0),x===!0&&(i.fromBufferAttribute(D,Y),M[G+W+8]=i.x,M[G+W+9]=i.y,M[G+W+10]=i.z,M[G+W+11]=D.itemSize===4?i.w:1)}}d={count:u,texture:_,size:new yt(b,E)},n.set(o,d),o.addEventListener("dispose",R)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",a.morphTexture,e);else{let f=0;for(let x=0;x<c.length;x++)f+=c[x];let m=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(s,"morphTargetBaseInfluence",m),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",d.size)}return{update:r}}function w_(s,t,e,n,i){let r=new WeakMap;function a(c){let h=i.render.frame,u=c.geometry,d=t.get(c,u);if(r.get(d)!==h&&(t.update(d),r.set(d,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(e.update(c.instanceMatrix,s.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,s.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let f=c.skeleton;r.get(f)!==h&&(f.update(),r.set(f,h))}return d}function o(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:a,dispose:o}}var S_={[Ih]:"LINEAR_TONE_MAPPING",[Ph]:"REINHARD_TONE_MAPPING",[Lh]:"CINEON_TONE_MAPPING",[Dh]:"ACES_FILMIC_TONE_MAPPING",[Nh]:"AGX_TONE_MAPPING",[Uh]:"NEUTRAL_TONE_MAPPING",[Ia]:"CUSTOM_TONE_MAPPING"};function E_(s,t,e,n,i,r){let a=new mn(t,e,{type:s,depthBuffer:i,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,h=new de;h.setAttribute("position",new Jt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new Jt([0,2,0,0,2,0],2));let u=new jo({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),d=new Yt(h,u),f=new ms(-1,1,1,-1,0,1),m=null,x=null,g=!1,p,y=null,w=[],b=!1,E=performance.now();this.setSize=function(M,_){a.setSize(M,_),o!==null&&o.setSize(M,_),l!==null&&l.setSize(M,_);for(let v=0;v<w.length;v++){let R=w[v];R.setSize&&R.setSize(M,_)}},this.setEffects=function(M){w=M,b=w.length>0&&w[0].isRenderPass===!0;let _=a.width,v=a.height;w.length>0&&o===null&&(o=new mn(_,v,{type:xn,depthBuffer:!1,stencilBuffer:!1}),l=new mn(_,v,{type:xn,depthBuffer:!1,stencilBuffer:!1}));let R=i===!0&&w.some(A=>A.needsDepthTexture===!0);R!==(a.depthTexture!==null)&&(R===!0&&c===null&&(c=new Kn(_,v),r===!0&&(c.format=pi,c.type=Ms)),a.dispose(),a.depthTexture=R?c:null,a.resolveDepthBuffer=R,a.storeMultisampledDepthBuffer=R);for(let A=0;A<w.length;A++){let P=w[A];P.setSize&&P.setSize(_,v),R&&P.needsDepthTexture===!0&&P.setDepthTexture&&P.setDepthTexture(c)}},this.begin=function(M,_){if(g||M.toneMapping===fi&&w.length===0)return!1;if(y=_,_!==null){let v=_.width,R=_.height;(a.width!==v||a.height!==R)&&this.setSize(v,R)}return b===!1&&M.setRenderTarget(a),p=M.toneMapping,M.toneMapping=fi,!0},this.hasRenderPass=function(){return b},this.end=function(M){M.toneMapping=p,g=!0;let _=performance.now(),v=(_-E)/1e3;E=_;let R=a,A=o;for(let P=0;P<w.length;P++){let F=w[P];F.enabled!==!1&&(F.render(M,A,R,v),F.needsSwap!==!1&&(R=A,A=A===o?l:o))}if(m!==M.outputColorSpace||x!==M.toneMapping){m=M.outputColorSpace,x=M.toneMapping,u.defines={},se.getTransfer(m)===ye&&(u.defines.SRGB_TRANSFER="");let P=S_[x];P&&(u.defines[P]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=R.texture,M.setRenderTarget(y),M.render(d,f),y=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),u.dispose()}}var Wd=new Ke,Xd=new Kn(1,1),qd=new ma(1),Yd=new ia,Zd=new Vo,Jd=new pa,wd=[],Sd=[],Ed=new Float32Array(16),Td=new Float32Array(9),Ad=new Float32Array(4);function Mr(s,t,e){let n=s[0];if(n<=0||n>0)return s;let i=t*e,r=wd[i];if(r===void 0&&(r=new Float32Array(i),wd[i]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,s[a].toArray(r,o)}return r}function We(s,t){if(s.length!==t.length)return!1;for(let e=0,n=s.length;e<n;e++)if(s[e]!==t[e])return!1;return!0}function Xe(s,t){for(let e=0,n=t.length;e<n;e++)s[e]=t[e]}function sc(s,t){let e=Sd[t];e===void 0&&(e=new Int32Array(t),Sd[t]=e);for(let n=0;n!==t;++n)e[n]=s.allocateTextureUnit();return e}function T_(s,t){let e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function A_(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(We(e,t))return;s.uniform2fv(this.addr,t),Xe(e,t)}}function R_(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(We(e,t))return;s.uniform3fv(this.addr,t),Xe(e,t)}}function C_(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(We(e,t))return;s.uniform4fv(this.addr,t),Xe(e,t)}}function I_(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(We(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),Xe(e,t)}else{if(We(e,n))return;Ad.set(n),s.uniformMatrix2fv(this.addr,!1,Ad),Xe(e,n)}}function P_(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(We(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),Xe(e,t)}else{if(We(e,n))return;Td.set(n),s.uniformMatrix3fv(this.addr,!1,Td),Xe(e,n)}}function L_(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(We(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),Xe(e,t)}else{if(We(e,n))return;Ed.set(n),s.uniformMatrix4fv(this.addr,!1,Ed),Xe(e,n)}}function D_(s,t){let e=this.cache;t=Number(t),e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function N_(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(We(e,t))return;s.uniform2iv(this.addr,t),Xe(e,t)}}function U_(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(We(e,t))return;s.uniform3iv(this.addr,t),Xe(e,t)}}function F_(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(We(e,t))return;s.uniform4iv(this.addr,t),Xe(e,t)}}function O_(s,t){let e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function B_(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(We(e,t))return;s.uniform2uiv(this.addr,t),Xe(e,t)}}function k_(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(We(e,t))return;s.uniform3uiv(this.addr,t),Xe(e,t)}}function z_(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(We(e,t))return;s.uniform4uiv(this.addr,t),Xe(e,t)}}function rc(s){return s.version===0&&(s.compareFunction=qh,s.needsUpdate=!0),s}function H_(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?r=rc(Xd):r=Wd,e.setTexture2D(t||r,i)}function V_(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||Zd,i)}function G_(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_CUBE_SHADOW?r=rc(qd):r=Jd,e.setTextureCube(t||r,i)}function W_(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||Yd,i)}function X_(s){switch(s){case 5126:return T_;case 35664:return A_;case 35665:return R_;case 35666:return C_;case 35674:return I_;case 35675:return P_;case 35676:return L_;case 5124:case 35670:return D_;case 35667:case 35671:return N_;case 35668:case 35672:return U_;case 35669:case 35673:return F_;case 5125:return O_;case 36294:return B_;case 36295:return k_;case 36296:return z_;case 35678:case 36198:case 36298:case 36306:case 35682:return H_;case 35679:case 36299:case 36307:return V_;case 35680:case 36300:case 36308:case 36293:return G_;case 36289:case 36303:case 36311:case 36292:return W_}}function q_(s,t){s.uniform1fv(this.addr,t)}function Y_(s,t){let e=Mr(t,this.size,2);s.uniform2fv(this.addr,e)}function Z_(s,t){let e=Mr(t,this.size,3);s.uniform3fv(this.addr,e)}function J_(s,t){let e=Mr(t,this.size,4);s.uniform4fv(this.addr,e)}function $_(s,t){let e=Mr(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function K_(s,t){let e=Mr(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function j_(s,t){let e=Mr(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function Q_(s,t){s.uniform1iv(this.addr,t)}function tx(s,t){s.uniform2iv(this.addr,t)}function ex(s,t){s.uniform3iv(this.addr,t)}function nx(s,t){s.uniform4iv(this.addr,t)}function ix(s,t){s.uniform1uiv(this.addr,t)}function sx(s,t){s.uniform2uiv(this.addr,t)}function rx(s,t){s.uniform3uiv(this.addr,t)}function ax(s,t){s.uniform4uiv(this.addr,t)}function ox(s,t,e){let n=this.cache,i=t.length,r=sc(e,i);We(n,r)||(s.uniform1iv(this.addr,r),Xe(n,r));let a;this.type===s.SAMPLER_2D_SHADOW?a=rc(Xd):a=Wd;for(let o=0;o!==i;++o)e.setTexture2D(t[o]||a,r[o])}function lx(s,t,e){let n=this.cache,i=t.length,r=sc(e,i);We(n,r)||(s.uniform1iv(this.addr,r),Xe(n,r));for(let a=0;a!==i;++a)e.setTexture3D(t[a]||Zd,r[a])}function cx(s,t,e){let n=this.cache,i=t.length,r=sc(e,i);We(n,r)||(s.uniform1iv(this.addr,r),Xe(n,r));let a;this.type===s.SAMPLER_CUBE_SHADOW?a=rc(qd):a=Jd;for(let o=0;o!==i;++o)e.setTextureCube(t[o]||a,r[o])}function hx(s,t,e){let n=this.cache,i=t.length,r=sc(e,i);We(n,r)||(s.uniform1iv(this.addr,r),Xe(n,r));for(let a=0;a!==i;++a)e.setTexture2DArray(t[a]||Yd,r[a])}function ux(s){switch(s){case 5126:return q_;case 35664:return Y_;case 35665:return Z_;case 35666:return J_;case 35674:return $_;case 35675:return K_;case 35676:return j_;case 5124:case 35670:return Q_;case 35667:case 35671:return tx;case 35668:case 35672:return ex;case 35669:case 35673:return nx;case 5125:return ix;case 36294:return sx;case 36295:return rx;case 36296:return ax;case 35678:case 36198:case 36298:case 36306:case 35682:return ox;case 35679:case 36299:case 36307:return lx;case 35680:case 36300:case 36308:case 36293:return cx;case 36289:case 36303:case 36311:case 36292:return hx}}var uu=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=X_(e.type)}},du=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=ux(e.type)}},fu=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let i=this.seq;for(let r=0,a=i.length;r!==a;++r){let o=i[r];o.setValue(t,e[o.id],n)}}},lu=/(\w+)(\])?(\[|\.)?/g;function Rd(s,t){s.seq.push(t),s.map[t.id]=t}function dx(s,t,e){let n=s.name,i=n.length;for(lu.lastIndex=0;;){let r=lu.exec(n),a=lu.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===i){Rd(e,c===void 0?new uu(o,s,t):new du(o,s,t));break}else{let u=e.map[o];u===void 0&&(u=new fu(o),Rd(e,u)),e=u}}}var xr=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=t.getActiveUniform(e,a),l=t.getUniformLocation(e,o.name);dx(o,l,this)}let i=[],r=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?i.push(a):r.push(a);i.length>0&&(this.seq=i.concat(r))}setValue(t,e,n,i){let r=this.map[e];r!==void 0&&r.setValue(t,n,i)}setOptional(t,e,n){let i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,i)}}static seqWithValue(t,e){let n=[];for(let i=0,r=t.length;i!==r;++i){let a=t[i];a.id in e&&n.push(a)}return n}};function Cd(s,t,e){let n=s.createShader(t);return s.shaderSource(n,e),s.compileShader(n),n}var fx=37297,px=0;function mx(s,t){let e=s.split(`
`),n=[],i=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=i;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}var Id=new Xt;function gx(s){se._getMatrix(Id,se.workingColorSpace,s);let t=`mat3( ${Id.elements.map(e=>e.toFixed(4))} )`;switch(se.getTransfer(s)){case ea:return[t,"LinearTransferOETF"];case ye:return[t,"sRGBTransferOETF"];default:return Ut("WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function Pd(s,t,e){let n=s.getShaderParameter(t,s.COMPILE_STATUS),r=(s.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+mx(s.getShaderSource(t),o)}else return r}function _x(s,t){let e=gx(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var xx={[Ih]:"Linear",[Ph]:"Reinhard",[Lh]:"Cineon",[Dh]:"ACESFilmic",[Nh]:"AgX",[Uh]:"Neutral",[Ia]:"Custom"};function yx(s,t){let e=xx[t];return e===void 0?(Ut("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var tc=new I;function vx(){se.getLuminanceCoefficients(tc);let s=tc.x.toFixed(4),t=tc.y.toFixed(4),e=tc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Mx(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ha).join(`
`)}function bx(s){let t=[];for(let e in s){let n=s[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function wx(s,t){let e={},n=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){let r=s.getActiveAttrib(t,i),a=r.name,o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:s.getAttribLocation(t,a),locationSize:o}}return e}function Ha(s){return s!==""}function Ld(s,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Dd(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Sx=/^[ \t]*#include +<([\w\d./]+)>/gm;function pu(s){return s.replace(Sx,Ex)}function Ex(s,t){let e=Vt[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return pu(e)}var Tx=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Nd(s){return s.replace(Tx,Ax)}function Ax(s,t,e,n){let i="";for(let r=parseInt(t);r<parseInt(e);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function Ud(s){let t=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?t+=`
#define HIGH_PRECISION`:s.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var Rx={[gs]:"SHADOWMAP_TYPE_PCF",[mr]:"SHADOWMAP_TYPE_VSM"};function Cx(s){return Rx[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var Ix={[Yi]:"ENVMAP_MODE_REFRACTION"};function Px(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":Ix[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}var Lx={[dl]:"ENVMAP_BLENDING_MULTIPLY",[Q0]:"ENVMAP_BLENDING_MIX",[td]:"ENVMAP_BLENDING_ADD"};function Dx(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":Lx[s.combine]||"ENVMAP_BLENDING_NONE"}function Nx(s,t,e,n){let i=s.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=Cx(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=Px(e),u=Dx(e),d=Mx(e),f=bx(r),m=i.createProgram(),x,g,p=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(x=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(Ha).join(`
`),x.length>0&&(x+=`
`),g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(Ha).join(`
`),g.length>0&&(g+=`
`)):(x=[Ud(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ha).join(`
`),g=[Ud(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==fi?"#define TONE_MAPPING":"",e.toneMapping!==fi?Vt.tonemapping_pars_fragment:"",e.toneMapping!==fi?yx("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Vt.colorspace_pars_fragment,_x("linearToOutputTexel",e.outputColorSpace),vx(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Ha).join(`
`)),a=pu(a),a=Ld(a,e),a=Dd(a,e),o=pu(o),o=Ld(o,e),o=Dd(o,e),a=Nd(a),o=Nd(o),e.isRawShaderMaterial!==!0&&(p=`#version 300 es
`,x=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,g=["#define varying in",e.glslVersion===Zh?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Zh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let y=p+x+a,w=p+g+o,b=Cd(i,i.VERTEX_SHADER,y),E=Cd(i,i.FRAGMENT_SHADER,w);i.attachShader(m,b),i.attachShader(m,E),e.index0AttributeName!==void 0?i.bindAttribLocation(m,0,e.index0AttributeName):e.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,"position"),i.linkProgram(m);function M(A){if(s.debug.checkShaderErrors){let P=i.getProgramInfoLog(m)||"",F=i.getShaderInfoLog(b)||"",D=i.getShaderInfoLog(E)||"",G=P.trim(),Y=F.trim(),W=D.trim(),z=!0,U=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1)if(z=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,m,b,E);else{let V=Pd(i,b,"vertex"),j=Pd(i,E,"fragment");Ht("WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+A.name+`
Material Type: `+A.type+`

Program Info Log: `+G+`
`+V+`
`+j)}else G!==""?Ut("WebGLProgram: Program Info Log:",G):(Y===""||W==="")&&(U=!1);U&&(A.diagnostics={runnable:z,programLog:G,vertexShader:{log:Y,prefix:x},fragmentShader:{log:W,prefix:g}})}i.deleteShader(b),i.deleteShader(E),_=new xr(i,m),v=wx(i,m)}let _;this.getUniforms=function(){return _===void 0&&M(this),_};let v;this.getAttributes=function(){return v===void 0&&M(this),v};let R=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return R===!1&&(R=i.getProgramParameter(m,fx)),R},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=px++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=E,this}var Ux=0,mu=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let i=this._getShaderCacheForMaterial(t);return i.has(e)===!1&&(i.add(e),e.usedTimes++),i.has(n)===!1&&(i.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new gu(t),e.set(t,n)),n}},gu=class{constructor(t){this.id=Ux++,this.code=t,this.usedTimes=0}};function Fx(s){return s===Zi||s===Fa||s===Oa}function Ox(s,t,e,n,i,r){let a=new sa,o=new mu,l=new Set,c=[],h=new Map,u=n.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(_){return l.add(_),_===0?"uv":`uv${_}`}function m(_,v,R,A,P,F){let D=A.fog,G=P.geometry,Y=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?A.environment:null,W=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,z=t.get(_.envMap||Y,W),U=d[_.type],V=n.precision;_.precision!==null&&(V=n.getMaxPrecision(_.precision),V!==_.precision&&Ut("WebGLProgram.getParameters:",_.precision,"not supported, using",V,"instead."));let j=G.morphAttributes.position||G.morphAttributes.normal||G.morphAttributes.color,ct=j!==void 0?j.length:0,ut=0;G.morphAttributes.position!==void 0&&(ut=1),G.morphAttributes.normal!==void 0&&(ut=2),G.morphAttributes.color!==void 0&&(ut=3);let O,N,Q,nt;if(U){let dt=gi[U];O=dt.vertexShader,N=dt.fragmentShader}else{O=_.vertexShader,N=_.fragmentShader;let dt=o.getVertexShaderStage(_),Mt=o.getFragmentShaderStage(_);o.update(_,dt,Mt),Q=dt.id,nt=Mt.id}let mt=s.getRenderTarget(),at=s.state.buffers.depth.getReversed(),Rt=P.isInstancedMesh===!0,te=P.isBatchedMesh===!0,Ct=!!_.map,$t=!!_.matcap,ee=!!z,Ot=ee&&z.isPMREMTexture===!0,Ae=!!_.aoMap,ne=!!_.lightMap,Se=!!_.bumpMap&&_.wireframe===!1,fe=!!_.normalMap,oe=!!_.displacementMap,Me=!!_.emissiveMap,Ye=!!_.metalnessMap,Ne=!!_.roughnessMap,Ue=_.anisotropy>0,H=_.clearcoat>0,Mn=_.diffuseRoughness>0,be=_.dispersion>0,Ee=_.retroreflectivity>0,vt=_.iridescence>0,Fe=_.sheen>0,Nt=_.transmission>0,Gt=Ue&&!!_.anisotropyMap,C=H&&!!_.clearcoatMap,S=H&&!!_.clearcoatNormalMap,q=H&&!!_.clearcoatRoughnessMap,ot=Mn&&!!_.diffuseRoughnessMap,rt=vt&&!!_.iridescenceMap,gt=vt&&!!_.iridescenceThicknessMap,xt=Fe&&!!_.sheenColorMap,it=Fe&&!!_.sheenRoughnessMap,st=!!_.specularMap,_t=!!_.specularColorMap,At=!!_.specularIntensityMap,L=Nt&&!!_.transmissionMap,et=Nt&&!!_.thicknessMap,ht=!!_.gradientMap,lt=!!_.alphaMap,k=_.alphaTest>0,X=!!_.alphaHash,tt=!!_.extensions,$=fi;_.toneMapped&&(mt===null||mt.isXRRenderTarget===!0)&&($=s.toneMapping);let ft=Ot?z.isCompressedCubeTexture?z.image[0].mipmaps:z.mipmaps:null,pt={shaderID:U,shaderType:_.type,shaderName:_.name,vertexShader:O,fragmentShader:N,defines:_.defines,customVertexShaderID:Q,customFragmentShaderID:nt,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:V,batching:te,batchingColor:te&&P._colorsTexture!==null,instancing:Rt,instancingColor:Rt&&P.instanceColor!==null,instancingMorph:Rt&&P.morphTexture!==null,outputColorSpace:mt===null?s.outputColorSpace:mt.isXRRenderTarget===!0?mt.texture.colorSpace:se.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:Ct,matcap:$t,envMap:ee,envMapMode:ee&&z.mapping,envMapPMREM:Ot,envMapMaxLod:Ot?ft.length-1:null,envMapSize:Ot?ft[0].width:null,aoMap:Ae,lightMap:ne,bumpMap:Se,normalMap:fe,displacementMap:oe,emissiveMap:Me,normalMapObjectSpace:fe&&_.normalMapType===sd,normalMapTangentSpace:fe&&_.normalMapType===Ba,packedNormalMap:fe&&_.normalMapType===Ba&&Fx(_.normalMap.format),metalnessMap:Ye,roughnessMap:Ne,anisotropy:Ue,anisotropyMap:Gt,clearcoat:H,clearcoatMap:C,clearcoatNormalMap:S,clearcoatRoughnessMap:q,diffuseRoughness:Mn,diffuseRoughnessMap:ot,dispersion:be,retroreflection:Ee,iridescence:vt,iridescenceMap:rt,iridescenceThicknessMap:gt,sheen:Fe,sheenColorMap:xt,sheenRoughnessMap:it,specularMap:st,specularColorMap:_t,specularIntensityMap:At,transmission:Nt,transmissionMap:L,thicknessMap:et,gradientMap:ht,opaque:_.transparent===!1&&_.blending===gr&&_.alphaToCoverage===!1,alphaMap:lt,alphaTest:k,alphaHash:X,combine:_.combine,mapUv:Ct&&f(_.map.channel),aoMapUv:Ae&&f(_.aoMap.channel),lightMapUv:ne&&f(_.lightMap.channel),bumpMapUv:Se&&f(_.bumpMap.channel),normalMapUv:fe&&f(_.normalMap.channel),displacementMapUv:oe&&f(_.displacementMap.channel),emissiveMapUv:Me&&f(_.emissiveMap.channel),metalnessMapUv:Ye&&f(_.metalnessMap.channel),roughnessMapUv:Ne&&f(_.roughnessMap.channel),anisotropyMapUv:Gt&&f(_.anisotropyMap.channel),clearcoatMapUv:C&&f(_.clearcoatMap.channel),clearcoatNormalMapUv:S&&f(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:q&&f(_.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ot&&f(_.diffuseRoughnessMap.channel),iridescenceMapUv:rt&&f(_.iridescenceMap.channel),iridescenceThicknessMapUv:gt&&f(_.iridescenceThicknessMap.channel),sheenColorMapUv:xt&&f(_.sheenColorMap.channel),sheenRoughnessMapUv:it&&f(_.sheenRoughnessMap.channel),specularMapUv:st&&f(_.specularMap.channel),specularColorMapUv:_t&&f(_.specularColorMap.channel),specularIntensityMapUv:At&&f(_.specularIntensityMap.channel),transmissionMapUv:L&&f(_.transmissionMap.channel),thicknessMapUv:et&&f(_.thicknessMap.channel),alphaMapUv:lt&&f(_.alphaMap.channel),vertexTangents:!!G.attributes.tangent&&(fe||Ue),vertexNormals:!!G.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!G.attributes.color&&G.attributes.color.itemSize===4,pointsUvs:P.isPoints===!0&&!!G.attributes.uv&&(Ct||lt),fog:!!D,useFog:_.fog===!0,fogExp2:!!D&&D.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||G.attributes.normal===void 0&&fe===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:at,skinning:P.isSkinnedMesh===!0,hasPositionAttribute:G.attributes.position!==void 0,morphTargets:G.morphAttributes.position!==void 0,morphNormals:G.morphAttributes.normal!==void 0,morphColors:G.morphAttributes.color!==void 0,morphTargetsCount:ct,morphTextureStride:ut,numSunLights:v.sun.length,numDirLights:v.directional.length,numPointLights:v.point.length,numSpotLights:v.spot.length,numSpotLightMaps:v.spotLightMap.length,numRectAreaLights:v.rectArea.length,numHemiLights:v.hemi.length,numSunLightShadows:v.sunShadowMap.length,numDirLightShadows:v.directionalShadowMap.length,numPointLightShadows:v.pointShadowMap.length,numSpotLightShadows:v.spotShadowMap.length,numSpotLightShadowsWithMaps:v.numSpotLightShadowsWithMaps,numLightProbeGrids:F.filter(dt=>dt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:_.dithering,shadowMapEnabled:s.shadowMap.enabled&&R.length>0,shadowMapType:s.shadowMap.type,toneMapping:$,decodeVideoTexture:Ct&&_.map.isVideoTexture===!0&&se.getTransfer(_.map.colorSpace)===ye,decodeVideoTextureEmissive:Me&&_.emissiveMap.isVideoTexture===!0&&se.getTransfer(_.emissiveMap.colorSpace)===ye,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===Le,flipSided:_.side===nn,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:tt&&_.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(tt&&_.extensions.multiDraw===!0||te)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return pt.vertexUv1s=l.has(1),pt.vertexUv2s=l.has(2),pt.vertexUv3s=l.has(3),l.clear(),pt}function x(_){let v=[];if(_.shaderID?v.push(_.shaderID):(v.push(_.customVertexShaderID),v.push(_.customFragmentShaderID)),_.defines!==void 0)for(let R in _.defines)v.push(R),v.push(_.defines[R]);return _.isRawShaderMaterial===!1&&(g(v,_),p(v,_)),v.push(_.customProgramCacheKey),v.join()}function g(_,v){_.push(v.precision),_.push(v.outputColorSpace),_.push(v.envMapMode),_.push(v.envMapPMREM),_.push(v.envMapMaxLod),_.push(v.envMapSize),_.push(v.mapUv),_.push(v.alphaMapUv),_.push(v.lightMapUv),_.push(v.aoMapUv),_.push(v.bumpMapUv),_.push(v.normalMapUv),_.push(v.displacementMapUv),_.push(v.emissiveMapUv),_.push(v.metalnessMapUv),_.push(v.roughnessMapUv),_.push(v.anisotropyMapUv),_.push(v.clearcoatMapUv),_.push(v.clearcoatNormalMapUv),_.push(v.clearcoatRoughnessMapUv),_.push(v.diffuseRoughnessMapUv),_.push(v.iridescenceMapUv),_.push(v.iridescenceThicknessMapUv),_.push(v.sheenColorMapUv),_.push(v.sheenRoughnessMapUv),_.push(v.specularMapUv),_.push(v.specularColorMapUv),_.push(v.specularIntensityMapUv),_.push(v.transmissionMapUv),_.push(v.thicknessMapUv),_.push(v.combine),_.push(v.fogExp2),_.push(v.sizeAttenuation),_.push(v.morphTargetsCount),_.push(v.numSunLights),_.push(v.numDirLights),_.push(v.numPointLights),_.push(v.numSpotLights),_.push(v.numSpotLightMaps),_.push(v.numHemiLights),_.push(v.numRectAreaLights),_.push(v.numSunLightShadows),_.push(v.numDirLightShadows),_.push(v.numPointLightShadows),_.push(v.numSpotLightShadows),_.push(v.numSpotLightShadowsWithMaps),_.push(v.numLightProbeGrids),_.push(v.shadowMapType),_.push(v.toneMapping),_.push(v.numClippingPlanes),_.push(v.numClipIntersection),_.push(v.depthPacking)}function p(_,v){a.disableAll(),v.instancing&&a.enable(0),v.instancingColor&&a.enable(1),v.instancingMorph&&a.enable(2),v.matcap&&a.enable(3),v.envMap&&a.enable(4),v.normalMapObjectSpace&&a.enable(5),v.normalMapTangentSpace&&a.enable(6),v.clearcoat&&a.enable(7),v.iridescence&&a.enable(8),v.alphaTest&&a.enable(9),v.vertexColors&&a.enable(10),v.vertexAlphas&&a.enable(11),v.vertexUv1s&&a.enable(12),v.vertexUv2s&&a.enable(13),v.vertexUv3s&&a.enable(14),v.vertexTangents&&a.enable(15),v.anisotropy&&a.enable(16),v.alphaHash&&a.enable(17),v.batching&&a.enable(18),v.dispersion&&a.enable(19),v.retroreflection&&a.enable(24),v.diffuseRoughness&&a.enable(25),v.batchingColor&&a.enable(20),v.gradientMap&&a.enable(21),v.packedNormalMap&&a.enable(22),v.vertexNormals&&a.enable(23),_.push(a.mask),a.disableAll(),v.fog&&a.enable(0),v.useFog&&a.enable(1),v.flatShading&&a.enable(2),v.logarithmicDepthBuffer&&a.enable(3),v.reversedDepthBuffer&&a.enable(4),v.skinning&&a.enable(5),v.morphTargets&&a.enable(6),v.morphNormals&&a.enable(7),v.morphColors&&a.enable(8),v.premultipliedAlpha&&a.enable(9),v.shadowMapEnabled&&a.enable(10),v.doubleSided&&a.enable(11),v.flipSided&&a.enable(12),v.useDepthPacking&&a.enable(13),v.dithering&&a.enable(14),v.transmission&&a.enable(15),v.sheen&&a.enable(16),v.opaque&&a.enable(17),v.pointsUvs&&a.enable(18),v.decodeVideoTexture&&a.enable(19),v.decodeVideoTextureEmissive&&a.enable(20),v.alphaToCoverage&&a.enable(21),v.numLightProbeGrids>0&&a.enable(22),v.hasPositionAttribute&&a.enable(23),_.push(a.mask)}function y(_){let v=d[_.type],R;if(v){let A=gi[v];R=jl.clone(A.uniforms)}else R=_.uniforms;return R}function w(_,v){let R=h.get(v);return R!==void 0?++R.usedTimes:(R=new Nx(s,v,_,i),c.push(R),h.set(v,R)),R}function b(_){if(--_.usedTimes===0){let v=c.indexOf(_);c[v]=c[c.length-1],c.pop(),h.delete(_.cacheKey),_.destroy()}}function E(_){o.remove(_)}function M(){o.dispose()}return{getParameters:m,getProgramCacheKey:x,getUniforms:y,acquireProgram:w,releaseProgram:b,releaseShaderCache:E,programs:c,dispose:M}}function Bx(){let s=new WeakMap;function t(a){return s.has(a)}function e(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function n(a){s.delete(a)}function i(a,o,l){s.get(a)[o]=l}function r(){s=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:r}}function kx(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.materialVariant!==t.materialVariant?s.materialVariant-t.materialVariant:s.z!==t.z?s.z-t.z:s.id-t.id}function Fd(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function Od(){let s=[],t=0,e=[],n=[],i=[];function r(){t=0,e.length=0,n.length=0,i.length=0}function a(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function o(d,f,m,x,g,p){let y=s[t];return y===void 0?(y={id:d.id,object:d,geometry:f,material:m,materialVariant:a(d),groupOrder:x,renderOrder:d.renderOrder,z:g,group:p},s[t]=y):(y.id=d.id,y.object=d,y.geometry=f,y.material=m,y.materialVariant=a(d),y.groupOrder=x,y.renderOrder=d.renderOrder,y.z=g,y.group=p),t++,y}function l(d,f,m,x,g,p,y){y.reversedDepth===!0&&(g=-g);let w=o(d,f,m,x,g,p);m.transmission>0?n.push(w):m.transparent===!0?i.push(w):e.push(w)}function c(d,f,m,x,g,p){let y=o(d,f,m,x,g,p);m.transmission>0?n.unshift(y):m.transparent===!0?i.unshift(y):e.unshift(y)}function h(d,f){e.length>1&&e.sort(d||kx),n.length>1&&n.sort(f||Fd),i.length>1&&i.sort(f||Fd)}function u(){for(let d=t,f=s.length;d<f;d++){let m=s[d];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:e,transmissive:n,transparent:i,init:r,push:l,unshift:c,finish:u,sort:h}}function zx(){let s=new WeakMap;function t(n,i){let r=s.get(n),a;return r===void 0?(a=new Od,s.set(n,[a])):i>=r.length?(a=new Od,r.push(a)):a=r[i],a}function e(){s=new WeakMap}return{get:t,dispose:e}}function Hx(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new I,color:new It};break;case"SpotLight":e={position:new I,direction:new I,color:new It,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new I,color:new It,distance:0,decay:0};break;case"HemisphereLight":e={direction:new I,skyColor:new It,groundColor:new It};break;case"RectAreaLight":e={color:new It,position:new I,halfWidth:new I,halfHeight:new I};break}return s[t.id]=e,e}}}function Vx(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new yt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new yt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new yt,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}var Gx=0;function Wx(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function Xx(s){let t=new Hx,e=Vx(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new I,r=new zt,a=new zt;function o(c){let h=0,u=0,d=0,f=0,m=0,x=0,g=0,p=0,y=0,w=0,b=0,E=0,M=0,_=0,v=0,R=0;c.sort(Wx);for(let P=0,F=c.length;P<F;P++){let D=c[P],G=D.color,Y=D.intensity,W=D.distance,z=null;if(D.shadow&&D.shadow.map&&(D.shadow.map.texture.format===Zi?z=D.shadow.map.texture:z=D.shadow.map.depthTexture||D.shadow.map.texture),D.isAmbientLight)h+=G.r*Y,u+=G.g*Y,d+=G.b*Y;else if(D.isSunLight){let U=t.get(D);if(U.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){let V=D.shadow,j=e.get(D);j.shadowIntensity=V.intensity,j.shadowBias=V.bias,j.shadowNormalBias=V.normalBias,j.shadowRadius=V.radius,j.shadowMapSize.copy(V.mapSize).multiply(V.getFrameExtents()),n.sunShadow[m]=j,n.sunShadowMap[m]=z;let ct=V.getViewportCount();for(let ut=0;ut<ct;ut++)n.sunShadowMatrix[x+ut]=V.getMatrix(ut),n.sunShadowCascade[x+ut]=V._cascadeData[ut];x+=ct,m++}n.sun[f]=U,f++}else if(D.isDirectionalLight){let U=t.get(D);if(U.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){let V=D.shadow,j=e.get(D);j.shadowIntensity=V.intensity,j.shadowBias=V.bias,j.shadowNormalBias=V.normalBias,j.shadowRadius=V.radius,j.shadowMapSize=V.mapSize,n.directionalShadow[g]=j,n.directionalShadowMap[g]=z,n.directionalShadowMatrix[g]=D.shadow.matrix,E++}n.directional[g]=U,g++}else if(D.isSpotLight){let U=t.get(D);U.position.setFromMatrixPosition(D.matrixWorld),U.color.copy(G).multiplyScalar(Y),U.distance=W,U.coneCos=Math.cos(D.angle),U.penumbraCos=Math.cos(D.angle*(1-D.penumbra)),U.decay=D.decay,n.spot[y]=U;let V=D.shadow;if(D.map&&(n.spotLightMap[v]=D.map,v++,V.updateMatrices(D),D.castShadow&&R++),n.spotLightMatrix[y]=V.matrix,D.castShadow){let j=e.get(D);j.shadowIntensity=V.intensity,j.shadowBias=V.bias,j.shadowNormalBias=V.normalBias,j.shadowRadius=V.radius,j.shadowMapSize=V.mapSize,n.spotShadow[y]=j,n.spotShadowMap[y]=z,_++}y++}else if(D.isRectAreaLight){let U=t.get(D);U.color.copy(G).multiplyScalar(Y),U.halfWidth.set(D.width*.5,0,0),U.halfHeight.set(0,D.height*.5,0),n.rectArea[w]=U,w++}else if(D.isPointLight){let U=t.get(D);if(U.color.copy(D.color).multiplyScalar(D.intensity),U.distance=D.distance,U.decay=D.decay,D.castShadow){let V=D.shadow,j=e.get(D);j.shadowIntensity=V.intensity,j.shadowBias=V.bias,j.shadowNormalBias=V.normalBias,j.shadowRadius=V.radius,j.shadowMapSize=V.mapSize,j.shadowCameraNear=V.camera.near,j.shadowCameraFar=V.camera.far,n.pointShadow[p]=j,n.pointShadowMap[p]=z,n.pointShadowMatrix[p]=D.shadow.matrix,M++}n.point[p]=U,p++}else if(D.isHemisphereLight){let U=t.get(D);U.skyColor.copy(D.color).multiplyScalar(Y),U.groundColor.copy(D.groundColor).multiplyScalar(Y),n.hemi[b]=U,b++}}w>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=St.LTC_FLOAT_1,n.rectAreaLTC2=St.LTC_FLOAT_2):(n.rectAreaLTC1=St.LTC_HALF_1,n.rectAreaLTC2=St.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;let A=n.hash;(A.sunLength!==f||A.directionalLength!==g||A.pointLength!==p||A.spotLength!==y||A.rectAreaLength!==w||A.hemiLength!==b||A.numSunShadows!==m||A.numDirectionalShadows!==E||A.numPointShadows!==M||A.numSpotShadows!==_||A.numSpotMaps!==v)&&(n.sun.length=f,n.directional.length=g,n.spot.length=y,n.rectArea.length=w,n.point.length=p,n.hemi.length=b,n.sunShadow.length=m,n.sunShadowMap.length=m,n.sunShadowMatrix.length=x,n.sunShadowCascade.length=x,n.directionalShadow.length=E,n.directionalShadowMap.length=E,n.directionalShadowMatrix.length=E,n.pointShadow.length=M,n.pointShadowMap.length=M,n.pointShadowMatrix.length=M,n.spotShadow.length=_,n.spotShadowMap.length=_,n.spotLightMatrix.length=_+v-R,n.spotLightMap.length=v,n.numSpotLightShadowsWithMaps=R,A.sunLength=f,A.directionalLength=g,A.pointLength=p,A.spotLength=y,A.rectAreaLength=w,A.hemiLength=b,A.numSunShadows=m,A.numDirectionalShadows=E,A.numPointShadows=M,A.numSpotShadows=_,A.numSpotMaps=v,n.version=Gx++)}function l(c,h){let u=0,d=0,f=0,m=0,x=0,g=0,p=h.matrixWorldInverse;for(let y=0,w=c.length;y<w;y++){let b=c[y];if(b.isSunLight){let E=n.sun[u];E.direction.setFromMatrixPosition(b.matrixWorld),E.direction.transformDirection(p),u++}else if(b.isDirectionalLight){let E=n.directional[d];E.direction.setFromMatrixPosition(b.matrixWorld),i.setFromMatrixPosition(b.target.matrixWorld),E.direction.sub(i),E.direction.transformDirection(p),d++}else if(b.isSpotLight){let E=n.spot[m];E.position.setFromMatrixPosition(b.matrixWorld),E.position.applyMatrix4(p),E.direction.setFromMatrixPosition(b.matrixWorld),i.setFromMatrixPosition(b.target.matrixWorld),E.direction.sub(i),E.direction.transformDirection(p),m++}else if(b.isRectAreaLight){let E=n.rectArea[x];E.position.setFromMatrixPosition(b.matrixWorld),E.position.applyMatrix4(p),a.identity(),r.copy(b.matrixWorld),r.premultiply(p),a.extractRotation(r),E.halfWidth.set(b.width*.5,0,0),E.halfHeight.set(0,b.height*.5,0),E.halfWidth.applyMatrix4(a),E.halfHeight.applyMatrix4(a),x++}else if(b.isPointLight){let E=n.point[f];E.position.setFromMatrixPosition(b.matrixWorld),E.position.applyMatrix4(p),f++}else if(b.isHemisphereLight){let E=n.hemi[g];E.direction.setFromMatrixPosition(b.matrixWorld),E.direction.transformDirection(p),g++}}}return{setup:o,setupView:l,state:n}}function Bd(s){let t=new Xx(s),e=[],n=[],i=[];function r(u){h.camera=u,e.length=0,n.length=0,i.length=0}function a(u){u.isLightProbeGrid?i.push(u):e.push(u)}function o(u){n.push(u)}function l(){t.setup(e),i.sort((u,d)=>u.priority-d.priority||u.id-d.id)}function c(u){t.setupView(e,u)}let h={lightsArray:e,shadowsArray:n,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function qx(s){let t=new WeakMap;function e(i,r=0){let a=t.get(i),o;return a===void 0?(o=new Bd(s),t.set(i,[o])):r>=a.length?(o=new Bd(s),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}var Yx=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Zx=`uniform sampler2D shadow_pass;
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
}`,Jx=[new I(1,0,0),new I(-1,0,0),new I(0,1,0),new I(0,-1,0),new I(0,0,1),new I(0,0,-1)],$x=[new I(0,-1,0),new I(0,-1,0),new I(0,0,1),new I(0,0,-1),new I(0,-1,0),new I(0,-1,0)],kd=new zt,za=new I,cu=new I;function Kx(s,t,e){let n=new hi,i=new yt,r=new yt,a=new ae,o=new Qo,l=new tl,c={},h=e.maxTextureSize,u={[di]:nn,[nn]:di,[Le]:Le},d=new _n({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new yt},radius:{value:4}},vertexShader:Yx,fragmentShader:Zx}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let m=new de;m.setAttribute("position",new re(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new Yt(m,d),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=gs;let p=this.type;this.render=function(M,_,v){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||M.length===0)return;this.type===N0&&(Ut("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=gs);let R=s.getRenderTarget(),A=s.getActiveCubeFace(),P=s.getActiveMipmapLevel(),F=s.state;F.setBlending(_s),F.buffers.depth.getReversed()===!0?F.buffers.color.setClear(0,0,0,0):F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);let D=p!==this.type;D&&_.traverse(function(G){G.material&&(Array.isArray(G.material)?G.material.forEach(Y=>Y.needsUpdate=!0):G.material.needsUpdate=!0)});for(let G=0,Y=M.length;G<Y;G++){let W=M[G],z=W.shadow;if(z===void 0){Ut("WebGLShadowMap:",W,"has no shadow.");continue}if(z.autoUpdate===!1&&z.needsUpdate===!1)continue;i.copy(z.mapSize);let U=z.getFrameExtents();i.multiply(U),r.copy(z.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(r.x=Math.floor(h/U.x),i.x=r.x*U.x,z.mapSize.x=r.x),i.y>h&&(r.y=Math.floor(h/U.y),i.y=r.y*U.y,z.mapSize.y=r.y));let V=s.state.buffers.depth.getReversed();if(z.camera._reversedDepth=V,z.map===null||D===!0){if(z.map!==null&&(z.map.depthTexture!==null&&(z.map.depthTexture.dispose(),z.map.depthTexture=null),z.map.dispose()),this.type===mr){if(W.isPointLight){Ut("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}z.map=new mn(i.x,i.y,{format:Zi,type:xn,minFilter:en,magFilter:en,generateMipmaps:!1}),z.map.texture.name=W.name+".shadowMap",z.map.depthTexture=new Kn(i.x,i.y,wn),z.map.depthTexture.name=W.name+".shadowMapDepth",z.map.depthTexture.format=oi,z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=Oe,z.map.depthTexture.magFilter=Oe}else W.isPointLight?(z.map=new Va(i.x),z.map.depthTexture=new ma(i.x,jn)):(z.map=new mn(i.x,i.y),z.map.depthTexture=new Kn(i.x,i.y,jn)),z.map.depthTexture.name=W.name+".shadowMap",z.map.depthTexture.format=oi,this.type===gs?(z.map.depthTexture.compareFunction=V?Xh:Wh,z.map.depthTexture.minFilter=en,z.map.depthTexture.magFilter=en):(z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=Oe,z.map.depthTexture.magFilter=Oe);z.camera.updateProjectionMatrix()}z.map.isWebGLCubeRenderTarget!==!0&&(z.map.width!==i.x||z.map.height!==i.y)&&z.map.setSize(i.x,i.y);let j=z.map.isWebGLCubeRenderTarget?6:z.getViewportCount();W.isPointLight!==!0&&z.updateMatrices(W,v);let ct=(z.camera.layers.mask&4294967294)!==0?z.camera.layers:v.layers;for(let ut=0;ut<j;ut++){let O=z.getCamera(ut);if(W.isPointLight){let N=z.camera,Q=z.matrix,nt=W.distance||N.far;nt!==N.far&&(N.far=nt,N.updateProjectionMatrix()),za.setFromMatrixPosition(W.matrixWorld),N.position.copy(za),cu.copy(N.position),cu.add(Jx[ut]),N.up.copy($x[ut]),N.lookAt(cu),N.updateMatrixWorld(),Q.makeTranslation(-za.x,-za.y,-za.z),kd.multiplyMatrices(N.projectionMatrix,N.matrixWorldInverse),z._frustum.setFromProjectionMatrix(kd,N.coordinateSystem,N.reversedDepth)}if(z.map.isWebGLCubeRenderTarget)s.setRenderTarget(z.map,ut),s.clear();else{ut===0&&(s.setRenderTarget(z.map),s.clear());let N=z.getViewport(ut);a.set(r.x*N.x,r.y*N.y,r.x*N.z,r.y*N.w),F.viewport(a)}n=z.getFrustum(ut),b(_,v,O,W,ct,this.type)}z.isPointLightShadow!==!0&&this.type===mr&&y(z,v),z.needsUpdate=!1}p=this.type,g.needsUpdate=!1,s.setRenderTarget(R,A,P)};function y(M,_){let v=t.update(x);d.defines.VSM_SAMPLES!==M.blurSamples&&(d.defines.VSM_SAMPLES=M.blurSamples,f.defines.VSM_SAMPLES=M.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),M.mapPass===null?M.mapPass=new mn(i.x,i.y,{format:Zi,type:xn}):(M.mapPass.width!==M.map.width||M.mapPass.height!==M.map.height)&&M.mapPass.setSize(M.map.width,M.map.height),d.uniforms.shadow_pass.value=M.map.depthTexture,d.uniforms.resolution.value.set(M.map.width,M.map.height),d.uniforms.radius.value=M.radius,s.setRenderTarget(M.mapPass),s.clear(),s.renderBufferDirect(_,null,v,d,x,null),f.uniforms.shadow_pass.value=M.mapPass.texture,f.uniforms.resolution.value.set(M.map.width,M.map.height),f.uniforms.radius.value=M.radius,s.setRenderTarget(M.map),s.clear(),s.renderBufferDirect(_,null,v,f,x,null)}function w(M,_,v,R){let A=null,P=v.isPointLight===!0?M.customDistanceMaterial:M.customDepthMaterial;if(P!==void 0)A=P;else if(A=v.isPointLight===!0?l:o,s.localClippingEnabled&&_.clipShadows===!0&&Array.isArray(_.clippingPlanes)&&_.clippingPlanes.length!==0||_.displacementMap&&_.displacementScale!==0||_.alphaMap&&_.alphaTest>0||_.map&&_.alphaTest>0||_.alphaToCoverage===!0){let F=A.uuid,D=_.uuid,G=c[F];G===void 0&&(G={},c[F]=G);let Y=G[D];Y===void 0&&(Y=A.clone(),G[D]=Y,_.addEventListener("dispose",E)),A=Y}if(A.visible=_.visible,A.wireframe=_.wireframe,R===mr?A.side=_.shadowSide!==null?_.shadowSide:_.side:A.side=_.shadowSide!==null?_.shadowSide:u[_.side],A.alphaMap=_.alphaMap,A.alphaTest=_.alphaToCoverage===!0?.5:_.alphaTest,A.map=_.map,A.clipShadows=_.clipShadows,A.clippingPlanes=_.clippingPlanes,A.clipIntersection=_.clipIntersection,A.displacementMap=_.displacementMap,A.displacementScale=_.displacementScale,A.displacementBias=_.displacementBias,A.wireframeLinewidth=_.wireframeLinewidth,A.linewidth=_.linewidth,v.isPointLight===!0&&A.isMeshDistanceMaterial===!0){let F=s.properties.get(A);F.light=v}return A}function b(M,_,v,R,A,P){if(M.visible===!1)return;if(M.layers.test(A)&&(M.isMesh||M.isLine||M.isPoints)&&(M.castShadow||M.receiveShadow&&P===mr)&&(!M.frustumCulled||M.intersectsFrustum(n))){M.modelViewMatrix.multiplyMatrices(v.matrixWorldInverse,M.matrixWorld);let G=t.update(M),Y=M.material;if(Array.isArray(Y)){let W=G.groups;for(let z=0,U=W.length;z<U;z++){let V=W[z],j=Y[V.materialIndex];if(j&&j.visible){let ct=w(M,j,R,P);M.onBeforeShadow(s,M,_,v,G,ct,V),s.renderBufferDirect(v,null,G,ct,M,V),M.onAfterShadow(s,M,_,v,G,ct,V)}}}else if(Y.visible){let W=w(M,Y,R,P);M.onBeforeShadow(s,M,_,v,G,W,null),s.renderBufferDirect(v,null,G,W,M,null),M.onAfterShadow(s,M,_,v,G,W,null)}}let D=M.children;for(let G=0,Y=D.length;G<Y;G++)b(D[G],_,v,R,A,P)}function E(M){M.target.removeEventListener("dispose",E);for(let v in c){let R=c[v],A=M.target.uuid;A in R&&(R[A].dispose(),delete R[A])}}}function jx(s,t){function e(){let L=!1,et=new ae,ht=null,lt=new ae(0,0,0,0);return{setMask:function(k){ht!==k&&!L&&(s.colorMask(k,k,k,k),ht=k)},setLocked:function(k){L=k},setClear:function(k,X,tt,$,ft){ft===!0&&(k*=$,X*=$,tt*=$),et.set(k,X,tt,$),lt.equals(et)===!1&&(s.clearColor(k,X,tt,$),lt.copy(et))},reset:function(){L=!1,ht=null,lt.set(-1,0,0,0)}}}function n(){let L=!1,et=!1,ht=null,lt=null,k=null;return{setReversed:function(X){if(et!==X){let tt=t.get("EXT_clip_control");X?tt.clipControlEXT(tt.LOWER_LEFT_EXT,tt.ZERO_TO_ONE_EXT):tt.clipControlEXT(tt.LOWER_LEFT_EXT,tt.NEGATIVE_ONE_TO_ONE_EXT),et=X;let $=k;k=null,this.setClear($)}},getReversed:function(){return et},setTest:function(X){X?at(s.DEPTH_TEST):Rt(s.DEPTH_TEST)},setMask:function(X){ht!==X&&!L&&(s.depthMask(X),ht=X)},setFunc:function(X){if(et&&(X=pd[X]),lt!==X){switch(X){case Lo:s.depthFunc(s.NEVER);break;case Do:s.depthFunc(s.ALWAYS);break;case No:s.depthFunc(s.LESS);break;case Ks:s.depthFunc(s.LEQUAL);break;case Uo:s.depthFunc(s.EQUAL);break;case Fo:s.depthFunc(s.GEQUAL);break;case Oo:s.depthFunc(s.GREATER);break;case Bo:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}lt=X}},setLocked:function(X){L=X},setClear:function(X){k!==X&&(k=X,et&&(X=1-X),s.clearDepth(X))},reset:function(){L=!1,ht=null,lt=null,k=null,et=!1}}}function i(){let L=!1,et=null,ht=null,lt=null,k=null,X=null,tt=null,$=null,ft=null;return{setTest:function(pt){L||(pt?at(s.STENCIL_TEST):Rt(s.STENCIL_TEST))},setMask:function(pt){et!==pt&&!L&&(s.stencilMask(pt),et=pt)},setFunc:function(pt,dt,Mt){(ht!==pt||lt!==dt||k!==Mt)&&(s.stencilFunc(pt,dt,Mt),ht=pt,lt=dt,k=Mt)},setOp:function(pt,dt,Mt){(X!==pt||tt!==dt||$!==Mt)&&(s.stencilOp(pt,dt,Mt),X=pt,tt=dt,$=Mt)},setLocked:function(pt){L=pt},setClear:function(pt){ft!==pt&&(s.clearStencil(pt),ft=pt)},reset:function(){L=!1,et=null,ht=null,lt=null,k=null,X=null,tt=null,$=null,ft=null}}}let r=new e,a=new n,o=new i,l={},c=new WeakMap,h={},u={},d={},f=new WeakMap,m=[],x=null,g=!1,p=null,y=null,w=null,b=null,E=null,M=null,_=null,v=new It(0,0,0),R=0,A=!1,P=null,F=null,D=null,G=null,Y=null,W=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS),z=!1,U=0,V=s.getParameter(s.VERSION);V.indexOf("WebGL")!==-1?(U=parseFloat(/^WebGL (\d)/.exec(V)[1]),z=U>=1):V.indexOf("OpenGL ES")!==-1&&(U=parseFloat(/^OpenGL ES (\d)/.exec(V)[1]),z=U>=2);let j=null,ct={},ut=s.getParameter(s.SCISSOR_BOX),O=s.getParameter(s.VIEWPORT),N=new ae().fromArray(ut),Q=new ae().fromArray(O);function nt(L,et,ht,lt){let k=new Uint8Array(4),X=s.createTexture();s.bindTexture(L,X),s.texParameteri(L,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(L,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let tt=0;tt<ht;tt++)L===s.TEXTURE_3D||L===s.TEXTURE_2D_ARRAY?s.texImage3D(et,0,s.RGBA,1,1,lt,0,s.RGBA,s.UNSIGNED_BYTE,k):s.texImage2D(et+tt,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,k);return X}let mt={};mt[s.TEXTURE_2D]=nt(s.TEXTURE_2D,s.TEXTURE_2D,1),mt[s.TEXTURE_CUBE_MAP]=nt(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),mt[s.TEXTURE_2D_ARRAY]=nt(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),mt[s.TEXTURE_3D]=nt(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),at(s.DEPTH_TEST),a.setFunc(Ks),fe(!1),oe(Eh),at(s.CULL_FACE),ne(_s);function at(L){h[L]!==!0&&(s.enable(L),h[L]=!0)}function Rt(L){h[L]!==!1&&(s.disable(L),h[L]=!1)}function te(L,et){return L===s.FRAMEBUFFER?d[s.DRAW_FRAMEBUFFER]===et&&d[s.READ_FRAMEBUFFER]===et?!1:(s.bindFramebuffer(s.FRAMEBUFFER,et),d[s.DRAW_FRAMEBUFFER]=et,d[s.READ_FRAMEBUFFER]=et,!0):d[L]===et?!1:(s.bindFramebuffer(L,et),d[L]=et,!0)}function Ct(L){return L===s.FRAMEBUFFER&&(L=s.DRAW_FRAMEBUFFER),d[L]||null}function $t(L,et){let ht=m,lt=!1;if(L){ht=f.get(et),ht===void 0&&(ht=[],f.set(et,ht));let k=L.textures;if(ht.length!==k.length||ht[0]!==s.COLOR_ATTACHMENT0){for(let X=0,tt=k.length;X<tt;X++)ht[X]=s.COLOR_ATTACHMENT0+X;ht.length=k.length,lt=!0}}else ht[0]!==s.BACK&&(ht[0]=s.BACK,lt=!0);lt&&s.drawBuffers(ht)}function ee(L){return x!==L?(s.useProgram(L),x=L,!0):!1}let Ot={[xs]:s.FUNC_ADD,[F0]:s.FUNC_SUBTRACT,[O0]:s.FUNC_REVERSE_SUBTRACT};Ot[B0]=s.MIN,Ot[k0]=s.MAX;let Ae={[z0]:s.ZERO,[H0]:s.ONE,[V0]:s.SRC_COLOR,[Rh]:s.SRC_ALPHA,[Z0]:s.SRC_ALPHA_SATURATE,[q0]:s.DST_COLOR,[W0]:s.DST_ALPHA,[G0]:s.ONE_MINUS_SRC_COLOR,[Ch]:s.ONE_MINUS_SRC_ALPHA,[Y0]:s.ONE_MINUS_DST_COLOR,[X0]:s.ONE_MINUS_DST_ALPHA,[J0]:s.CONSTANT_COLOR,[$0]:s.ONE_MINUS_CONSTANT_COLOR,[K0]:s.CONSTANT_ALPHA,[j0]:s.ONE_MINUS_CONSTANT_ALPHA};function ne(L,et,ht,lt,k,X,tt,$,ft,pt){if(L===_s){g===!0&&(Rt(s.BLEND),g=!1);return}if(g===!1&&(at(s.BLEND),g=!0),L!==U0){if(L!==p||pt!==A){if((y!==xs||E!==xs)&&(s.blendEquation(s.FUNC_ADD),y=xs,E=xs),pt)switch(L){case gr:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Ca:s.blendFunc(s.ONE,s.ONE);break;case Th:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case Ah:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:Ht("WebGLState: Invalid blending: ",L);break}else switch(L){case gr:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Ca:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case Th:Ht("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Ah:Ht("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Ht("WebGLState: Invalid blending: ",L);break}w=null,b=null,M=null,_=null,v.set(0,0,0),R=0,p=L,A=pt}return}k=k||et,X=X||ht,tt=tt||lt,(et!==y||k!==E)&&(s.blendEquationSeparate(Ot[et],Ot[k]),y=et,E=k),(ht!==w||lt!==b||X!==M||tt!==_)&&(s.blendFuncSeparate(Ae[ht],Ae[lt],Ae[X],Ae[tt]),w=ht,b=lt,M=X,_=tt),($.equals(v)===!1||ft!==R)&&(s.blendColor($.r,$.g,$.b,ft),v.copy($),R=ft),p=L,A=!1}function Se(L,et){L.side===Le?Rt(s.CULL_FACE):at(s.CULL_FACE);let ht=L.side===nn;et&&(ht=!ht),fe(ht),L.blending===gr&&L.transparent===!1?ne(_s):ne(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),a.setFunc(L.depthFunc),a.setTest(L.depthTest),a.setMask(L.depthWrite),r.setMask(L.colorWrite);let lt=L.stencilWrite;o.setTest(lt),lt&&(o.setMask(L.stencilWriteMask),o.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),o.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),Ye(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?at(s.SAMPLE_ALPHA_TO_COVERAGE):Rt(s.SAMPLE_ALPHA_TO_COVERAGE)}function fe(L){P!==L&&(L?s.frontFace(s.CW):s.frontFace(s.CCW),P=L)}function oe(L){L!==L0?(at(s.CULL_FACE),L!==F&&(L===Eh?s.cullFace(s.BACK):L===D0?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):Rt(s.CULL_FACE),F=L}function Me(L){L!==D&&(z&&s.lineWidth(L),D=L)}function Ye(L,et,ht){L?(at(s.POLYGON_OFFSET_FILL),(G!==et||Y!==ht)&&(G=et,Y=ht,a.getReversed()&&(et=-et,ht=-ht),s.polygonOffset(et,ht))):Rt(s.POLYGON_OFFSET_FILL)}function Ne(L){L?at(s.SCISSOR_TEST):Rt(s.SCISSOR_TEST)}function Ue(L){L===void 0&&(L=s.TEXTURE0+W-1),j!==L&&(s.activeTexture(L),j=L)}function H(L,et,ht){ht===void 0&&(j===null?ht=s.TEXTURE0+W-1:ht=j);let lt=ct[ht];lt===void 0&&(lt={type:void 0,texture:void 0},ct[ht]=lt),(lt.type!==L||lt.texture!==et)&&(j!==ht&&(s.activeTexture(ht),j=ht),s.bindTexture(L,et||mt[L]),lt.type=L,lt.texture=et)}function Mn(){let L=ct[j];L!==void 0&&L.type!==void 0&&(s.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)}function be(){try{s.compressedTexImage2D(...arguments)}catch(L){Ht("WebGLState:",L)}}function Ee(){try{s.compressedTexImage3D(...arguments)}catch(L){Ht("WebGLState:",L)}}function vt(){try{s.texSubImage2D(...arguments)}catch(L){Ht("WebGLState:",L)}}function Fe(){try{s.texSubImage3D(...arguments)}catch(L){Ht("WebGLState:",L)}}function Nt(){try{s.compressedTexSubImage2D(...arguments)}catch(L){Ht("WebGLState:",L)}}function Gt(){try{s.compressedTexSubImage3D(...arguments)}catch(L){Ht("WebGLState:",L)}}function C(){try{s.texStorage2D(...arguments)}catch(L){Ht("WebGLState:",L)}}function S(){try{s.texStorage3D(...arguments)}catch(L){Ht("WebGLState:",L)}}function q(){try{s.texImage2D(...arguments)}catch(L){Ht("WebGLState:",L)}}function ot(){try{s.texImage3D(...arguments)}catch(L){Ht("WebGLState:",L)}}function rt(L){return u[L]!==void 0?u[L]:s.getParameter(L)}function gt(L,et){u[L]!==et&&(s.pixelStorei(L,et),u[L]=et)}function xt(L){N.equals(L)===!1&&(s.scissor(L.x,L.y,L.z,L.w),N.copy(L))}function it(L){Q.equals(L)===!1&&(s.viewport(L.x,L.y,L.z,L.w),Q.copy(L))}function st(L,et){let ht=c.get(et);ht===void 0&&(ht=new WeakMap,c.set(et,ht));let lt=ht.get(L);lt===void 0&&(lt=s.getUniformBlockIndex(et,L.name),s.uniformBlockBinding(et,lt,lt),ht.set(L,lt))}function _t(L,et,ht){let k=c.get(et).get(L);l[k]!==ht&&(s.bindBufferBase(s.UNIFORM_BUFFER,k,ht),l[k]=ht)}function At(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),s.pixelStorei(s.PACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.pixelStorei(s.PACK_ROW_LENGTH,0),s.pixelStorei(s.PACK_SKIP_PIXELS,0),s.pixelStorei(s.PACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_ROW_LENGTH,0),s.pixelStorei(s.UNPACK_IMAGE_HEIGHT,0),s.pixelStorei(s.UNPACK_SKIP_PIXELS,0),s.pixelStorei(s.UNPACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_SKIP_IMAGES,0),h={},u={},j=null,ct={},d={},l={},f=new WeakMap,m=[],x=null,g=!1,p=null,y=null,w=null,b=null,E=null,M=null,_=null,v=new It(0,0,0),R=0,A=!1,P=null,F=null,D=null,G=null,Y=null,N.set(0,0,s.canvas.width,s.canvas.height),Q.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:at,disable:Rt,bindFramebuffer:te,getBoundFramebuffer:Ct,drawBuffers:$t,useProgram:ee,setBlending:ne,setMaterial:Se,setFlipSided:fe,setCullFace:oe,setLineWidth:Me,setPolygonOffset:Ye,setScissorTest:Ne,activeTexture:Ue,bindTexture:H,unbindTexture:Mn,compressedTexImage2D:be,compressedTexImage3D:Ee,texImage2D:q,texImage3D:ot,pixelStorei:gt,getParameter:rt,updateUBOMapping:st,uniformBlockBinding:_t,texStorage2D:C,texStorage3D:S,texSubImage2D:vt,texSubImage3D:Fe,compressedTexSubImage2D:Nt,compressedTexSubImage3D:Gt,scissor:xt,viewport:it,reset:At}}function Qx(s,t,e,n,i,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new yt,h=new WeakMap,u=new Set,d,f=new WeakMap,m=new Set,x=new FinalizationRegistry(C=>m.delete(C)),g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function p(C,S){return g?new OffscreenCanvas(C,S):tr("canvas")}function y(C,S,q){let ot=1,rt=Gt(C);if((rt.width>q||rt.height>q)&&(ot=q/Math.max(rt.width,rt.height)),ot<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){let gt=Math.floor(ot*rt.width),xt=Math.floor(ot*rt.height);d===void 0&&(d=p(gt,xt));let it=S?p(gt,xt):d;return it.width=gt,it.height=xt,it.getContext("2d").drawImage(C,0,0,gt,xt),Ut("WebGLRenderer: Texture has been resized from ("+rt.width+"x"+rt.height+") to ("+gt+"x"+xt+")."),it}else return"data"in C&&Ut("WebGLRenderer: Image in DataTexture is too big ("+rt.width+"x"+rt.height+")."),C;return C}function w(C){return C.type===wn&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:C.generateMipmaps}function b(C){s.generateMipmap(C)}function E(C){return C.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?s.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function M(C,S,q,ot,rt,gt=!1){if(C!==null){if(s[C]!==void 0)return s[C];Ut("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let xt;ot&&(xt=t.get("EXT_texture_norm16"),xt||Ut("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let it=S;if(S===s.RED&&(q===s.FLOAT&&(it=s.R32F),q===s.HALF_FLOAT&&(it=s.R16F),q===s.UNSIGNED_BYTE&&(it=s.R8),q===s.UNSIGNED_SHORT&&xt&&(it=xt.R16_EXT),q===s.SHORT&&xt&&(it=xt.R16_SNORM_EXT)),S===s.RED_INTEGER&&(q===s.UNSIGNED_BYTE&&(it=s.R8UI),q===s.UNSIGNED_SHORT&&(it=s.R16UI),q===s.UNSIGNED_INT&&(it=s.R32UI),q===s.BYTE&&(it=s.R8I),q===s.SHORT&&(it=s.R16I),q===s.INT&&(it=s.R32I)),S===s.RG&&(q===s.FLOAT&&(it=s.RG32F),q===s.HALF_FLOAT&&(it=s.RG16F),q===s.UNSIGNED_BYTE&&(it=s.RG8),q===s.UNSIGNED_SHORT&&xt&&(it=xt.RG16_EXT),q===s.SHORT&&xt&&(it=xt.RG16_SNORM_EXT)),S===s.RG_INTEGER&&(q===s.UNSIGNED_BYTE&&(it=s.RG8UI),q===s.UNSIGNED_SHORT&&(it=s.RG16UI),q===s.UNSIGNED_INT&&(it=s.RG32UI),q===s.BYTE&&(it=s.RG8I),q===s.SHORT&&(it=s.RG16I),q===s.INT&&(it=s.RG32I)),S===s.RGB_INTEGER&&(q===s.UNSIGNED_BYTE&&(it=s.RGB8UI),q===s.UNSIGNED_SHORT&&(it=s.RGB16UI),q===s.UNSIGNED_INT&&(it=s.RGB32UI),q===s.BYTE&&(it=s.RGB8I),q===s.SHORT&&(it=s.RGB16I),q===s.INT&&(it=s.RGB32I)),S===s.RGBA_INTEGER&&(q===s.UNSIGNED_BYTE&&(it=s.RGBA8UI),q===s.UNSIGNED_SHORT&&(it=s.RGBA16UI),q===s.UNSIGNED_INT&&(it=s.RGBA32UI),q===s.BYTE&&(it=s.RGBA8I),q===s.SHORT&&(it=s.RGBA16I),q===s.INT&&(it=s.RGBA32I)),S===s.RGB&&(q===s.UNSIGNED_SHORT&&xt&&(it=xt.RGB16_EXT),q===s.SHORT&&xt&&(it=xt.RGB16_SNORM_EXT),q===s.UNSIGNED_INT_5_9_9_9_REV&&(it=s.RGB9_E5),q===s.UNSIGNED_INT_10F_11F_11F_REV&&(it=s.R11F_G11F_B10F)),S===s.RGBA){let st=gt?ea:se.getTransfer(rt);q===s.FLOAT&&(it=s.RGBA32F),q===s.HALF_FLOAT&&(it=s.RGBA16F),q===s.UNSIGNED_BYTE&&(it=st===ye?s.SRGB8_ALPHA8:s.RGBA8),q===s.UNSIGNED_SHORT&&xt&&(it=xt.RGBA16_EXT),q===s.SHORT&&xt&&(it=xt.RGBA16_SNORM_EXT),q===s.UNSIGNED_SHORT_4_4_4_4&&(it=s.RGBA4),q===s.UNSIGNED_SHORT_5_5_5_1&&(it=s.RGB5_A1)}return(it===s.R16F||it===s.R32F||it===s.RG16F||it===s.RG32F||it===s.RGBA16F||it===s.RGBA32F)&&t.get("EXT_color_buffer_float"),it}function _(C,S){let q;return C?S===null||S===jn||S===Ms?q=s.DEPTH24_STENCIL8:S===wn?q=s.DEPTH32F_STENCIL8:S===_r&&(q=s.DEPTH24_STENCIL8,Ut("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===jn||S===Ms?q=s.DEPTH_COMPONENT24:S===wn?q=s.DEPTH_COMPONENT32F:S===_r&&(q=s.DEPTH_COMPONENT16),q}function v(C,S){return w(C)===!0||C.isFramebufferTexture&&C.minFilter!==Oe&&C.minFilter!==en?Math.log2(Math.max(S.width,S.height))+1:C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?S.mipmaps.length:1}function R(C){let S=new WeakRef(C);n.get(C).__ref=S,m.add(S),x.register(C,S,S)}function A(C){let S=n.get(C).__ref;S!==void 0&&(m.delete(S),x.unregister(S))}function P(C){D(C.target)}function F(C){G(C.target)}function D(C){C.removeEventListener("dispose",P),A(C),W(C),C.isVideoTexture&&h.delete(C),C.isHTMLTexture&&u.delete(C)}function G(C){C.removeEventListener("dispose",F),A(C),U(C)}function Y(){for(let C of m){let S=C.deref();S!==void 0&&(S.isRenderTarget===!0?G(S):D(S))}m.clear(),u.clear()}function W(C){let S=n.get(C);if(S.__webglInit===void 0)return;let q=C.source,ot=f.get(q);if(ot){let rt=ot[S.__cacheKey];rt.usedTimes--,rt.usedTimes===0&&z(C),Object.keys(ot).length===0&&f.delete(q)}n.remove(C)}function z(C){let S=n.get(C);s.deleteTexture(S.__webglTexture);let q=C.source,ot=f.get(q);delete ot[S.__cacheKey],a.memory.textures--}function U(C){let S=n.get(C);S.__depthDisposeCallback&&S.__depthDisposeCallback();let q=C.depthTexture;if(q&&q.renderTarget===C&&D(q),C.isWebGLCubeRenderTarget)for(let rt=0;rt<6;rt++){if(Array.isArray(S.__webglFramebuffer[rt]))for(let gt=0;gt<S.__webglFramebuffer[rt].length;gt++)s.deleteFramebuffer(S.__webglFramebuffer[rt][gt]);else s.deleteFramebuffer(S.__webglFramebuffer[rt]);S.__webglDepthbuffer&&s.deleteRenderbuffer(S.__webglDepthbuffer[rt])}else{if(Array.isArray(S.__webglFramebuffer))for(let rt=0;rt<S.__webglFramebuffer.length;rt++)s.deleteFramebuffer(S.__webglFramebuffer[rt]);else s.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&s.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&s.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let rt=0;rt<S.__webglColorRenderbuffer.length;rt++)S.__webglColorRenderbuffer[rt]&&s.deleteRenderbuffer(S.__webglColorRenderbuffer[rt]);S.__webglDepthRenderbuffer&&s.deleteRenderbuffer(S.__webglDepthRenderbuffer)}let ot=C.textures;for(let rt=0,gt=ot.length;rt<gt;rt++){let xt=n.get(ot[rt]);xt.__webglTexture&&(s.deleteTexture(xt.__webglTexture),a.memory.textures--),n.remove(ot[rt])}n.remove(C)}let V=0;function j(){V=0}function ct(){return V}function ut(C){V=C}function O(){let C=V;return C>=i.maxTextures&&Ut("WebGLTextures: Trying to use "+(C+1)+" texture units while this GPU supports only "+i.maxTextures),V+=1,C}function N(C){let S=[];return S.push(C.wrapS),S.push(C.wrapT),S.push(C.wrapR||0),S.push(C.magFilter),S.push(C.minFilter),S.push(C.anisotropy),S.push(C.internalFormat),S.push(C.format),S.push(C.type),S.push(C.generateMipmaps),S.push(C.mipmapsAutoUpdate),S.push(C.premultiplyAlpha),S.push(C.flipY),S.push(C.unpackAlignment),S.push(C.colorSpace),S.join()}function Q(C,S){let q=n.get(C);if(C.isVideoTexture&&Fe(C),C.isRenderTargetTexture===!1&&C.isExternalTexture!==!0&&C.version>0&&q.__version!==C.version){let ot=C.image;if(ot===null)Ut("WebGLRenderer: Texture marked for update but no image data found.");else if(ot.complete===!1)Ut("WebGLRenderer: Texture marked for update but image is incomplete");else{ne(q,C,S);return}}else C.isExternalTexture&&(q.__webglTexture=C.sourceTexture?C.sourceTexture:null);e.bindTexture(s.TEXTURE_2D,q.__webglTexture,s.TEXTURE0+S)}function nt(C,S){let q=n.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&q.__version!==C.version){ne(q,C,S);return}else C.isExternalTexture&&(q.__webglTexture=C.sourceTexture?C.sourceTexture:null);e.bindTexture(s.TEXTURE_2D_ARRAY,q.__webglTexture,s.TEXTURE0+S)}function mt(C,S){let q=n.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&q.__version!==C.version){ne(q,C,S);return}e.bindTexture(s.TEXTURE_3D,q.__webglTexture,s.TEXTURE0+S)}function at(C,S){let q=n.get(C);if(C.version>0&&q.__version!==C.version){Se(q,C,S);return}e.bindTexture(s.TEXTURE_CUBE_MAP,q.__webglTexture,s.TEXTURE0+S)}let Rt={[ai]:s.REPEAT,[Bn]:s.CLAMP_TO_EDGE,[js]:s.MIRRORED_REPEAT},te={[Oe]:s.NEAREST,[fl]:s.NEAREST_MIPMAP_NEAREST,[Oh]:s.NEAREST_MIPMAP_LINEAR,[en]:s.LINEAR,[nd]:s.LINEAR_MIPMAP_NEAREST,[vs]:s.LINEAR_MIPMAP_LINEAR},Ct={[ad]:s.NEVER,[qh]:s.ALWAYS,[od]:s.LESS,[Wh]:s.LEQUAL,[ld]:s.EQUAL,[Xh]:s.GEQUAL,[cd]:s.GREATER,[hd]:s.NOTEQUAL};function $t(C,S){let q=S.magFilter,ot=S.minFilter;if(S.type===wn&&S.format!==oi&&S.format!==pi&&t.has("OES_texture_float_linear")===!1&&((q!==Oe||ot!==Oe&&ot!==fl)&&ri("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),q=Oe,ot=ot!==Oe&&ot!==en&&S.mipmaps.length>0?fl:Oe),s.texParameteri(C,s.TEXTURE_WRAP_S,Rt[S.wrapS]),s.texParameteri(C,s.TEXTURE_WRAP_T,Rt[S.wrapT]),(C===s.TEXTURE_3D||C===s.TEXTURE_2D_ARRAY)&&s.texParameteri(C,s.TEXTURE_WRAP_R,Rt[S.wrapR]),s.texParameteri(C,s.TEXTURE_MAG_FILTER,te[q]),s.texParameteri(C,s.TEXTURE_MIN_FILTER,te[ot]),S.compareFunction&&(s.texParameteri(C,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(C,s.TEXTURE_COMPARE_FUNC,Ct[S.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===Oe||S.minFilter!==Oh&&S.minFilter!==vs||S.type===wn&&t.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||n.get(S).__currentAnisotropy){let rt=t.get("EXT_texture_filter_anisotropic");s.texParameterf(C,rt.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,i.getMaxAnisotropy())),n.get(S).__currentAnisotropy=S.anisotropy}}}function ee(C,S){let q=!1;C.__webglInit===void 0&&(C.__webglInit=!0,S.addEventListener("dispose",P),R(S));let ot=S.source,rt=f.get(ot);rt===void 0&&(rt={},f.set(ot,rt));let gt=N(S);if(gt!==C.__cacheKey){rt[gt]===void 0&&(rt[gt]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,q=!0),rt[gt].usedTimes++;let xt=rt[C.__cacheKey];xt!==void 0&&(rt[C.__cacheKey].usedTimes--,xt.usedTimes===0&&z(S)),C.__cacheKey=gt,C.__webglTexture=rt[gt].texture}return q}function Ot(C,S,q){return Math.floor(Math.floor(C/q)/S)}function Ae(C,S,q,ot){let gt=C.updateRanges;if(gt.length===0)e.texSubImage2D(s.TEXTURE_2D,0,0,0,S.width,S.height,q,ot,S.data);else{gt.sort((At,L)=>At.start-L.start);let xt=0;for(let At=1;At<gt.length;At++){let L=gt[xt],et=gt[At],ht=L.start+L.count,lt=Ot(et.start,S.width,4),k=Ot(L.start,S.width,4);et.start<=ht+1&&lt===k&&Ot(et.start+et.count-1,S.width,4)===lt?L.count=Math.max(L.count,et.start+et.count-L.start):(++xt,gt[xt]=et)}gt.length=xt+1;let it=e.getParameter(s.UNPACK_ROW_LENGTH),st=e.getParameter(s.UNPACK_SKIP_PIXELS),_t=e.getParameter(s.UNPACK_SKIP_ROWS);e.pixelStorei(s.UNPACK_ROW_LENGTH,S.width);for(let At=0,L=gt.length;At<L;At++){let et=gt[At],ht=Math.floor(et.start/4),lt=Math.ceil(et.count/4),k=ht%S.width,X=Math.floor(ht/S.width),tt=lt,$=1;e.pixelStorei(s.UNPACK_SKIP_PIXELS,k),e.pixelStorei(s.UNPACK_SKIP_ROWS,X),e.texSubImage2D(s.TEXTURE_2D,0,k,X,tt,$,q,ot,S.data)}C.clearUpdateRanges(),e.pixelStorei(s.UNPACK_ROW_LENGTH,it),e.pixelStorei(s.UNPACK_SKIP_PIXELS,st),e.pixelStorei(s.UNPACK_SKIP_ROWS,_t)}}function ne(C,S,q){let ot=s.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(ot=s.TEXTURE_2D_ARRAY),S.isData3DTexture&&(ot=s.TEXTURE_3D);let rt=ee(C,S),gt=S.source;e.bindTexture(ot,C.__webglTexture,s.TEXTURE0+q);let xt=n.get(gt);if(gt.version!==xt.__version||rt===!0){if(e.activeTexture(s.TEXTURE0+q),(typeof ImageBitmap<"u"&&S.image instanceof ImageBitmap)===!1){let $=se.getPrimaries(se.workingColorSpace),ft=S.colorSpace===Ln?null:se.getPrimaries(S.colorSpace),pt=S.colorSpace===Ln||$===ft?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,S.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,pt)}e.pixelStorei(s.UNPACK_ALIGNMENT,S.unpackAlignment);let st=y(S.image,!1,i.maxTextureSize);st=Nt(S,st);let _t=r.convert(S.format,S.colorSpace),At=r.convert(S.type),L=M(S.internalFormat,_t,At,S.normalized,S.colorSpace,S.isVideoTexture);$t(ot,S);let et,ht=S.mipmaps,lt=S.isVideoTexture!==!0,k=xt.__version===void 0||rt===!0,X=gt.dataReady,tt=v(S,st);if(S.isDepthTexture)L=_(S.format===pi,S.type),k&&(lt?e.texStorage2D(s.TEXTURE_2D,1,L,st.width,st.height):e.texImage2D(s.TEXTURE_2D,0,L,st.width,st.height,0,_t,At,null));else if(S.isDataTexture)if(ht.length>0){lt&&k&&e.texStorage2D(s.TEXTURE_2D,tt,L,ht[0].width,ht[0].height);for(let $=0,ft=ht.length;$<ft;$++)et=ht[$],lt?X&&e.texSubImage2D(s.TEXTURE_2D,$,0,0,et.width,et.height,_t,At,et.data):e.texImage2D(s.TEXTURE_2D,$,L,et.width,et.height,0,_t,At,et.data);S.generateMipmaps=!1}else lt?(k&&e.texStorage2D(s.TEXTURE_2D,tt,L,st.width,st.height),X&&Ae(S,st,_t,At)):e.texImage2D(s.TEXTURE_2D,0,L,st.width,st.height,0,_t,At,st.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){lt&&k&&e.texStorage3D(s.TEXTURE_2D_ARRAY,tt,L,ht[0].width,ht[0].height,st.depth);for(let $=0,ft=ht.length;$<ft;$++)if(et=ht[$],S.format!==Sn)if(_t!==null)if(lt){if(X)if(S.layerUpdates.size>0){let pt=nu(et.width,et.height,S.format,S.type);for(let dt of S.layerUpdates){let Mt=et.data.subarray(dt*pt/et.data.BYTES_PER_ELEMENT,(dt+1)*pt/et.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,$,0,0,dt,et.width,et.height,1,_t,Mt)}}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,$,0,0,0,et.width,et.height,st.depth,_t,et.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,$,L,et.width,et.height,st.depth,0,et.data,0,0);else Ut("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else lt?X&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,$,0,0,0,et.width,et.height,st.depth,_t,At,et.data):e.texImage3D(s.TEXTURE_2D_ARRAY,$,L,et.width,et.height,st.depth,0,_t,At,et.data);S.layerUpdates.size>0&&S.clearLayerUpdates()}else{lt&&k&&e.texStorage2D(s.TEXTURE_2D,tt,L,ht[0].width,ht[0].height);for(let $=0,ft=ht.length;$<ft;$++)et=ht[$],S.format!==Sn?_t!==null?lt?X&&e.compressedTexSubImage2D(s.TEXTURE_2D,$,0,0,et.width,et.height,_t,et.data):e.compressedTexImage2D(s.TEXTURE_2D,$,L,et.width,et.height,0,et.data):Ut("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):lt?X&&e.texSubImage2D(s.TEXTURE_2D,$,0,0,et.width,et.height,_t,At,et.data):e.texImage2D(s.TEXTURE_2D,$,L,et.width,et.height,0,_t,At,et.data)}else if(S.isDataArrayTexture)if(lt){if(k&&e.texStorage3D(s.TEXTURE_2D_ARRAY,tt,L,st.width,st.height,st.depth),X)if(S.layerUpdates.size>0){let $=nu(st.width,st.height,S.format,S.type);for(let ft of S.layerUpdates){let pt=st.data.subarray(ft*$/st.data.BYTES_PER_ELEMENT,(ft+1)*$/st.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,ft,st.width,st.height,1,_t,At,pt)}S.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,st.width,st.height,st.depth,_t,At,st.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,L,st.width,st.height,st.depth,0,_t,At,st.data);else if(S.isData3DTexture)lt?(k&&e.texStorage3D(s.TEXTURE_3D,tt,L,st.width,st.height,st.depth),X&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,st.width,st.height,st.depth,_t,At,st.data)):e.texImage3D(s.TEXTURE_3D,0,L,st.width,st.height,st.depth,0,_t,At,st.data);else if(S.isFramebufferTexture){if(k)if(lt)e.texStorage2D(s.TEXTURE_2D,tt,L,st.width,st.height);else{let $=st.width,ft=st.height;for(let pt=0;pt<tt;pt++)e.texImage2D(s.TEXTURE_2D,pt,L,$,ft,0,_t,At,null),$>>=1,ft>>=1}}else if(S.isHTMLTexture){if(typeof s.texElementSubImage2D=="function"){let $=s.canvas;if($.getAttribute("content")!=="drawable"&&$.setAttribute("content","drawable"),st.hasAttribute("drawable")||st.setAttribute("drawable",""),st.parentNode!==$){$.appendChild(st),u.add(S),$.onpaint=Mt=>{let qt=Mt.changedElements;for(let Ce of u)qt.includes(Ce.image)&&(Ce.needsUpdate=!0)},$.requestPaint();return}let ft;try{ft=$.getElementImageDefaultSize(st)}catch(Mt){if(Mt.name!=="InvalidStateError")throw Mt;$.requestPaint();return}let pt=Math.ceil(ft.width),dt=Math.ceil(ft.height);if(pt===0||dt===0)return;(k||C.__width!==pt||C.__height!==dt)&&(e.texImage2D(s.TEXTURE_2D,0,s.RGBA8,pt,dt,0,s.RGBA,s.UNSIGNED_BYTE,null),C.__width=pt,C.__height=dt),s.texElementSubImage2D(s.TEXTURE_2D,0,0,0,st,{width:pt,height:dt}),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE)}}else if(ht.length>0){if(lt&&k){let $=Gt(ht[0]);e.texStorage2D(s.TEXTURE_2D,tt,L,$.width,$.height)}for(let $=0,ft=ht.length;$<ft;$++)et=ht[$],lt?X&&e.texSubImage2D(s.TEXTURE_2D,$,0,0,_t,At,et):e.texImage2D(s.TEXTURE_2D,$,L,_t,At,et);S.generateMipmaps=!1}else if(lt){if(k){let $=Gt(st);e.texStorage2D(s.TEXTURE_2D,tt,L,$.width,$.height)}X&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,_t,At,st)}else e.texImage2D(s.TEXTURE_2D,0,L,_t,At,st);w(S)&&S.mipmapsAutoUpdate===!0&&b(ot),xt.__version=gt.version,S.onUpdate&&S.onUpdate(S)}C.__version=S.version}function Se(C,S,q){if(S.image.length!==6)return;let ot=ee(C,S),rt=S.source;e.bindTexture(s.TEXTURE_CUBE_MAP,C.__webglTexture,s.TEXTURE0+q);let gt=n.get(rt);if(rt.version!==gt.__version||ot===!0){e.activeTexture(s.TEXTURE0+q);let xt=se.getPrimaries(se.workingColorSpace),it=S.colorSpace===Ln?null:se.getPrimaries(S.colorSpace),st=S.colorSpace===Ln||xt===it?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,S.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),e.pixelStorei(s.UNPACK_ALIGNMENT,S.unpackAlignment),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,st);let _t=S.isCompressedTexture||S.image[0].isCompressedTexture,At=S.image[0]&&S.image[0].isDataTexture,L=[];for(let dt=0;dt<6;dt++)!_t&&!At?L[dt]=y(S.image[dt],!0,i.maxCubemapSize):L[dt]=At?S.image[dt].image:S.image[dt],L[dt]=Nt(S,L[dt]);let et=L[0],ht=r.convert(S.format,S.colorSpace),lt=r.convert(S.type),k=M(S.internalFormat,ht,lt,S.normalized,S.colorSpace),X=S.isVideoTexture!==!0,tt=gt.__version===void 0||ot===!0,$=rt.dataReady,ft=v(S,et);$t(s.TEXTURE_CUBE_MAP,S);let pt;if(S.isDepthTexture){if(k=_(S.format===pi,S.type),tt)if(X)e.texStorage2D(s.TEXTURE_CUBE_MAP,1,k,et.width,et.height);else for(let dt=0;dt<6;dt++)e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0,k,et.width,et.height,0,ht,lt,null)}else if(_t){X&&tt&&e.texStorage2D(s.TEXTURE_CUBE_MAP,ft,k,et.width,et.height);for(let dt=0;dt<6;dt++){pt=L[dt].mipmaps;for(let Mt=0;Mt<pt.length;Mt++){let qt=pt[Mt];S.format!==Sn?ht!==null?X?$&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Mt,0,0,qt.width,qt.height,ht,qt.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Mt,k,qt.width,qt.height,0,qt.data):Ut("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):X?$&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Mt,0,0,qt.width,qt.height,ht,lt,qt.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Mt,k,qt.width,qt.height,0,ht,lt,qt.data)}}}else{if(pt=S.mipmaps,X&&tt){pt.length>0&&ft++;let dt=Gt(L[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,ft,k,dt.width,dt.height)}for(let dt=0;dt<6;dt++)if(At){X?$&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0,0,0,L[dt].width,L[dt].height,ht,lt,L[dt].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0,k,L[dt].width,L[dt].height,0,ht,lt,L[dt].data);for(let Mt=0;Mt<pt.length;Mt++){let Ce=pt[Mt].image[dt].image;X?$&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Mt+1,0,0,Ce.width,Ce.height,ht,lt,Ce.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Mt+1,k,Ce.width,Ce.height,0,ht,lt,Ce.data)}}else{X?$&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0,0,0,ht,lt,L[dt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0,k,ht,lt,L[dt]);for(let Mt=0;Mt<pt.length;Mt++){let qt=pt[Mt];X?$&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Mt+1,0,0,ht,lt,qt.image[dt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Mt+1,k,ht,lt,qt.image[dt])}}}w(S)&&S.mipmapsAutoUpdate===!0&&b(s.TEXTURE_CUBE_MAP),gt.__version=rt.version,S.onUpdate&&S.onUpdate(S)}C.__version=S.version}function fe(C,S,q,ot,rt,gt){let xt=r.convert(q.format,q.colorSpace),it=r.convert(q.type),st=M(q.internalFormat,xt,it,q.normalized,q.colorSpace),_t=n.get(S),At=n.get(q);if(At.__renderTarget=S,!_t.__hasExternalTextures){let L=Math.max(1,S.width>>gt),et=Math.max(1,S.height>>gt);rt===s.TEXTURE_3D||rt===s.TEXTURE_2D_ARRAY?e.texImage3D(rt,gt,st,L,et,S.depth,0,xt,it,null):e.texImage2D(rt,gt,st,L,et,0,xt,it,null)}e.bindFramebuffer(s.FRAMEBUFFER,C),vt(S)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,ot,rt,At.__webglTexture,0,Ee(S)):(rt===s.TEXTURE_2D||rt>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&rt<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,ot,rt,At.__webglTexture,gt),e.bindFramebuffer(s.FRAMEBUFFER,null)}function oe(C,S,q){if(s.bindRenderbuffer(s.RENDERBUFFER,C),S.depthBuffer){let ot=S.depthTexture,rt=ot&&ot.isDepthTexture?ot.type:null,gt=_(S.stencilBuffer,rt),xt=S.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;vt(S)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Ee(S),gt,S.width,S.height):q?s.renderbufferStorageMultisample(s.RENDERBUFFER,Ee(S),gt,S.width,S.height):s.renderbufferStorage(s.RENDERBUFFER,gt,S.width,S.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,xt,s.RENDERBUFFER,C)}else{let ot=S.textures;for(let rt=0;rt<ot.length;rt++){let gt=ot[rt],xt=r.convert(gt.format,gt.colorSpace),it=r.convert(gt.type),st=M(gt.internalFormat,xt,it,gt.normalized,gt.colorSpace);vt(S)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Ee(S),st,S.width,S.height):q?s.renderbufferStorageMultisample(s.RENDERBUFFER,Ee(S),st,S.width,S.height):s.renderbufferStorage(s.RENDERBUFFER,st,S.width,S.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function Me(C,S,q){let ot=S.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(s.FRAMEBUFFER,C),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let rt=n.get(S.depthTexture);rt.__renderTarget=S;let gt=ot?S.depthTexture.image[0]:S.depthTexture.image;(!rt.__webglTexture||gt.width!==S.width||gt.height!==S.height)&&(gt.width=S.width,gt.height=S.height,S.depthTexture.needsUpdate=!0),ot?at(S.depthTexture,0):Q(S.depthTexture,0);let xt=rt.__webglTexture,it=Ee(S),st=ot?s.TEXTURE_CUBE_MAP_POSITIVE_X+q:s.TEXTURE_2D,_t=S.depthTexture.format===pi?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(S.depthTexture.format===oi)vt(S)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,_t,st,xt,0,it):s.framebufferTexture2D(s.FRAMEBUFFER,_t,st,xt,0);else if(S.depthTexture.format===pi)vt(S)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,_t,st,xt,0,it):s.framebufferTexture2D(s.FRAMEBUFFER,_t,st,xt,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Ye(C){let S=n.get(C),q=C.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==C.depthTexture){let ot=C.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),ot){let rt=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,ot.removeEventListener("dispose",rt)};ot.addEventListener("dispose",rt),S.__depthDisposeCallback=rt}S.__boundDepthTexture=ot}if(C.depthTexture&&!S.__autoAllocateDepthBuffer)if(q)for(let ot=0;ot<6;ot++)Me(S.__webglFramebuffer[ot],C,ot);else C.texture.mipmaps.length>0?Me(S.__webglFramebuffer[0],C,0):Me(S.__webglFramebuffer,C,0);else if(q){S.__webglDepthbuffer=[];for(let ot=0;ot<6;ot++)if(e.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer[ot]),S.__webglDepthbuffer[ot]===void 0)S.__webglDepthbuffer[ot]=s.createRenderbuffer(),oe(S.__webglDepthbuffer[ot],C,!1);else{let rt=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,gt=S.__webglDepthbuffer[ot];s.bindRenderbuffer(s.RENDERBUFFER,gt),s.framebufferRenderbuffer(s.FRAMEBUFFER,rt,s.RENDERBUFFER,gt)}}else if(C.texture.mipmaps.length>0?e.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer[0]):e.bindFramebuffer(s.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=s.createRenderbuffer(),oe(S.__webglDepthbuffer,C,!1);else{let rt=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,gt=S.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,gt),s.framebufferRenderbuffer(s.FRAMEBUFFER,rt,s.RENDERBUFFER,gt)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function Ne(C,S,q){let ot=n.get(C);S!==void 0&&fe(ot.__webglFramebuffer,C,C.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),q!==void 0&&Ye(C)}function Ue(C){let S=C.texture,q=n.get(C),ot=n.get(S);C.addEventListener("dispose",F),R(C);let rt=C.textures,gt=C.isWebGLCubeRenderTarget===!0,xt=rt.length>1;if(xt||(ot.__webglTexture===void 0&&(ot.__webglTexture=s.createTexture()),ot.__version=S.version,a.memory.textures++),gt){q.__webglFramebuffer=[];for(let it=0;it<6;it++)if(S.mipmaps.length>0){q.__webglFramebuffer[it]=[];for(let st=0;st<S.mipmaps.length;st++)q.__webglFramebuffer[it][st]=s.createFramebuffer()}else q.__webglFramebuffer[it]=s.createFramebuffer()}else{if(S.mipmaps.length>0){q.__webglFramebuffer=[];for(let it=0;it<S.mipmaps.length;it++)q.__webglFramebuffer[it]=s.createFramebuffer()}else q.__webglFramebuffer=s.createFramebuffer();if(xt)for(let it=0,st=rt.length;it<st;it++){let _t=n.get(rt[it]);_t.__webglTexture===void 0&&(_t.__webglTexture=s.createTexture(),a.memory.textures++)}if(C.samples>0&&vt(C)===!1){q.__webglMultisampledFramebuffer=s.createFramebuffer(),q.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,q.__webglMultisampledFramebuffer);for(let it=0;it<rt.length;it++){let st=rt[it];q.__webglColorRenderbuffer[it]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,q.__webglColorRenderbuffer[it]);let _t=r.convert(st.format,st.colorSpace),At=r.convert(st.type),L=M(st.internalFormat,_t,At,st.normalized,st.colorSpace,C.isXRRenderTarget===!0),et=Ee(C);s.renderbufferStorageMultisample(s.RENDERBUFFER,et,L,C.width,C.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+it,s.RENDERBUFFER,q.__webglColorRenderbuffer[it])}s.bindRenderbuffer(s.RENDERBUFFER,null),C.depthBuffer&&(q.__webglDepthRenderbuffer=s.createRenderbuffer(),oe(q.__webglDepthRenderbuffer,C,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(gt){e.bindTexture(s.TEXTURE_CUBE_MAP,ot.__webglTexture),$t(s.TEXTURE_CUBE_MAP,S);for(let it=0;it<6;it++)if(S.mipmaps.length>0)for(let st=0;st<S.mipmaps.length;st++)fe(q.__webglFramebuffer[it][st],C,S,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+it,st);else fe(q.__webglFramebuffer[it],C,S,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+it,0);w(S)?b(s.TEXTURE_CUBE_MAP):S.mipmaps.length>0&&s.texParameteri(s.TEXTURE_CUBE_MAP,s.TEXTURE_MAX_LEVEL,S.mipmaps.length-1),e.unbindTexture()}else if(xt){for(let it=0,st=rt.length;it<st;it++){let _t=rt[it],At=n.get(_t),L=s.TEXTURE_2D;(C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(L=C.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(L,At.__webglTexture),$t(L,_t),fe(q.__webglFramebuffer,C,_t,s.COLOR_ATTACHMENT0+it,L,0),w(_t)&&b(L)}e.unbindTexture()}else{let it=s.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(it=C.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(it,ot.__webglTexture),$t(it,S),S.mipmaps.length>0)for(let st=0;st<S.mipmaps.length;st++)fe(q.__webglFramebuffer[st],C,S,s.COLOR_ATTACHMENT0,it,st);else fe(q.__webglFramebuffer,C,S,s.COLOR_ATTACHMENT0,it,0);w(S)?b(it):S.mipmaps.length>0&&s.texParameteri(it,s.TEXTURE_MAX_LEVEL,S.mipmaps.length-1),e.unbindTexture()}C.depthBuffer&&Ye(C)}function H(C){let S=C.textures;for(let q=0,ot=S.length;q<ot;q++){let rt=S[q];if(w(rt)&&rt.mipmapsAutoUpdate===!0){let gt=E(C),xt=n.get(rt).__webglTexture;e.bindTexture(gt,xt),b(gt),e.unbindTexture()}}}let Mn=[];function be(C){if(C.samples>0){if(vt(C)===!1){let S=C.textures,q=C.width,ot=C.height,rt=s.COLOR_BUFFER_BIT,gt=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,xt=n.get(C),it=S.length>1;if(it)for(let _t=0;_t<S.length;_t++)e.bindFramebuffer(s.FRAMEBUFFER,xt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+_t,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,xt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+_t,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,xt.__webglMultisampledFramebuffer),C.texture.mipmaps.length>0?e.bindFramebuffer(s.DRAW_FRAMEBUFFER,xt.__webglFramebuffer[0]):e.bindFramebuffer(s.DRAW_FRAMEBUFFER,xt.__webglFramebuffer);for(let _t=0;_t<S.length;_t++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(rt|=s.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(rt|=s.STENCIL_BUFFER_BIT)),it){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,xt.__webglColorRenderbuffer[_t]);let At=n.get(S[_t]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,At,0)}s.blitFramebuffer(0,0,q,ot,0,0,q,ot,rt,s.NEAREST),l===!0&&(Mn.length=0,Mn.push(s.COLOR_ATTACHMENT0+_t),C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&Mn.push(gt),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,Mn))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),it)for(let _t=0;_t<S.length;_t++){e.bindFramebuffer(s.FRAMEBUFFER,xt.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+_t,s.RENDERBUFFER,xt.__webglColorRenderbuffer[_t]);let At=n.get(S[_t]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,xt.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+_t,s.TEXTURE_2D,At,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,xt.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&l){let S=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[S])}}}function Ee(C){return Math.min(i.maxSamples,C.samples)}function vt(C){let S=n.get(C);return C.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function Fe(C){let S=a.render.frame;h.get(C)!==S&&(h.set(C,S),C.update())}function Nt(C,S){let q=C.colorSpace,ot=C.format,rt=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||q!==ta&&q!==Ln&&(se.getTransfer(q)===ye?(ot!==Sn||rt!==bn)&&Ut("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Ht("WebGLTextures: Unsupported texture color space:",q)),S}function Gt(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(c.width=C.naturalWidth||C.width,c.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(c.width=C.displayWidth,c.height=C.displayHeight):(c.width=C.width,c.height=C.height),c}this.allocateTextureUnit=O,this.resetTextureUnits=j,this.getTextureUnits=ct,this.setTextureUnits=ut,this.setTexture2D=Q,this.setTexture2DArray=nt,this.setTexture3D=mt,this.setTextureCube=at,this.rebindTextures=Ne,this.setupRenderTarget=Ue,this.updateRenderTargetMipmap=H,this.updateMultisampleRenderTarget=be,this.setupDepthRenderbuffer=Ye,this.setupFrameBufferTexture=fe,this.useMultisampledRTT=vt,this.dispose=Y}function ty(s,t){function e(n,i=Ln){let r,a=se.getTransfer(i);if(n===bn)return s.UNSIGNED_BYTE;if(n===ml)return s.UNSIGNED_SHORT_4_4_4_4;if(n===gl)return s.UNSIGNED_SHORT_5_5_5_1;if(n===zh)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===Hh)return s.UNSIGNED_INT_10F_11F_11F_REV;if(n===Bh)return s.BYTE;if(n===kh)return s.SHORT;if(n===_r)return s.UNSIGNED_SHORT;if(n===pl)return s.INT;if(n===jn)return s.UNSIGNED_INT;if(n===wn)return s.FLOAT;if(n===xn)return s.HALF_FLOAT;if(n===Vh)return s.ALPHA;if(n===Gh)return s.RGB;if(n===Sn)return s.RGBA;if(n===oi)return s.DEPTH_COMPONENT;if(n===pi)return s.DEPTH_STENCIL;if(n===_l)return s.RED;if(n===xl)return s.RED_INTEGER;if(n===Zi)return s.RG;if(n===yl)return s.RG_INTEGER;if(n===vl)return s.RGBA_INTEGER;if(n===La||n===Da||n===Na||n===Ua)if(a===ye)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===La)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Da)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Na)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Ua)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===La)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Da)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Na)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Ua)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Ml||n===bl||n===wl||n===Sl)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Ml)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===bl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===wl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Sl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===El||n===Tl||n===Al||n===Rl||n===Cl||n===Fa||n===Il)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===El||n===Tl)return a===ye?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Al)return a===ye?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Rl)return r.COMPRESSED_R11_EAC;if(n===Cl)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Fa)return r.COMPRESSED_RG11_EAC;if(n===Il)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Pl||n===Ll||n===Dl||n===Nl||n===Ul||n===Fl||n===Ol||n===Bl||n===kl||n===zl||n===Hl||n===Vl||n===Gl||n===Wl)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Pl)return a===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Ll)return a===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Dl)return a===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Nl)return a===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Ul)return a===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Fl)return a===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Ol)return a===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Bl)return a===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===kl)return a===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===zl)return a===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Hl)return a===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Vl)return a===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Gl)return a===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Wl)return a===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Xl||n===ql||n===Yl)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Xl)return a===ye?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===ql)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Yl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Zl||n===Jl||n===Oa||n===$l)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Zl)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Jl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Oa)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===$l)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ms?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:e}}var ey=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,ny=`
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

}`,_u=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new ga(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new _n({vertexShader:ey,fragmentShader:ny,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Yt(new Ci(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},xu=class extends li{constructor(t,e){super();let n=this,i=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,m=null,x=typeof XRWebGLBinding<"u",g=new _u,p={},y=e.getContextAttributes(),w=null,b=null,E=[],M=[],_=new yt,v=null,R=null,A=new hn;A.viewport=new ae;let P=new hn;P.viewport=new ae;let F=[A,P],D=new hl,G=null,Y=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(N){let Q=E[N];return Q===void 0&&(Q=new ir,E[N]=Q),Q.getTargetRaySpace()},this.getControllerGrip=function(N){let Q=E[N];return Q===void 0&&(Q=new ir,E[N]=Q),Q.getGripSpace()},this.getHand=function(N){let Q=E[N];return Q===void 0&&(Q=new ir,E[N]=Q),Q.getHandSpace()};function W(N){let Q=M.indexOf(N.inputSource);if(Q===-1)return;let nt=E[Q];nt!==void 0&&(nt.update(N.inputSource,N.frame,c||a),nt.dispatchEvent({type:N.type,data:N.inputSource}))}function z(){i.removeEventListener("select",W),i.removeEventListener("selectstart",W),i.removeEventListener("selectend",W),i.removeEventListener("squeeze",W),i.removeEventListener("squeezestart",W),i.removeEventListener("squeezeend",W),i.removeEventListener("end",z),i.removeEventListener("inputsourceschange",U);for(let N=0;N<E.length;N++){let Q=M[N];Q!==null&&(M[N]=null,E[N].disconnect(Q))}G=null,Y=null,g.reset();for(let N in p)delete p[N];if(t.setRenderTarget(w),f=null,d=null,u=null,i=null,b=null,O.stop(),n.isPresenting=!1,t.setPixelRatio(v),t.setSize(_.width,_.height,!1),R!==null){let N=R.camera;N.fov=R.fov,N.zoom=R.zoom,N.updateProjectionMatrix(),R=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(N){r=N,n.isPresenting===!0&&Ut("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(N){o=N,n.isPresenting===!0&&Ut("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(N){c=N},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u===null&&x&&(u=new XRWebGLBinding(i,e)),u},this.getFrame=function(){return m},this.getSession=function(){return i},this.setSession=async function(N){if(i=N,i!==null){if(w=t.getRenderTarget(),i.addEventListener("select",W),i.addEventListener("selectstart",W),i.addEventListener("selectend",W),i.addEventListener("squeeze",W),i.addEventListener("squeezestart",W),i.addEventListener("squeezeend",W),i.addEventListener("end",z),i.addEventListener("inputsourceschange",U),y.xrCompatible!==!0&&await e.makeXRCompatible(),v=t.getPixelRatio(),t.getSize(_),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let nt=null,mt=null,at=null;y.depth&&(at=y.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,nt=y.stencil?pi:oi,mt=y.stencil?Ms:jn);let Rt={colorFormat:e.RGBA8,depthFormat:at,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer(Rt),i.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),b=new mn(d.textureWidth,d.textureHeight,{format:Sn,type:bn,depthTexture:new Kn(d.textureWidth,d.textureHeight,mt,void 0,void 0,void 0,void 0,void 0,void 0,nt),stencilBuffer:y.stencil,colorSpace:t.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let nt={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(i,e,nt),i.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),b=new mn(f.framebufferWidth,f.framebufferHeight,{format:Sn,type:bn,colorSpace:t.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await i.requestReferenceSpace(o),O.setContext(i),O.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function U(N){for(let Q=0;Q<N.removed.length;Q++){let nt=N.removed[Q],mt=M.indexOf(nt);mt>=0&&(M[mt]=null,E[mt].disconnect(nt))}for(let Q=0;Q<N.added.length;Q++){let nt=N.added[Q],mt=M.indexOf(nt);if(mt===-1){for(let Rt=0;Rt<E.length;Rt++)if(Rt>=M.length){M.push(nt),mt=Rt;break}else if(M[Rt]===null){M[Rt]=nt,mt=Rt;break}if(mt===-1)break}let at=E[mt];at&&at.connect(nt)}}function V(N,Q){Q===null?N.matrixWorld.copy(N.matrix):N.matrixWorld.multiplyMatrices(Q.matrixWorld,N.matrix),N.matrixWorldInverse.copy(N.matrixWorld).invert()}this.updateCamera=function(N){if(i===null)return;let Q=N.near,nt=N.far;g.texture!==null&&(g.depthNear>0&&(Q=g.depthNear),g.depthFar>0&&(nt=g.depthFar)),D.near=P.near=A.near=Q,D.far=P.far=A.far=nt,(G!==D.near||Y!==D.far)&&(i.updateRenderState({depthNear:D.near,depthFar:D.far}),G=D.near,Y=D.far),D.layers.mask=N.layers.mask|6,A.layers.mask=D.layers.mask&-5,P.layers.mask=D.layers.mask&-3;let mt=N.parent,at=D.cameras;V(D,mt);for(let Rt=0;Rt<at.length;Rt++)V(at[Rt],mt);D.projectionMatrix.copy(A.projectionMatrix),D.projectionMatrixInverse.copy(A.projectionMatrixInverse),R===null&&N.isPerspectiveCamera&&(R={camera:N,fov:N.fov,zoom:N.zoom}),j(N,D,mt)};function j(N,Q,nt){nt===null?N.matrix.copy(Q.matrixWorld):(N.matrix.copy(nt.matrixWorld),N.matrix.invert(),N.matrix.multiply(Q.matrixWorld)),N.matrix.decompose(N.position,N.quaternion,N.scale),N.updateMatrixWorld(!0),N.projectionMatrix.copy(Q.projectionMatrix),N.projectionMatrixInverse.copy(Q.projectionMatrixInverse),N.isPerspectiveCamera&&(N.fov=fs*2*Math.atan(1/N.projectionMatrix.elements[5]),N.zoom=1)}this.getCamera=function(){return D},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(N){l=N,d!==null&&(d.fixedFoveation=N),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=N)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(D)},this.getCameraTexture=function(N){return p[N]};let ct=null;function ut(N,Q){if(h=Q.getViewerPose(c||a),m=Q,h!==null){let nt=h.views;f!==null&&(t.setRenderTargetFramebuffer(b,f.framebuffer),t.setRenderTarget(b));let mt=!1;nt.length!==D.cameras.length&&(D.cameras.length=0,mt=!0);for(let Ct=0;Ct<nt.length;Ct++){let $t=nt[Ct],ee=null;if(f!==null)ee=f.getViewport($t);else{let Ae=u.getViewSubImage(d,$t);ee=Ae.viewport,Ct===0&&(t.setRenderTargetTextures(b,Ae.colorTexture,Ae.depthStencilTexture),t.setRenderTarget(b))}let Ot=F[Ct];Ot===void 0&&(Ot=new hn,Ot.layers.enable(Ct),Ot.viewport=new ae,F[Ct]=Ot),Ot.matrix.fromArray($t.transform.matrix),Ot.matrix.decompose(Ot.position,Ot.quaternion,Ot.scale),Ot.projectionMatrix.fromArray($t.projectionMatrix),Ot.projectionMatrixInverse.copy(Ot.projectionMatrix).invert(),Ot.viewport.set(ee.x,ee.y,ee.width,ee.height),Ct===0&&(D.matrix.copy(Ot.matrix),D.matrix.decompose(D.position,D.quaternion,D.scale)),mt===!0&&D.cameras.push(Ot)}let at=i.enabledFeatures;if(at&&at.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&x){u=n.getBinding();let Ct=u.getDepthInformation(nt[0]);Ct&&Ct.isValid&&Ct.texture&&g.init(Ct,i.renderState)}if(at&&at.includes("camera-access")&&x){t.state.unbindTexture(),u=n.getBinding();for(let Ct=0;Ct<nt.length;Ct++){let $t=nt[Ct].camera;if($t){let ee=p[$t];ee||(ee=new ga,p[$t]=ee);let Ot=u.getCameraImage($t);ee.sourceTexture=Ot}}}}for(let nt=0;nt<E.length;nt++){let mt=M[nt],at=E[nt];mt!==null&&at!==void 0&&at.update(mt,Q,c||a)}ct&&ct(N,Q),Q.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:Q}),m=null}let O=new zd;O.setAnimationLoop(ut),this.setAnimationLoop=function(N){ct=N},this.dispose=function(){}}},iy=new zt,$d=new Xt;$d.set(-1,0,0,0,1,0,0,0,1);function sy(s,t){function e(g,p){g.matrixAutoUpdate===!0&&g.updateMatrix(),p.value.copy(g.matrix)}function n(g,p){p.color.getRGB(g.fogColor.value,Qh(s)),p.isFog?(g.fogNear.value=p.near,g.fogFar.value=p.far):p.isFogExp2&&(g.fogDensity.value=p.density)}function i(g,p,y,w,b){p.isNodeMaterial?p.uniformsNeedUpdate=!1:p.isMeshBasicMaterial?r(g,p):p.isMeshLambertMaterial?(r(g,p),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)):p.isMeshToonMaterial?(r(g,p),u(g,p)):p.isMeshPhongMaterial?(r(g,p),h(g,p),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)):p.isMeshStandardMaterial?(r(g,p),d(g,p),p.isMeshPhysicalMaterial&&f(g,p,b)):p.isMeshMatcapMaterial?(r(g,p),m(g,p)):p.isMeshDepthMaterial?r(g,p):p.isMeshDistanceMaterial?(r(g,p),x(g,p)):p.isMeshNormalMaterial?r(g,p):p.isLineBasicMaterial?(a(g,p),p.isLineDashedMaterial&&o(g,p)):p.isPointsMaterial?l(g,p,y,w):p.isSpriteMaterial?c(g,p):p.isShadowMaterial?(g.color.value.copy(p.color),g.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(g,p){g.opacity.value=p.opacity,p.color&&g.diffuse.value.copy(p.color),p.emissive&&g.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(g.map.value=p.map,e(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.bumpMap&&(g.bumpMap.value=p.bumpMap,e(p.bumpMap,g.bumpMapTransform),g.bumpScale.value=p.bumpScale,p.side===nn&&(g.bumpScale.value*=-1)),p.normalMap&&(g.normalMap.value=p.normalMap,e(p.normalMap,g.normalMapTransform),g.normalScale.value.copy(p.normalScale),p.side===nn&&g.normalScale.value.negate()),p.displacementMap&&(g.displacementMap.value=p.displacementMap,e(p.displacementMap,g.displacementMapTransform),g.displacementScale.value=p.displacementScale,g.displacementBias.value=p.displacementBias),p.emissiveMap&&(g.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,g.emissiveMapTransform)),p.specularMap&&(g.specularMap.value=p.specularMap,e(p.specularMap,g.specularMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest);let y=t.get(p),w=y.envMap,b=y.envMapRotation;w&&(g.envMap.value=w,g.envMapRotation.value.setFromMatrix4(iy.makeRotationFromEuler(b)).transpose(),w.isCubeTexture&&w.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply($d),g.reflectivity.value=p.reflectivity,g.ior.value=p.ior,g.refractionRatio.value=p.refractionRatio),p.lightMap&&(g.lightMap.value=p.lightMap,g.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,g.lightMapTransform)),p.aoMap&&(g.aoMap.value=p.aoMap,g.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,g.aoMapTransform))}function a(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,p.map&&(g.map.value=p.map,e(p.map,g.mapTransform))}function o(g,p){g.dashSize.value=p.dashSize,g.totalSize.value=p.dashSize+p.gapSize,g.scale.value=p.scale}function l(g,p,y,w){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.size.value=p.size*y,g.scale.value=w*.5,p.map&&(g.map.value=p.map,e(p.map,g.uvTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function c(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.rotation.value=p.rotation,p.map&&(g.map.value=p.map,e(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function h(g,p){g.specular.value.copy(p.specular),g.shininess.value=Math.max(p.shininess,1e-4)}function u(g,p){p.gradientMap&&(g.gradientMap.value=p.gradientMap)}function d(g,p){g.metalness.value=p.metalness,p.metalnessMap&&(g.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,g.metalnessMapTransform)),g.roughness.value=p.roughness,p.roughnessMap&&(g.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,g.roughnessMapTransform)),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)}function f(g,p,y){g.ior.value=p.ior,p.diffuseRoughness>0&&(g.diffuseRoughness.value=p.diffuseRoughness,p.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=p.diffuseRoughnessMap,e(p.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),p.sheen>0&&(g.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),g.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(g.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,g.sheenColorMapTransform)),p.sheenRoughnessMap&&(g.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,g.sheenRoughnessMapTransform))),p.clearcoat>0&&(g.clearcoat.value=p.clearcoat,g.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(g.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,g.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(g.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===nn&&g.clearcoatNormalScale.value.negate())),p.dispersion>0&&(g.dispersion.value=p.dispersion),p.retroreflectivity>0&&(g.retroreflectivity.value=p.retroreflectivity),p.iridescence>0&&(g.iridescence.value=p.iridescence,g.iridescenceIOR.value=p.iridescenceIOR,g.iridescenceThicknessMinimum.value=p.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=p.iridescenceThicknessMaximum,p.iridescenceMap&&(g.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,g.iridescenceMapTransform)),p.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),p.transmission>0&&(g.transmission.value=p.transmission,g.transmissionSamplerMap.value=y.texture,g.transmissionSamplerSize.value.set(y.width,y.height),p.transmissionMap&&(g.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,g.transmissionMapTransform)),g.thickness.value=p.thickness,p.thicknessMap&&(g.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=p.attenuationDistance,g.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(g.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(g.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=p.specularIntensity,g.specularColor.value.copy(p.specularColor),p.specularColorMap&&(g.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,g.specularColorMapTransform)),p.specularIntensityMap&&(g.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,g.specularIntensityMapTransform))}function m(g,p){p.matcap&&(g.matcap.value=p.matcap)}function x(g,p){let y=t.get(p).light;g.referencePosition.value.setFromMatrixPosition(y.matrixWorld),g.nearDistance.value=y.shadow.camera.near,g.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function ry(s,t,e,n){let i={},r={};function a(y,w){let b=w.program;n.uniformBlockBinding(y,b,i[y.id])}function o(y,w){let b=i[y.id];b===void 0&&(m(y),b=l(y),i[y.id]=b,y.addEventListener("dispose",g));let E=w.program;n.updateUBOMapping(y,E);let M=t.render.frame;r[y.id]!==M&&(c(y),r[y.id]=M)}function l(y){let w=s.createBuffer(),b=y.__size,E=y.usage;return s.bindBuffer(s.UNIFORM_BUFFER,w),s.bufferData(s.UNIFORM_BUFFER,b,E),s.bindBuffer(s.UNIFORM_BUFFER,null),w}function c(y){let w=i[y.id],b=y.uniforms,E=y.__cache;s.bindBuffer(s.UNIFORM_BUFFER,w);for(let M=0,_=b.length;M<_;M++){let v=b[M];if(Array.isArray(v))for(let R=0,A=v.length;R<A;R++)h(v[R],M,R,E);else h(v,M,0,E)}s.bindBuffer(s.UNIFORM_BUFFER,null)}function h(y,w,b,E){if(d(y,w,b,E)===!0){let M=y.__offset,_=y.value;if(Array.isArray(_)){let v=0;for(let R=0;R<_.length;R++){let A=_[R],P=x(A,!0);u(A,y.__data,v),v+=P.storage/Float32Array.BYTES_PER_ELEMENT}}else u(_,y.__data,0);s.bufferSubData(s.UNIFORM_BUFFER,M,y.__data)}}function u(y,w,b){typeof y=="number"||typeof y=="boolean"?w[b]=y:y.isMatrix3?(w[b]=y.elements[0],w[b+1]=y.elements[1],w[b+2]=y.elements[2],w[b+3]=0,w[b+4]=y.elements[3],w[b+5]=y.elements[4],w[b+6]=y.elements[5],w[b+7]=0,w[b+8]=y.elements[6],w[b+9]=y.elements[7],w[b+10]=y.elements[8],w[b+11]=0):ArrayBuffer.isView(y)?w.set(y.subarray(0,w.length-b),b):y.toArray(w,b)}function d(y,w,b,E){let M=y.value,_=w+"_"+b;if(Array.isArray(M)){E[_]===void 0&&(E[_]=[]);let v=E[_],R=!1;for(let A=0;A<M.length;A++)f(M[A],v,A)===!0&&(R=!0);return R}return f(M,E,_)}function f(y,w,b){if(w[b]===void 0)return typeof y=="number"||typeof y=="boolean"?w[b]=y:ArrayBuffer.isView(y)?w[b]=y.slice():w[b]=y.clone(),!0;{let E=w[b];if(typeof y=="number"||typeof y=="boolean"){if(E!==y)return w[b]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(E.equals(y)===!1)return E.copy(y),!0}}return!1}function m(y){let w=y.uniforms,b=0,E=16;for(let _=0,v=w.length;_<v;_++){let R=Array.isArray(w[_])?w[_]:[w[_]];for(let A=0,P=R.length;A<P;A++){let F=R[A],D=Array.isArray(F.value)?F.value:[F.value],G=Array.isArray(w[_])||Array.isArray(F.value),Y=b;for(let z=0,U=D.length;z<U;z++){let V=D[z],j=x(V,G),ct=b%E,ut=ct%j.boundary,O=ct+ut;b+=ut,O!==0&&E-O<j.storage&&(b+=E-O),z===0&&(Y=b),b+=j.storage}let W=F.type==="int"?Int32Array:F.type==="uint"?Uint32Array:Float32Array;F.__data=new W((b-Y)/Float32Array.BYTES_PER_ELEMENT),F.__offset=Y}}let M=b%E;return M>0&&(b+=E-M),y.__size=b,y.__cache={},this}function x(y,w){let b={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(b.boundary=4,b.storage=4):y.isVector2?(b.boundary=8,b.storage=8):y.isVector3||y.isColor?(b.boundary=16,b.storage=12):y.isVector4?(b.boundary=16,b.storage=16):y.isMatrix3?(b.boundary=16,b.storage=48):y.isMatrix4?(b.boundary=16,b.storage=64):y.isTexture?Ut("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(b.boundary=16,b.storage=y.byteLength):Ut("WebGLRenderer: Unsupported uniform value type.",y),w===!0&&(b.boundary=16,b.storage=Math.ceil(b.storage/16)*16),b}function g(y){let w=y.target;w.removeEventListener("dispose",g),s.deleteBuffer(i[w.id]),delete i[w.id],delete r[w.id]}function p(){for(let y in i)s.deleteBuffer(i[y]);i={},r={}}return{bind:a,update:o,dispose:p}}var ay=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),mi=null;function oy(){return mi===null&&(mi=new Hi(ay,16,16,Zi,xn),mi.name="DFG_LUT",mi.minFilter=en,mi.magFilter=en,mi.wrapS=Bn,mi.wrapT=Bn,mi.generateMipmaps=!1,mi.needsUpdate=!0),mi}var ic=class{constructor(t={}){let{canvas:e=ud(),context:n=null,depth:i=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=bn}=t;this.isWebGLRenderer=!0;let m;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=n.getContextAttributes().alpha}else m=a;let x=f,g=new Set([vl,yl,xl]),p=new Set([bn,jn,_r,Ms,ml,gl]),y=new Uint32Array(4),w=new Int32Array(4),b={textures:[],min:[],max:[],resolution:[],intensity:[]},E=null,M=null,_=[],v=[],R=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=fi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let A=this,P=!1,F=null,D=null,G=null,Y=null;this._outputColorSpace=$e;let W=0,z=0,U=null,V=-1,j=null,ct=new ae,ut=new ae,O=null,N=new It(0),Q=0,nt=e.width,mt=e.height,at=1,Rt=null,te=null,Ct=new ae(0,0,nt,mt),$t=new ae(0,0,nt,mt),ee=!1,Ot=new hi,Ae=new Wo,ne=!1,Se=!1,fe=new zt,oe=new I,Me=new ae,Ye={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Ne=!1;function Ue(){return U===null?at:1}let H=n;function Mn(T,B){return e.getContext(T,B)}let be,Ee,vt,Fe,Nt,Gt,C,S,q,ot,rt,gt,xt,it,st,_t,At,L,et,ht,lt,k,X;try{let T={alpha:!0,depth:i,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"188"}`),e.addEventListener("webglcontextlost",ft,!1),e.addEventListener("webglcontextrestored",pt,!1),e.addEventListener("webglcontextcreationerror",dt,!1),H===null){let B="webgl2";if(H=Mn(B,T),H===null)throw Mn(B)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}tt()}catch(T){throw e.removeEventListener("webglcontextlost",ft,!1),e.removeEventListener("webglcontextrestored",pt,!1),e.removeEventListener("webglcontextcreationerror",dt,!1),Ht("WebGLRenderer: "+T.message),T}function tt(){be=new x_(H),be.init(),lt=new ty(H,be),Ee=new o_(H,be,t,lt),vt=new jx(H,be),Ee.reversedDepthBuffer&&d&&vt.buffers.depth.setReversed(!0),D=H.createFramebuffer(),G=H.createFramebuffer(),Y=H.createFramebuffer(),Fe=new M_(H),Nt=new Bx,Gt=new Qx(H,be,vt,Nt,Ee,lt,Fe),C=new __(A),S=new vm(H),k=new r_(H,S),q=new y_(H,S,Fe,k),ot=new w_(H,q,S,k,Fe),L=new b_(H,Ee,Gt),st=new l_(Nt),rt=new Ox(A,C,be,Ee,k,st),gt=new sy(A,Nt),xt=new zx,it=new qx(be),At=new s_(A,C,vt,ot,m,l),_t=new Kx(A,ot,Ee),X=new ry(H,Fe,Ee,vt),et=new a_(H,be,Fe),ht=new v_(H,be,Fe),Fe.programs=rt.programs,A.capabilities=Ee,A.extensions=be,A.properties=Nt,A.renderLists=xt,A.shadowMap=_t,A.state=vt,A.info=Fe}x!==bn&&(R=new E_(x,e.width,e.height,o,i,r));let $=new xu(A,H);this.xr=$,this.getContext=function(){return H},this.getContextAttributes=function(){return H.getContextAttributes()},this.forceContextLoss=function(){let T=be.get("WEBGL_lose_context");T&&T.loseContext()},this.forceContextRestore=function(){let T=be.get("WEBGL_lose_context");T&&T.restoreContext()},this.getPixelRatio=function(){return at},this.setPixelRatio=function(T){T===void 0||T===at||(at=T,this.setSize(nt,mt,!1))},this.getSize=function(T){return T.set(nt,mt)},this.setSize=function(T,B,K=!0){if($.isPresenting){Ut("WebGLRenderer: Can't change size while VR device is presenting.");return}nt=T,mt=B,e.width=Math.floor(T*at),e.height=Math.floor(B*at),K===!0&&(e.style.width=T+"px",e.style.height=B+"px"),R!==null&&R.setSize(e.width,e.height),this.setViewport(0,0,T,B)},this.getDrawingBufferSize=function(T){return T.set(nt*at,mt*at).floor()},this.setDrawingBufferSize=function(T,B,K){nt=T,mt=B,at=K,e.width=Math.floor(T*K),e.height=Math.floor(B*K),R!==null&&R.setSize(e.width,e.height),this.setViewport(0,0,T,B)},this.setEffects=function(T){if(x===bn){Ht("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(T){for(let B=0;B<T.length;B++)if(T[B].isOutputPass===!0){Ut("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}R.setEffects(T||[])},this.getCurrentViewport=function(T){return T.copy(ct)},this.getViewport=function(T){return T.copy(Ct)},this.setViewport=function(T,B,K,Z){T.isVector4?Ct.set(T.x,T.y,T.z,T.w):Ct.set(T,B,K,Z),vt.viewport(ct.copy(Ct).multiplyScalar(Ue()).round())},this.getScissor=function(T){return T.copy($t)},this.setScissor=function(T,B,K,Z){T.isVector4?$t.set(T.x,T.y,T.z,T.w):$t.set(T,B,K,Z),vt.scissor(ut.copy($t).multiplyScalar(Ue()).round())},this.getScissorTest=function(){return ee},this.setScissorTest=function(T){vt.setScissorTest(ee=T)},this.setOpaqueSort=function(T){Rt=T},this.setTransparentSort=function(T){te=T},this.getClearColor=function(T){return T.copy(At.getClearColor())},this.setClearColor=function(){At.setClearColor(...arguments)},this.getClearAlpha=function(){return At.getClearAlpha()},this.setClearAlpha=function(){At.setClearAlpha(...arguments)},this.clear=function(T=!0,B=!0,K=!0){let Z=0;if(T){let J=!1;if(U!==null){let bt=U.texture.format;J=g.has(bt)}if(J){let bt=U.texture.type,Pt=p.has(bt),wt=At.getClearColor(),Tt=At.getClearAlpha(),kt=wt.r,Wt=wt.g,ie=wt.b;Pt?(y[0]=kt,y[1]=Wt,y[2]=ie,y[3]=Tt,H.clearBufferuiv(H.COLOR,0,y)):(w[0]=kt,w[1]=Wt,w[2]=ie,w[3]=Tt,H.clearBufferiv(H.COLOR,0,w))}else Z|=H.COLOR_BUFFER_BIT}B&&(Z|=H.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),K&&(Z|=H.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),Z!==0&&H.clear(Z)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(T){T.setRenderer(this),F=T},this.dispose=function(){e.removeEventListener("webglcontextlost",ft,!1),e.removeEventListener("webglcontextrestored",pt,!1),e.removeEventListener("webglcontextcreationerror",dt,!1),R!==null&&R.dispose(),At.dispose(),xt.dispose(),it.dispose(),Gt.dispose(),Nt.dispose(),C.dispose(),ot.dispose(),q.dispose(),k.dispose(),X.dispose(),rt.dispose(),$.dispose(),$.removeEventListener("sessionstart",Rn),$.removeEventListener("sessionend",Ze),Qe.stop()};function ft(T){T.preventDefault(),na("WebGLRenderer: Context Lost."),P=!0}function pt(){na("WebGLRenderer: Context Restored."),P=!1;let T=Fe.autoReset,B=_t.enabled,K=_t.autoUpdate,Z=_t.needsUpdate,J=_t.type;tt(),Fe.autoReset=T,_t.enabled=B,_t.autoUpdate=K,_t.needsUpdate=Z,_t.type=J}function dt(T){Ht("WebGLRenderer: A WebGL context could not be created. Reason: ",T.statusMessage)}function Mt(T){let B=T.target;B.removeEventListener("dispose",Mt),qt(B)}function qt(T){Ce(T),Nt.remove(T)}function Ce(T){let B=Nt.get(T).programs;B!==void 0&&(B.forEach(function(K){rt.releaseProgram(K)}),(T.isShaderMaterial||T.isNodeMaterial)&&rt.releaseShaderCache(T))}this.renderBufferDirect=function(T,B,K,Z,J,bt){B===null&&(B=Ye);let Pt=J.isMesh&&J.matrixWorld.determinantAffine()<0,wt=ap(T,B,K,Z,J);vt.setMaterial(Z,Pt);let Tt=K.index,kt=1;if(Z.wireframe===!0){if(Tt=q.getWireframeAttribute(K),Tt===void 0)return;kt=2}let Wt=K.drawRange,ie=K.attributes.position,Dt=Wt.start*kt,Qt=(Wt.start+Wt.count)*kt;bt!==null&&(Dt=Math.max(Dt,bt.start*kt),Qt=Math.min(Qt,(bt.start+bt.count)*kt)),Tt!==null?(Dt=Math.max(Dt,0),Qt=Math.min(Qt,Tt.count)):ie!=null&&(Dt=Math.max(Dt,0),Qt=Math.min(Qt,ie.count));let Be=Qt-Dt;if(Be<0||Be===1/0)return;k.setup(J,Z,wt,K,Tt);let Re,Te=et;if(Tt!==null&&(Re=S.get(Tt),Te=ht,Te.setIndex(Re)),J.isMesh)Z.wireframe===!0?(vt.setLineWidth(Z.wireframeLinewidth*Ue()),Te.setMode(H.LINES)):Te.setMode(H.TRIANGLES);else if(J.isLine){let an=Z.linewidth;an===void 0&&(an=1),vt.setLineWidth(an*Ue()),J.isLineSegments?Te.setMode(H.LINES):J.isLineLoop?Te.setMode(H.LINE_LOOP):Te.setMode(H.LINE_STRIP)}else J.isPoints?Te.setMode(H.POINTS):J.isSprite&&Te.setMode(H.TRIANGLES);if(J.isBatchedMesh)if(be.get("WEBGL_multi_draw"))Te.renderMultiDraw(J._multiDrawStarts,J._multiDrawCounts,J._multiDrawCount);else{let an=J._multiDrawStarts,Lt=J._multiDrawCounts,fn=J._multiDrawCount,ge=Tt?S.get(Tt).bytesPerElement:1,rs=Nt.get(Z).currentProgram.getUniforms();for(let on=0;on<fn;on++)rs.setValue(H,"_gl_DrawID",on),Te.render(an[on]/ge,Lt[on])}else if(J.isInstancedMesh)Te.renderInstances(Dt,Be,J.count);else if(K.isInstancedBufferGeometry){let an=K._maxInstanceCount!==void 0?K._maxInstanceCount:1/0,Lt=Math.min(K.instanceCount,an);Te.renderInstances(Dt,Be,Lt)}else Te.render(Dt,Be)};function we(T,B,K,Z){F!==null&&T.isNodeMaterial&&F.setObject(Z,T),ne===!0&&st.setState(T,K,!1),T.transparent===!0&&T.side===Le&&T.forceSinglePass===!1?(T.side=nn,T.needsUpdate=!0,Or(T,B,Z),T.side=di,T.needsUpdate=!0,Or(T,B,Z),T.side=Le):Or(T,B,Z)}this.compile=function(T,B,K=null){K===null&&(K=T),F!==null&&F.renderStart(T,B,K),M=it.get(K),M.init(B),v.push(M),K.traverseVisible(function(J){J.isLight&&J.layers.test(B.layers)&&(M.pushLight(J),J.castShadow&&M.pushShadow(J))}),T!==K&&T.traverseVisible(function(J){J.isLight&&J.layers.test(B.layers)&&(M.pushLight(J),J.castShadow&&M.pushShadow(J))}),M.setupLights(),F!==null&&F.updateLights(M.state.lightsArray),Se=this.localClippingEnabled,ne=st.init(this.clippingPlanes,Se),ne===!0&&st.setGlobalState(this.clippingPlanes,B),F!==null&&_t.render(M.state.shadowsArray,K,B);let Z=new Set;return T.traverse(function(J){if(!(J.isMesh||J.isPoints||J.isLine||J.isSprite))return;let bt=J.material;if(bt)if(Array.isArray(bt))for(let Pt=0;Pt<bt.length;Pt++){let wt=bt[Pt];we(wt,K,B,J),Z.add(wt)}else we(bt,K,B,J),Z.add(bt)}),M=v.pop(),F!==null&&F.renderEnd(),Z},this.compileAsync=function(T,B,K=null){let Z=this.compile(T,B,K);return new Promise(J=>{function bt(){if(Z.forEach(function(Pt){let Tt=Nt.get(Pt).currentProgram;(Tt===void 0||Tt.isReady())&&Z.delete(Pt)}),Z.size===0){J(T);return}setTimeout(bt,10)}be.get("KHR_parallel_shader_compile")!==null?bt():setTimeout(bt,10)})};let ce=null;function An(T){ce&&ce(T)}function Rn(){Qe.stop()}function Ze(){Qe.start()}let Qe=new zd;Qe.setAnimationLoop(An),typeof self<"u"&&Qe.setContext(self),this.setAnimationLoop=function(T){ce=T,$.setAnimationLoop(T),T===null?Qe.stop():Qe.start()},$.addEventListener("sessionstart",Rn),$.addEventListener("sessionend",Ze),this.render=function(T,B){if(B!==void 0&&B.isCamera!==!0){Ht("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(P===!0)return;F!==null&&F.renderStart(T,B);let K=$.enabled===!0&&$.isPresenting===!0,Z=R!==null&&(U===null||K)&&R.begin(A,U);if(T.matrixWorldAutoUpdate===!0&&T.updateMatrixWorld(),B.parent===null&&B.matrixWorldAutoUpdate===!0&&B.updateMatrixWorld(),$.enabled===!0&&$.isPresenting===!0&&(R===null||R.isCompositing()===!1)&&($.cameraAutoUpdate===!0&&$.updateCamera(B),B=$.getCamera()),T.isScene===!0&&T.onBeforeRender(A,T,B,U),M=it.get(T,v.length),M.init(B),M.state.textureUnits=Gt.getTextureUnits(),v.push(M),fe.multiplyMatrices(B.projectionMatrix,B.matrixWorldInverse),B.isArrayCamera?Ae.setFromArrayCamera(B):Ot.setFromProjectionMatrix(fe,kn,B.reversedDepth),Se=this.localClippingEnabled,ne=st.init(this.clippingPlanes,Se),E=xt.get(T,_.length),E.init(),_.push(E),this.info.render.frame++,$.enabled===!0&&$.isPresenting===!0){let Pt=A.xr.getDepthSensingMesh();Pt!==null&&Un(Pt,B,-1/0,A.sortObjects)}Un(T,B,0,A.sortObjects),E.finish(),F!==null&&F.updateLights(M.state.lightsArray),A.sortObjects===!0&&E.sort(Rt,te),Ne=$.enabled===!1||$.isPresenting===!1||$.hasDepthSensing()===!1,Ne&&At.addToRenderList(E,T),this.info.autoReset===!0&&this.info.reset(),ne===!0&&st.beginShadows();let J=M.state.shadowsArray;if(_t.render(J,T,B),ne===!0&&st.endShadows(),(Z&&R.hasRenderPass())===!1){let Pt=E.opaque,wt=E.transmissive;if(M.setupLights(),B.isArrayCamera){let Tt=B.cameras;if(wt.length>0)for(let kt=0,Wt=Tt.length;kt<Wt;kt++){let ie=Tt[kt];tn(Pt,wt,T,ie)}Ne&&At.render(T);for(let kt=0,Wt=Tt.length;kt<Wt;kt++){let ie=Tt[kt];Kt(E,T,ie,ie.viewport)}}else wt.length>0&&tn(Pt,wt,T,B),Ne&&At.render(T),Kt(E,T,B)}U!==null&&z===0&&(Gt.updateMultisampleRenderTarget(U),Gt.updateRenderTargetMipmap(U)),Z&&R.end(A),T.isScene===!0&&T.onAfterRender(A,T,B),k.resetDefaultState(),V=-1,j=null,v.pop(),v.length>0?(M=v[v.length-1],Gt.setTextureUnits(M.state.textureUnits),ne===!0&&st.setGlobalState(A.clippingPlanes,M.state.camera)):M=null,_.pop(),_.length>0?E=_[_.length-1]:E=null,F!==null&&F.renderEnd()};function Un(T,B,K,Z){if(T.visible===!1)return;if(T.layers.test(B.layers)){if(T.isGroup)K=T.renderOrder;else if(T.isLOD)T.autoUpdate===!0&&T.update(B);else if(T.isLight)M.pushLight(T),T.castShadow&&M.pushShadow(T);else if(T.isSprite){let Pt=B.isArrayCamera?Ae:Ot;if(!T.frustumCulled||T.intersectsFrustum(Pt)){Z&&Me.setFromMatrixPosition(T.matrixWorld).applyMatrix4(fe);let wt=ot.update(T),Tt=T.material;Tt.visible&&E.push(T,wt,Tt,K,Me.z,null,B)}}else if(T.isMesh||T.isLine||T.isPoints){let Pt=B.isArrayCamera?Ae:Ot;if(!T.frustumCulled||T.intersectsFrustum(Pt)){let wt=ot.update(T),Tt=T.material;if(Z&&(T.boundingSphere!==void 0?(T.boundingSphere===null&&T.computeBoundingSphere(),Me.copy(T.boundingSphere.center)):(wt.boundingSphere===null&&wt.computeBoundingSphere(),Me.copy(wt.boundingSphere.center)),Me.applyMatrix4(T.matrixWorld).applyMatrix4(fe)),Array.isArray(Tt)){let kt=wt.groups;for(let Wt=0,ie=kt.length;Wt<ie;Wt++){let Dt=kt[Wt],Qt=Tt[Dt.materialIndex];Qt&&Qt.visible&&E.push(T,wt,Qt,K,Me.z,Dt,B)}}else Tt.visible&&E.push(T,wt,Tt,K,Me.z,null,B)}}}let bt=T.children;for(let Pt=0,wt=bt.length;Pt<wt;Pt++)Un(bt[Pt],B,K,Z)}function Kt(T,B,K,Z){let{opaque:J,transmissive:bt,transparent:Pt}=T;M.setupLightsView(K),ne===!0&&st.setGlobalState(A.clippingPlanes,K),Z&&vt.viewport(ct.copy(Z)),J.length>0&&Fn(J,B,K),bt.length>0&&Fn(bt,B,K),Pt.length>0&&Fn(Pt,B,K),vt.buffers.depth.setTest(!0),vt.buffers.depth.setMask(!0),vt.buffers.color.setMask(!0),vt.setPolygonOffset(!1)}function tn(T,B,K,Z){if((K.isScene===!0?K.overrideMaterial:null)!==null)return;if(M.state.transmissionRenderTarget[Z.id]===void 0){let Dt=be.has("EXT_color_buffer_half_float")||be.has("EXT_color_buffer_float");M.state.transmissionRenderTarget[Z.id]=new mn(1,1,{generateMipmaps:!0,type:Dt?xn:bn,minFilter:vs,samples:Math.max(4,Ee.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:se.workingColorSpace})}let bt=M.state.transmissionRenderTarget[Z.id],Pt=Z.viewport||ct;bt.setSize(Pt.z*A.transmissionResolutionScale,Pt.w*A.transmissionResolutionScale);let wt=A.getRenderTarget(),Tt=A.getActiveCubeFace(),kt=A.getActiveMipmapLevel();A.setRenderTarget(bt),A.getClearColor(N),Q=A.getClearAlpha(),Q<1&&A.setClearColor(16777215,.5),A.clear(),Ne&&At.render(K);let Wt=A.toneMapping;A.toneMapping=fi;let ie=Z.viewport;if(Z.viewport!==void 0&&(Z.viewport=void 0),M.setupLightsView(Z),ne===!0&&st.setGlobalState(A.clippingPlanes,Z),Fn(T,K,Z),Gt.updateMultisampleRenderTarget(bt),Gt.updateRenderTargetMipmap(bt),be.has("WEBGL_multisampled_render_to_texture")===!1){let Dt=!1;for(let Qt=0,Be=B.length;Qt<Be;Qt++){let Re=B[Qt],{object:Te,geometry:an,material:Lt,group:fn}=Re;if(Lt.side===Le&&Te.layers.test(Z.layers)){let ge=Lt.side;Lt.side=nn,Lt.needsUpdate=!0,Is(Te,K,Z,an,Lt,fn),Lt.side=ge,Lt.needsUpdate=!0,Dt=!0}}Dt===!0&&(Gt.updateMultisampleRenderTarget(bt),Gt.updateRenderTargetMipmap(bt))}A.setRenderTarget(wt,Tt,kt),A.setClearColor(N,Q),ie!==void 0&&(Z.viewport=ie),A.toneMapping=Wt}function Fn(T,B,K){let Z=B.isScene===!0?B.overrideMaterial:null;for(let J=0,bt=T.length;J<bt;J++){let Pt=T[J],{object:wt,geometry:Tt,group:kt}=Pt,Wt=Pt.material;Wt.allowOverride===!0&&Z!==null&&(Wt=Z),wt.layers.test(K.layers)&&Is(wt,B,K,Tt,Wt,kt)}}function Is(T,B,K,Z,J,bt){F!==null&&J.isNodeMaterial&&F.setObject(T,J),T.onBeforeRender(A,B,K,Z,J,bt),T.modelViewMatrix.multiplyMatrices(K.matrixWorldInverse,T.matrixWorld),T.normalMatrix.getNormalMatrix(T.modelViewMatrix),J.onBeforeRender(A,B,K,Z,T,bt),J.transparent===!0&&J.side===Le&&J.forceSinglePass===!1?(J.side=nn,J.needsUpdate=!0,A.renderBufferDirect(K,B,Z,J,T,bt),J.side=di,J.needsUpdate=!0,A.renderBufferDirect(K,B,Z,J,T,bt),J.side=Le):A.renderBufferDirect(K,B,Z,J,T,bt),T.onAfterRender(A,B,K,Z,J,bt)}function Fu(T){let B=0;for(let K of T)K.texture!==null&&B++;return B}function Or(T,B,K){B.isScene!==!0&&(B=Ye);let Z=Nt.get(T),J=M.state.lights,bt=M.state.shadowsArray,Pt=J.state.version,wt=rt.getParameters(T,J.state,bt,B,K,M.state.lightProbeGridArray),Tt=rt.getProgramCacheKey(wt),kt=Z.programs;Z.environment=T.isMeshStandardMaterial||T.isMeshLambertMaterial||T.isMeshPhongMaterial?B.environment:null,Z.fog=B.fog;let Wt=T.isMeshStandardMaterial||T.isMeshLambertMaterial&&!T.envMap||T.isMeshPhongMaterial&&!T.envMap;Z.envMap=C.get(T.envMap||Z.environment,Wt),Z.envMapRotation=Z.environment!==null&&T.envMap===null?B.environmentRotation:T.envMapRotation,kt===void 0&&(T.addEventListener("dispose",Mt),kt=new Map,Z.programs=kt,Z.programVariants=new Map);let ie=kt.get(Tt);if(ie!==void 0){if(Z.currentProgram===ie&&Z.lightsStateVersion===Pt)return Bu(T,wt),ie}else wt.uniforms=rt.getUniforms(T),F!==null&&T.isNodeMaterial&&F.build(T,K,wt),T.onBeforeCompile(wt,A),ie=rt.acquireProgram(wt,Tt),kt.set(Tt,ie),Z.uniforms=wt.uniforms;let Dt=Z.uniforms;return(!T.isShaderMaterial&&!T.isRawShaderMaterial||T.clipping===!0)&&(Dt.clippingPlanes=st.uniform),Bu(T,wt),Z.needsLights=lp(T),Z.lightsStateVersion=Pt,Z.needsLights&&(Dt.ambientLightColor.value=J.state.ambient,Dt.sunLights.value=J.state.sun,Dt.sunLightShadows.value=J.state.sunShadow,Dt.directionalLights.value=J.state.directional,Dt.directionalLightShadows.value=J.state.directionalShadow,Dt.spotLights.value=J.state.spot,Dt.spotLightShadows.value=J.state.spotShadow,Dt.rectAreaLights.value=J.state.rectArea,Dt.ltc_1.value=J.state.rectAreaLTC1,Dt.ltc_2.value=J.state.rectAreaLTC2,Dt.pointLights.value=J.state.point,Dt.pointLightShadows.value=J.state.pointShadow,Dt.hemisphereLights.value=J.state.hemi,Dt.sunShadowMatrix.value=J.state.sunShadowMatrix,Dt.sunShadowCascade.value=J.state.sunShadowCascade,Dt.directionalShadowMatrix.value=J.state.directionalShadowMatrix,Dt.spotLightMatrix.value=J.state.spotLightMatrix,Dt.spotLightMap.value=J.state.spotLightMap,Dt.pointShadowMatrix.value=J.state.pointShadowMatrix),Z.numLightProbeGrids=Fu(M.state.lightProbeGridArray),Z.currentProgram=ie,Z.uniformsList=null,ie}function rp(T,B,K,Z,J){let bt=Nt.get(T),Pt=bt.currentProgram.id+","+Z+","+J,wt=bt.programVariants.get(Pt);return wt===void 0?(wt=Or(T,B,K),bt.programVariants.set(Pt,wt)):(bt.currentProgram=wt,bt.uniformsList=null,bt.outputColorSpace=Z,bt.toneMapping=J),wt}function Ou(T){if(T.uniformsList===null){let B=T.currentProgram.getUniforms();T.uniformsList=xr.seqWithValue(B.seq,T.uniforms)}return T.uniformsList}function Bu(T,B){let K=Nt.get(T);K.outputColorSpace=B.outputColorSpace,K.batching=B.batching,K.batchingColor=B.batchingColor,K.instancing=B.instancing,K.instancingColor=B.instancingColor,K.instancingMorph=B.instancingMorph,K.skinning=B.skinning,K.morphTargets=B.morphTargets,K.morphNormals=B.morphNormals,K.morphColors=B.morphColors,K.morphTargetsCount=B.morphTargetsCount,K.numClippingPlanes=B.numClippingPlanes,K.numIntersection=B.numClipIntersection,K.vertexAlphas=B.vertexAlphas,K.vertexTangents=B.vertexTangents,K.toneMapping=B.toneMapping}function ap(T,B,K,Z,J){B.isScene!==!0&&(B=Ye),Gt.resetTextureUnits();let bt=B.fog,Pt=Z.isMeshStandardMaterial||Z.isMeshLambertMaterial||Z.isMeshPhongMaterial?B.environment:null,wt=U===null?A.outputColorSpace:U.isXRRenderTarget===!0?U.texture.colorSpace:se.workingColorSpace,Tt=Z.isMeshStandardMaterial||Z.isMeshLambertMaterial&&!Z.envMap||Z.isMeshPhongMaterial&&!Z.envMap,kt=C.get(Z.envMap||Pt,Tt),Wt=Z.vertexColors===!0&&!!K.attributes.color&&K.attributes.color.itemSize===4,ie=!!K.attributes.tangent&&(!!Z.normalMap||Z.anisotropy>0),Dt=!!K.morphAttributes.position,Qt=!!K.morphAttributes.normal,Be=!!K.morphAttributes.color,Re=fi;Z.toneMapped&&(U===null||U.isXRRenderTarget===!0)&&(Re=A.toneMapping);let Te=K.morphAttributes.position||K.morphAttributes.normal||K.morphAttributes.color,an=Te!==void 0?Te.length:0,Lt=Nt.get(Z),fn=M.state.lights;if(ne===!0&&(Se===!0||T!==j)){let Ie=T===j&&Z.id===V;st.setState(Z,T,Ie)}let ge=!1,rs=!1;Z.version===Lt.__version?Lt.needsLights&&Lt.lightsStateVersion!==fn.state.version||J.isBatchedMesh&&Lt.batching===!1||!J.isBatchedMesh&&Lt.batching===!0||J.isBatchedMesh&&Lt.batchingColor===!0&&J._colorsTexture===null||J.isBatchedMesh&&Lt.batchingColor===!1&&J._colorsTexture!==null||J.isInstancedMesh&&Lt.instancing===!1||!J.isInstancedMesh&&Lt.instancing===!0||J.isSkinnedMesh&&Lt.skinning===!1||!J.isSkinnedMesh&&Lt.skinning===!0||J.isInstancedMesh&&Lt.instancingColor===!0&&J.instanceColor===null||J.isInstancedMesh&&Lt.instancingColor===!1&&J.instanceColor!==null||J.isInstancedMesh&&Lt.instancingMorph===!0&&J.morphTexture===null||J.isInstancedMesh&&Lt.instancingMorph===!1&&J.morphTexture!==null||Lt.envMap!==kt||Z.fog===!0&&Lt.fog!==bt||Lt.numClippingPlanes!==void 0&&(Lt.numClippingPlanes!==st.numPlanes||Lt.numIntersection!==st.numIntersection)||Lt.vertexAlphas!==Wt||Lt.vertexTangents!==ie||Lt.morphTargets!==Dt||Lt.morphNormals!==Qt||Lt.morphColors!==Be||Lt.morphTargetsCount!==an||Lt.numLightProbeGrids!==Fu(M.state.lightProbeGridArray)?ge=!0:(Lt.outputColorSpace!==wt||Lt.toneMapping!==Re)&&(rs=!0):(ge=!0,Lt.__version=Z.version);let on=Lt.currentProgram;(ge===!0||rs===!0)&&(on=rs===!0?rp(Z,B,J,wt,Re):Or(Z,B,J),F&&Z.isNodeMaterial&&F.onUpdateProgram(Z,on,Lt));let $a=!1,Ui=!1,as=!1,he=on.getUniforms(),Je=Lt.uniforms;if(vt.useProgram(on.program)&&($a=!0,Ui=!0,as=!0),Z.id!==V&&(V=Z.id,Ui=!0),$a||j!==T){vt.buffers.depth.getReversed()&&T.reversedDepth!==!0&&(T._reversedDepth=!0,T.updateProjectionMatrix()),he.setValue(H,"projectionMatrix",T.projectionMatrix),he.setValue(H,"viewMatrix",T.matrixWorldInverse);let Ge=he.map.cameraPosition;Ge!==void 0&&Ge.setValue(H,oe.setFromMatrixPosition(T.matrixWorld)),Ee.logarithmicDepthBuffer&&he.setValue(H,"logDepthBufFC",2/(Math.log(T.far+1)/Math.LN2)),(Z.isMeshPhongMaterial||Z.isMeshToonMaterial||Z.isMeshLambertMaterial||Z.isMeshBasicMaterial||Z.isMeshStandardMaterial||Z.isShaderMaterial)&&he.setValue(H,"isOrthographic",T.isOrthographicCamera===!0),j!==T&&(j=T,Ui=!0,as=!0)}if(Lt.needsLights&&(fn.state.sunShadowMap.length>0&&he.setValue(H,"sunShadowMap",fn.state.sunShadowMap,Gt),fn.state.directionalShadowMap.length>0&&he.setValue(H,"directionalShadowMap",fn.state.directionalShadowMap,Gt),fn.state.spotShadowMap.length>0&&he.setValue(H,"spotShadowMap",fn.state.spotShadowMap,Gt),fn.state.pointShadowMap.length>0&&he.setValue(H,"pointShadowMap",fn.state.pointShadowMap,Gt)),J.isSkinnedMesh){he.setOptional(H,J,"bindMatrix"),he.setOptional(H,J,"bindMatrixInverse");let Ie=J.skeleton;Ie&&(Ie.boneTexture===null&&Ie.computeBoneTexture(),he.setValue(H,"boneTexture",Ie.boneTexture,Gt))}J.isBatchedMesh&&(he.setOptional(H,J,"batchingTexture"),he.setValue(H,"batchingTexture",J._matricesTexture,Gt),he.setOptional(H,J,"batchingIdTexture"),he.setValue(H,"batchingIdTexture",J._indirectTexture,Gt),he.setOptional(H,J,"batchingColorTexture"),J._colorsTexture!==null&&he.setValue(H,"batchingColorTexture",J._colorsTexture,Gt));let Gn=K.morphAttributes;if((Gn.position!==void 0||Gn.normal!==void 0||Gn.color!==void 0)&&L.update(J,K,on),(Ui||Lt.receiveShadow!==J.receiveShadow)&&(Lt.receiveShadow=J.receiveShadow,he.setValue(H,"receiveShadow",J.receiveShadow)),(Z.isMeshStandardMaterial||Z.isMeshLambertMaterial||Z.isMeshPhongMaterial)&&Z.envMap===null&&B.environment!==null&&(Je.envMapIntensity.value=B.environmentIntensity),Je.dfgLUT!==void 0&&(Je.dfgLUT.value=oy()),Ui){if(he.setValue(H,"toneMappingExposure",A.toneMappingExposure),Lt.needsLights&&op(Je,as),bt&&Z.fog===!0&&gt.refreshFogUniforms(Je,bt),gt.refreshMaterialUniforms(Je,Z,at,mt,M.state.transmissionRenderTarget[T.id]),Lt.needsLights&&Lt.numLightProbeGrids>0){let Ie=b,Ge=0;for(let ni of M.state.lightProbeGridArray)ni.texture!==null&&(Ie.textures[Ge]=ni.texture,Ie.min[Ge]=ni.boundingBox.min,Ie.max[Ge]=ni.boundingBox.max,Ie.resolution[Ge]=ni.resolution,Ie.intensity[Ge]=ni.intensity,Ge++);for(let ni in Ie)Ie[ni].length=Ge;Je.probesSH.value=Ie.textures,Je.probesMin.value=Ie.min,Je.probesMax.value=Ie.max,Je.probesResolution.value=Ie.resolution,Je.probesIntensity.value=Ie.intensity}xr.upload(H,Ou(Lt),Je,Gt)}if(Z.isShaderMaterial&&Z.uniformsNeedUpdate===!0&&(xr.upload(H,Ou(Lt),Je,Gt),Z.uniformsNeedUpdate=!1),Z.isSpriteMaterial&&he.setValue(H,"center",J.center),he.setValue(H,"modelViewMatrix",J.modelViewMatrix),he.setValue(H,"normalMatrix",J.normalMatrix),he.setValue(H,"modelMatrix",J.matrixWorld),Z.uniformsGroups!==void 0){let Ie=Z.uniformsGroups;for(let Ge=0,ni=Ie.length;Ge<ni;Ge++){let zu=Ie[Ge];X.update(zu,on),X.bind(zu,on)}}return on}function op(T,B){T.ambientLightColor.needsUpdate=B,T.sunLights.needsUpdate=B,T.sunLightShadows.needsUpdate=B,T.directionalLights.needsUpdate=B,T.directionalLightShadows.needsUpdate=B,T.pointLights.needsUpdate=B,T.pointLightShadows.needsUpdate=B,T.spotLights.needsUpdate=B,T.spotLightShadows.needsUpdate=B,T.rectAreaLights.needsUpdate=B,T.hemisphereLights.needsUpdate=B}function lp(T){return T.isMeshLambertMaterial||T.isMeshToonMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isShadowMaterial||T.isShaderMaterial&&T.lights===!0}this.getActiveCubeFace=function(){return W},this.getActiveMipmapLevel=function(){return z},this.getRenderTarget=function(){return U},this.setRenderTargetTextures=function(T,B,K){let Z=Nt.get(T);Z.__autoAllocateDepthBuffer=T.resolveDepthBuffer===!1,Z.__autoAllocateDepthBuffer===!1&&(Z.__useRenderToTexture=!1),Nt.get(T.texture).__webglTexture=B,Nt.get(T.depthTexture).__webglTexture=Z.__autoAllocateDepthBuffer?void 0:K,Z.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(T,B){let K=Nt.get(T);K.__webglFramebuffer=B,K.__useDefaultFramebuffer=B===void 0},this.setRenderTarget=function(T,B=0,K=0){U=T,W=B,z=K;let Z=null,J=!1,bt=!1;if(T){let wt=Nt.get(T);if(wt.__useDefaultFramebuffer!==void 0){vt.bindFramebuffer(H.FRAMEBUFFER,wt.__webglFramebuffer),ct.copy(T.viewport),ut.copy(T.scissor),O=T.scissorTest,vt.viewport(ct),vt.scissor(ut),vt.setScissorTest(O),V=-1;return}else if(wt.__webglFramebuffer===void 0)Gt.setupRenderTarget(T);else if(wt.__hasExternalTextures)Gt.rebindTextures(T,Nt.get(T.texture).__webglTexture,Nt.get(T.depthTexture).__webglTexture);else if(T.depthBuffer){let Wt=T.depthTexture;if(wt.__boundDepthTexture!==Wt){if(Wt!==null&&Nt.has(Wt)&&(T.width!==Wt.image.width||T.height!==Wt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Gt.setupDepthRenderbuffer(T)}}let Tt=T.texture;(Tt.isData3DTexture||Tt.isDataArrayTexture||Tt.isCompressedArrayTexture)&&(bt=!0);let kt=Nt.get(T).__webglFramebuffer;T.isWebGLCubeRenderTarget?(Array.isArray(kt[B])?Z=kt[B][K]:Z=kt[B],J=!0):T.samples>0&&Gt.useMultisampledRTT(T)===!1?Z=Nt.get(T).__webglMultisampledFramebuffer:Array.isArray(kt)?Z=kt[K]:Z=kt,ct.copy(T.viewport),ut.copy(T.scissor),O=T.scissorTest}else ct.copy(Ct).multiplyScalar(at).round(),ut.copy($t).multiplyScalar(at).round(),O=ee;if(K!==0&&(Z=D),vt.bindFramebuffer(H.FRAMEBUFFER,Z)&&vt.drawBuffers(T,Z),vt.viewport(ct),vt.scissor(ut),vt.setScissorTest(O),J){let wt=Nt.get(T.texture);H.framebufferTexture2D(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_CUBE_MAP_POSITIVE_X+B,wt.__webglTexture,K)}else if(bt){let wt=B;for(let Tt=0;Tt<T.textures.length;Tt++){let kt=Nt.get(T.textures[Tt]);H.framebufferTextureLayer(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0+Tt,kt.__webglTexture,K,wt)}}else if(T!==null&&K!==0){let wt=Nt.get(T.texture);H.framebufferTexture2D(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,wt.__webglTexture,K)}V=-1};function ku(T){let B=Nt.get(T);return(B.__readFormat!==T.format||B.__readType!==T.type)&&(B.__readFormat=T.format,B.__readType=T.type,B.__formatReadable=Ee.textureFormatReadable(T.format),B.__typeReadable=Ee.textureTypeReadable(T.type)),B}this.readRenderTargetPixels=function(T,B,K,Z,J,bt,Pt,wt=0){if(!(T&&T.isWebGLRenderTarget)){Ht("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Tt=Nt.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&Pt!==void 0&&(Tt=Tt[Pt]),Array.isArray(Tt)&&(Tt=Tt[0]),Tt){let kt=vt.getBoundFramebuffer(H.READ_FRAMEBUFFER);vt.bindFramebuffer(H.READ_FRAMEBUFFER,Tt);try{let Wt=T.textures[wt],ie=Wt.format,Dt=Wt.type;T.textures.length>1&&H.readBuffer(H.COLOR_ATTACHMENT0+wt);let Qt=ku(Wt);if(Qt.__formatReadable===!1){Ht("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Qt.__typeReadable===!1){Ht("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}B>=0&&B<=T.width-Z&&K>=0&&K<=T.height-J&&H.readPixels(B,K,Z,J,lt.convert(ie),lt.convert(Dt),bt)}finally{vt.bindFramebuffer(H.READ_FRAMEBUFFER,kt)}}},this.readRenderTargetPixelsAsync=async function(T,B,K,Z,J,bt,Pt,wt=0){if(!(T&&T.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Tt=Nt.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&Pt!==void 0&&(Tt=Tt[Pt]),Array.isArray(Tt)&&(Tt=Tt[0]),Tt)if(B>=0&&B<=T.width-Z&&K>=0&&K<=T.height-J){let kt=vt.getBoundFramebuffer(H.READ_FRAMEBUFFER);vt.bindFramebuffer(H.READ_FRAMEBUFFER,Tt);let Wt=T.textures[wt],ie=Wt.format,Dt=Wt.type;T.textures.length>1&&H.readBuffer(H.COLOR_ATTACHMENT0+wt);let Qt=ku(Wt);if(Qt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Qt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Be=H.createBuffer();H.bindBuffer(H.PIXEL_PACK_BUFFER,Be),H.bufferData(H.PIXEL_PACK_BUFFER,bt.byteLength,H.STREAM_READ),H.readPixels(B,K,Z,J,lt.convert(ie),lt.convert(Dt),0),H.bindBuffer(H.PIXEL_PACK_BUFFER,null),vt.bindFramebuffer(H.READ_FRAMEBUFFER,kt);let Re=H.fenceSync(H.SYNC_GPU_COMMANDS_COMPLETE,0);return H.flush(),await fd(H,Re,4),H.bindBuffer(H.PIXEL_PACK_BUFFER,Be),H.getBufferSubData(H.PIXEL_PACK_BUFFER,0,bt),H.bindBuffer(H.PIXEL_PACK_BUFFER,null),H.deleteBuffer(Be),H.deleteSync(Re),bt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(T,B=null,K=0){let Z=Math.pow(2,-K),J=Math.floor(T.image.width*Z),bt=Math.floor(T.image.height*Z),Pt=B!==null?B.x:0,wt=B!==null?B.y:0;Gt.setTexture2D(T,0),vt.activeTexture(H.TEXTURE0),H.copyTexSubImage2D(H.TEXTURE_2D,K,0,0,Pt,wt,J,bt),vt.unbindTexture()},this.copyTextureToTexture=function(T,B,K=null,Z=null,J=0,bt=0){let Pt,wt,Tt,kt,Wt,ie,Dt,Qt,Be,Re=T.isCompressedTexture?T.mipmaps[bt]:T.image;if(K!==null)Pt=K.max.x-K.min.x,wt=K.max.y-K.min.y,Tt=K.isBox3?K.max.z-K.min.z:1,kt=K.min.x,Wt=K.min.y,ie=K.isBox3?K.min.z:0;else{let he=Math.pow(2,-J);Pt=Math.floor(T.width*he),wt=Math.floor(T.height*he),T.isDataArrayTexture?Tt=Re.depth:T.isData3DTexture?Tt=Math.floor(Re.depth*he):Tt=1,kt=0,Wt=0,ie=0}Z!==null?(Dt=Z.x,Qt=Z.y,Be=Z.z):(Dt=0,Qt=0,Be=0);let Te=lt.convert(B.format),an=lt.convert(B.type),Lt;B.isData3DTexture?(Gt.setTexture3D(B,0),Lt=H.TEXTURE_3D):B.isDataArrayTexture||B.isCompressedArrayTexture?(Gt.setTexture2DArray(B,0),Lt=H.TEXTURE_2D_ARRAY):(Gt.setTexture2D(B,0),Lt=H.TEXTURE_2D),vt.activeTexture(H.TEXTURE0),vt.pixelStorei(H.UNPACK_FLIP_Y_WEBGL,B.flipY),vt.pixelStorei(H.UNPACK_PREMULTIPLY_ALPHA_WEBGL,B.premultiplyAlpha),vt.pixelStorei(H.UNPACK_ALIGNMENT,B.unpackAlignment);let fn=vt.getParameter(H.UNPACK_ROW_LENGTH),ge=vt.getParameter(H.UNPACK_IMAGE_HEIGHT),rs=vt.getParameter(H.UNPACK_SKIP_PIXELS),on=vt.getParameter(H.UNPACK_SKIP_ROWS),$a=vt.getParameter(H.UNPACK_SKIP_IMAGES);vt.pixelStorei(H.UNPACK_ROW_LENGTH,Re.width),vt.pixelStorei(H.UNPACK_IMAGE_HEIGHT,Re.height),vt.pixelStorei(H.UNPACK_SKIP_PIXELS,kt),vt.pixelStorei(H.UNPACK_SKIP_ROWS,Wt),vt.pixelStorei(H.UNPACK_SKIP_IMAGES,ie);let Ui=T.isDataArrayTexture||T.isData3DTexture,as=B.isDataArrayTexture||B.isData3DTexture;if(T.isDepthTexture){let he=Nt.get(T),Je=Nt.get(B),Gn=Nt.get(he.__renderTarget),Ie=Nt.get(Je.__renderTarget);vt.bindFramebuffer(H.READ_FRAMEBUFFER,Gn.__webglFramebuffer),vt.bindFramebuffer(H.DRAW_FRAMEBUFFER,Ie.__webglFramebuffer);for(let Ge=0;Ge<Tt;Ge++)Ui&&(H.framebufferTextureLayer(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,Nt.get(T).__webglTexture,J,ie+Ge),H.framebufferTextureLayer(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,Nt.get(B).__webglTexture,bt,Be+Ge)),H.blitFramebuffer(kt,Wt,kt+Pt,Wt+wt,Dt,Qt,Dt+Pt,Qt+wt,H.DEPTH_BUFFER_BIT,H.NEAREST);vt.bindFramebuffer(H.READ_FRAMEBUFFER,null),vt.bindFramebuffer(H.DRAW_FRAMEBUFFER,null)}else if(J!==0||T.isRenderTargetTexture||Nt.has(T)){let he=Nt.get(T),Je=Nt.get(B);vt.bindFramebuffer(H.READ_FRAMEBUFFER,G),vt.bindFramebuffer(H.DRAW_FRAMEBUFFER,Y);for(let Gn=0;Gn<Tt;Gn++)Ui?H.framebufferTextureLayer(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,he.__webglTexture,J,ie+Gn):H.framebufferTexture2D(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,he.__webglTexture,J),as?H.framebufferTextureLayer(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,Je.__webglTexture,bt,Be+Gn):H.framebufferTexture2D(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,Je.__webglTexture,bt),J!==0?H.blitFramebuffer(kt,Wt,kt+Pt,Wt+wt,Dt,Qt,Dt+Pt,Qt+wt,H.COLOR_BUFFER_BIT,H.NEAREST):as?H.copyTexSubImage3D(Lt,bt,Dt,Qt,Be+Gn,kt,Wt,Pt,wt):H.copyTexSubImage2D(Lt,bt,Dt,Qt,kt,Wt,Pt,wt);vt.bindFramebuffer(H.READ_FRAMEBUFFER,null),vt.bindFramebuffer(H.DRAW_FRAMEBUFFER,null)}else as?T.isDataTexture||T.isData3DTexture?H.texSubImage3D(Lt,bt,Dt,Qt,Be,Pt,wt,Tt,Te,an,Re.data):B.isCompressedArrayTexture?H.compressedTexSubImage3D(Lt,bt,Dt,Qt,Be,Re.width,Re.height,Tt,Te,Re.data):H.texSubImage3D(Lt,bt,Dt,Qt,Be,Pt,wt,Tt,Te,an,Re):T.isDataTexture?H.texSubImage2D(H.TEXTURE_2D,bt,Dt,Qt,Pt,wt,Te,an,Re.data):T.isCompressedTexture?H.compressedTexSubImage2D(H.TEXTURE_2D,bt,Dt,Qt,Re.width,Re.height,Te,Re.data):H.texSubImage2D(H.TEXTURE_2D,bt,Dt,Qt,Pt,wt,Te,an,Re);vt.pixelStorei(H.UNPACK_ROW_LENGTH,fn),vt.pixelStorei(H.UNPACK_IMAGE_HEIGHT,ge),vt.pixelStorei(H.UNPACK_SKIP_PIXELS,rs),vt.pixelStorei(H.UNPACK_SKIP_ROWS,on),vt.pixelStorei(H.UNPACK_SKIP_IMAGES,$a),bt===0&&B.generateMipmaps===!0&&B.mipmapsAutoUpdate===!0&&H.generateMipmap(Lt),vt.unbindTexture()},this.initRenderTarget=function(T){Nt.get(T).__webglFramebuffer===void 0&&Gt.setupRenderTarget(T)},this.initTexture=function(T){T.isCubeTexture?Gt.setTextureCube(T,0):T.isData3DTexture?Gt.setTexture3D(T,0):T.isDataArrayTexture||T.isCompressedArrayTexture?Gt.setTexture2DArray(T,0):Gt.setTexture2D(T,0),vt.unbindTexture()},this.resetState=function(){W=0,z=0,U=null,vt.reset(),k.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return kn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=se._getDrawingBufferColorSpace(t),e.unpackColorSpace=se._getUnpackColorSpace()}};var ac=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},ly=new ms(-1,1,1,-1,0,1),yu=class extends de{constructor(){super(),this.setAttribute("position",new Jt([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Jt([0,2,0,0,2,0],2))}},cy=new yu,oc=class{constructor(t){this._mesh=new Yt(cy,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,ly)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}};var lc=class extends ac{constructor(t,e="tDiffuse"){super(),this.textureID=e,this.uniforms=null,this.material=null,t instanceof _n?(this.uniforms=t.uniforms,this.material=t):t&&(this.uniforms=jl.clone(t.uniforms),this.material=new _n({name:t.name!==void 0?t.name:"unspecified",defines:Object.assign({},t.defines),uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader})),this._fsQuad=new oc(this.material)}render(t,e,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this._fsQuad.render(t))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};async function Kd(s){let t=new Uint8Array(await new Response(new Blob([s]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer()),e=new DataView(t.buffer).getUint32(0,!0);return{about:JSON.parse(new TextDecoder().decode(t.subarray(4,4+e))),data:t.subarray(4+e)}}function vu(s,t,e,n){let i=new Int32Array(e);for(let r=0;r<e;r+=1){let a=s[t+r]|(n?s[t+e+r]<<8:0);i[r]=a>>>1^-(a&1)}return i}function hy(s,t){let e=new Uint32Array(t.t*3),n=new Int32Array(t.v*3).fill(-1),i=new Set,r=[],a=t.ops,o=t.far,l=0,c=0,h=()=>{let d=s[a];return a+=1,d<255?d:(o+=2,s[o-2]|s[o-1]<<8)},u=(d,f,m)=>{e[c]=d,e[c+1]=f,e[c+2]=m,c+=3,i.add(d*65536+f),i.add(f*65536+m),i.add(m*65536+d)};for(;c<e.length;){if(!r.length){let p=[0,0,0];for(let E=0;E<3;E+=1){let M=h();M?p[E]=l-M:(p[E]=l,n[l*3]=E?p[E-1]:l-1,l+=1)}let[y,w,b]=p;u(y,w,b),r.push([w,y,b],[b,w,y],[y,b,w]);continue}let[d,f,m]=r.pop();if(i.has(d*65536+f))continue;let x=h();if(!x)continue;let g=l-x+1;x===1&&(g=l,n[g*3]=d,n[g*3+1]=f,n[g*3+2]=m,l+=1),u(d,f,g),r.push([g,f,d],[d,g,f])}return{index:t.v>65535?e:new Uint16Array(e),guess:n}}function uy(s,t){let e=vu(s,t.shadeAt,t.shade*3,!0),n=new Uint16Array(e.length);for(let i=0;i<n.length;i+=3){let r=(i?n[i-3]:0)+e[i];n[i]=r,n[i+1]=r+e[i+1],n[i+2]=r+e[i+2]}return n}function jd(s,t){let{index:e,guess:n}=hy(s,t),i={index:e};t.shade&&(i.shade=uy(s,t));for(let r of t.a){let{n:a,bits:o}=r,l=t.v*a,c=vu(s,r.at,l,o>8),h=new Int32Array(l),u=2**o,d=u/2;for(let f=0;f<t.v;f+=1){let m=n[f*3],x=n[f*3+1],g=n[f*3+2];for(let p=0;p<a;p+=1){let y=m<0?0:h[m*a+p];x>=0&&(y=r.flat?y:y+h[x*a+p]-h[g*a+p]),y+=c[f*a+p],h[f*a+p]=r.signed?y:y&u-1}}if(r.oct){let f=new Float32Array(t.v*3),m=u-1;for(let x=0;x<t.v;x+=1){let g=h[x*2]/m*2-1,p=h[x*2+1]/m*2-1,y=1-Math.abs(g)-Math.abs(p);if(y<0){let b=g;g=(1-Math.abs(p))*(b<0?-1:1),p=(1-Math.abs(b))*(p<0?-1:1)}let w=Math.hypot(g,p,y);f[x*3]=g/w,f[x*3+1]=p/w,f[x*3+2]=y/w}i[r.name]=f}else if(r.step){let f=new Float32Array(l);for(let m=0;m<l;m+=1)f[m]=h[m]*r.step[m%a]+(r.from?r.from[m%a]:0);i[r.name]=f}else i[r.name]=Uint8Array.from(h)}return i}function Qd(s,t){let{count:e,points:n,rows:i,step:r}=t,a={count:e,points:n};for(let o of i){let l=e*n*o.n,c=vu(s,o.at,l,o.wide),h=new Float32Array(l),u=new Int32Array(l);for(let d=0;d<e;d+=1)for(let f=0;f<n;f+=1)for(let m=0;m<o.n;m+=1){let x=(d*n+f)*o.n+m,g=c[(m*n+f)*e+d],p=f===0?d?u[x-n*o.n]:0:f===1||!o.bend?u[x-o.n]:2*u[x-o.n]-u[x-2*o.n];u[x]=p+g,h[x]=u[x]*(o.name==="place"?r:1/o.top)}a[o.name]=h}return a.wide=s.subarray(t.wide,t.wide+e),a.tone=s.subarray(t.tone,t.tone+e),a.level=s.subarray(t.level,t.level+e),a}async function Ji(s,t){let e=os(s);t?.itemStart(e);try{let n=await fetch(e);if(!n.ok)throw new Error("Not loaded: "+e);return await Kd(await n.arrayBuffer())}catch(n){throw t?.itemError(e),n}finally{t?.itemEnd(e)}}var dy={position:3,normal:3,color:3,uv:2,uv1:2,skinIndex:4,skinWeight:4,cover:1};function Li(s,t,e=[]){let n=new de,i=jd(s,t),r=[],{index:a,shade:o}=i;n.setIndex(new re(o?new a.constructor(a.length+o.length):a,1)),o&&(n.index.array.set(a),n.index.array.set(o,a.length),n.setDrawRange(0,a.length),n.userData.shade=[a.length,o.length]);for(let[l,c]of Object.entries(i))if(!(l==="index"||l==="shade")){if(l.startsWith("morph")){let h=new re(c,3);h.name=e[+l.slice(5)],r.push(h);continue}if(l==="skinWeight")for(let h=0;h<c.length;h+=4){for(let u=1;u<4;u+=1)c[h+u]=Math.round(c[h+u]*255/31);c[h]=255-c[h+1]-c[h+2]-c[h+3]}n.setAttribute(l,new re(c,dy[l],l==="skinWeight"))}return r.length&&(n.morphAttributes.position=r,n.morphTargetsRelative=!0),n}function br(s){let t=s.geometry,e=t.userData.shade;return s.castShadow=!0,e&&(s.onBeforeShadow=()=>t.setDrawRange(...e),s.onAfterShadow=()=>t.setDrawRange(0,e[0])),s}function cc(s){let t=s.map(r=>{let a=r.bone===void 0?new ke:new or;return a.name=r.name,a.position.fromArray(r.at),a.quaternion.fromArray(r.turn),r.size&&a.scale.fromArray(r.size),r.rest&&(a.userData.rest=r.rest),r.moved&&(a.userData.moved=r.moved),a}),e=new le,n=[],i=[];return s.forEach((r,a)=>{(t[r.up]||e).add(t[a]),r.bone!==void 0&&(n[r.bone]=t[a],i[r.bone]=new zt().fromArray(r.inverse))}),{root:e,skeleton:new ua(n,i)}}function $i(s,t,e,n){let i=new ha(s,t);return i.name=n,i.bind(e,new zt),i}async function tf(s,{colour:t=!1,repeat:e=!1,manager:n}={}){let i=new Ra(n);i.setOptions({premultiplyAlpha:"none",colorSpaceConversion:"none"});let r=new Ke(await i.loadAsync(os(s)));return r.colorSpace=t?$e:Ln,r.flipY=!1,e&&(r.wrapS=r.wrapT=ai),r.needsUpdate=!0,r}var wr=async(s,t,e=["","_n","_r"])=>{let[n,i,r=null]=await Promise.all(e.map((a,o)=>tf(s+a+".webp",{colour:o===0,manager:t})));return{map:n,normalMap:i,roughnessMap:r,normalScale:new yt(1,-1)}};async function ef(s,t){let{image:e}=await tf(s,{manager:t}),n=document.createElement("canvas"),i=n.width=e.width,r=n.height=e.height,a=n.getContext("2d",{willReadFrequently:!0});a.drawImage(e,0,0),e.close();let o=a.getImageData(0,0,i,r).data,l=new Uint16Array(o.length),c=Uint16Array.from({length:256},(d,f)=>pr.toHalfFloat(f?2**(f/255*16-10):0)),h=pr.toHalfFloat(1);for(let d=0;d<o.length;d+=1)l[d]=d%4===3?h:c[o[d]];let u=new Hi(l,i,r,Sn,xn);return u.mapping=ys,u.minFilter=u.magFilter=en,u.generateMipmaps=!1,u.flipY=!0,u.needsUpdate=!0,u}var Ft=.7404,fy=.063,py=.088,Ki=6,ws=18,my="A23456789TJQK",gy="SHDC";function nf(s){return s.onBeforeCompile=t=>{t.vertexShader=`attribute vec2 cuv; varying vec2 vCuv;
`+t.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vCuv = cuv;`),t.fragmentShader=`varying vec2 vCuv;
`+t.fragmentShader.replace("#include <clipping_planes_fragment>",`#include <clipping_planes_fragment>
vec2 cp = abs(vCuv) - vec2(.0315, .044) + .0034; if (length(max(cp, 0.)) > .0034) discard;`)},s}var uc=class extends le{constructor(t){super();let e=(Ki+1)*(ws+1);this.pos=new Float32Array(e*3);let n=new Float32Array(e*3),i=new Float32Array(e*2),r=new Float32Array(e*2),a=new Float32Array(e*2),o=[],l=[];for(let h=0,u=0;h<=ws;h+=1)for(let d=0;d<=Ki;d+=1,u+=1){let f=(d/Ki-.5)*fy,m=(h/ws-.5)*py;if(this.pos.set([f,0,m],u*3),n.set([0,1,0],u*3),a.set([f,m],u*2),r.set([d/Ki,h/ws],u*2),d<Ki&&h<ws){let x=u,g=u+1,p=u+Ki+1,y=p+1;o.push(x,p,g,g,p,y),l.push(x,g,p,g,y,p)}}let c=(h,u,d)=>{let f=new de;return f.setAttribute("position",new re(new Float32Array(this.pos),3)),f.setAttribute("normal",new re(n.map(m=>m*d),3)),f.setAttribute("uv",new re(u,2)),f.setAttribute("cuv",new re(a,2)),f.setIndex(h),f};this.face=new Yt(c(o,i,1),t.face),this.back=new Yt(c(l,r,-1),t.back);for(let h of[this.face,this.back])h.castShadow=h===this.back,h.receiveShadow=!0,h.frustumCulled=!1,this.add(h);this.curl=0,this.set("AS")}set(t){this.code=t;let e=my.indexOf(t[0]),n=gy.indexOf(t[1]),i=this.face.geometry.attributes.uv;for(let r=0,a=0;r<=ws;r+=1)for(let o=0;o<=Ki;o+=1,a+=1)i.setXY(a,(e+.004+o/Ki*.992)/13,(n+.004+r/ws*.992)/4);i.needsUpdate=!0}bend(t,e=1.42,n=-.02){if(t===this.curl)return;this.curl=t;let i=.022;for(let r of[this.face,this.back]){let a=r.geometry.attributes.position,o=r.geometry.attributes.normal,l=r===this.face?1:-1;for(let c=0;c<a.count;c+=1){let h=this.pos[c*3],u=this.pos[c*3+2],d=u-n;if(d<=0){a.setXYZ(c,h,0,u),o.setXYZ(c,0,l,0);continue}let f=e*t,m=Math.min(1,d/i)*f,x=i/Math.max(f,1e-4),g=Math.max(0,d-i),p=-(x*(1-Math.cos(m))+g*Math.sin(f)),y=n+x*Math.sin(m)+g*Math.cos(f);a.setXYZ(c,h,p,y),o.setXYZ(c,0,Math.cos(m)*l,Math.sin(m)*l)}a.needsUpdate=!0,o.needsUpdate=!0}}};function af(s){let t={roughness:.4};return{face:nf(new _e({...t,map:s("deck.webp",!0)})),back:nf(new _e({...t,map:s("back.webp",!0)}))}}var sf=[500,100,25,5,1],Ss=.0195,Sr=.0033,Di=28,rf=150;function _y(s){let t=[],e=[],n=[],i=[],r=[[Ss-9e-4,0,-.5],[Ss,7e-4,0],[Ss,Sr-7e-4,0],[Ss-9e-4,Sr,.5]];for(let c=0;c<=Di;c+=1){let h=c/Di*Math.PI*2,u=Math.cos(h),d=Math.sin(h);r.forEach(([f,m,x],g)=>{let p=Math.hypot(1,x);t.push(f*u,m,f*d),e.push(u/p,x/p,d/p),n.push((s+.004+c/Di*.992)/5,.99-.18*(g/3))})}for(let c=0;c<Di;c+=1)for(let h=0;h<3;h+=1){let u=c*4+h,d=u+4;i.push(u,u+1,d,d,u+1,d+1)}for(let[c,h]of[[Sr,1],[0,-1]]){let u=t.length/3;t.push(0,c,0),e.push(0,h,0),n.push((s+.5)/5,.4);for(let d=0;d<=Di;d+=1){let f=d/Di*Math.PI*2,m=Math.cos(f),x=Math.sin(f);t.push((Ss-9e-4)*m,c,(Ss-9e-4)*x),e.push(0,h,0),n.push((s+.5+.487*m)/5,.4+.39*x)}for(let d=1;d<=Di;d+=1)h>0?i.push(u,u+d+1,u+d):i.push(u,u+d,u+d+1)}let a=new de,o=i.length,l=(Di+1)*4;for(let c=0;c<Di;c+=2){let h=c*4,u=h+8;i.push(h,h+3,u,u,h+3,u+3,l,l+c+3,l+c+1)}return a.setAttribute("position",new Jt(t,3)),a.setAttribute("normal",new Jt(e,3)),a.setAttribute("uv",new Jt(n,2)),a.setIndex(i),a.setDrawRange(0,o),a.userData.shade=[o,i.length-o],a}function xy(s){let t=Math.max(0,Math.round(s)),e={};return e[1]=t%5+(t>=20?5:0),t-=e[1],e[5]=t/5%5+(t>=60?5:0),t-=e[5]*5,e[25]=t/25%4+(t>=250?4:0),t-=e[25]*25,e[500]=Math.floor(t/500)>1?Math.floor(t/500)-1:0,t-=e[500]*500,e[100]=t/100,e}var hc=s=>{let t=Math.sin(s*127.1)*43758.5453;return t-Math.floor(t)},dc=class extends le{constructor(t){super();let e=new _e({map:t("chips5.webp",!0),roughness:.52});this.meshes=sf.map((n,i)=>{let r=new ci(_y(i),e,rf);return br(r).receiveShadow=!0,r.frustumCulled=!1,r.count=0,this.add(r),r}),this.piles=new Map,this.dirty=!0,this.unit=1,this.tray(e)}tray(t){let e=[1,1,2,2,3,3],n=23,i=new zt,r=new ue().setFromAxisAngle(new I(1,0,0),Math.PI/2),a=new ue,o=new I(0,1,0),l=new I(1,1,1);for(let c of[1,2,3]){let h=e.map((f,m)=>f===c?m:-1).filter(f=>f>=0),u=new ci(this.meshes[c].geometry,t,h.length*n),d=0;for(let f of h)for(let m=0;m<n;m+=1)u.setMatrixAt(d++,i.compose(new I(.315+(f-2.5)*.0415,Ft+.0165,-.585+m*(Sr+5e-5)),r.clone().multiply(a.setFromAxisAngle(o,hc(f*31+m)*6.283)),l));br(u).receiveShadow=!0,u.frustumCulled=!1,this.add(u)}}pile(t,e,n,i=1){return this.piles.has(t)||this.piles.set(t,{amount:0,at:new I(e,Ft,n),flip:i,seed:this.piles.size*17+3}),this.piles.get(t)}set(t,e){this.piles.get(t).amount=Math.max(0,e),this.dirty=!0}drop(t){this.piles.delete(t),this.dirty=!0}layout(t){let e=xy(Math.ceil(t.amount/this.unit)),n=[];sf.forEach((l,c)=>{for(let h=e[l];h>0;h-=12)n.push([c,Math.min(12,h)])});let i=Math.max(1,Math.ceil(n.length/2)),r=n.map(([l,c],h)=>{let u=h%2,d=Math.floor(h/2);return{kind:l,n:c,x:(d-(i-1)/2)*.0415+u*.0205,z:u*.0362}}),a=r.reduce((l,c)=>l+c.x,0)/(r.length||1),o=r.reduce((l,c)=>l+c.z,0)/(r.length||1);for(let l of r)l.x=t.flip*(l.x-a),l.z=t.flip*(l.z-o);return r}feel(t){let e=this.piles.get(t);return{at:e.at,columns:this.layout(e).map(n=>({x:n.x,z:n.z,r:Ss+6e-4,h:n.n*Sr}))}}draw(){if(!this.dirty)return;this.dirty=!1;let t=[0,0,0,0,0],e=new zt,n=new ue,i=new I(0,1,0),r=new I,a=new I(1,1,1);for(let o of this.piles.values())this.layout(o).forEach(({kind:l,n:c,x:h,z:u},d)=>{for(let f=0;f<c&&t[l]<rf;f+=1){let m=o.seed*31+d*13+f;r.set(o.at.x+h+(hc(m)-.5)*.0016,o.at.y+f*Sr,o.at.z+u+(hc(m+.5)-.5)*.0016),this.meshes[l].setMatrixAt(t[l]++,e.compose(r,n.setFromAxisAngle(i,hc(m+.25)*6.283),a))}});this.meshes.forEach((o,l)=>{o.count=t[l],o.instanceMatrix.needsUpdate=!0})}};var jt={io:s=>s*s*(3-2*s),out:s=>1-(1-s)**3,in:s=>s*s,line:s=>s},Er=new Set;function pe(s,t,e=jt.io){return new Promise(n=>{if(s<=0){t(1),n();return}Er.add({t:0,seconds:s,step:t,curve:e,done:n})})}var of=()=>{},Et=s=>pe(s,of,jt.line);function lf(s){for(let t of[...Er])t.t=Math.min(1,t.t+s/t.seconds),t.step(t.curve(t.t)),t.t>=1&&(Er.delete(t),t.done())}var cf=()=>Er.clear(),hf=()=>Er.size,uf=()=>{for(let s of Er)if(s.step!==of)return!0;return!1};var ji=(s,t,e)=>new I(s,t,e),yy={curl:[70,74,77,78],spread:0},vy={curl:[8,9,11,14],thumb:4,spread:.7},Mu={curl:[14,17,21,26],thumb:6,spread:.35},fc=null;function My(){if(!fc){let s=(t,e)=>new Yt(new ui(t.map(([n,i])=>new yt(n,i)),32),new _e(e));fc=new le,fc.add(s([[0,.002],[.029,.002],[.031,.008],[.0325,.033],[0,.033]],{color:new It().setRGB(.55,.2,.03),roughness:.1,transparent:!0,opacity:.86}),s([[0,0],[.031,0],[.033,.004],[.0365,.08],[.0345,.08],[.0325,.01]],{color:16777215,roughness:.04,metalness:.1,envMapIntensity:2.2,transparent:!0,opacity:.24,side:Le,depthWrite:!1}))}return fc.clone()}var yn=class{constructor(t,e){this.p=t,this.sides=e,this.tokens={};for(let n of e)this.tokens[n]=t.hands[n].token}mine(t){return this.p.hands[t].token===this.tokens[t]}get on(){return this.sides.every(t=>this.mine(t))}async to(t,e,n=0,i=jt.io){if(!this.on)return!1;let r=Object.keys(t).filter(o=>this.p.resting(o)&&t[o].at.z>-.75);if(r.length&&!await this.to(Object.fromEntries(r.map(o=>[o,{...this.p.edge(o),pace:24}])),.3,0,jt.in))return!1;let a=Object.entries(t).map(([o,l])=>{let c=this.p.hand(o,l,e,n,i);return this.tokens[o]=this.p.hands[o].token,c});return(await Promise.all(a)).every(Boolean)}async hold(t){return await Et(t),this.on}home(t=.6){for(let e of this.sides)this.mine(e)&&this.p.goHome(e,t)}},pc=s=>s==="L"?1:-1,Ga=(s,t)=>s.rootPos(s.bones["upper"+t],ji(0,0,0)),Es=(s,t,[e,n,i],r,a)=>{let o=Ga(s,t).add(ji(e*pc(t),n,i));return{at:o,aim:o.clone().add(ji(r[0]*pc(t),r[1],r[2]).normalize().multiplyScalar(.14)),tip:0,pace:17,...a,roll:(a.roll||0)*pc(t)}},mc={async wave(s,t){let e=new yn(s,["R"]),n=t?[-.07,-.01,.42]:[.09,.03,.27],i=r=>({R:Es(s,"R",[n[0]+r*.035,n[1],n[2]],[r*.42,1,.16],{...vy,tip:82})});if(await e.to(i(0),.5,.02)){for(let r of[.9,-.7,.9,-.7,0])if(!await e.to(i(r),.19))break}e.home()},async thumb(s,t){let e=new yn(s,["R"]),n=t?[-.05,-.13,.44]:[0,-.08,.33],i=r=>({R:Es(s,"R",[n[0],n[1]+r,n[2]],[-.3,.5,1],{...yy,spread:2.3,thumb:-34,roll:84})});await e.to(i(0),.5,.02)&&await e.to(i(.025),.14)&&await e.to(i(0),.18)&&await e.hold(.9),e.home()},async clap(s,t,{clap:e}){let n=new yn(s,["L","R"]),i=Ga(s,"L").x+Ga(s,"R").x,r=t?-.16:-.11,a=t?.4:.29,o=l=>Object.fromEntries(["L","R"].map(c=>{let h=Es(s,c,[0,r+(c==="L"?-.012:.012),a],[-.1,.62,.8],{curl:[4,5,6,8],thumb:4,spread:.1,roll:90,pace:60}),u=i/2+pc(c)*l-h.at.x;return h.at.x+=u,h.aim.x+=u,[c,h]}));if(await n.to(o(.085),.5,.02))for(let l=0;l<6&&!(!await n.to(o(.019),.11,0,jt.in)||(e(),!await n.to(o(.07),.15,0,jt.out)));l+=1);n.home()},async chin(s,t,e){if(t)return mc.drum(s,t,e);let n=new yn(s,["R"]),i=s.rootPos(s.bones.head,ji(0,0,0)),r=ji(i.x-.035,i.y+s.chin,i.z+.135);await n.to({R:{at:r,aim:r.clone().add(ji(.05,.13,-.02)),tip:-78,roll:-14,curl:[44,62,68,72],thumb:14,spread:0,pace:13}},.65,.01)&&await n.hold(1.8),n.home(.7)},async point(s,t){let e=new yn(s,["R"]),n=t?[-.05,-.12,.44]:[0,-.06,.32],i=r=>({R:Es(s,"R",[n[0],n[1]+r*.02,n[2]+r*.03],[-.12,.16+r*.1,1],{curl:[5,70,75,78],thumb:20,spread:0,roll:40})});if(await e.to(i(0),.5,.02)){for(let r of[1,0,1,0])if(!await e.to(i(r),.17))break}e.on&&await e.hold(.4),e.home()},async shrug(s,t){let e=new yn(s,["L","R"]),n=t?[-.03,-.15,.4]:[.1,-.13,.26],i=r=>Object.fromEntries(["L","R"].map(a=>[a,Es(s,a,[n[0],n[1]+r*.03,n[2]],[.45,.3,1],{...Mu,spread:.6,roll:150})]));await e.to(i(0),.5,.01)&&(pe(.25,r=>{s.shoulders=r}),await e.to(i(1),.25)&&await e.hold(.7),pe(.35,r=>{s.shoulders=1-r})),e.home()},async heart(s,t){if(t)return mc.thumb(s,t);let e=new yn(s,["R"]),n=Ga(s,"R");n.set((n.x+Ga(s,"L").x)/2-.035,n.y-.14,n.z+.2),await e.to({R:{at:n,aim:n.clone().add(ji(.13,.05,-.015)),tip:-88,roll:0,...Mu,spread:.15,pace:14}},.55,0)&&await e.hold(1.1),e.home()},async offer(s,t){let e=new yn(s,["R"]),n=t?[-.06,-.15,.43]:[.03,-.12,.31];await e.to({R:Es(s,"R",n,[-.05,.14,1],{...Mu,roll:150})},.55,.02)&&await e.hold(.9),e.home()},async toast(s,t){let e=new yn(s,["R"]),n=s.palms.R,i=My(),r=t?[-.05,-.15,.42]:[.02,-.12,.28],a=new ue;i.userData.gone=!1,s.root.add(i),s.keep=()=>{if(!e.on){o();return}i.position.copy(ji(.004,.088,-.043)).applyQuaternion(n.group.quaternion).add(n.group.position),i.quaternion.copy(a),i.position.y-=.022};let o=()=>{i.removeFromParent(),s.keep=null},l=c=>({R:Es(s,"R",[r[0],r[1]+c*.13,r[2]+c*.03],[-.42,.12,1],{curl:[44,46,48,52],thumb:30,spread:.1,roll:84})});await e.to(l(0),.55,.02)&&await e.to(l(1),.4)&&await e.hold(.9),e.on&&await e.to(l(0),.35),e.on&&(s.goHome("R",.6),e.tokens.R=s.hands.R.token,await Et(.55)),o()},async drum(s,t,{tap:e}){let n=new yn(s,["R"]),i=s.desk.R,r=a=>({R:{...s.copy(i),tip:0,curl:i.curl.map((o,l)=>o-(l===a?26:0)),pace:34}});if(await n.to(r(-1),.4,.02))t:for(let a=0;a<3;a+=1){for(let o of[3,2,1,0]){if(!await n.to(r(o),.055))break t;e()}if(!await n.to(r(-1),.2))break}n.home()}},df={hello:["wave",{smile:1,browUp:.4},"nod"],nice_hand:["thumb",{smile:.9,browUp:.3},"nod"],well_played:["clap",{smile:.9,browUp:.2}],thinking:["chin",{frown:.4,browUp:.3}],haha:[null,{smile:1,browUp:.5},"laugh"],wow:["shrug",{smile:.3,browUp:1}],bad_beat:[null,{frown:.9},"shake"],nice_bluff:["point",{smile:.9,browUp:.5},"nod"],good_luck:["offer",{smile:.8,browUp:.2},"nod"],thanks:["heart",{smile:1,browUp:.2},"nod"],cheers:["toast",{smile:1,browUp:.3},"nod"],gg:["clap",{smile:1,browUp:.3},"nod"],hurry_up:["drum",{frown:.6}],you_are_bluffing:["point",{smile:.4,browUp:.8}],i_was_bluffing:[null,{smile:1,browUp:.7},"nod"],lucky:["shrug",{smile:.5,browUp:.8}],congrats:["clap",{smile:.9,browUp:.3}],not_this_time:[null,{smile:.3,frown:.3},"shake"],all_in_oh_no:[null,{frown:1},"shake"],all_in_that_hurts:["heart",{frown:1},"shake"],all_in_no_way:["shrug",{frown:.8,browUp:.6},"shake"],all_in_come_on:["shrug",{frown:1}],all_in_censored:["point",{frown:1.2},"shake"],ambient_hmm:[null,{frown:.3,browUp:.3}],ambient_interesting:[null,{smile:.2,browUp:.8},"nod"],ambient_lets_see:["chin",{frown:.2,browUp:.4}],ambient_well_see:[null,{smile:.3,browUp:.3},"nod"],ambient_watching:["point",{smile:.2,browUp:.6}],ambient_good_move:[null,{smile:.7,browUp:.2},"nod"],ambient_bold:[null,{smile:.2,browUp:.9},"nod"],ambient_nice:["thumb",{smile:.8,browUp:.2}],ambient_tough_one:[null,{frown:.6},"shake"],ambient_here_we_go:[null,{smile:.8,browUp:.5},"nod"],ambient_your_move:["offer",{smile:.3,browUp:.4}],ambient_lets_play:[null,{smile:.8,browUp:.4},"nod"],ambient_thinking:["chin",{frown:.4,browUp:.3}]},by={nod:s=>pe(1.1,t=>{s.gesture.pitch=Math.sin(t*Math.PI*4)*.075*Math.sin(t*Math.PI)},jt.line),shake:s=>pe(1.7,t=>{s.gesture.yaw=Math.sin(t*Math.PI*5)*.17*Math.sin(t*Math.PI),s.gesture.pitch=.1*Math.sin(t*Math.PI)},jt.line),laugh:s=>pe(1.9,t=>{let e=Math.sin(t*Math.PI);s.gesture.pitch=-.12*e,s.gesture.heave=Math.abs(Math.sin(t*Math.PI*8))*e,s.shoulders=s.gesture.heave*.55},jt.line)};async function bu(s,t,e,n){let[i,r,a]=df[t]||[];if(!r)return;let o=s.mood,l=s.mood={smile:(r.smile||0)*2.4,frown:(r.frown||0)*2.4,browUp:(r.browUp||0)*1.5},c=["L","R"].every(u=>!s.films[u]&&s.resting(u))&&!s.carrying;a&&!e&&by[a](s);let h=c&&mc[i||""]?mc[i](s,e,n):null;if(e&&h){let u=s.upright={},d=()=>{s.upright===u&&(s.upright=!1)};h.then(d,d)}await Promise.all([h,Et(2.2)]),s.mood===l&&(s.mood=o)}var W2=Object.keys(df);var _i=(s,t,e)=>new It().setRGB(s,t,e),Dn=s=>new _e(s),En=(s,t,e=48)=>{let n=new Yt(new ui(s.map(([i,r])=>new yt(i,r)),e),t);return n.castShadow=n.receiveShadow=!0,n},Qi=s=>{let t=Math.sin(s*127.1)*43758.5453;return t-Math.floor(t)};function gc(s=[.12,.13,.14],t=.03,e=.5){let n=Dn({color:_i(...s),roughness:.03,metalness:0,envMapIntensity:2.4,transparent:!0,depthWrite:!1,side:Le});return n.onBeforeCompile=i=>{i.fragmentShader=i.fragmentShader.replace("#include <opaque_fragment>",`float rim = pow( 1. - abs( dot( normal, normalize( vViewPosition ) ) ), 2.2 ); diffuseColor.a = clamp( mix( ${t.toFixed(2)}, ${e.toFixed(2)}, rim ) + min( .6, dot( outgoingLight, vec3( .3 ) ) * smoothstep( .5, 1.6, outgoingLight.g ) ), 0., 1. );
#include <opaque_fragment>`)},n}function ff(s,t){let e=Dn({color:_i(...s),roughness:.08,envMapIntensity:1.2});return e.onBeforeCompile=n=>{n.fragmentShader=n.fragmentShader.replace("#include <opaque_fragment>",`outgoingLight = outgoingLight * .3 + mix( vec3( ${s.map(i=>i.toFixed(3))} ), vec3( ${t.map(i=>i.toFixed(3))} ), pow( 1. - abs( dot( normal, normalize( vViewPosition ) ) ), 1.3 ) ) * .8;
#include <opaque_fragment>`)},e}var pf=(s,t)=>{let e=document.createElement("canvas");e.width=e.height=s,t(e.getContext("2d"),s);let n=new Hn(e);return n.wrapS=n.wrapT=ai,n};function wu(s,t,e){let n=s.geometry.attributes.position,i=s.geometry.attributes.uv;for(let r=0;r<n.count;r+=1)i.setXY(r,.5+n.getX(r)/t*.5*e,.5+n.getZ(r)/t*.5*e);return s}var mf=(s,t,e)=>{let n=new Yt(new Ma(new Ri(s.map(([i,r])=>new I(i,r,0))),28,t,10),e);return n.castShadow=!0,n},wy={coffee({tex:s}){let t=Dn({color:_i(.86,.84,.8),roughness:.16}),e=new le,n=En([[0,.003],[.024,.003],[.026,0],[.03,.001],[.048,.006],[.0625,.0115],[.0632,.0128],[.062,.0135],[.046,.0085],[.029,.0052],[0,.0052]],t),i=En([[0,.006],[.02,.006],[.0215,.009],[.027,.014],[.0345,.026],[.0385,.042],[.0402,.0565],[.0398,.0575],[.0388,.0568],[.037,.043],[.033,.028],[.02,.016],[0,.015]],t),r=wu(En([[.0381,.0512],[.037,.0508],[0,.0508]],Dn({map:s("gifts/gift_coffee.webp",!0),roughness:.32})),.0381,.98);e.add(n,i,r,mf([[.0365,.047],[.05,.0495],[.0585,.041],[.053,.028],[.034,.0225]],.0036,t));let a=new Yt(new va(.009,20,12),Dn({color:_i(.75,.74,.72),metalness:1,roughness:.18}));a.scale.set(1.5,.3,1),a.position.set(-.022,.0125,.046);let o=new Yt(new _a(.0016,.055,4,8),a.material);return o.rotation.set(0,0,Math.PI/2+.05),o.position.set(.016,.0145,.046),a.castShadow=o.castShadow=!0,e.add(a,o),e},beer(){let s=new le,t=pf(256,(o,l)=>{o.fillStyle="#000",o.fillRect(0,0,l,l);for(let c=0;c<420;c+=1)o.fillStyle=`rgba(255,255,255,${.25+Qi(c)*.6})`,o.beginPath(),o.arc(Qi(c+.3)*l,Qi(c+.6)*l,.5+Qi(c+.9)*1.3,0,7),o.fill()}),e=ff([.46,.13,.002],[.95,.36,.012]);e.emissive=_i(1.6,.8,.2),e.emissiveMap=t;let n=pf(256,(o,l)=>{o.fillStyle="#999",o.fillRect(0,0,l,l);for(let c=0;c<1500;c+=1){let h=Math.round(100+Qi(c)*155);o.fillStyle=`rgb(${h},${h},${h})`,o.beginPath(),o.arc(Qi(c+.3)*l,Qi(c+.6)*l,1+Qi(c+.9)*4,0,7),o.fill()}}),i=gc();s.add(En([[0,.011],[.0325,.011],[.034,.02],[.034,.098],[0,.098]],e)),s.add(En([[.0343,.0965],[.0345,.112],[.0365,.12],[.036,.127],[.029,.1335],[.015,.136],[0,.1355]],Dn({color:_i(.93,.86,.7),roughness:.95,bumpMap:n,bumpScale:.6,emissive:_i(.24,.2,.13)})));let r=En([[0,0],[.037,0],[.0395,.004],[.0385,.016],[.0382,.11],[.0388,.122],[.0375,.1235],[.0358,.121],[.0352,.014],[0,.011]],i,12);r.geometry=r.geometry.toNonIndexed(),r.geometry.computeVertexNormals(),r.castShadow=!1,r.renderOrder=3;let a=mf([[.037,.1],[.062,.102],[.07,.085],[.069,.045],[.06,.027],[.037,.028]],.0056,gc([.2,.21,.22],.12,.75));return a.castShadow=!1,a.renderOrder=2,s.add(r,a),s},whisky(){let s=new le,t=ff([.24,.045,.001],[.7,.19,.006]);s.add(En([[0,.012],[.03,.012],[.032,.016],[.0336,.042],[0,.042]],t));let e=new Yt(new Vi(.03,.03,.03,4,4,4),gc([.5,.5,.5],.16,.7)),n=e.geometry.attributes.position;for(let h=0;h<n.count;h+=1){let u=new I().fromBufferAttribute(n,h),d=.0205/Math.max(.0205,u.length());n.setXYZ(h,u.x*d,u.y*d,u.z*d)}e.geometry.computeVertexNormals(),e.position.set(.003,.0405,-.002),e.rotation.set(.35,.6,.2),e.renderOrder=1;let i=En([[0,0],[.034,0],[.036,.003],[.0372,.045],[.0385,.084],[.0375,.0852],[.0362,.084],[.0345,.045],[.0325,.013],[0,.011]],gc());i.castShadow=!1,i.renderOrder=3;let r=Dn({color:16777215,roughness:.05,transparent:!0,opacity:.16,depthWrite:!1,envMapIntensity:2.5}),a=new Gi(6e-4,6e-4,.036,5),o=new ci(a,r,48),l=new zt,c=new ue;for(let h=0;h<48;h+=1){let u=h/24*Math.PI*2,d=h<24?.5:-.5,f=new I(Math.cos(u),0,Math.sin(u));o.setMatrixAt(h,l.compose(f.clone().multiplyScalar(.0372).setY(.024),c.setFromAxisAngle(f,d),new I(1,1,1)))}return o.renderOrder=4,s.add(e,i,o),s},pizza({tex:s}){let t=new le,e=s("gifts/gift_pizza.webp",!0),n=s("gifts/gift_board.webp",!0),i=.079;t.add(wu(En([[0,0],[.084,0],[.0865,.002],[.0865,.0075],[.085,.009],[0,.009]],Dn({map:n,roughness:.5})),.0865,.97));let r=wu(En([[i-.004,.0092],[i,.0125],[i-.001,.0175],[i-.006,.0205],[i-.012,.0188],[i-.016,.0152],[i-.022,.0142],[i*.4,.0146],[0,.0146]],Dn({map:e,bumpMap:e,bumpScale:2.2,roughness:.42}),72),i,.965),a=r.geometry.attributes.position;for(let o=0;o<a.count;o+=1){let l=Math.atan2(a.getZ(o),a.getX(o)),c=Math.hypot(a.getX(o),a.getZ(o))/i,h=Math.sin(l*5+1)*.4+Math.sin(l*9)*.35+Math.sin(l*14+2)*.25;a.setY(o,a.getY(o)+(c>.7?h*.0013:Math.sin(a.getX(o)*190)*Math.cos(a.getZ(o)*170)*6e-4))}return r.geometry.computeVertexNormals(),t.add(r),t},cake({cake:s}){let t=new le,e=En([[0,.004],[.05,.004],[.052,0],[.056,.001],[.0855,.008],[.0865,.0092],[.085,.0102],[.057,.0058],[0,.0058]],Dn({color:_i(.84,.82,.78),roughness:.18}),64),n=s.clone();return n.scale.setScalar(.6),n.position.y=.0056,n.traverse(i=>{i.isMesh&&(i.castShadow=i.receiveShadow=!0)}),t.add(e,n),t},diamond(){let s=new le,t=16,e=.026,n=(g,p,y,w=t)=>{let b=y/w*Math.PI*2;return[g*Math.cos(b),p,g*Math.sin(b)]},i=[],r=g=>n(.55*e,.0125,g,8),a=g=>n(.79*e,.0078,g+.5,8),o=g=>n(e,.001,g),l=g=>n(e,-5e-4,g),c=[0,-.0235,0],h=g=>n(.36*e,-.0155,g,8);for(let g=0;g<8;g+=1){i.push([0,.0125,0],r(g+1),r(g),r(g),r(g+1),a(g),r(g),a(g),a(g-1));for(let[p,y]of[[2*g,2*g+1],[2*g+1,2*g+2]])i.push(a(g),o(y),o(p),o(p),o(y),l(p),l(p),o(y),l(y));i.push(a(g-1),a(g),o(2*g)),i.push(h(g),l(2*g),l(2*g+1),h(g),l(2*g+1),h(g+1),h(g+1),l(2*g+1),l(2*g+2),c,h(g),h(g+1))}let u=new de().setAttribute("position",new Jt(i.flat(),3));u.computeVertexNormals();let d=Dn({color:1119256,roughness:.02,envMapIntensity:1.6,flatShading:!0,side:Le});d.onBeforeCompile=g=>{g.vertexShader=g.vertexShader.replace("#include <common>",`#include <common>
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
        #include <opaque_fragment>`)};let f=new Yt(u,d);f.position.y=.0405,f.castShadow=!0;let m=Dn({color:_i(.045,.012,.075),roughness:1}),x=Dn({color:_i(.83,.58,.24),metalness:1,roughness:.22});return s.add(f,En([[0,0],[.036,0],[.038,.002],[.038,.0045],[.0365,.006],[.034,.006]],x),En([[.0352,.0055],[.034,.013],[.028,.019],[.018,.0205],[.012,.0185],[0,.016]],m),En([[.0125,.0185],[.0155,.0265],[.0168,.0268],[.0142,.0185]],x)),s.userData.shine=f,s}},Sy={coffee:.064,beer:.046,whisky:.04,pizza:.087,cake:.087,diamond:.039},gf={coffee:[.052,.03],beer:[.03,.065],whisky:[.04,.04],pizza:[.078,.022],cake:[.078,.02],diamond:[.03,.02]},Ey={p1:[[.2,-.45],[.43,-.29],[.23,-.17]],p2:[[.24,-.44],[.32,-.29],[.21,-.17]],p3:[[.25,-.42],[.4,-.34],[.28,-.22]],p4:[[.22,-.45],[.42,-.31],[.51,-.17]],p5:[[.24,-.44],[.36,-.32],[.25,-.18]],you:[[.19,-.36],[.31,-.24],[.34,-.44]]},_c=class{constructor(t,e){this.scene=t,this.sources=e,this.made={},this.all=[]}make(t){var i;let e=(i=this.made)[t]||(i[t]=wy[t](this.sources)),n=e.clone();return n.userData={key:t,round:Sy[t],shine:e.userData.shine&&n.children[0]},n}place(t){let e=this.all.filter(n=>n.userData.who===t);if(e.length>=3){let n=e[0];return this.remove(n),n.userData.spot}return[0,1,2].find(n=>!e.some(i=>i.userData.spot===n))}add(t,e){let n=this.place(e),i=this.make(t);return Object.assign(i.userData,{who:e,spot:n,to:Ey[e][n]}),this.all.push(i),this.scene.add(i),i}remove(t){this.all=this.all.filter(e=>e!==t),t.userData.gone=!0,pe(.35,e=>{t.scale.setScalar(1-e*.999)},jt.in).then(()=>t.removeFromParent())}clear(t){for(let e of this.all.filter(n=>n.userData.who===t))this.remove(e)}tick(t){for(let e of this.all)e.userData.shine&&(e.userData.shine.rotation.y=t*.5)}way(t,e,n,i){let h=new Float32Array(3071),u=new Float32Array(3071).fill(1e9),d=new Int32Array(3071).fill(-1),f=new Uint8Array(3071);for(let w=0;w<37;w+=1)for(let b=0;b<83;b+=1){let E=-1.23+b*.03,M=-.54+w*.03,_=1+(Math.hypot(Math.max(0,Math.abs(E)-.6),M)>.49?6:0);for(let[v,R,A]of i){let P=Math.hypot(E-v,M-R)-A-n;P<.03&&(_+=P<0?14:2.5*(1-P/.03))}h[w*83+b]=_}let m=w=>Math.min(36,Math.max(0,Math.round((w.z- -.54)/.03)))*83+Math.min(82,Math.max(0,Math.round((w.x- -1.23)/.03))),x=m(t),g=m(e),p=[[0,x]];for(u[x]=0;p.length;){let w=0;for(let _=1;_<p.length;_+=1)p[_][0]<p[w][0]&&(w=_);let[,b]=p[w];if(p[w]=p[p.length-1],p.pop(),f[b])continue;if(f[b]=1,b===g)break;let E=b%83,M=(b-E)/83;for(let _=-1;_<=1;_+=1)for(let v=-1;v<=1;v+=1){let R=(M+_)*83+E+v;if(!v&&!_||E+v<0||E+v>=83||M+_<0||M+_>=37||f[R])continue;let A=u[b]+Math.hypot(v,_)*(h[b]+h[R])*.5;A<u[R]&&(u[R]=A,d[R]=b,p.push([A,R]))}}let y=[];for(let w=g;w>=0&&y.length<400;w=d[w])y.unshift(new I(-1.23+w%83*.03,Ft,-.54+Math.floor(w/83)*.03));y[0]=t.clone().setY(Ft),y.length<2&&y.push(e.clone()),y[y.length-1]=e.clone().setY(Ft);for(let w=0;w<12;w+=1)for(let b=1;b<y.length-1;b+=1)y[b].x=y[b].x*.5+(y[b-1].x+y[b+1].x)*.25,y[b].z=y[b].z*.5+(y[b-1].z+y[b+1].z)*.25;return new Ri(y)}};var Bt=(s,t,e)=>new I(s,t,e),_f={you:{stack:[-.2,-.43],bet:[-.14,-.28],cards:[[.067,-.385],[.02,-.388]],show:[.02,-.27]},other:{stack:[-.195,-.44],bet:[-.135,-.28],cards:[[.09,-.39],[.043,-.393]],show:[.14,-.3]}},Ar=["p1","p2","p3","p4","p5"],rn=["you",...Ar],me=s=>_f[s]||_f.other,ze=[0,-.458],Qn={x:-.142,step:.071,z:.045},Tn=[.17,-.165],Wa={curl:[24,24,27,32],thumb:6,spread:.6,pace:22},xc={curl:[38,40,45,52],thumb:34,spread:.25,pace:22},xf={curl:[40,46,54,60],thumb:34,spread:0},Tr={curl:[10,12,14,18],thumb:0,spread:.12},Rr=class{constructor({scene:t,chips:e,materials:n,people:i,camera:r,sound:a,gifts:o,seats:l={},chairs:c={}}){Object.assign(this,{scene:t,chips:e,materials:n,people:i,cam:r,sound:a,gifts:o,seats:l,chairs:c}),this.hole=Object.fromEntries(rn.map(h=>[h,[]])),this.frames=Object.fromEntries([...rn,"dealer"].map(h=>{let u=new ke,d=l[h];return d?(u.position.set(d.x+Math.sin(d.yaw),0,d.z+Math.cos(d.yaw)),u.rotation.y=d.yaw):(i[h].root.updateWorldMatrix(!0,!1),u.applyMatrix4(i[h].root.matrixWorld)),u.updateMatrixWorld(!0),[h,u]})),this.cast=Object.fromEntries(Ar.filter(h=>i[h]).map(h=>[i[h].guest,i[h]])),this.board=[],this.shown=new Set,this.shine=null,this.actor=null,this.pool=[],this.moves=0,this.recorded=!0,this.time=0,this.quick=1,this.until=Object.fromEntries([...Ar,"dealer"].map(h=>[h,0]));for(let h of rn){let u=this.at(h,...me(h).stack),d=this.at(h,...me(h).bet),f=h==="you"?-1:1;e.pile("stack-"+h,u.x,u.z,f),e.pile("bet-"+h,d.x,d.z,f),e.set("stack-"+h,500)}e.pile("pot",...Tn),this.deckAt=this.at("dealer",...ze),this.deckYaw=i.dealer.yawOfSeat()+.1,i.dealer.floor=(h,u)=>Ft+.0185*Math.min(1,Math.max(0,Math.min((.041-Math.abs(h-this.deckAt.x))/.013,(.054-Math.abs(u-this.deckAt.z))/.013)));for(let h=0;h<11;h+=1){let u=this.card();u.position.copy(this.deckAt).setY(Ft+h*.0015),u.rotation.set(0,this.deckYaw,Math.PI)}}at(t,e,n,i=Ft){return this.frames[t].localToWorld(Bt(e,i,n)).setY(i)}seat(t,e){return this.frames[t].worldToLocal(e.clone())}get live(){return this.quick>1}get others(){return Ar.filter(t=>this.people[t])}card(t){let e=this.pool.pop()||new uc(this.materials);return t&&e.set(t),e.bend(0),e.visible=!0,this.scene.add(e),e}recycle(t){t.visible=!1,this.scene.remove(t),this.pool.push(t)}watch(t,e,n=1.6){this.people[t]&&(this.people[t].look.copy(this.seat(t,e)),this.until[t]=this.time+n)}eyes(t){if(t==="you")return this.cam.position().clone();let e=this.people[t],n=Bt(0,0,0);return e?(e.bones.head.getWorldPosition(n),n.add(Bt(0,.1,.05))):this.at(t,0,-.95,1.2)}tick(t){this.time=t;let{dealer:e}=this.people;Ar.forEach((n,i)=>{if(!this.people[n]||t<this.until[n])return;let r=Math.sin(t*(.23+i*.031)+i*2.1),a=this.actor&&this.actor!==n&&r>-.35?this.actor:null;this.people[n].look.copy(this.seat(n,a?this.eyes(a):r<-.7?Bt(0,Ft,0):this.cam.position()))}),t>this.until.dealer&&e.look.copy(this.seat("dealer",this.actor&&this.actor!=="you"&&Math.sin(t*.31)>-.3?this.eyes(this.actor):this.cam.position())),this.chips.draw(),this.sound.moving("you",this.people.you.speed),this.sound.moving("bot",Math.max(e.speed,...this.others.map(n=>this.people[n].speed)))}say(t){let e=this.sound.voice("dealer_"+t,.12,-.5);e&&(this.people.dealer.talkUntil=this.time+e)}async slide(t,e,n,{flip:i=null,lift:r=.012,yaw:a=null,curve:o=jt.io}={}){let l=t.position.clone(),c=t.rotation.y,h=t.rotation.z,u=a===null?c:a,d=i===null?h:i;await pe(n,f=>{t.position.lerpVectors(l,e,f),t.position.y+=Math.sin(f*Math.PI)*(h===d?r:Math.max(r,.045)),t.rotation.y=c+(u-c)*f,t.rotation.z=h+(d-h)*f},o)}take(t,e,n,i){let r=this.chips.piles.get(t),a="move-"+(this.moves+=1),o=this.chips.pile(a,n,i,r.flip);return this.chips.set(t,r.amount-e),this.chips.set(a,e),o.at.y=Ft,{id:a,m:o}}join(t,e,n){this.chips.drop(t),this.chips.set(e,this.chips.piles.get(e).amount+n)}async glide({id:t,m:e},n,i,r){let a=e.at.clone(),o=this.chips.piles.get(n).at;await pe(r,l=>{e.at.lerpVectors(a,o,l),this.chips.dirty=!0},l=>1-(1-l)**2.2),this.join(t,n,i)}async chipsTo(t,e,n,i){if(n<=0)return;let r=this.chips.piles.get(t).at;await this.glide(this.take(t,n,r.x,r.z),e,n,i)}async carry(t,e,n,i,r,{side:a="R",seconds:o=.6,into:l=null,slide:c=0,haste:h=1}={}){let u=this.people[t],d=this.at(t,...i),f=a==="L"?-1:1;await u.hand(a,this.over(u,a,i[0],i[1],.858,Wa),.42*h,.045),await u.settle(a,.012);let m=this.take(e,n,d.x,d.z);u.hold(a,this.chips.feel(m.id)),await u.hand(a,this.over(u,a,i[0],i[1],.824,xc),.17,0),await u.settle(a),this.sound.play(["chips_bet_1","chips_bet_2"],d.x,d.z,.3);let x=u.inHand(a,m.m.at),g=!0,p=()=>{if(!g)return;let w=u.fromHand(a,x);m.m.at.set(w.x,Ft,w.z),this.chips.dirty=!0};p.side=a,u.carrying=p,await u.hand(a,this.over(u,a,r[0],r[1],.824,xc),o,0),c||await Et(.1),g=!1,u.carrying=null,u.letGo(a);let y=c?[r[0],r[1]]:[r[0]-.012*f,r[1]-.02];if(u.hand(a,this.over(u,a,y[0],y[1],.862,Wa),.2,.012).then(w=>w&&u.goHome(a,.55)),c)await this.glide(m,l,n,c);else{let w=this.chips.piles.get(l).at,b=m.m.at.clone();await pe(.12,E=>{m.m.at.lerpVectors(b,w,E),this.chips.dirty=!0}),this.join(m.id,l,n)}}over(t,e,n,i,r,a){let o=e==="L"?-1:1;return{at:Bt(n-.021*o,r,i-t.grip),aim:Bt(n-.013*o,r-.024,i),roll:-4*o,...a}}async push(t,e,n){let{stack:i,bet:r}=me(t),a=this.at(t,...r),o=this.chips.piles.get("stack-"+t).amount;if(await this.people[t].ready(...e>=o?["R","L"]:["R"]),Et((n?1.1:.95)/this.quick).then(()=>this.sound.play(n?"chips_allin":["chips_bet_1","chips_bet_2"],a.x,a.z,n?.95:.7)),this.recorded){let l=e>=o;await this.pushFilm(t,"stack-"+t,e,l?i:[i[0],i[1]+.055],r,{both:l,into:"bet-"+t}),await Et(.12);return}await this.carry(t,"stack-"+t,e,e>=o?i:[i[0],i[1]+.055],r,{seconds:n?.72:.55,into:"bet-"+t}),await Et(.12)}async pushFilm(t,e,n,i,r,{both:a=!1,into:o,slide:l=0,rate:c=(.94+Math.random()*.14)*this.quick}={}){let h=this.people[t],u=a?.05:0,d=[];await h.ready(...a?["R","L"]:["R"]);for(let[E,M]of a?[["R",-1],["L",1]]:[["R",-1]])d.push(h.film(E,"push",[{f:13,to:[i[0]+u*M,i[1]]},{f:26,to:[r[0]+u*M,r[1]]}],{from:1,till:34,rate:c,blend:.4}));this.ground(h,[e]);let f=d[0];f.done.then(E=>E&&this.ground(h,[]));for(let[E,M]of(a?["R","L"]:["R"]).entries())d[E].done.then(_=>_&&h.goHome(M,.6));await Et(f.until(12.5));let m=this.at(t,...i),x=this.chips.piles.get(e).amount,g=this.take(e,n,m.x,m.z),p=f.now().grip;this.ground(h,n<x?[e,g.id]:[g.id]),this.sound.play(["chips_bet_1","chips_bet_2"],m.x,m.z,.3);let y=()=>{let E=f.now().grip;g.m.at.copy(this.at(t,i[0]+E.x-p.x,i[1]+E.z-p.z)),this.chips.dirty=!0};if(y.side="R",h.carrying=y,await Et(f.until(l?23:26)),h.carrying===y&&(h.carrying=null),l){await this.glide(g,o,n,l);return}let w=this.chips.piles.get(o).at,b=g.m.at.clone();await pe(.14,E=>{g.m.at.lerpVectors(b,w,E),this.chips.dirty=!0},jt.out),this.join(g.id,o,n)}ground(t,e){let n=t.flat||(t.flat=t.floor),i=e.map(r=>this.chips.feel(r));t.floor=i.length?(r,a)=>{let o=n(r,a);for(let l of i)for(let c of l.columns)o=Math.max(o,Ft+c.h*Math.min(1,Math.max(0,(c.r+.007-Math.hypot(r-l.at.x-c.x,a-l.at.z-c.z))/.013)));return o}:n}async rakeFilm(t,e,n,i,r,a,o=["R","L"]){let l=this.people[t];await l.ready(...o);let c=o.map(y=>l.film(y,"rake",[{f:7,to:i},{f:26,to:r},{f:47,to:[r[0]+(y==="R"?-.05:.05),r[1]-.03]}],{from:1,till:27,rate:(y==="R"?.95:.93)*this.quick,blend:.45})),h=c[0];if(c.forEach((y,w)=>{y.run(38,3.2),y.run(45,1.1),y.done.then(b=>b&&l.goHome(o[w],.6))}),await Et(h.until(7.5)),!e)return;let u=this.take(e,n,0,0),d=h.now().grip,f=this.chips.piles.get(e).at.clone(),m=this.seat(t,f),x=()=>{let y=h.now().grip;u.m.at.copy(this.at(t,m.x+y.x-d.x,m.z+y.z-d.z)),this.chips.dirty=!0};x(),x.side="R",l.carrying=x,await Et(h.until(26)),l.carrying===x&&(l.carrying=null);let g=this.chips.piles.get(a).at,p=u.m.at.clone();await pe(.2,y=>{u.m.at.lerpVectors(p,g,y),this.chips.dirty=!0},jt.out),this.join(u.id,a,n),this.live||await h.done}async gather(){let t=rn.filter(r=>this.chips.piles.get("bet-"+r).amount>0);if(!t.length)return;let e=Bt(Tn[0],Ft,Tn[1]),n=this.people.dealer;this.watch("dealer",e,2),await Promise.all(t.map((r,a)=>Et(a*.09).then(()=>this.people[r].ready("R")).then(()=>{let o=me(r).bet,l=this.seat(r,e),c=l.x-o[0],h=l.z-o[1],u=Math.hypot(c,h)||1,d=Math.min(.075,u*.4);return Et(.75).then(()=>this.sound.play(["chips_pot_1","chips_pot_2"],Tn[0],Tn[1],.4,.2)),this.recorded?this.pushFilm(r,"bet-"+r,this.chips.piles.get("bet-"+r).amount,o,[o[0]+c/u*d,o[1]+h/u*d],{into:"pot",slide:.5,rate:1.15}):this.carry(r,"bet-"+r,this.chips.piles.get("bet-"+r).amount,o,[o[0]+c/u*d,o[1]+h/u*d],{seconds:.3,into:"pot",slide:.5,haste:.9})})));let i=this.seat("dealer",e);if(this.recorded){this.ground(n,["pot"]);let r=n.film("R","push",[{f:13,to:[i.x,i.z-.012]},{f:26,to:[i.x,i.z+.004]}],{from:1,till:32,rate:1.2,blend:.4});r.done.then(a=>{a&&(this.ground(n,[]),n.goHome("R",.55))}),await r.done;return}await n.hand("R",this.over(n,"R",i.x,i.z,.858,Wa),.4,.045),n.hold("R",this.chips.feel("pot")),await n.hand("R",this.over(n,"R",i.x,i.z,.838,xc),.2,0),await Et(.12),n.letGo("R"),n.hand("R",this.over(n,"R",i.x,i.z-.02,.87,Wa),.2,.01).then(r=>r&&n.goHome("R",.5))}async lift(t,{rate:e=1,top:n=72,till:i=40,unless:r=null}={}){let a=this.people[t],o=this.hole[t],l=me(t).cards,c=[l[1][0]-.026,l[1][1]-.012];if(await a.ready("R"),r?.())return null;let h=a.film("R","peek",[{f:14,to:c},{f:40,to:[c[0]-.012,c[1]+.012]}],{from:1,till:i,rate:e,blend:.4,stay:!0});if(await Et(h.until(17)),r&&(h.over||this.hole[t]!==o))return h.stay=!1,h.done.then(p=>p&&a.goHome("R",.5)),null;let u=h.now().grip,d=Bt(1,0,0).applyQuaternion(a.root.getWorldQuaternion(new ue)),f=new ue,m=o.map(p=>({at:p.position.clone(),turn:p.quaternion.clone(),off:p.position.clone().sub(this.at(t,u.x,u.z)).setY(0)})),x={film:h,angle:null},g=()=>{if(this.hole[t]!==o)return;let p=a.films.R;p&&(x.film=p);let y=x.film.now().grip,w=Math.min(1,Math.max(0,(x.film.frame-17)/19)),b=x.angle===null?n*w*w*(3-2*w):x.angle,E=this.at(t,y.x,y.z);f.setFromAxisAngle(d,b*Math.PI/180);let M=.0445*Math.sin(b*Math.PI/180);m.forEach((_,v)=>{let R=_.off.clone().applyQuaternion(f);o[v].position.set(E.x+R.x,Math.max(_.at.y+M,_.at.y+(y.y-u.y)*.85+R.y),E.z+R.z),o[v].quaternion.copy(f).multiply(_.turn)})};return g.side="R",a.carrying=g,x.drop=p=>{a.carrying===g&&(a.carrying=null),p&&this.hole[t]===o&&m.forEach((y,w)=>{o[w].position.copy(y.at),o[w].quaternion.copy(y.turn)})},x}async peekFilm(t,e){let n=t==="you",i=this.people[t],r=me(t).cards,a=this.at(t,...r[0]);n||(this.watch(t,a,e+2.4),i.leanTo(.05,.5));let o=await this.lift(t,{rate:(n?1.25:1+Math.random()*.2)*this.quick,top:n?112:80,unless:()=>this.moving?.has(t)});if(!o){n||i.leanTo(0,.5);return}let l=o.film;this.sound.flex(a.x,a.z),l.run(37.5,.12+2.5/24/Math.max(.6,e));let c=l.run(14,1.5*this.quick);l.run(4,1.2),await c,o.drop(!0),this.sound.snap(a.x,a.z),l.stay=!1,n||i.leanTo(0,.5),l.done.then(h=>h&&i.goHome("R",.55)),await Et(.2)}async peek(t,e=1.5){if(this.recorded){await this.peekFilm(t,e);return}let n=this.people[t],i=this.hole[t],r=me(t).cards[0][0]-.0235,a=this.at(t,r,-.4),o={curl:[26,32,44,52],thumb:8,spread:.1},l=n.root,c=[n.hand("L",{at:Bt(r+.116,.797,-.527),aim:Bt(r+.08,.774,-.4),roll:4,...o},.45),n.hand("R",{at:Bt(r-.116,.797,-.527),aim:Bt(r-.08,.774,-.4),roll:-4,...o},.45)],h=0,u=f=>({tips:(m,x,g,p)=>m>2?null:l.localToWorld(m?Bt(r+f*(m===1?.044:.058),Ft+.0016+p,-.372-(m===1?0:.012)):Bt(r+f*.05,Ft+.002+p*.4+h*.011,-.4345+h*.012))});Et(.28).then(()=>{n.hold("L",u(1)),n.hold("R",u(-1))}),t!=="you"&&(this.watch(t,a,e+1),n.leanTo(.07,.4)),await Promise.all(c),await Et(.08),this.sound.flex(a.x,a.z);let d=t==="you"?1:.62;await pe(.42,f=>{h=f*d,i.forEach((m,x)=>m.bend(d*f*(x?.95:1)))}),await Et(e),await pe(.22,f=>{h=d*(1-f),i.forEach(m=>m.bend(d*(1-f)))},jt.in),n.letGo("L"),n.letGo("R"),this.sound.snap(a.x,a.z),t!=="you"&&n.leanTo(0,.5),n.goHome("L",.5),n.goHome("R",.5)}onCard(t,e=0){return{tips:(n,i,r,a)=>{if(n===4)return null;let[o,l,c]=n?[(n-2)*.0165+e,.014-(n===3?.006:0),8e-4]:[-.037,-.016,0];return t.position.clone().addScaledVector(r,o).addScaledVector(i,l).setY(t.position.y+c+a)}}}async send(t,e,{step:n=.1,seconds:i=.14,slide:r=.34,yaw:a=null,flip:o=null,lift:l=.003,pace:c=34}={}){let h=this.people.dealer,u=Bt(ze[0],0,ze[1]),d=this.seat("dealer",e).sub(u).setY(0),f=d.length()||1,m=Math.min(n,f*.7),x=Bt(0,0,0),g=t.position.y;d.normalize(),h.hold("R",this.onCard(t));let p=h.held("R",Bt(0,0,0)).setY(0),y=t.position.clone().setY(0).sub(p),w=!0,b=()=>{if(!w)return;h.held("R",x),t.position.x=x.x+y.x,t.position.z=x.z+y.z;let E=Math.hypot(t.position.x-this.deckAt.x,t.position.z-this.deckAt.z);t.position.y=Math.max(Ft+.0012,g-Math.max(0,E-.05)*.5)};return b.side="R",h.carrying=b,this.sound.play(["card_deal_1","card_deal_2"],this.deckAt.x,this.deckAt.z,.5),await h.hand("R",{...this.over(h,"R",u.x+d.x*m,u.z+d.z*m,.826,Tr),pace:c},i,n>.15?.02:0),w=!1,h.carrying=null,h.letGo("R"),h.hand("R",{...this.over(h,"R",ze[0],ze[1],.838,xf),pace:26},.15,.012),this.slide(t,e,r,{yaw:a,flip:o,lift:l})}async dealFilm(t,e,{go:n=.2,rate:i=1.6,slide:r=.4,yaw:a=null,flip:o=null,lift:l=.003,first:c=!1,from:h=c?20:22,more:u=[],lay:d=null,early:f=!1}={}){let m=this.people.dealer,x=this.seat("dealer",e),g=x.x-ze[0],p=x.z-ze[1],y=Math.hypot(g,p)||1,w=Math.min(n,y),b=Math.atan2(g,p)*.45,E=[ze[0]-.016,ze[1]+.012],M=[E[0]+g/y*w,E[1]+p/y*w],_=m.film("R","deal",[{f:24,to:E,high:.006},{f:32,to:M,yaw:b},{f:40,to:E,high:.006}],{from:h,till:40,rate:i,blend:c?.3:.12});await Et(_.until(24.5)),this.sound.play(["card_deal_1","card_deal_2"],this.deckAt.x,this.deckAt.z,.5);let v=_.now().grip,R=t.position.clone(),A=t.rotation.y,P=Bt(0,0,0),F=()=>{let G=_.now().grip,Y=Math.min(1,Math.max(0,(_.frame-24.5)/7)),W=this.at("dealer",ze[0]+G.x-v.x,ze[1]+G.z-v.z),z=m.palms.R.digits[1];P.copy(z.pts[2]).applyMatrix4(m.palms.R.root.matrixWorld),t.position.set(W.x,R.y+(Math.max(Ft+.0012,P.y-z.r-.001)-R.y)*Math.min(1,Y*3),W.z),t.rotation.y=A+b*Y,u.forEach((U,V)=>{U.position.copy(t.position).setY(t.position.y+(V+1)*8e-4),U.rotation.copy(t.rotation)})};F.side="R",m.carrying=F,await Et(_.until(31.6)),m.carrying===F&&(m.carrying=null);let D=d?d():this.slide(t,e,r,{yaw:a,flip:o,lift:l,curve:jt.out});await(f?D:_.done)}holdDeck(){let t=this.people.dealer;return Promise.all([t.hand("L",{at:Bt(ze[0]+.108,.794,ze[1]-.105),aim:Bt(ze[0]+.03,.772,ze[1]+.015),roll:14,curl:[24,28,34,40],thumb:16,spread:.1},.42),this.recorded?null:t.hand("R",this.over(t,"R",ze[0],ze[1],.838,xf),.42)])}rest(){let t=this.people.dealer;t.goHome("L",.55),t.goHome("R",.55)}fromDeck(t){let e=this.card(t);return e.position.copy(this.deckAt).setY(Ft+.017),e.rotation.set(0,this.deckYaw,Math.PI),e}async deal(t,e){await this.holdDeck();for(let n=0;n<2;n+=1)for(let i of e){let r=me(i).cards[n],a=this.at(i,r[0],r[1],Ft+n*7e-4),o=this.fromDeck(i==="you"?t[n]:"AS");this.hole[i].push(o),this.watch("dealer",a,.5);let l=i==="you"?0:Math.PI+this.people[i].yawOfSeat(),c={yaw:Math.atan2(Math.sin(l-this.deckYaw),Math.cos(l-this.deckYaw))+this.deckYaw+(n?-.07:.06)};this.recorded?await this.dealFilm(o,a,{...c,go:.17,first:!n&&i===e[0]}):(this.send(o,a,c),await Et(.29))}await Et(.3),this.rest()}async street(t,e){let n=this.people.dealer;await this.gather(),this.say(e.toLowerCase()),await this.holdDeck();for(let i of t){let r=Bt(Qn.x+this.board.length*Qn.step,Ft,Qn.z),a=this.fromDeck(i);this.board.push(a),this.watch("dealer",r,.9);for(let o of this.others)this.watch(o,r,1+Math.random()*.8);Et(.62).then(()=>this.sound.play(["card_board_1","card_board_2"],r.x,r.z,.7)),this.recorded?await this.dealFilm(a,r,{go:.3,rate:1.05,slide:.4,flip:0,lift:.03,yaw:(Math.random()-.5)*.03,first:i===t[0]}):await this.send(a,r,{step:.24,seconds:.36,slide:.36,flip:0,lift:.03,yaw:(Math.random()-.5)*.03,pace:22}),await Et(.2)}this.rest(),await Et(.2)}async clear({lead:t=.35,gap:e=.025,seconds:n=.45}={}){let i=[...this.board,...rn.flatMap(o=>this.hole[o])];if(this.hole=Object.fromEntries(rn.map(o=>[o,[]])),this.board=[],!i.length)return;let r=this.people.dealer,a=this.seat("dealer",Bt(-.02,Ft,0));this.recorded?this.rakeFilm("dealer",null,0,[a.x*.85,-.3],[ze[0]-.03,ze[1]+.02],null,["R"]):r.hand("R",{at:Bt(a.x-.1,.81,-.36),aim:Bt(a.x-.16,.772,-.2),roll:-8,...Tr},.5,.04).then(()=>r.hand("R",this.over(r,"R",ze[0]-.02,ze[1],.806,xc),.55,.01)).then(o=>o&&r.goHome("R",.5)),this.sound.play("card_shuffle",this.deckAt.x,this.deckAt.z,.5,.75),await Et(t),await Promise.all(i.map((o,l)=>Et(l*e).then(()=>this.slide(o,this.deckAt.clone().setY(Ft+.017),n,{flip:Math.PI,yaw:this.deckYaw})).then(()=>this.recycle(o))))}async show(t,e){let n=this.people[t],i=this.hole[t],r=me(t).cards[0][0]-.0235,a=this.at(t,...me(t).show);if(this.recorded){i.forEach((m,x)=>m.set(e[x]));let o=await this.lift(t,{rate:1.5*this.quick,top:80,till:34});await Et(o.film.until(33.5));let l=o.film.now().grip,c=me(t).show,h=o.angle=80*.97,u=n.film("R","deal",[{f:28,to:[l.x,l.z],high:.05},{f:33,to:[c[0]-.05,c[1]-.02]},{f:40,to:[c[0]-.09,c[1]-.08]}],{from:28,till:38,rate:.62,blend:.2}),d=u.until(32.5);this.sound.play(["card_board_1","card_board_2"],a.x,a.z,.8,d),await pe(d,m=>{o.angle=h+(180-h)*m},jt.line),o.drop(),u.done.then(m=>m&&n.goHome("R",.55));let f=new ue;await Promise.all(i.map((m,x)=>{let g=m.position.clone(),p=Bt(a.x+(x?.036:-.036),Ft,a.z),y=m.quaternion.clone();return pe(.3,w=>{m.position.lerpVectors(g,p,w),m.quaternion.copy(y).slerp(f,w)},jt.out).then(()=>m.rotation.set(0,0,0))}));return}await n.hand("R",{at:Bt(r-.045,.8,-.535),aim:Bt(r,.765,-.385),roll:-6,...Tr},.32),i.forEach((o,l)=>o.set(e[l])),this.sound.play(["card_board_1","card_board_2"],a.x,a.z,.8,.28),n.hand("R",{at:Bt(-.045,.804,-.44),aim:Bt(0,.768,-.29),...Tr},.42,.035).then(o=>o&&n.goHome("R",.55)),await Promise.all(i.map((o,l)=>this.slide(o,Bt(a.x+(l?.036:-.036),Ft,a.z),.46,{flip:0,yaw:0})))}open(){return[...this.board,...rn.flatMap(t=>this.shown.has(t)?this.hole[t]:[])]}goodbye(){this.actor=null,this.left=!0,this.shine?.best([]),this.people.you.place.visible=!1,this.cam.shot("odejscie");let{dealer:t}=this.people;t.mood={smile:1,frown:0,browUp:.2},this.others.forEach((e,n)=>{this.watch(e,Bt(0,1.7,1.75),9),Et(.7+n*.45).then(()=>{let i=this.people[e];i&&bu(i,n%2?"thanks":"hello",!1,{clap:()=>{},tap:()=>{}}).catch(()=>{})})}),this.watch("dealer",Bt(0,1.7,1.75),9)}celebrate(t){if(!this.shine||!t)return;let e=this.at(t.who,...me(t.who).bet);t.who==="you"&&e.set(0,e.y,e.z*.6),this.shine.burst(e,t.who==="you"?1:.4)}sync(t){if(t.stacks)for(let e of rn)this.chips.set("stack-"+e,t.stacks[e])}async play(t){switch(t.type){case"seats":this.seated(t.seated),this.sync(t);break;case"leave":await this.leave(t);break;case"join":await this.arrive(t);break;case"hand":{this.actor=null,this.folded=new Set,this.shown.clear(),this.shine?.winning(null);for(let e of this.others)this.people[e].mood={smile:0,frown:0,browUp:0};this.cam.shot("gracz"),this.say(t.handNo===1?"welcome":"next_hand"),await this.clear();for(let e of[...rn.map(n=>"bet-"+n),"pot"])this.chips.set(e,0);this.sync(t);break}case"rebuy":this.chips.set("stack-"+t.who,t.stacks[t.who]);break;case"blind":{let e=this.at(t.who,...me(t.who).bet);this.sound.play(["chips_bet_1","chips_bet_2"],e.x,e.z,.45,.9),await this.push(t.who,t.amount,!1);break}case"deal":this.cam.shot("caly"),await this.deal(t.you,t.order),this.others.forEach(e=>{Et(.2+Math.random()*2.4).then(()=>this.peek(e,.7+Math.random()*.8))}),await this.look();break;case"turn":this.actor=t.who,this.cam.shot(this.shotOf(t.who));break;case"think":{let e=Math.random(),n=this.people[t.who];n.mood={smile:0,frown:e<.5?.45:0,browUp:e>=.5?.4:0},this.watch(t.who,e<.4&&this.board.length?Bt(0,Ft,Qn.z):e<.75?this.at(t.who,...me(t.who).stack):this.cam.position(),t.ms/1e3),this.watch("dealer",this.eyes(t.who),t.ms/1e3+.6),await Et(t.ms/1e3);break}case"action":await this.action(t);break;case"refund":await this.chipsTo(this.chips.piles.get("bet-"+t.who).amount>=t.amount?"bet-"+t.who:"pot","stack-"+t.who,t.amount,.45);break;case"street":this.actor=null,this.cam.shot("stol"),await this.street(t.cards,t.street||"FLOP");break;case"showdown":this.actor=null,this.cam.shot("caly"),await this.gather(),await Promise.all(Object.keys(t.hands).map((e,n)=>Et(n*.3).then(()=>this.show(e,t.hands[e])).then(()=>{this.shown.add(e),t.shown?.(e)}))),this.best=t.best||null,await Et(1.4);break;case"award":this.shown.size&&this.best&&this.shine?.winning([...new Set(t.winners.flatMap(e=>this.best[e]?.cards||[]))]),await this.award(t);break;default:break}}react(t,e){let n=this.people[t];if(!n)return Promise.resolve();let i=this.at(t,0,-.45),r=this.eyes(t);t!=="you"&&this.watch(t,this.actor&&this.actor!==t&&Math.random()<.4?this.eyes(this.actor):this.cam.position(),2.2);for(let a of this.others)a!==t&&this.time>=this.until[a]&&Math.random()<.7&&this.watch(a,r,1.2+Math.random());return bu(n,e,t==="you",{clap:()=>this.sound.clap(i.x,i.z),tap:()=>this.sound.burst(900,1.4,.035,.1,i.x,i.z,.001)})}things(t){let e=[...this.board,...rn.flatMap(i=>this.hole[i])].map(i=>[i.position.x,i.position.z,.05]),n=[...this.chips.piles.values()].filter(i=>i.amount>0).map(i=>[i.at.x,i.at.z,.05]);return[...e,...n,...this.gifts.all.filter(i=>i!==t).map(i=>[i.position.x,i.position.z,i.userData.round]),[this.deckAt.x,this.deckAt.z,.06],[.315,-.53,.13]]}async purse(t,e,n,i){let r="stack-"+e,[a,o]=me(e).stack,l="move-"+(this.moves+=1),c=.072,h=.034,u=(y,w,b)=>{let E=Bt(a-c,Ft+h+w,y-.085);return{R:{at:E,aim:E.clone().add(Bt(.05,-.006,.125)),roll:-66,tip:0,curl:b?[20,22,26,31]:[35,38,42,47],thumb:b?8:24,spread:.15,pace:20}}},d=new yn(t,["R"]),f=t.palms.R.group.position,m=this.at(e,a,o),x=null,g=()=>{if(!x)return;let y=this.at(e,f.x+c,f.z+.085);x.at.set(y.x,Math.max(f.z>-.85&&f.z<-.6?.812:f.z>=-.6?Ft:0,f.y-h),y.z),this.chips.dirty=!0};i&&(x=this.chips.pile(l,m.x,m.z),this.chips.set(l,n),g(),t.keep=g);let p=await d.to(u(o,.05,!i),i?.6:.45,.04)&&await d.to(u(o,0,!i),.2,0);if(p&&await t.settle("R",.008),this.sound.play(["chips_bet_1","chips_bet_2"],m.x,m.z,.6),i){t.keep=null;let y=x.at.clone();await pe(.12,w=>{x.at.lerpVectors(y,m,w),this.chips.dirty=!0}),this.join(l,r,n),p&&d.on&&await d.to(u(o,.03,!0),.16,0),d.home(.6);return}p&&(p=await d.to(u(o,0,!1),.16,0)),x=this.chips.pile(l,m.x,m.z),this.chips.set(l,n),this.chips.set(r,0),x.at.y=Ft,p&&(t.keep=g,await d.to(u(o-.1,.05,!1),.35,.02),d.home(.7),await Et(1)),t.keep=null,this.chips.drop(l)}seated(t){for(let e of Object.values(this.cast))e.walker.place.visible=!1;for(let e of Ar){let n=this.people[e]=t[e]?this.cast[t[e]]:null;this.chairs[e]?.put(n?0:.14,n?0:.22),n&&n.walker.sit(this.seats[e]),this.chips.set("stack-"+e,n?500:0)}}async leave({who:t,amount:e,up:n}){let i=this.people[t],r=i.walker,a=this.seats[t],o=this.chairs[t];this.live||(this.actor=null,this.cam.shot(t)),await Et(.4);for(let c=0;c<4&&(i.films.R||i.films.L||i.carrying||!i.resting("R")||!i.resting("L"));c+=.2)await Et(.2);this.watch("dealer",this.eyes(t),3);for(let c of this.others)c!==t&&this.watch(c,this.eyes(t),2+Math.random()*1.5);this.until[t]=this.time+9,i.look.set(0,1.1,.9),i.mood={smile:e>500?1.4:e?.5:0,frown:e?0:.6,browUp:0},e>0&&(i.look.set(-.2,.75,-.4),await this.purse(i,t,e,!1)),this.gifts.clear(t),this.people[t]=null,n&&n(),this.chips.set("stack-"+t,0),this.sound.chair?.(a.x,a.z),await r.rise(a,o);let l=r.way(t,a).getLength();i.away=r.walk(t,a,0,l,{step:(c,h)=>this.sound.step?.(c,h)}).then(()=>{r.free(!1),r.place.visible=!1,i.away=null,this.gone?.(i.guest)}),Et(1.7).then(()=>{this.people[t]||o.move(.14,.22,.9)}),await Et(1.3)}async arrive({who:t,guest:e,amount:n}){let i=this.cast[e],r=i.walker,a=this.seats[t],o=this.chairs[t];this.live||(this.actor=null),i.away&&await i.away,this.live||this.cam.shot(t);for(let h of["L","R"])i.hands[h].token={};i.keep=null,i.carrying=null,i.mood={smile:1,frown:0,browUp:.3};let l=Math.min(2.7,r.way(t,a).getLength());Et(1).then(()=>o.move(.36,0,.8));let c=r.walk(t,a,l,0,{speed:1.12*this.quick,eyes:this.eyes("dealer"),step:(h,u)=>this.sound.step?.(h,u)});r.place.visible=!0,this.watch("dealer",this.at(t,0,-.95,1.5),3);for(let h of this.others)this.watch(h,this.at(t,0,-.95,1.5),2.2+Math.random());await c,this.sound.chair?.(a.x,a.z),await r.rise(a,o,!0),this.people[t]=i,this.until[t]=0,n>0&&await this.purse(i,t,n,!0)}async give(t,e,n){let i=this.people[t],r=this.people[e],a=()=>this.people[t]===i&&this.people[e]===r&&!this.going?.[t]&&!this.going?.[e],o=()=>a()&&!i.keep&&!i.films.R&&!i.carrying&&i.resting("R");if(!i||!r)return;for(let v=0;v<6&&a()&&!o();v+=.25)await Et(.25);if(!a())return;let l=t==="you"||e==="you",c=this.cam.name(),h=this.gifts.add(n,e),u=this.at(e,...h.userData.to),[d,f]=gf[n],m=this.people[e].yawOfSeat()+Math.PI;l&&c!=="karty"&&!(this.live&&this.actor==="you")&&this.cam.shot("caly"),h.rotation.y=i.yawOfSeat(),h.visible=!1;let x=f<.03,g=(v,R)=>{let A=Bt(-.06-d-(x?.012:.02),Ft+f+R,v-.085);return{R:{at:A,aim:A.clone().add(Bt(.035,x?-.012:-.004,.13)),roll:x?-28:-78,tip:0,curl:x?[16,18,22,26]:[34,37,41,46],thumb:x?30:24,spread:.15,pace:20}}};if(o()){let v=new yn(i,["R"]),R=i.palms.R.group.position,A=Bt(0,0,0);t==="you"&&(i.upright=!1);let P=i.keep=()=>{A.set(R.x+d+(x?.012:.02)+.008,0,R.z+.085),h.position.copy(this.at(t,A.x,A.z,Math.max(A.z>-.76&&A.z<-.56?.815:A.z>=-.56?Ft:0,R.y-f))),h.visible=!0};await v.to(g(-.42,.05),.5,.05)&&await v.to(g(-.42,0),.22,0)&&await i.settle("R",.008).then(()=>v.on)&&(this.sound.touch(n,h.position.x,h.position.z,.7),await v.hold(.1),v.on&&await v.to(g(-.33,0),.24,0,jt.in)),i.keep===P&&(i.keep=null),v.home(.6)}let p=this.seat(t,h.position);if(!h.visible||p.z<-.52){let v=h.visible?h.position.clone():this.at(t,-.06,-.66,.82),R=this.at(t,-.06,-.45);h.visible=!0,await pe(.35,A=>{h.position.lerpVectors(v,R,A),h.position.y=Math.max(h.position.y,A<.6?.815:Ft)})}let y=h.position.clone(),w=this.gifts.way(y,u,h.userData.round,this.things(h)),b=w.getLength(),E=.5+b*1.05,M=h.rotation.y,_=Math.atan2(Math.sin(m-M),Math.cos(m-M));this.watch(e,y,E*.6);for(let v of[...this.others,"dealer"])v!==e&&v!==t&&this.time>=this.until[v]&&Math.random()<.7&&this.watch(v,u,E+.6);t!=="you"&&this.watch(t,this.eyes(e),E+1.2),this.sound.slide(E,y.x,y.z),await pe(E,v=>{h.userData.gone||(w.getPointAt(Math.min(1,v),h.position),h.position.y=Ft+Math.max(0,y.y-Ft)*Math.max(0,1-v*8),h.rotation.y=M+_*v)},v=>1-(1-v)**2.1),this.sound.touch(n,u.x,u.z,.35),e!=="you"&&(this.watch(e,this.eyes(t),2),this.people[e]&&(this.people[e].mood={smile:2,frown:0,browUp:n==="diamond"||n==="cake"?1.5:.5})),await Et(l?.9:.2),l&&this.cam.name()==="caly"&&c!=="caly"&&c!=="karty"&&this.cam.shot(this.actor&&this.actor!=="you"?this.actor:"gracz")}shotOf(t){return t==="you"?"gracz":t}async look(t=1.9){this.peeking||!this.hole.you.length||(this.peeking=!0,this.cam.shot("karty"),await Et(.25),await this.peek("you",t),this.peeking=!1,!(this.live&&this.cam.name()!=="karty")&&this.cam.shot(this.live&&this.actor&&this.people[this.actor]?this.shotOf(this.actor):"gracz"))}async action(t){let e=this.people[t.who],n=t.who==="you";if(n||(e.mood={smile:0,frown:0,browUp:0}),t.action==="CHECK"){await e.ready("R");let i={fist:1,curl:[68,72,75,76],thumb:36,roll:-10,spread:0},r=-.075,a=n?-.05:.005,o=this.at(t.who,r+.02,-.36),l={at:Bt(r-.03,.832,-.485),aim:Bt(r+a,.812,-.345),...i},c={at:Bt(r-.03,.806,-.475),aim:Bt(r+a,.748,-.345),...i};await e.hand("R",{...l,pace:20*this.quick},.36/this.quick,.03),await e.settle("R",.012);for(let h=0;h<2;h+=1)await e.hand("R",{...c,pace:40},.09,0,jt.in),await Et(.03),this.sound.knock(o.x,o.z,h?.36:.46),await e.hand("R",{...l,pace:28},.15,0,jt.out);e.goHome("R",.45),await Et(.15)}else if(t.action==="FOLD"&&this.recorded){this.folded.add(t.who);let i=this.hole[t.who],r=me(t.who).cards[1],a=[r[0]-.02,r[1]+.01],o=this.at(t.who,0,-.25);await e.ready("R");let l=e.film("R","deal",[{f:24,to:a,high:-.012},{f:32,to:[a[0]+.02,a[1]+.13]},{f:40,to:[a[0]-.05,a[1]-.03]}],{from:20,till:38,rate:1.05*this.quick,blend:.35});l.done.then(d=>d&&e.goHome("R",.5)),await Et(l.until(24.5));let c=l.now().grip,h=i.map(d=>d.position.clone()),u=()=>{let d=l.now().grip,f=this.at(t.who,d.x,d.z).sub(this.at(t.who,c.x,c.z)),m=Math.sin(Math.min(1,Math.max(0,(l.frame-24.5)/6.5))*Math.PI)*.018;i.forEach((x,g)=>x.position.set(h[g].x+f.x,h[g].y+m,h[g].z+f.z))};u.side="R",e.carrying=u,this.sound.play("card_fold",o.x,o.z,.7,.2),await Et(l.until(31)),e.carrying===u&&(e.carrying=null),await Promise.all(i.map((d,f)=>this.slide(d,Bt(.4+f*.012+Math.random()*.03,Ft+f*6e-4+this.folded.size*.001,-.25+Math.random()*.03),.5/this.quick,{yaw:d.rotation.y+.5+f*.4,lift:.002,curve:jt.out}))),n||(e.mood={smile:0,frown:.5,browUp:0})}else if(t.action==="FOLD"){this.folded.add(t.who);let i=me(t.who).cards[0][0]-.0235,r=this.at(t.who,0,-.25),a=this.hole[t.who],o=me(t.who).cards[0],l=Bt(0,0,0),c=e.desk.L;e.hand("L",{at:c.at.clone().add(Bt(.035,0,0)),aim:c.aim.clone().add(Bt(.045,0,0))},.35,.01).then(m=>m&&Et(.7)).then(()=>e.goHome("L",.6)),await e.hand("R",this.over(e,"R",i,o[1],.83,Tr),.36),e.hold("R",this.onCard(a[1])),await Et(.08);let h=e.held("R",Bt(0,0,0)),u=a.map(m=>m.position.clone().sub(h).setY(0)),d=!0,f=()=>{d&&(e.held("R",l),a.forEach((m,x)=>{m.position.x=l.x+u[x].x,m.position.z=l.z+u[x].z}))};f.side="R",e.carrying=f,this.sound.play("card_fold",r.x,r.z,.7,.08),await e.hand("R",this.over(e,"R",i+.02,o[1]+.1,.83,Tr),.3,0),d=!1,e.carrying=null,e.letGo("R"),e.hand("R",this.over(e,"R",i+.02,o[1]+.09,.865,Wa),.2,.01).then(m=>m&&e.goHome("R",.55)),await Promise.all(a.map((m,x)=>this.slide(m,Bt(.4+x*.012+Math.random()*.03,Ft+x*6e-4+this.folded.size*.001,-.25+Math.random()*.03),.42,{yaw:m.rotation.y+.5+x*.4,lift:.002}))),n||(e.mood={smile:0,frown:.5,browUp:0})}else{!n&&t.allIn&&(e.mood={smile:0,frown:.35,browUp:.3});let i=this.at(t.who,...me(t.who).bet);for(let r of this.others)r!==t.who&&Math.random()<.6&&this.watch(r,i,1.2);this.watch("dealer",i,1.6),t.allIn&&Et(.9).then(()=>this.say("all_in")),await this.push(t.who,t.amount,t.allIn)}}async award(t){let{dealer:e}=this.people;this.actor=null,await this.gather();let n=this.chips.piles.get("pot").amount;for(let r of this.others)this.people[r].mood=t.winners.includes(r)?{smile:2,frown:0,browUp:.4}:this.folded.has(r)?{smile:0,frown:0,browUp:.2}:{smile:0,frown:1.5,browUp:0};e.mood={smile:.6,frown:0,browUp:.2},n>150&&this.say("winner");for(let r of t.pots){let a=r.winners[0],o=this.seat("dealer",Bt(Tn[0],Ft,Tn[1]));this.watch("dealer",this.eyes(a),2.4);for(let l of this.others)this.watch(l,l===a?this.at(l,...me(l).bet):this.eyes(a),2);for(let l of r.winners){let c=this.seat("dealer",this.at(l,...me(l).bet)),h=c.x-o.x,u=c.z-o.z,d=Math.hypot(h,u)||1,f=Math.min(.1,d*.4);this.recorded?await this.pushFilm("dealer","pot",r.shares[l],[o.x,o.z],[o.x+h/d*f,o.z+u/d*f],{into:"bet-"+l,slide:.55,rate:1.1}):await this.carry("dealer","pot",r.shares[l],[o.x,o.z],[o.x+h/d*f,o.z+u/d*f],{seconds:.36,into:"bet-"+l,slide:.55})}this.sound.play(r.amount>150?"chips_win":"chips_payout",0,a==="you"?.25:-.25,.85,.45),await Promise.all(r.winners.map(l=>this.rake(l,r.shares[l])))}this.sync(t);let i=t.winners.find(r=>r!=="you");i&&!t.winners.includes("you")&&(this.cam.shot(i),await Et(1.6)),this.cam.shot("gracz"),await Et(.4),e.mood={smile:.25,frown:0,browUp:0}}async rake(t,e){let{stack:n,bet:i}=me(t);if(this.recorded){await this.rakeFilm(t,"bet-"+t,e,i,n,"stack-"+t);return}await this.carry(t,"bet-"+t,e,i,n,{seconds:.75,into:"stack-"+t})}};var Su=.07,yc=class extends Rr{constructor(t){super(t),this.quick=1.22,this.owed={},this.coming={},this.walking={},this.going={},this.acted=new Set,this.moving=new Set,this.stay=0,this.trouble=null,this.lag=0}sync(t){if(t.stacks)for(let e of rn)!this.coming[e]&&!this.going[e]&&this.chips.set("stack-"+e,t.stacks[e])}async play(t){switch(t.type){case"leave":{t.up?.();let e=Promise.resolve(this.owed[t.who]).then(()=>{let i=this.chips.piles.get("bet-"+t.who).amount;return i>0?this.chipsTo("bet-"+t.who,"pot",i,.6):null}),n=Promise.all([this.coming[t.who],this.walking[t.who]]).then(()=>this.people[t.who]?this.leave({...t,up:null}):this.chips.set("stack-"+t.who,0)).finally(()=>{this.going[t.who]===n&&delete this.going[t.who]});n.catch(i=>this.trouble?.(i)),this.going[t.who]=n,await e;return}case"join":{let e=Promise.resolve(this.going[t.who]).then(()=>t.guest?this.arrive(t):this.chips.set("stack-"+t.who,t.amount)).finally(()=>{this.coming[t.who]===e&&delete this.coming[t.who]});e.catch(n=>this.trouble?.(n)),this.coming[t.who]=e;return}case"hand":{this.actor=null,this.folded=new Set,this.acted.clear(),this.shown.clear(),this.shine?.winning(null);for(let n of this.others)this.people[n].mood={smile:0,frown:0,browUp:0};this.cam.shot("caly"),this.say(t.handNo===1?"welcome":"next_hand");let e=this.board.length+this.hole.you.length>0;this.clear({lead:.3,gap:.012,seconds:.32});for(let n of[...rn.map(i=>"bet-"+i),"pot"])this.chips.set(n,0);this.sync(t),e&&await Et(.72);return}case"blind":{let e=this.at(t.who,...me(t.who).bet);this.owed[t.who]=Promise.resolve(this.coming[t.who]).then(()=>(this.sound.play(["chips_bet_1","chips_bet_2"],e.x,e.z,.45,.9),this.push(t.who,t.amount,!1)));return}case"deal":await this.dealAll(t);return;case"turn":this.actor=t.who,this.follow(t.who);return;case"think":this.people[t.who]?await super.play(t):await Et(t.ms/1e3);return;case"refund":await Promise.all([this.coming[t.who],this.owed[t.who]]),await super.play(t);return;case"action":await Promise.all([this.coming[t.who],this.owed[t.who]]),this.acted.add(t.who),this.moving.add(t.who);try{await this.action(t)}finally{this.moving.delete(t.who)}return;case"street":this.actor=null,this.cam.shot("stol"),await this.streetLive(t.cards,t.street||"FLOP");return;case"showdown":{this.actor=null,this.cam.shot("caly");let e=await this.bets();await Promise.all(Object.keys(t.hands).map((n,i)=>Et(i*Su).then(()=>Promise.all([e[n]&&Promise.race([e[n],Et(1.15-i*Su)]),this.coming[n]])).then(()=>this.show(n,t.hands[n])).then(()=>{this.shown.add(n),t.shown?.(n)}))),await Promise.all(Object.values(e)),this.best=t.best||null,await Et(.35);return}default:await super.play(t)}}empty(t){let e=this.people[t];this.people[t]=null,e.walker.free(!1),e.walker.place.visible=!1,this.gifts.clear(t),this.chairs[t].put(.14,.22)}async give(t,e,n){let i=r=>!this.people[r]||this.going[r]||this.coming[r]||this.walking[r];!i(t)&&!i(e)&&await super.give(t,e,n)}keepGifts(t,e){let n=e.slice(),i=this.at(t,0,0),r=this.at(t,0,1);for(let a of this.gifts.all.filter(o=>o.userData.who===t).reverse()){let o=n.indexOf(a.userData.key);o>=0?n.splice(o,1):this.gifts.remove(a)}for(let a of n.reverse()){let o=this.gifts.add(a,t);o.position.copy(this.at(t,...o.userData.to)),o.rotation.y=Math.atan2(r.x-i.x,r.z-i.z)+Math.PI}}late(t,e){let n=Promise.resolve(this.going[t]).then(()=>this.arrive({who:t,guest:e,amount:0})).finally(()=>{this.walking[t]===n&&delete this.walking[t]});return this.walking[t]=n,n}async push(t,e,n){if(this.people[t]){await super.push(t,e,n);return}let i=this.at(t,...me(t).bet);this.sound.play(n?"chips_allin":["chips_bet_1","chips_bet_2"],i.x,i.z,.7),await this.chipsTo("stack-"+t,"bet-"+t,e,.5)}async rake(t,e){this.people[t]?await super.rake(t,e):await this.chipsTo("bet-"+t,"stack-"+t,e,.6)}async show(t,e){if(this.people[t]){await super.show(t,e);return}let n=this.at(t,...me(t).show);this.hole[t].forEach((i,r)=>i.set(e[r])),this.sound.play(["card_board_1","card_board_2"],n.x,n.z,.8,.2),await Promise.all(this.hole[t].map((i,r)=>this.slide(i,Bt(n.x+(r?.036:-.036),Ft,n.z),.46,{flip:0,yaw:0})))}async action(t){if(this.people[t.who]){await super.action(t);return}if(t.action==="FOLD")this.folded.add(t.who),await Promise.all(this.hole[t.who].map((e,n)=>this.slide(e,Bt(.4+n*.012,Ft+n*6e-4+this.folded.size*.001,-.24),.5,{yaw:e.rotation.y+.5+n*.4,lift:.002})));else if(t.action!=="CHECK")await this.push(t.who,t.amount,t.allIn);else{let e=this.at(t.who,-.055,-.36);this.sound.knock(e.x,e.z,.46),await Et(.3)}}follow(t){if(!this.peeking){if(t==="you"||this.time>=this.stay){this.cam.shot(this.shotOf(t));return}Et(this.stay-this.time).then(()=>{this.actor===t&&!this.peeking&&this.cam.shot(this.shotOf(t))})}}async dealAll({you:t,order:e}){this.holdDeck();let n=e[2]||e[1],i=this.lag<1.5;for(let r of e){let a=[0,1].map(h=>this.fromDeck(r==="you"?t[h]:"AS")),o=this.frames[r].rotation.y,l=r==="you"?0:Math.PI+o,c=a.map((h,u)=>{let d=me(r).cards[u];return this.at(r,d[0],d[1],Ft+u*7e-4)});this.hole[r].push(...a),this.watch("dealer",c[0],.6),await this.dealFilm(a[0],c[0],{go:.17,rate:1.7,first:r===e[0],more:[a[1]],lay:()=>Promise.all(a.map((h,u)=>Et(u*.07).then(()=>this.slide(h,c[u],.36,{yaw:Math.atan2(Math.sin(l-this.deckYaw),Math.cos(l-this.deckYaw))+this.deckYaw+(u?-.07:.06),lift:.003,curve:jt.out})))).then(()=>{r!=="you"&&i&&this.glance(r,r===n)})})}this.rest(),await Et(.15),this.hole.you.length&&this.look(.8)}async glance(t,e){await Et(e?.05:.2+Math.random()*1.4),await this.owed[t];let n=this.people[t];!n||this.coming[t]||this.acted.has(t)||this.hole[t].length<2||n.films.R||n.carrying||n.keep||await this.peek(t,e?.3:.4+Math.random()*.5)}async bets(){await Promise.all(Object.values(this.owed)),this.owed={};let t=Bt(Tn[0],Ft,Tn[1]),e={};return rn.filter(n=>this.chips.piles.get("bet-"+n).amount>0).forEach((n,i)=>{let r=me(n).bet,a=this.seat(n,t),o=a.x-r[0],l=a.z-r[1],c=Math.hypot(o,l)||1,h=Math.min(.075,c*.4);e[n]=Et(i*Su*.6).then(()=>this.people[n]?(Et(.75).then(()=>this.sound.play(["chips_pot_1","chips_pot_2"],Tn[0],Tn[1],.4,.2)),this.pushFilm(n,"bet-"+n,this.chips.piles.get("bet-"+n).amount,r,[r[0]+o/c*h,r[1]+l/c*h],{into:"pot",slide:.4,rate:1.3})):this.chipsTo("bet-"+n,"pot",this.chips.piles.get("bet-"+n).amount,.5))}),e}async streetLive(t,e){let n=this.bets();this.say(e.toLowerCase()),this.holdDeck();let i=t.map(o=>this.fromDeck(o)),r=this.board.length,a=i.map((o,l)=>Bt(Qn.x+(r+l)*Qn.step,Ft,Qn.z));this.board.push(...i),this.stay=this.time+2.1,this.watch("dealer",a[0],1.2);for(let o of this.others)this.watch(o,a[0],1.2+Math.random()*.8);Object.keys(await n).length&&await Et(.3),await this.dealFilm(i[0],a[0],{go:.3,rate:1.25,first:!0,more:i.slice(1),early:!0,lay:async()=>{this.sound.play(["card_board_1","card_board_2"],a[0].x,a[0].z,.7,.2);let o=()=>(Math.random()-.5)*.03;await Promise.all(i.map((l,c)=>this.slide(l,a[0].clone().setY(Ft+(i.length-1-c)*8e-4),.34,{flip:0,lift:.03,yaw:o(),curve:jt.out}))),i.length>1&&await Promise.all(i.map((l,c)=>this.slide(l,a[c],.16+c*.07,{lift:0,curve:jt.out})))}}),this.rest(),await Promise.all(Object.values(await n))}async award(t){let{dealer:e}=this.people;this.actor=null,await Promise.all(Object.values(await this.bets()));let n=this.chips.piles.get("pot").amount,i={};for(let l of t.pots)for(let c of l.winners)i[c]=(i[c]||0)+l.shares[c];let r=Object.keys(i),a=r[0];for(let l of this.others)this.people[l].mood=t.winners.includes(l)?{smile:2,frown:0,browUp:.4}:this.folded.has(l)?{smile:0,frown:0,browUp:.2}:{smile:0,frown:1.5,browUp:0};if(e.mood={smile:.6,frown:0,browUp:.2},n>150&&this.say("winner"),a){let l=this.seat("dealer",Bt(Tn[0],Ft,Tn[1]));this.watch("dealer",this.eyes(a),2.4);for(let c of this.others)this.watch(c,c===a?this.at(c,...me(c).bet):this.eyes(a),2);this.sound.play(n>150?"chips_win":"chips_payout",0,a==="you"?.25:-.25,.85,.8),await Promise.all(r.map(async(c,h)=>{let u=this.seat("dealer",this.at(c,...me(c).bet)),d=u.x-l.x,f=u.z-l.z,m=Math.hypot(d,f)||1,x=Math.min(.1,m*.4);h?(await Et(.8+h*.1),await this.chipsTo("pot","bet-"+c,i[c],.6)):await this.pushFilm("dealer","pot",i[c],[l.x,l.z],[l.x+d/m*x,l.z+f/m*x],{into:"bet-"+c,slide:.45,rate:1.25}),await this.coming[c],await this.rake(c,i[c])}))}this.sync(t);let o=r.find(l=>l!=="you"&&this.people[l]);this.cam.shot(o&&!r.includes("you")?o:"gracz"),Et(1.8).then(()=>{e.mood={smile:.25,frown:0,browUp:0}})}jump({stacks:t,bets:e={},pot:n=0,board:i=[],hole:r={},shown:a={},folded:o=[],actor:l=null}){for(let c of[...this.board,...rn.flatMap(h=>this.hole[h])])this.recycle(c);this.owed={},this.coming={},this.going={},this.walking={},this.acted.clear(),this.moving.clear(),this.best=null,this.peeking=!1,this.shine?.winning(null),this.board=i.map((c,h)=>{let u=this.card(c);return u.position.set(Qn.x+h*Qn.step,Ft,Qn.z),u.rotation.set(0,0,0),u}),this.folded=new Set(o),this.shown=new Set(Object.keys(a)),this.hole=Object.fromEntries(rn.map(c=>[c,!r[c]&&!a[c]?[]:[0,1].map(h=>{let u=a[c],d=this.card(u?u[h]:c==="you"?r.you[h]:"AS"),f=me(c).cards[h],m=this.at(c,...me(c).show);return u?(d.position.set(m.x+(h?.036:-.036),Ft,m.z),d.rotation.set(0,0,0)):(d.position.copy(this.at(c,f[0],f[1],Ft+h*7e-4)),d.rotation.set(0,(c==="you"?0:Math.PI+this.frames[c].rotation.y)+(h?-.07:.06),Math.PI)),d})])),this.sync({stacks:t});for(let c of rn)this.chips.set("bet-"+c,e[c]||0);this.chips.set("pot",n),this.actor=l,this.cam.shot(l?this.shotOf(l):"gracz")}};var Ty=[7,8,9,10,11,12,13,14,16,17,19,21,23,25,28,31,34,37,41,45,50,55,60,66,73,80,88,97,107,118,130,143,157,173,190,209,230,253,279,307,337,371,408,449,494,544,598,658,724,796,876,963,1060,1166,1282,1411,1552,1707,1878,2066,2272,2499,2749,3024,3327,3660,4026,4428,4871,5358,5894,6484,7132,7845,8630,9493,10442,11487,12635,13899,15289,16818,18500,20350,22385,24623,27086,29794,32767],Ay=s=>s[Math.floor(Math.random()*s.length)],vc=class{constructor(){this.buffers={},this.on=!0,this.ctx=null}async start(){let t=window.AudioContext||window.webkitAudioContext;if(!t||this.ctx)return;let e=this.ctx=new t;this.master=e.createGain(),this.master.gain.value=this.on?1:0;let n=e.createDynamicsCompressor();n.threshold.value=-14,n.ratio.value=4,this.master.connect(n).connect(e.destination);let i=Math.floor(e.sampleRate*.42),r=e.createBuffer(2,i,e.sampleRate);for(let l=0;l<2;l+=1){let c=r.getChannelData(l),h=0;for(let u=0;u<i;u+=1)h+=(Math.random()*2-1-h)*.35,c[u]=h*Math.exp(-u/i*6.5)*(u<200?u/200:1)}this.room=e.createConvolver(),this.room.buffer=r;let a=e.createGain();a.gain.value=.32,this.room.connect(a).connect(this.master),this.noise=e.createBuffer(1,e.sampleRate*2,e.sampleRate);let o=this.noise.getChannelData(0);for(let l=0;l<o.length;l+=1)o[l]=Math.random()*2-1;this.air=this.bed("lowpass",170,.02),this.sleeve={bot:this.bed("bandpass",1500,0),you:this.bed("bandpass",1150,0)},this.away=()=>e.suspend(),this.back=()=>e.resume(),window.addEventListener("blur",this.away),window.addEventListener("focus",this.back),await e.resume();try{await this.unpack(await Ji("snd/sounds.p3d"))}catch{}}async unpack({about:t,data:e}){for(let[n,[i,r,a]]of Object.entries(t)){if(!this.ctx)return;let o=this.ctx.createBuffer(1,r,i),l=o.getChannelData(0),c=0,h=0;for(let u=0;u<r;u+=1){let d=e[a+(u>>1)]>>(u&1?4:0)&15,f=Ty[h],m=f>>3;d&4&&(m+=f),d&2&&(m+=f>>1),d&1&&(m+=f>>2),c=Math.min(32767,Math.max(-32768,c+(d&8?-m:m))),h=Math.min(88,Math.max(0,h+(d&4?((d&3)+1)*2:-1))),l[u]=c/32768}this.buffers[n]=o,await null}}close(){this.ctx&&(window.removeEventListener("blur",this.away),window.removeEventListener("focus",this.back),this.ctx.close(),this.ctx=null)}bed(t,e,n){let i=this.ctx,r=i.createBufferSource(),a=i.createBiquadFilter(),o=i.createGain();return r.buffer=this.noise,r.loop=!0,a.type=t,a.frequency.value=e,a.Q.value=.7,o.gain.value=n,r.connect(a).connect(o).connect(this.master),r.start(0,Math.random()),o.gain}toggle(){return this.on=!this.on,this.ctx&&this.master.gain.setTargetAtTime(this.on?1:0,this.ctx.currentTime,.03),this.on}out(t,e,n){let i=this.ctx,r=i.createGain(),a=i.createStereoPanner?i.createStereoPanner():i.createGain();return r.gain.value=n*1.35*(.62+.75*Math.max(0,e+.45)),a.pan&&(a.pan.value=Math.max(-.8,Math.min(.8,t*2.1))),r.connect(a),a.connect(this.master),a.connect(this.room),r}play(t,e=0,n=0,i=.6,r=0){let a=this.ctx&&this.buffers[Array.isArray(t)?Ay(t):t];if(!a)return;let o=this.ctx.createBufferSource();o.buffer=a,o.playbackRate.value=.94+Math.random()*.12,o.connect(this.out(e,n,i)),o.start(this.ctx.currentTime+r)}voice(t,e,n){let i=this.ctx&&this.buffers[t];if(!i)return 0;let r=this.ctx.createBufferSource();return r.buffer=i,r.connect(this.out(e,n,.62)),r.start(),i.duration}burst(t,e,n,i,r,a,o=.004){if(!this.ctx)return;let l=this.ctx,c=l.currentTime,h=l.createBufferSource(),u=l.createBiquadFilter(),d=l.createGain();h.buffer=this.noise,u.type="bandpass",u.frequency.value=t,u.Q.value=e,d.gain.setValueAtTime(0,c),d.gain.linearRampToValueAtTime(i,c+o),d.gain.exponentialRampToValueAtTime(1e-4,c+n),h.connect(u).connect(d).connect(this.out(r,a,1)),h.start(c,Math.random()),h.stop(c+n+.02)}knock(t,e,n=.8){if(!this.ctx)return;let i=this.ctx,r=i.currentTime,a=i.createOscillator(),o=i.createGain();a.frequency.setValueAtTime(165,r),a.frequency.exponentialRampToValueAtTime(72,r+.07),o.gain.setValueAtTime(n,r),o.gain.exponentialRampToValueAtTime(1e-4,r+.13),a.connect(o).connect(this.out(t,e,1)),a.start(r),a.stop(r+.15),this.burst(620,1.2,.05,n*.5,t,e,.001)}touch(t,e,n,i){if(!this.ctx)return;let r=this.ctx,a=r.currentTime;({coffee:[2350,3870,5200],beer:[1240,2710,4100],whisky:[1900,3300,5100],cake:[1700,2950],pizza:[],diamond:[3136,4186,6272]}[t]||[]).forEach((l,c)=>{let h=r.createOscillator(),u=r.createGain(),d=t==="diamond"?c*.07:0;h.frequency.value=l*(.99+Math.random()*.02),u.gain.setValueAtTime(1e-4,a),u.gain.setValueAtTime(i*.055/(c+1),a+d),u.gain.exponentialRampToValueAtTime(1e-4,a+d+(t==="diamond"?.7:.2)),h.connect(u).connect(this.out(e,n,1)),h.start(a),h.stop(a+d+.75)}),this.burst(t==="pizza"?380:260,.9,.09,i*.4,e,n,.001)}slide(t,e,n){this.burst(720,.6,t,.1,e,n,.06)}chair(t,e){this.burst(210,1.6,.75,.2,t,e,.12),this.burst(520,3,.5,.05,t,e,.2)}step(t,e){this.burst(150+Math.random()*40,1.2,.1,.24,t,e,.002),this.burst(1400,.8,.03,.03,t,e,.001)}clap(t,e){let n=1050+Math.random()*350;this.burst(n,1.1,.07,.34,t,e,.001),this.burst(n*2.4,.8,.035,.16,t,e,.001)}tick(t){if(!this.ctx)return;let e=this.ctx,n=e.currentTime,i=e.createOscillator(),r=e.createGain();i.type="triangle",i.frequency.value=t?1180:880,r.gain.setValueAtTime(.09,n),r.gain.exponentialRampToValueAtTime(1e-4,n+.07),i.connect(r).connect(this.out(0,.3,1)),i.start(n),i.stop(n+.09)}flex(t,e){this.burst(2600,.9,.22,.05,t,e,.09),this.burst(5200,1.4,.03,.05,t,e)}snap(t,e){this.burst(3100,.8,.05,.16,t,e,.001)}moving(t,e){let n=this.sleeve&&this.sleeve[t];n&&n.setTargetAtTime(Math.min(.03,e*.028)*(t==="you"?1.15:.8),this.ctx.currentTime,.05)}};function yf(s){let t=new Map,e=new Map,n=s.clone();return vf(s,n,function(i,r){t.set(r,i),e.set(i,r)}),n.traverse(function(i){if(!i.isSkinnedMesh)return;let r=i,a=t.get(i),o=a.skeleton.bones;r.skeleton=a.skeleton.clone(),r.bindMatrix.copy(a.bindMatrix),r.skeleton.bones=o.map(function(l){return e.get(l)}),r.bind(r.skeleton,r.bindMatrix)}),n}function vf(s,t,e){e(s,t);for(let n=0;n<s.children.length;n++)vf(s.children[n],t.children[n],e)}var je=(s,t,e)=>new I(s,t,e),ti=s=>{let t=Math.min(1,Math.max(0,s));return t*t*(3-2*t)},Eu=.355,Tu=.4,Mc=.085,Mf=.62,Nn=14,Cr=17,Ry={grandma:724236,student:1053466,marek:987419,red:789519,young:789776,bruno:1118741,nadia:789520,wiera:855312,omar:1052687},Cy={grandma:1511437,student:12170410,marek:2759186,red:854795,young:11052965,bruno:2299150,nadia:854795,wiera:854795,omar:2759186},Ts=null;function Iy(){if(Ts)return Ts;let s=[[-.075,.012,.035],[-.07,.03,.075],[-.045,.037,.1],[0,.039,.1],[.04,.042,.078],[.09,.047,.058],[.135,.046,.048],[.165,.036,.04],[.182,.014,.026]],t=[],e=[],n=16;s.forEach(([i,r,a])=>{for(let o=0;o<n;o+=1){let l=o/n*Math.PI*2,c=Math.cos(l),h=Math.sin(l);t.push(Math.sign(c)*Math.abs(c)**.7*r,(h>0?h**.8*(a-.02)+.02:.02-Math.abs(h)**.35*.02)-Mc,i)}});for(let i=0;i+1<s.length;i+=1)for(let r=0;r<n;r+=1){let a=i*n+r,o=i*n+(r+1)%n;e.push(a,o,a+n,o,o+n,a+n)}for(let[i,r]of[[0,1],[s.length-1,0]])for(let a=1;a+1<n;a+=1){let o=i*n;e.push(o,...r?[o+a+1,o+a]:[o+a,o+a+1])}return Ts=new de,Ts.setAttribute("position",new Jt(t,3)),Ts.setIndex(e),Ts.computeVertexNormals(),Ts}var Au=class{constructor(t,e){this.person=t;let n=this.geometry=new de,i=[];this.pos=new Float32Array(2*Cr*Nn*3),n.setAttribute("position",new re(this.pos,3)),n.setAttribute("normal",new re(new Float32Array(this.pos.length),3));for(let r=0;r<2;r+=1)for(let a=0;a+1<Cr;a+=1)for(let o=0;o<Nn;o+=1){let l=r*Cr*Nn,c=l+a*Nn+o,h=l+a*Nn+(o+1)%Nn;i.push(c,h,c+Nn,h,h+Nn,c+Nn)}n.setIndex(i),this.mesh=new Yt(n,new _e({color:Ry[e]||1052948,roughness:.92,envMapIntensity:1.2,side:Le})),this.shoes=[1,-1].map(()=>{let r=new Yt(Iy(),new _e({color:Cy[e]||1511437,roughness:.55}));return r.userData.shared=!0,r}),this.group=new le,this.group.add(this.mesh,...this.shoes),this.group.traverse(r=>{r.isMesh&&(r.castShadow=r.receiveShadow=!0)}),n.boundingSphere=new gn(je(0,.4,-.95),.85),t.root.add(this.group),this.feet=[1,-1].map(r=>({at:je(r*.1,Mc,-.8),pitch:0,turn:0})),this.rest()}rest(){this.feet.forEach((t,e)=>{let n=e?-1:1;t.at.set(n*.085,Mc,-.86),t.turn=n*.12,t.pitch=0}),this.draw()}draw(){this.feet.forEach((t,e)=>{let n=e?-1:1,i=je(n*.084,.53,-1.04),r=t.at,a=r.clone().sub(i),o=Math.min(a.length(),Tu*2*.999);a.normalize();let l=je(Math.sin(t.turn)*.5,0,1);l.addScaledVector(a,-l.dot(a)).normalize();let c=i.clone().addScaledVector(a,o/2).addScaledVector(l,Math.sqrt(Math.max(0,Tu*Tu-o*o/4))),h=r.clone().add(je(0,-.012,0)),u=f=>f<.5?i.clone().lerp(c,f*2):c.clone().lerp(h,f*2-1),d=f=>{let x=Math.max(0,f-.13),g=Math.min(1,f+.13);return f<.02||f>.98?u(f):u(x).add(u(g)).add(u(f)).divideScalar(3).lerp(u(f),Math.abs(f-.5)>.3?1:ti((Math.abs(f-.5)-.1)/.2))};for(let f=0;f<Cr;f+=1){let m=f/(Cr-1),x=d(m),g=d(Math.min(1,m+.04)).sub(d(Math.max(0,m-.04))).normalize(),p=je(1,0,0).applyAxisAngle(je(0,1,0),t.turn*m),y=g.clone().cross(p).normalize();p.crossVectors(y,g).normalize();let w=.079-.022*ti(m/.5)+.004*Math.sin(Math.max(0,m-.5)*6),b=.09-.03*ti(m/.5)+.006*Math.sin(Math.max(0,m-.5)*6);for(let E=0;E<Nn;E+=1){let M=E/Nn*Math.PI*2,_=1+.03*Math.sin(m*34+M*2+e)*ti((m-.35)*4)+.018*Math.sin(m*61+M*3),v=(e*Cr*Nn+f*Nn+E)*3;this.pos[v]=x.x+p.x*Math.cos(M)*w*_+y.x*Math.sin(M)*b*_,this.pos[v+1]=x.y+p.y*Math.cos(M)*w*_+y.y*Math.sin(M)*b*_,this.pos[v+2]=x.z+p.z*Math.cos(M)*w*_+y.z*Math.sin(M)*b*_}}this.shoes[e].position.copy(r),this.shoes[e].rotation.set(t.pitch,t.turn,0,"YXZ")}),this.geometry.attributes.position.needsUpdate=!0,this.geometry.computeVertexNormals()}};function bf(s,t){let e={},n=je(0,0,0),i=je(0,0,0),r=[];s.updateMatrixWorld(!0),s.traverse(a=>{a.isMesh&&/leather|wood/.test(a.userData.kind)&&a.geometry.index&&r.push(a)});for(let[a,,o,l,c]of t){if(a==="dealer")continue;let h=e[a]=new le,u=Math.sin(c),d=Math.cos(c);h.userData={x:o,z:l,s:u,c:d};for(let f of r){let m=f.geometry,x=m.attributes.position,g=m.index.array,p=[],y=[];for(let E=0;E<g.length;E+=3){i.set(0,0,0);for(let A=0;A<3;A+=1)i.add(n.fromBufferAttribute(x,g[E+A]).applyMatrix4(f.matrixWorld));i.divideScalar(3);let M=i.x-o,_=i.z-l,v=M*d-_*u,R=-(M*u+_*d);(Math.abs(v)<.32&&R>-.33&&R<.45&&i.y>.004&&(i.y<.55||R>-.12)?p:y).push(g[E],g[E+1],g[E+2])}if(!p.length)continue;m.setIndex(y);let w=new de;for(let[E,M]of Object.entries(m.attributes))w.setAttribute(E,M);w.setIndex(p);let b=new Yt(w,f.material);b.castShadow=b.receiveShadow=!0,b.applyMatrix4(f.matrixWorld),b.frustumCulled=!1,h.add(b)}s.add(h),h.put=(f,m=0)=>{h.userData.back=f,h.userData.turn=m;let x=Math.sin(m),g=Math.cos(m);h.rotation.y=m,h.position.set(o-(o*g+l*x)-u*f,0,l-(-o*x+l*g)-d*f)},h.move=(f,m,x)=>{let g=h.userData.back,p=h.userData.turn;return pe(x,y=>h.put(g+(f-g)*y,p+(m-p)*y))},h.put(0)}return e}var Xa={p1:[[-1,1.02],[-1.2,1.42],[-1.55,1.85],[-1.75,2.35]],p2:[[-1.83,-.1],[-2.12,.28],[-2.14,1.1],[-1.95,1.8],[-1.8,2.35]],p3:[[-.93,-1],[-1.03,-1.42],[-1.55,-1.68],[-2.06,-1.3],[-2.15,-.5],[-2.14,1],[-1.95,1.8],[-1.8,2.35]]};Xa.p5=Xa.p1.map(([s,t])=>[-s,t]);Xa.p4=Xa.p2.map(([s,t])=>[-s,t]);var bc=class{constructor(t,e,n){Object.assign(this,{person:t,place:e}),this.legs=new Au(t,n),this.on=!1}put(t,e,n,i){Object.assign(this,{x:t,z:e,yaw:n,up:i}),this.place.position.set(t+Math.sin(n),i,e+Math.cos(n)),this.place.rotation.y=n,this.place.updateMatrixWorld(!0)}own(t,e,n){return this.person.root.worldToLocal(je(t,e,n))}foot(t,e,n,i,r=0,a=0){let o=this.legs.feet[t];o.at.copy(this.own(e,Mc+r,n)),o.turn=Math.atan2(Math.sin(i-this.yaw),Math.cos(i-this.yaw)),o.pitch=a}arms(t,e=14){for(let[n,i]of[["L",1],["R",-1]]){let r=this.person.hands[n],a=t*i;r.token={},r.fist=0,r.pace=e,r.at.set(i*.235,.515+.03*Math.abs(a),-1+.15*a),r.aim.set(i*.225,.38+.03*Math.abs(a),-.965+.2*a),r.roll=i*80,r.tip=0,r.curl=[28,31,35,40],r.thumb=16,r.spread=.1}}free(t){this.on=t,this.person.afoot=t,t||this.legs.rest()}sit(t){this.free(!1),this.put(t.x,t.z,t.yaw,0),this.place.visible=!0;let e=this.person;for(let n of["L","R"]){let i=e.copy(e.home[n]);Object.assign(e.hands[n],i,{token:{}})}e.lean=0,e.look.set(0,1.15,1)}async rise(t,e,n=!1){let i=this.person,r=Math.sin(t.yaw),a=Math.cos(t.yaw),o=[a,-r];if(this.free(!0),!n)for(let u of["L","R"])i.hands[u].token={};let l=Object.fromEntries(["L","R"].map(u=>[u,i.copy(i.hands[u])])),c=u=>{let d=ti((u-.22)/.72),f=Math.sin(Math.min(1,u/.92)*Math.PI)**1.2,m=.05*ti(u),x=.14-.05*d;this.put(t.x+r*m,t.z+a*m,t.yaw,Eu*d),i.lean=.42*f;for(let[y,w]of[[0,1],[1,-1]])this.foot(y,t.x+r*x+o[0]*w*.085,t.z+a*x+o[1]*w*.085,t.yaw+w*.12*(1-d));let g=ti(u/.2)*(1-ti((u-.55)/.35)),p=ti((u-.55)/.4);for(let[y,w]of[["L",1],["R",-1]]){let b=i.hands[y],E=n?i.home[y]:l[y],M=Eu*d,_=je(w*.2,.845-M,-.7-m),v=je(w*.16,.825-M,-.57-m),R=je(w*.235,.515,-1),A=je(w*.225,.38,-.965);b.pace=20,b.fist=0,b.tip=0,b.at.copy(E.at).lerp(_,g).lerp(R,p),b.aim.copy(E.aim).lerp(v,g).lerp(A,p),g>.02&&g<.98&&p<.02&&(b.at.y+=Math.sin(g*Math.PI)*.05),b.roll=E.roll*(1-g)*(1-p)+w*80*p,b.curl=[22,24,28,33],b.thumb=12}i.look.set(0,1.1-.35*f,.4)},h=1.35;if(n){e.move(0,0,h*.95),await pe(h,u=>c(1-u),jt.line),this.sit(t);return}Et(.18).then(()=>e.move(.36,0,.75)),await pe(h,c,jt.line)}way(t,e){let n=Math.sin(e.yaw),i=Math.cos(e.yaw);return new Ri([[e.x+n*.05,e.z+i*.05],...Xa[t]].map(([r,a])=>je(r,0,a)),!1,"centripetal")}async walk(t,e,n,i,{speed:r=1.12,eyes:a=null,step:o=()=>{}}={}){let l=this.way(t,e),c=i<n,h=Math.abs(i-n),u=this.person,d=je(0,0,0),f=je(0,0,0);l.arcLengthDivisions=300;let m=l.getLength(),x=M=>l.getPointAt(Math.min(1,Math.max(0,M/m)),je(0,0,0)),g=M=>{l.getTangentAt(Math.min(1,Math.max(0,M/m)),f),c&&f.negate();let _=Math.atan2(f.x,f.z),v=ti(M/.55);return e.yaw+Math.atan2(Math.sin(_-e.yaw),Math.cos(_-e.yaw))*v},p=M=>n+(c?-M:M),y=M=>Math.min(h,Math.max(0,M)),w=(M,_)=>{let v=y(_*Mf),R=x(p(v)),A=g(p(v)),P=M?-1:1;return{x:R.x+Math.cos(A)*P*.085+Math.sin(A)*.04,z:R.z-Math.sin(A)*P*.085+Math.cos(A)*.04,yaw:A}};this.free(!0);let b=h/r+.35,E=0;await pe(b,M=>{let _=.35/b,v=h*(M<_?M*M/(2*_):M>1-_?1-_-(1-M)**2/(2*_):M-_/2)/(1-_),R=v/Mf,A=x(p(v)),P=g(p(v)),F=Math.min(1,v/.3,(h-v)/.3);this.put(A.x,A.z,P,Eu-.022*F+.016*F*Math.cos(R*Math.PI*2)),Math.floor(R+.55)>E&&(E=Math.floor(R+.55),o(A.x,A.z)),u.lean=.05*F;for(let D of[0,1]){let G=D+2*Math.floor((R-D+1.4)/2),Y=R-G,W=w(D,Y<-.6?G-2:G),z=w(D,G),U=Y<-.6?(Y+1.4)/.8:0,V=ti(U),j=Math.hypot(z.x-W.x,z.z-W.z),ct=Math.min(1,j/.5);this.foot(D,W.x+(z.x-W.x)*V,W.z+(z.z-W.z)*V,W.yaw+Math.atan2(Math.sin(z.yaw-W.yaw),Math.cos(z.yaw-W.yaw))*V,(.075*Math.sin(U*Math.PI)+(U>0&&U<.4?.03*Math.sin(U/.4*Math.PI):0))*ct,U>0?(U<.5?.55*Math.sin(U/.5*Math.PI):-.28*Math.sin((U-.5)/.5*Math.PI))*ct:0)}this.arms(-Math.cos(R*Math.PI)*F),a&&v>h*.35?u.look.copy(u.root.worldToLocal(d.copy(a))):u.look.set(0,1.08,1.4)},jt.line)}draw(){this.on&&this.legs.draw()}};var wf={push:{fps:24,first:0,R:{at:[[-.1427,.1051,-.8145],[-.1438,.1015,-.8166],[-.146,.0959,-.8196],[-.1497,.0895,-.8228],[-.1549,.0824,-.826],[-.1611,.0749,-.829],[-.1674,.0671,-.8317],[-.1731,.0597,-.834],[-.1776,.0534,-.8358],[-.1806,.0489,-.8366],[-.1817,.0465,-.8359],[-.1801,.0455,-.8324],[-.175,.0444,-.8246],[-.1663,.0417,-.8113],[-.155,.037,-.7925],[-.1448,.0323,-.7692],[-.1396,.0307,-.7443],[-.138,.0324,-.7203],[-.1359,.036,-.6983],[-.1325,.0406,-.6779],[-.1301,.0461,-.6599],[-.1299,.0519,-.6469],[-.1311,.0572,-.64],[-.1329,.0603,-.6378],[-.134,.0603,-.6368],[-.1328,.0582,-.6318],[-.1306,.0573,-.6198],[-.1288,.0622,-.6043],[-.1249,.0735,-.5908],[-.1199,.0865,-.5795],[-.1174,.0968,-.5719],[-.1181,.1031,-.5708],[-.1216,.1056,-.5783],[-.128,.1028,-.5952],[-.135,.0938,-.6189],[-.1397,.0815,-.6463],[-.1395,.0703,-.6739],[-.1364,.0634,-.6934]],turn:[[.065,-.7424,-.6434,.175],[.057,-.7337,-.6466,.2008],[.046,-.72,-.6511,.2357],[.0358,-.7046,-.6564,.2672],[.0271,-.6893,-.6625,.292],[.0181,-.6751,-.669,.3105],[.0066,-.6628,-.6748,.3245],[-.0082,-.6525,-.6792,.3359],[-.0239,-.6429,-.6829,.3461],[-.0365,-.6329,-.6865,.3562],[-.0434,-.6247,-.6881,.3667],[-.0447,-.6243,-.6835,.3755],[-.0417,-.6369,-.6708,.3777],[-.0355,-.6628,-.6518,.3669],[-.0274,-.6947,-.6326,.3412],[-.022,-.7195,-.6184,.3152],[-.0237,-.7304,-.6085,.3092],[-.0302,-.7305,-.6055,.3143],[-.0368,-.7265,-.6096,.315],[-.0385,-.7214,-.6178,.3106],[-.0335,-.7124,-.631,.3052],[-.0263,-.6976,-.6489,.3026],[-.0219,-.6805,-.6675,.3014],[-.0207,-.6676,-.68,.3024],[-.0249,-.6655,-.6797,.3073],[-.0349,-.6765,-.6662,.3119],[-.0528,-.6916,-.6465,.3177],[-.0793,-.6999,-.6333,.3206],[-.0954,-.7036,-.6362,.3017],[-.0858,-.7045,-.6478,.2771],[-.0563,-.7012,-.6574,.2701],[-.0277,-.6983,-.6615,.2722],[-.0151,-.7026,-.6578,.271],[-.0156,-.7147,-.6457,.2682],[-.0189,-.7329,-.626,.2657],[-.0038,-.7485,-.6065,.2682],[.0208,-.7585,-.5937,.2679],[.0305,-.7639,-.5901,.2594]],digits:[[.768,.696,.001,-.039,-.149,.075,.065,-.022,.135,.238,.116,.243,.361,.214,.279],[.777,.72,.002,-.038,-.161,.065,.075,-.047,.12,.266,.091,.219,.339,.157,.241],[.785,.748,.005,-.041,-.178,.051,.083,-.08,.101,.306,.056,.187,.318,.082,.191],[.778,.755,.014,-.056,-.19,.041,.078,-.107,.085,.342,.025,.161,.327,.025,.152],[.751,.733,.037,-.084,-.19,.039,.058,-.121,.079,.369,.007,.149,.374,-.002,.133],[.707,.687,.075,-.124,-.174,.048,.028,-.123,.081,.389,.002,.151,.444,-.008,.127],[.659,.628,.121,-.168,-.143,.067,-0,-.117,.088,.406,.01,.165,.511,-.009,.123],[.616,.569,.165,-.209,-.102,.091,-.001,-.108,.098,.422,.03,.185,.552,-.014,.114],[.585,.519,.2,-.238,-.059,.115,-.001,-.096,.106,.425,.057,.203,.552,-.013,.105],[.566,.484,.222,-.238,-.026,.135,-.001,-.082,.111,.425,.088,.212,.552,.01,.109],[.557,.468,.231,-.238,-.005,.145,-.001,-.061,.113,.425,.123,.208,.524,.068,.133],[.553,.473,.23,-.238,.012,.143,-.001,-.026,.113,.425,.171,.195,.476,.157,.177],[.545,.497,.223,-.238,.045,.13,.003,.032,.115,.425,.242,.184,.431,.271,.238],[.525,.538,.216,-.227,.119,.115,.031,.123,.128,.409,.336,.183,.394,.397,.311],[.483,.591,.216,-.191,.259,.108,.094,.244,.164,.343,.438,.199,.355,.525,.393],[.418,.646,.226,-.169,.45,.113,.157,.37,.224,.267,.526,.241,.316,.635,.475],[.349,.689,.247,-.187,.633,.115,.164,.458,.287,.221,.577,.316,.307,.712,.536],[.306,.711,.272,-.224,.757,.104,.131,.488,.33,.21,.58,.418,.307,.764,.56],[.304,.726,.291,-.238,.819,.087,.125,.479,.345,.207,.555,.532,.307,.824,.543],[.327,.745,.295,-.238,.833,.077,.157,.458,.331,.199,.537,.645,.307,.906,.509],[.336,.757,.286,-.238,.808,.078,.182,.447,.286,.192,.542,.74,.307,.996,.497],[.315,.759,.267,-.238,.745,.083,.186,.458,.211,.194,.567,.809,.307,1.081,.533],[.286,.767,.236,-.237,.666,.087,.196,.488,.124,.206,.601,.853,.307,1.156,.599],[.258,.789,.211,-.218,.613,.095,.215,.523,.056,.218,.636,.882,.307,1.212,.644],[.233,.812,.22,-.176,.588,.107,.233,.542,.025,.213,.675,.903,.307,1.234,.632],[.243,.796,.235,-.139,.545,.119,.234,.53,.029,.208,.71,.9,.334,1.206,.565],[.293,.714,.227,-.149,.453,.129,.196,.475,.057,.238,.714,.831,.414,1.128,.457],[.341,.616,.205,-.194,.339,.135,.135,.384,.089,.288,.66,.666,.504,1.02,.327],[.376,.565,.182,-.221,.238,.134,.091,.289,.105,.324,.566,.438,.552,.914,.199],[.421,.55,.148,-.209,.158,.133,.069,.229,.103,.335,.482,.229,.552,.829,.097],[.463,.531,.103,-.176,.106,.141,.062,.204,.1,.321,.436,.103,.552,.775,.036],[.479,.509,.063,-.142,.084,.157,.067,.189,.109,.305,.416,.06,.552,.755,.01],[.458,.483,.044,-.12,.076,.174,.077,.172,.135,.318,.415,.06,.552,.76,.004],[.407,.443,.06,-.112,.073,.185,.093,.157,.164,.356,.427,.071,.552,.765,.007],[.363,.41,.1,-.096,.065,.192,.113,.156,.172,.394,.44,.071,.552,.748,.013],[.364,.387,.141,-.053,.056,.199,.132,.18,.15,.414,.449,.055,.552,.704,.017],[.425,.366,.165,-.002,.054,.208,.146,.217,.111,.411,.457,.031,.552,.641,.02],[.501,.36,.171,.006,.055,.211,.153,.244,.082,.403,.465,.015,.552,.589,.023]],grip:[[-.1002,.104,-.6645],[-.0959,.1008,-.6693],[-.0906,.0958,-.6761],[-.0869,.0894,-.6829],[-.0855,.0817,-.6886],[-.0856,.0726,-.6932],[-.0862,.0628,-.6973],[-.0862,.0531,-.7015],[-.0854,.0443,-.7058],[-.0837,.0372,-.7095],[-.081,.033,-.7115],[-.0771,.0323,-.7098],[-.0719,.0335,-.7021],[-.0663,.0332,-.6868],[-.0622,.028,-.664],[-.0594,.0192,-.638],[-.0557,.014,-.6147],[-.0521,.0137,-.5941],[-.0494,.0146,-.5746],[-.0473,.0154,-.5561],[-.0468,.0163,-.5397],[-.0479,.0166,-.5286],[-.0498,.0156,-.5245],[-.0518,.0137,-.5255],[-.0533,.0124,-.5268],[-.0514,.0148,-.5224],[-.0438,.024,-.5093],[-.0349,.039,-.49],[-.0315,.0547,-.4676],[-.032,.0692,-.4475],[-.0339,.0818,-.435],[-.0375,.0905,-.4314],[-.0443,.0954,-.437],[-.0543,.0973,-.4511],[-.0657,.0952,-.4722],[-.0759,.0906,-.4974],[-.0807,.0856,-.5237],[-.0792,.0807,-.5436]]},L:{at:[[.1679,.0805,-.8792],[.1623,.0729,-.8717],[.1541,.0651,-.859],[.1454,.0617,-.8433],[.1377,.061,-.8277],[.1324,.0598,-.8159],[.1284,.0569,-.8091],[.1237,.0534,-.8054],[.1183,.051,-.8015],[.1139,.05,-.7957],[.112,.0493,-.7885],[.1123,.0484,-.7818],[.1147,.0475,-.7763],[.119,.0464,-.7717],[.125,.0456,-.7668],[.1329,.0474,-.7607],[.143,.0534,-.7526],[.154,.0624,-.742],[.1636,.0708,-.7298],[.1705,.0762,-.7171],[.1745,.0784,-.7048],[.1767,.0785,-.6938],[.1777,.0775,-.6848],[.1778,.076,-.6783],[.1768,.074,-.6743],[.1742,.0715,-.6717],[.1702,.0686,-.6675],[.1651,.0666,-.6583],[.1594,.0684,-.6425],[.1535,.0763,-.6213],[.1475,.0888,-.5975],[.1419,.1018,-.5757],[.1369,.112,-.5632],[.1332,.1177,-.5688],[.1311,.1175,-.5967],[.1311,.1101,-.6436],[.1325,.0981,-.6968],[.134,.0886,-.7341]],turn:[[-.0273,.7868,.5523,.274],[-.0448,.7918,.5547,.2518],[-.0621,.7888,.5656,.2326],[-.0565,.77,.5887,.2395],[-.0282,.742,.6152,.2651],[.0019,.7171,.6339,.2896],[.0167,.7028,.6434,.303],[.0104,.701,.6471,.2997],[-.0174,.7085,.6459,.2838],[-.0602,.7188,.639,.2672],[-.0987,.7285,.629,.253],[-.1177,.7365,.6206,.2421],[-.1129,.7404,.6183,.2383],[-.0817,.7372,.6251,.2431],[-.0304,.7244,.6406,.2528],[.0156,.7018,.6623,.2617],[.0295,.675,.6874,.2663],[.007,.6506,.7115,.2652],[-.0374,.6325,.7296,.2575],[-.0865,.6226,.7386,.2436],[-.1301,.6209,.7392,.2261],[-.1638,.6239,.7349,.2093],[-.1851,.6279,.7299,.1969],[-.1919,.633,.725,.1918],[-.1823,.6404,.72,.1953],[-.1551,.6512,.7143,.2041],[-.1119,.6671,.7064,.2087],[-.0594,.6862,.6964,.2016],[-.0111,.7008,.6878,.189],[.0211,.7042,.6846,.187],[.0338,.6985,.6861,.2006],[.0286,.6922,.6865,.2208],[.0163,.6918,.6815,.2382],[.0126,.6956,.6743,.2476],[.0211,.6999,.6681,.2515],[.0315,.7043,.6618,.2551],[.0319,.7092,.6548,.2595],[.0248,.7128,.6499,.2627]],digits:[[.603,.572,.101,.006,-.179,.412,.226,.044,.353,.382,.444,.115,.514,.782,.014],[.49,.543,.154,-.009,-.153,.374,.225,.032,.341,.336,.379,.116,.474,.705,.017],[.364,.506,.2,-.045,-.116,.312,.208,.015,.307,.285,.291,.105,.441,.589,.018],[.322,.477,.185,-.098,-.085,.243,.163,.001,.252,.268,.228,.077,.455,.482,.015],[.358,.459,.12,-.135,-.059,.182,.102,-.003,.19,.279,.205,.045,.505,.409,.011],[.388,.437,.06,-.127,-.019,.142,.051,.013,.143,.29,.215,.02,.547,.376,.006],[.375,.393,.038,-.089,.037,.125,.036,.048,.123,.297,.245,.01,.552,.385,.003],[.347,.335,.052,-.074,.086,.128,.06,.081,.132,.321,.289,.015,.552,.44,.002],[.343,.29,.084,-.111,.11,.148,.094,.09,.167,.364,.344,.037,.552,.541,.002],[.374,.273,.118,-.178,.109,.183,.104,.071,.218,.406,.403,.072,.552,.665,.006],[.432,.279,.135,-.235,.089,.223,.095,.049,.268,.425,.454,.109,.552,.779,.015],[.511,.304,.128,-.238,.065,.254,.089,.046,.297,.425,.491,.131,.552,.852,.027],[.601,.348,.099,-.238,.045,.271,.086,.066,.298,.425,.509,.131,.552,.861,.038],[.685,.405,.068,-.223,.029,.27,.075,.093,.27,.4,.501,.11,.552,.807,.042],[.743,.462,.056,-.155,.012,.26,.049,.11,.224,.357,.47,.083,.529,.714,.038],[.764,.506,.071,-.077,-.008,.243,.016,.108,.173,.324,.43,.066,.497,.622,.032],[.749,.526,.104,-.032,-.031,.221,-.001,.091,.132,.329,.402,.064,.488,.565,.033],[.71,.528,.143,-.038,-.054,.191,-.001,.066,.11,.369,.394,.075,.511,.56,.043],[.657,.516,.179,-.085,-.077,.155,-.001,.041,.108,.414,.403,.089,.546,.598,.059],[.598,.497,.207,-.146,-.097,.116,.032,.021,.122,.425,.423,.103,.552,.66,.072],[.539,.472,.225,-.203,-.112,.082,.078,.008,.144,.425,.447,.116,.552,.727,.078],[.482,.446,.231,-.238,-.117,.058,.119,-0,.168,.425,.469,.129,.552,.785,.08],[.431,.421,.226,-.238,-.11,.047,.139,-.003,.187,.425,.486,.142,.552,.826,.08],[.387,.398,.209,-.238,-.089,.052,.129,.002,.198,.425,.495,.158,.552,.842,.081],[.352,.38,.184,-.238,-.054,.07,.095,.017,.2,.425,.493,.177,.552,.831,.085],[.328,.37,.155,-.217,-.007,.096,.057,.045,.192,.425,.476,.193,.552,.79,.091],[.314,.369,.126,-.183,.053,.121,.048,.088,.176,.425,.439,.196,.552,.716,.094],[.311,.378,.103,-.156,.123,.134,.083,.144,.15,.425,.383,.176,.552,.616,.088],[.318,.394,.084,-.145,.194,.13,.141,.197,.116,.388,.321,.135,.552,.508,.07],[.335,.412,.068,-.143,.251,.109,.179,.228,.079,.343,.267,.085,.534,.418,.045],[.367,.428,.052,-.143,.272,.081,.176,.225,.045,.307,.229,.041,.511,.363,.022],[.425,.444,.039,-.142,.249,.054,.146,.202,.025,.299,.213,.015,.513,.338,.008],[.516,.459,.03,-.127,.202,.036,.121,.179,.019,.326,.216,.004,.539,.328,.002],[.615,.461,.02,-.089,.158,.031,.124,.163,.022,.371,.222,.001,.552,.318,.001],[.663,.443,.012,-.049,.128,.036,.144,.154,.024,.409,.219,0,.552,.3,.002],[.632,.415,.01,-.03,.11,.047,.161,.155,.022,.424,.212,0,.552,.279,.005],[.559,.395,.011,-.033,.107,.064,.168,.161,.022,.419,.21,0,.552,.265,.012],[.506,.387,.011,-.04,.113,.079,.168,.168,.024,.411,.212,0,.552,.261,.018]],grip:[[.0967,.1031,-.7434],[.0962,.0973,-.7309],[.092,.0894,-.7129],[.0817,.0828,-.6955],[.0691,.0773,-.6811],[.0598,.0718,-.6705],[.0542,.0656,-.6634],[.0506,.0589,-.6585],[.0456,.0532,-.655],[.0374,.0501,-.6523],[.0302,.0487,-.6493],[.0276,.0473,-.646],[.0295,.0456,-.6429],[.0357,.0435,-.6388],[.0454,.0407,-.6321],[.0569,.0376,-.6238],[.0676,.035,-.6156],[.0763,.033,-.6079],[.0832,.0309,-.5994],[.0887,.0282,-.5893],[.0934,.0256,-.5777],[.0971,.0236,-.5659],[.0994,.0222,-.5557],[.0998,.022,-.5481],[.0981,.0234,-.5429],[.0959,.0262,-.5381],[.0968,.0305,-.5293],[.103,.0362,-.513],[.1102,.044,-.4904],[.1106,.0556,-.4655],[.1021,.0707,-.4418],[.0886,.0863,-.4229],[.0755,.0997,-.415],[.0684,.109,-.4241],[.0683,.1124,-.4524],[.0716,.1086,-.4968],[.074,.0994,-.5476],[.0741,.0914,-.5841]]}},deal:{fps:24,first:20,R:{at:[[-.1702,.0945,-.6435],[-.1548,.0912,-.6617],[-.1392,.0879,-.68],[-.1287,.0862,-.6862],[-.1223,.0861,-.6798],[-.1173,.0854,-.6632],[-.1128,.083,-.6368],[-.1093,.0839,-.599],[-.1067,.0886,-.5499],[-.1022,.0908,-.4974],[-.0971,.0901,-.4525],[-.094,.0883,-.424],[-.0936,.086,-.4141],[-.096,.0849,-.42],[-.1005,.0853,-.4377],[-.105,.0885,-.4627],[-.1071,.0949,-.4917],[-.105,.1,-.5255],[-.098,.1,-.5651],[-.0876,.0988,-.6078],[-.0786,.0986,-.6453],[-.0738,.0992,-.6702],[-.0693,.0999,-.6827],[-.0602,.1016,-.6868],[-.0462,.102,-.686],[-.0347,.102,-.6841]],turn:[[.3383,-.274,-.7783,.4524],[.344,-.2555,-.7819,.4528],[.346,-.262,-.7842,.4435],[.3426,-.2759,-.7869,.4328],[.3447,-.2762,-.7892,.4268],[.3572,-.2814,-.7829,.4246],[.3625,-.3251,-.7662,.4193],[.3397,-.4143,-.7481,.3914],[.2769,-.5146,-.7397,.3338],[.2149,-.5888,-.7364,.2545],[.1692,-.6314,-.7341,.1839],[.1373,-.6488,-.7342,.1452],[.1204,-.6475,-.7408,.1326],[.1177,-.6426,-.7442,.1394],[.1264,-.6385,-.7428,.1571],[.145,-.6271,-.7389,.1994],[.1688,-.5992,-.7326,.2752],[.1842,-.553,-.7316,.3536],[.1912,-.4936,-.7481,.4001],[.2105,-.4293,-.777,.4095],[.2148,-.3839,-.8013,.4054],[.2132,-.3599,-.8124,.4063],[.2139,-.3548,-.8141,.4069],[.204,-.371,-.8148,.396],[.1701,-.4026,-.8119,.387],[.1322,-.4256,-.8031,.3954]],digits:[[.07,1.08,.108,.006,.597,.299,.1,.629,.782,.181,.813,.68,.307,1.27,.242],[.071,1.058,.257,.006,.582,.426,.152,.708,.803,.181,.848,.715,.307,1.296,.284],[.07,1.001,.396,.006,.57,.552,.212,.811,.865,.181,.914,.791,.307,1.332,.357],[.07,.935,.441,.006,.565,.612,.243,.882,.93,.181,.974,.858,.307,1.348,.432],[.07,.879,.423,.006,.571,.634,.243,.926,.951,.181,1.014,.861,.307,1.335,.467],[.072,.809,.359,.006,.606,.655,.221,.963,.903,.181,1.052,.792,.307,1.314,.445],[.075,.704,.239,.006,.669,.645,.139,1.004,.802,.181,1.107,.675,.307,1.327,.397],[.076,.578,.112,.006,.756,.577,.044,1.035,.696,.181,1.17,.55,.307,1.35,.342],[.083,.465,.046,.006,.898,.506,-.001,1.038,.675,.181,1.226,.474,.307,1.353,.292],[.095,.381,.045,.006,1.087,.488,-.001,1.002,.777,.181,1.27,.461,.307,1.338,.251],[.106,.329,.083,.006,1.252,.507,.007,.913,.938,.199,1.302,.492,.329,1.317,.219],[.108,.311,.137,.006,1.337,.517,.016,.751,1.082,.216,1.322,.544,.357,1.297,.196],[.102,.332,.189,.006,1.355,.49,.032,.522,1.201,.228,1.327,.596,.386,1.283,.183],[.091,.396,.225,.006,1.343,.431,.038,.293,1.318,.233,1.311,.629,.415,1.276,.179],[.083,.501,.237,.006,1.312,.348,.011,.143,1.409,.229,1.271,.635,.443,1.277,.187],[.09,.634,.223,.006,1.264,.255,-.001,.11,1.39,.218,1.211,.622,.465,1.286,.211],[.12,.774,.189,.006,1.194,.175,-.001,.196,1.221,.202,1.144,.612,.476,1.3,.258],[.184,.903,.137,.006,1.089,.147,-.001,.378,1.001,.186,1.085,.632,.468,1.32,.34],[.287,1.001,.074,.006,.944,.212,.003,.598,.867,.181,1.049,.709,.437,1.34,.467],[.392,1.057,.028,.006,.786,.388,.081,.787,.875,.181,1.053,.86,.384,1.355,.647],[.412,1.075,.07,.006,.686,.668,.154,.935,.989,.181,1.092,1.054,.325,1.36,.86],[.321,1.075,.244,.006,.683,.975,.2,1.044,1.139,.181,1.122,1.206,.307,1.357,1.032],[.229,1.065,.46,.006,.735,1.154,.211,1.087,1.237,.181,1.123,1.279,.307,1.348,1.115],[.242,1.019,.598,.006,.767,1.07,.193,1.101,1.275,.181,1.121,1.313,.307,1.346,1.153],[.342,.945,.673,.006,.818,.831,.159,1.04,1.214,.181,1.108,1.335,.314,1.355,1.177],[.426,.893,.739,.006,.943,.701,.123,.893,1.067,.194,1.071,1.339,.369,1.361,1.179]],grip:[[-.0424,.0525,-.5954],[-.0293,.0458,-.6202],[-.0189,.0371,-.6384],[-.0118,.0315,-.6416],[-.0058,.03,-.6332],[-.0016,.0316,-.6117],[-9e-4,.0346,-.5707],[-.0076,.0395,-.5117],[-.0188,.0446,-.4487],[-.0309,.0437,-.3914],[-.0405,.0399,-.3465],[-.0456,.0353,-.3194],[-.0478,.0277,-.3111],[-.0487,.0218,-.3182],[-.0487,.0189,-.3363],[-.0419,.0223,-.3632],[-.0243,.0356,-.3989],[-.0017,.0501,-.4453],[.0192,.055,-.5012],[.0351,.0539,-.558],[.0421,.0505,-.6089],[.0376,.0476,-.6439],[.0305,.0458,-.6595],[.0361,.042,-.6591],[.0539,.0366,-.6513],[.0661,.0381,-.651]]}},rake:{fps:24,first:0,R:{at:[[-.1137,.0719,-.3596],[-.1152,.0694,-.3619],[-.1169,.0657,-.3653],[-.1173,.0621,-.37],[-.1163,.0593,-.3764],[-.1161,.0577,-.383],[-.1177,.0571,-.3884],[-.1201,.0571,-.3927],[-.1218,.0574,-.3993],[-.1223,.0576,-.4104],[-.1212,.057,-.4245],[-.1191,.0558,-.4396],[-.1174,.0549,-.4547],[-.1167,.055,-.4696],[-.116,.0546,-.4846],[-.1149,.053,-.501],[-.1134,.0501,-.5196],[-.1118,.0464,-.5393],[-.1105,.0433,-.5582],[-.1098,.0414,-.5754],[-.1088,.04,-.5908],[-.1071,.0381,-.6047],[-.1054,.0359,-.6171],[-.1039,.0339,-.6278],[-.1026,.0323,-.6367],[-.1018,.0309,-.6437],[-.1016,.0301,-.6485],[-.1025,.03,-.6509],[-.1038,.0306,-.6507],[-.1056,.0317,-.6489],[-.1078,.0334,-.6462],[-.1102,.0354,-.6432],[-.1123,.0374,-.6401],[-.1141,.0391,-.6373],[-.1151,.0395,-.6352],[-.115,.038,-.6348],[-.114,.0361,-.636],[-.1128,.035,-.6385],[-.1116,.0351,-.6422],[-.111,.0355,-.6473],[-.1116,.0362,-.6533],[-.1147,.0377,-.6599],[-.1212,.0411,-.6667],[-.1303,.0463,-.6748],[-.1404,.0521,-.6865],[-.1519,.0575,-.7026],[-.1657,.0625,-.7226],[-.1811,.0671,-.7458],[-.1966,.0709,-.7734],[-.2114,.0724,-.8064],[-.2246,.0712,-.844],[-.2371,.0687,-.8831],[-.2514,.067,-.9199]],turn:[[.2587,-.6192,-.5649,.4801],[.2273,-.603,-.575,.5041],[.183,-.5791,-.5878,.5344],[.1485,-.5591,-.5978,.5549],[.1353,-.5484,-.6039,.5625],[.1336,-.5397,-.608,.5668],[.1315,-.5281,-.6134,.5724],[.1262,-.5155,-.6212,.5765],[.1207,-.5054,-.6298,.5774],[.1167,-.5008,-.6359,.5755],[.1177,-.5048,-.6375,.5701],[.1248,-.5124,-.6356,.5638],[.1333,-.5164,-.6348,.5591],[.1378,-.5153,-.6385,.5548],[.1402,-.5131,-.6428,.5513],[.1422,-.5152,-.643,.5485],[.1452,-.524,-.6364,.5471],[.1496,-.5351,-.6259,.5473],[.1565,-.54,-.6198,.5475],[.1677,-.5369,-.6189,.5482],[.1798,-.534,-.6178,.5485],[.1891,-.5368,-.6127,.5483],[.1932,-.5426,-.6056,.549],[.1935,-.5479,-.6003,.5495],[.1935,-.5517,-.5968,.5495],[.1937,-.5551,-.5935,.5496],[.1919,-.5586,-.5914,.549],[.1852,-.5605,-.5917,.549],[.1736,-.5594,-.5942,.5512],[.163,-.5542,-.5987,.5548],[.1572,-.5449,-.6048,.5591],[.1579,-.5325,-.6112,.5638],[.165,-.5187,-.6172,.5682],[.174,-.5069,-.6219,.571],[.1805,-.5028,-.6215,.573],[.1812,-.5098,-.615,.5736],[.1746,-.5242,-.6069,.5713],[.1638,-.5397,-.6016,.5656],[.1555,-.5551,-.5981,.5568],[.1546,-.5692,-.5936,.5475],[.1614,-.5795,-.5884,.5402],[.1718,-.5876,-.5851,.5318],[.1795,-.5933,-.5865,.5213],[.1851,-.5956,-.5907,.512],[.1918,-.5986,-.5938,.5023],[.1982,-.6055,-.5947,.4903],[.1998,-.6117,-.5982,.4776],[.1983,-.6117,-.607,.467],[.194,-.6096,-.6186,.4561],[.1821,-.614,-.6286,.4412],[.1657,-.6275,-.6344,.4199],[.1518,-.6409,-.6398,.396],[.1399,-.6466,-.6512,.3718]],digits:[[.364,.033,.334,.004,1.191,.547,.052,1.001,.067,.278,1.25,.04,.321,1.268,.033],[.417,.038,.412,.006,1.212,.52,.081,1.039,.147,.321,1.232,.087,.309,1.265,.03],[.495,.042,.525,.006,1.24,.484,.123,1.088,.287,.379,1.197,.173,.307,1.252,.031],[.564,.038,.627,.006,1.264,.46,.157,1.118,.447,.421,1.155,.282,.307,1.228,.045],[.604,.019,.697,.006,1.284,.446,.17,1.11,.582,.425,1.119,.38,.307,1.205,.074],[.618,.003,.739,.006,1.294,.429,.168,1.064,.672,.416,1.095,.445,.307,1.194,.108],[.622,.008,.761,.006,1.286,.408,.154,.995,.733,.384,1.075,.471,.307,1.183,.125],[.628,.025,.766,.006,1.259,.388,.125,.907,.775,.341,1.054,.463,.307,1.155,.113],[.628,.043,.759,.006,1.23,.367,.09,.817,.809,.287,1.035,.439,.307,1.117,.085],[.619,.057,.747,.006,1.22,.35,.067,.746,.846,.236,1.029,.425,.307,1.09,.065],[.604,.067,.734,.006,1.24,.34,.059,.706,.884,.207,1.035,.426,.307,1.082,.058],[.59,.072,.722,.006,1.27,.334,.059,.693,.905,.197,1.043,.429,.307,1.09,.057],[.578,.074,.71,.006,1.285,.326,.063,.698,.898,.192,1.046,.428,.307,1.112,.061],[.572,.074,.704,.006,1.283,.324,.066,.716,.872,.191,1.044,.433,.307,1.141,.065],[.574,.07,.704,.006,1.275,.335,.068,.747,.851,.197,1.042,.451,.307,1.167,.068],[.578,.068,.71,.006,1.28,.355,.073,.784,.846,.209,1.043,.476,.307,1.187,.066],[.575,.07,.715,.006,1.297,.374,.084,.82,.848,.217,1.053,.495,.307,1.204,.063],[.566,.076,.716,.006,1.311,.394,.098,.856,.844,.213,1.071,.501,.307,1.221,.062],[.559,.083,.71,.006,1.313,.425,.102,.893,.825,.201,1.089,.49,.307,1.232,.06],[.555,.098,.695,.006,1.301,.467,.091,.932,.794,.19,1.102,.468,.307,1.235,.055],[.552,.122,.677,.006,1.284,.508,.079,.968,.761,.183,1.115,.446,.307,1.236,.047],[.545,.149,.661,.006,1.272,.539,.078,.997,.74,.182,1.127,.431,.307,1.244,.04],[.535,.168,.652,.006,1.272,.553,.087,1.014,.736,.185,1.139,.429,.307,1.262,.036],[.527,.172,.65,.006,1.281,.55,.1,1.021,.749,.19,1.149,.442,.307,1.284,.037],[.525,.165,.654,.006,1.29,.545,.116,1.018,.768,.193,1.156,.461,.307,1.301,.041],[.526,.156,.663,.006,1.297,.543,.136,1.006,.784,.194,1.156,.476,.307,1.311,.049],[.525,.15,.673,.006,1.301,.538,.159,.987,.796,.198,1.149,.487,.307,1.314,.057],[.517,.149,.679,.006,1.309,.516,.183,.965,.809,.206,1.14,.501,.307,1.309,.064],[.499,.153,.678,.006,1.322,.476,.203,.942,.824,.212,1.128,.517,.307,1.298,.07],[.477,.164,.666,.006,1.336,.432,.211,.913,.837,.211,1.113,.525,.307,1.28,.072],[.457,.178,.647,.006,1.341,.392,.201,.872,.842,.204,1.097,.518,.307,1.26,.069],[.44,.188,.626,.006,1.331,.355,.174,.824,.841,.194,1.082,.502,.307,1.244,.064],[.427,.193,.613,.006,1.307,.323,.137,.783,.839,.188,1.07,.48,.307,1.231,.059],[.419,.204,.609,.006,1.287,.302,.105,.755,.836,.195,1.063,.456,.307,1.223,.055],[.413,.227,.61,.006,1.286,.296,.091,.746,.837,.212,1.064,.435,.307,1.218,.054],[.399,.27,.606,.006,1.309,.304,.098,.748,.849,.231,1.075,.421,.307,1.217,.057],[.374,.328,.59,.006,1.336,.32,.118,.755,.871,.244,1.096,.413,.307,1.217,.061],[.344,.384,.563,.006,1.35,.345,.135,.765,.889,.252,1.123,.403,.307,1.218,.063],[.32,.418,.529,.006,1.347,.378,.137,.784,.883,.258,1.154,.385,.307,1.219,.059],[.297,.423,.488,.006,1.335,.408,.118,.817,.833,.264,1.184,.352,.307,1.22,.052],[.27,.416,.441,.006,1.319,.414,.08,.861,.723,.271,1.209,.31,.345,1.217,.045],[.254,.413,.399,.006,1.304,.393,.037,.911,.562,.276,1.23,.276,.401,1.211,.043],[.273,.417,.371,.006,1.294,.367,.004,.962,.392,.276,1.253,.261,.446,1.211,.05],[.308,.424,.359,.006,1.293,.358,-.001,1.01,.262,.272,1.275,.26,.465,1.231,.063],[.323,.434,.354,.006,1.295,.378,-.001,1.044,.192,.266,1.29,.265,.465,1.264,.076],[.31,.46,.345,.006,1.295,.418,-.001,1.059,.173,.259,1.296,.276,.464,1.29,.086],[.295,.506,.34,.006,1.284,.461,-.001,1.057,.187,.251,1.29,.297,.472,1.301,.095],[.294,.555,.344,.006,1.257,.495,-.001,1.042,.219,.247,1.271,.319,.493,1.302,.103],[.305,.587,.349,.006,1.216,.531,-.001,1.02,.258,.248,1.245,.341,.518,1.299,.111],[.309,.593,.347,.006,1.16,.574,-.001,.996,.295,.25,1.22,.366,.537,1.298,.119],[.301,.585,.344,.006,1.085,.611,-.001,.965,.32,.246,1.198,.388,.542,1.302,.132],[.292,.582,.353,.006,.984,.61,.003,.923,.326,.233,1.17,.385,.538,1.306,.148],[.297,.59,.372,.006,.875,.552,.016,.88,.314,.214,1.123,.343,.535,1.29,.158]],grip:[[-.0174,.1304,-.2708],[-.0087,.1267,-.2901],[-5e-4,.1208,-.319],[.0023,.1151,-.346],[.0021,.1111,-.3631],[.0019,.108,-.3725],[.0015,.1048,-.3786],[.0019,.1021,-.3822],[.0032,.0999,-.3867],[.0038,.0974,-.396],[.0033,.0951,-.408],[.0029,.0935,-.4203],[.0036,.0923,-.433],[.0048,.0909,-.4469],[.0052,.0895,-.4629],[.0048,.088,-.4809],[.004,.0859,-.4997],[.0036,.0839,-.5187],[.0037,.082,-.5375],[.0043,.0804,-.5551],[.0053,.0789,-.5705],[.0062,.0772,-.5835],[.0067,.0755,-.5953],[.007,.0744,-.606],[.007,.0738,-.6149],[.0072,.0734,-.6211],[.0072,.0729,-.6245],[.0068,.0719,-.6264],[.0064,.0704,-.6275],[.0063,.0691,-.6269],[.0066,.0685,-.6244],[.0072,.0687,-.6205],[.0074,.0691,-.6165],[.0072,.069,-.6128],[.0065,.068,-.6102],[.0052,.0653,-.6091],[.0038,.0608,-.61],[.0029,.0565,-.612],[.0022,.0551,-.6145],[.0019,.0568,-.6169],[.0021,.0597,-.6175],[.0011,.0629,-.6156],[-.0038,.0679,-.6138],[-.0125,.0744,-.6163],[-.0242,.0793,-.6244],[-.0387,.0812,-.6377],[-.0552,.08,-.6561],[-.0721,.0773,-.6794],[-.0887,.075,-.7077],[-.1054,.0724,-.7408],[-.1223,.0676,-.7756],[-.1396,.0602,-.8088],[-.1584,.0507,-.8395]]}},peek:{fps:24,first:0,R:{at:[[-.1354,.0824,.5317],[-.1327,.0688,.5445],[-.1287,.049,.5634],[-.1246,.0305,.5813],[-.1212,.018,.5935],[-.1193,.013,.5993],[-.1184,.0142,.6003],[-.1169,.0197,.597],[-.1136,.0268,.5908],[-.1088,.0324,.5836],[-.1044,.0345,.5767],[-.1013,.0339,.5716],[-.0988,.0317,.5695],[-.097,.0284,.57],[-.0959,.0236,.5726],[-.0952,.0178,.5769],[-.0941,.0123,.5824],[-.0924,.0088,.5881],[-.0899,.0084,.5935],[-.0875,.0112,.5976],[-.0862,.0162,.5988],[-.0864,.0217,.5981],[-.0875,.0256,.5983],[-.0888,.027,.6016],[-.0894,.0259,.6073],[-.0885,.0235,.6131],[-.0863,.0216,.6165],[-.0843,.0215,.6163],[-.0841,.0234,.6116],[-.0853,.0272,.6044],[-.0867,.0328,.5981],[-.0876,.0384,.5941],[-.088,.0428,.593],[-.0874,.045,.5942],[-.0864,.0447,.596],[-.0864,.0435,.5976],[-.0873,.0425,.5985],[-.0884,.0417,.599],[-.0896,.0409,.5994],[-.0904,.0402,.6004],[-.0906,.0397,.6015]],turn:[[-.0507,-.8339,-.5198,.1783],[-.0593,-.8297,-.5227,.1868],[-.0753,-.8223,-.5263,.203],[-.095,-.8143,-.5281,.2214],[-.1128,-.809,-.5264,.2358],[-.1262,-.8039,-.5246,.2502],[-.1381,-.7953,-.5263,.2672],[-.1487,-.7847,-.5361,.2735],[-.159,-.7752,-.5514,.264],[-.1679,-.7709,-.5623,.2477],[-.1742,-.7729,-.5635,.234],[-.1804,-.778,-.5574,.2269],[-.1852,-.7835,-.5496,.2229],[-.1878,-.79,-.5395,.2226],[-.1903,-.7996,-.5229,.2256],[-.1948,-.8122,-.5003,.2283],[-.2055,-.8235,-.4772,.2279],[-.2223,-.8303,-.4606,.2215],[-.2327,-.8337,-.4525,.2144],[-.221,-.8338,-.4573,.2165],[-.1857,-.8278,-.4771,.2293],[-.1447,-.8173,-.5007,.2456],[-.1138,-.8086,-.5176,.2555],[-.0947,-.8072,-.5219,.259],[-.0802,-.8143,-.5108,.2638],[-.0642,-.8264,-.4874,.2744],[-.0452,-.8382,-.4639,.2832],[-.0317,-.8488,-.446,.2821],[-.0301,-.86,-.4275,.277],[-.0347,-.8698,-.4026,.2832],[-.0356,-.8739,-.3771,.3047],[-.0214,-.8721,-.3646,.3256],[.0122,-.8641,-.3676,.3435],[.0589,-.8487,-.3769,.3662],[.1034,-.832,-.3837,.3872],[.1265,-.8204,-.3833,.405],[.128,-.8117,-.3781,.4263],[.1261,-.8009,-.37,.4536],[.1296,-.7903,-.3634,.476],[.1348,-.7854,-.3584,.4863],[.1377,-.7854,-.3547,.4882]],digits:[[.648,.751,.222,-.176,.391,.756,.06,.551,.753,.343,.552,.733,.389,.709,.637],[.683,.749,.193,-.187,.353,.728,.039,.518,.732,.347,.505,.725,.426,.674,.637],[.725,.741,.155,-.193,.31,.674,.017,.484,.69,.343,.453,.697,.464,.613,.623],[.752,.718,.128,-.184,.292,.611,.009,.471,.632,.324,.43,.642,.482,.546,.589],[.757,.687,.119,-.161,.31,.566,.018,.483,.58,.303,.444,.572,.475,.502,.541],[.744,.668,.123,-.116,.356,.564,.048,.513,.559,.287,.49,.515,.438,.503,.493],[.722,.668,.134,-.064,.417,.611,.087,.551,.578,.276,.548,.489,.38,.542,.455],[.701,.67,.149,-.034,.477,.685,.111,.586,.617,.269,.598,.492,.339,.589,.436],[.681,.662,.17,-.038,.521,.75,.109,.612,.651,.261,.63,.508,.334,.613,.437],[.658,.647,.196,-.062,.538,.783,.092,.626,.667,.249,.641,.52,.349,.604,.449],[.63,.627,.224,-.084,.539,.787,.075,.63,.668,.237,.64,.525,.362,.577,.466],[.603,.608,.25,-.096,.542,.789,.065,.634,.664,.231,.641,.531,.363,.561,.485],[.586,.594,.272,-.102,.562,.804,.064,.644,.665,.237,.651,.544,.353,.58,.507],[.583,.588,.291,-.111,.595,.828,.065,.655,.67,.249,.668,.563,.339,.625,.528],[.594,.587,.313,-.124,.629,.846,.062,.657,.671,.262,.687,.581,.326,.682,.547],[.609,.578,.343,-.139,.653,.847,.051,.645,.669,.272,.708,.598,.319,.748,.572],[.608,.541,.381,-.152,.668,.84,.035,.643,.682,.275,.74,.618,.321,.822,.611],[.58,.479,.421,-.166,.677,.836,.023,.675,.724,.274,.788,.645,.329,.89,.654],[.537,.415,.44,-.185,.666,.834,.019,.733,.779,.273,.847,.677,.34,.944,.692],[.5,.369,.423,-.207,.622,.821,.014,.791,.823,.273,.914,.707,.35,.996,.731],[.476,.334,.377,-.225,.551,.79,.004,.838,.841,.271,.979,.726,.353,1.045,.77],[.454,.301,.331,-.238,.472,.746,-.001,.866,.838,.271,1.02,.728,.354,1.068,.799],[.423,.274,.309,-.238,.402,.696,-.001,.87,.824,.275,1.023,.719,.352,1.053,.81],[.371,.26,.326,-.238,.341,.648,-.001,.842,.805,.28,.997,.717,.343,1.015,.805],[.293,.269,.383,-.237,.287,.606,-.001,.78,.782,.279,.956,.736,.324,.981,.796],[.222,.3,.453,-.206,.251,.584,.001,.688,.754,.272,.92,.775,.307,.967,.792],[.205,.343,.504,-.174,.24,.591,.001,.593,.733,.263,.892,.816,.307,.972,.793],[.254,.397,.534,-.147,.248,.624,.004,.527,.733,.258,.863,.839,.307,.98,.788],[.338,.469,.57,-.12,.263,.672,.014,.494,.75,.256,.82,.832,.307,.976,.768],[.408,.546,.623,-.096,.283,.725,.026,.484,.771,.252,.764,.803,.315,.957,.73],[.437,.604,.676,-.088,.306,.773,.038,.494,.791,.252,.71,.768,.325,.928,.681],[.439,.63,.705,-.103,.311,.797,.053,.515,.8,.274,.681,.743,.329,.903,.628],[.442,.628,.699,-.133,.28,.782,.08,.539,.791,.32,.682,.723,.328,.888,.577],[.463,.616,.663,-.159,.23,.736,.118,.562,.764,.373,.693,.696,.323,.88,.531],[.497,.61,.605,-.174,.212,.689,.147,.582,.731,.407,.7,.667,.318,.87,.497],[.521,.618,.538,-.186,.269,.665,.147,.604,.707,.407,.704,.657,.313,.851,.481],[.519,.634,.479,-.2,.377,.659,.123,.631,.702,.377,.709,.671,.308,.822,.482],[.502,.653,.436,-.211,.472,.651,.093,.649,.706,.34,.714,.694,.307,.794,.495],[.487,.671,.409,-.217,.524,.639,.07,.651,.709,.312,.714,.71,.307,.771,.513],[.486,.682,.389,-.22,.541,.631,.056,.644,.712,.299,.706,.719,.307,.753,.527],[.49,.685,.378,-.221,.544,.627,.051,.637,.714,.296,.697,.723,.307,.742,.535]],grip:[[-.0477,.081,.6453],[-.0395,.0678,.6549],[-.0272,.0487,.6687],[-.015,.0311,.6809],[-.0062,.0195,.6885],[-.0017,.0134,.6904],[0,.0101,.6865],[2e-4,.008,.6792],[6e-4,.0068,.6719],[.0022,.0069,.6667],[.0044,.008,.6633],[.0063,.0088,.6609],[.0073,.008,.6596],[.008,.0064,.6594],[.0089,.0048,.6606],[.0102,.0039,.6639],[.0122,.0039,.6688],[.0139,.0049,.6747],[.0158,.0084,.6814],[.0186,.0155,.6875],[.0214,.0256,.6918],[.0224,.0362,.6945],[.0208,.0447,.6988],[.0167,.051,.7066],[.01,.0566,.7168],[.0034,.0623,.7253],[0,.067,.7295],[-6e-4,.0698,.7288],[-5e-4,.0721,.7219],[-.0011,.0767,.7101],[-.0019,.0843,.6976],[-.0038,.0929,.6905],[-.0064,.1018,.6904],[-.0083,.1105,.6938],[-.009,.116,.6972],[-.0074,.1168,.697],[-.0034,.1151,.6925],[1e-4,.1148,.6866],[.0011,.1157,.6828],[6e-4,.1169,.6818],[2e-4,.118,.6822]]}}};var As=(s=0,t=0,e=0)=>new I(s,t,e),Ru=As(0,1,0),Ly=s=>{let t=Math.min(1,Math.max(0,s));return t*t*(3-2*t)},Dy=s=>s.other||(s.other={at:s.at.map(([t,e,n])=>[-t,e,n]),grip:s.grip.map(([t,e,n])=>[-t,e,n]),turn:s.turn.map(([t,e,n,i])=>[t,-e,-n,i]),digits:s.digits}),wc=class{constructor(t,e,n,{from:i,till:r,rate:a=1,blend:o=.22,stay:l=!1}={}){let c=wf[t];this.first=c.first,this.fps=c.fps,this.data=c[e]||Dy(c.R),this.stay=l,this.next=[],this.speed=0,this.frame=i,this.till=r,this.rate=a,this.blend=o,this.age=0,this.keys=n.map(h=>{let u=this.read("at",h.f,As()),d=this.read("grip",h.f,As()).sub(u).applyAxisAngle(Ru,h.yaw||0);return{f:h.f,yaw:h.yaw||0,off:As(h.to[0]-u.x-d.x,h.high||0,h.to[1]-u.z-d.z)}}),this.done=new Promise(h=>{this.finish=u=>{this.over=!0,h(u);for(let d of[this,...this.next])d.there&&d.there();this.there=null,this.next=[]}})}row(t,e){let n=this.data[t],i=Math.min(n.length-1,Math.max(0,e-this.first)),r=Math.min(n.length-2,Math.floor(i));return[n[r],n[r+1],i-r]}read(t,e,n){let[i,r,a]=this.row(t,e);return n.set(i[0]+(r[0]-i[0])*a,i[1]+(r[1]-i[1])*a,i[2]+(r[2]-i[2])*a)}now(){let t=this.frame,e=this.keys,n=0;for(;n<e.length-2&&t>e[n+1].f;)n+=1;let i=e[n],r=e[n+1]||i,a=i===r?0:Ly((t-i.f)/(r.f-i.f)),o=i.yaw+(r.yaw-i.yaw)*a,l=this.read("at",t,As()).add(i.off.clone().lerp(r.off,a)),c=this.read("grip",t,As()).sub(this.read("at",t,As())).applyAxisAngle(Ru,o).add(l),[h,u,d]=this.row("turn",t),f=new ue(...h).slerp(new ue(...u),d).premultiply(new ue().setFromAxisAngle(Ru,o)),[m,x,g]=this.row("digits",t),p=[0,1,2,3,4].map(y=>[0,1,2].map(w=>m[y*3+w]+(x[y*3+w]-m[y*3+w])*g));return{at:l,turn:f,digits:p,grip:c}}until(t){return Math.max(0,(t-this.frame)/this.fps/this.rate)}run(t,e=1){return new Promise(n=>{this.over?n():this.next.push({till:t,rate:e,there:n})})}step(t){this.age+=t;let e=Math.sign(this.till-this.frame)||1;if(this.speed+=(e*this.rate-this.speed)*(this.age<.03?1:1-Math.exp(-t*22)),this.frame+=t*this.fps*this.speed,(this.till-this.frame)*e>0)return!1;this.there&&(this.there(),this.there=null);let n=this.next.shift();return n?(this.till=n.till,this.rate=n.rate,this.there=n.there,!1):(this.frame=this.till,this.stay?(this.speed=0,!1):!0)}};function Za(s,t,e=null){let n=new _e({map:s.map,normalMap:s.normalMap,normalScale:s.normalScale.clone().multiplyScalar(t[0]>.2?.55:.8),roughnessMap:s.roughnessMap,roughness:1,metalness:0,envMapIntensity:1.7});return n.onBeforeCompile=i=>{i.uniforms.wrap={value:new I(...t)};let r=Vt.lights_physical_pars_fragment.replace("reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );",`vec3 softIrradiance = clamp( ( vec3( dot( geometryNormal, directLight.direction ) ) + wrap ) / ( 1. + wrap ), 0., 1. ) * directLight.color;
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
      #include <lights_physical_fragment>`)),r.includes("softIrradiance")&&(i.fragmentShader=i.fragmentShader.replace("#include <lights_physical_pars_fragment>",`uniform vec3 wrap;
`+r))},n.customProgramCacheKey=()=>`skin ${t[0]>.2} ${e}`,n}var Sf=s=>Math.min(1,Math.max(0,s)),qa=s=>{let t=Math.min(1,Math.max(0,s));return t*t*(3-2*t)},xi=(s,t)=>Math.sin(s*.61+t)*.5+Math.sin(s*1.13+t*2.3)*.3+Math.sin(s*2.17+t*4.1)*.2;function ts(s,t,e,n,i){let r=n*i,a=1/(1+r+.48*r*r+.235*r*r*r),o=s-e,l=(t+n*o)*i;return[e+(o+l)*a,(t-n*l)*a]}var Ef=.22,Ya=.7415,yi={near:-.735,far:-.59,top:.806},xe=(s,t,e)=>new I(s,t,e),vn=()=>new ue,Tf=(s,t)=>{let e=s.clone().normalize(),n=e.clone().cross(t).normalize(),i=n.clone().cross(e).normalize();return new zt().makeBasis(n,e,i)},Af=/^(hips|spine|chest|head|clav|root|rig)/,Ny=xe(),Uy=xe(),Sc=class{constructor(t,{home:e,lap:n=!1}={}){this.lap=n,this.root=t,this.bones={},this.bind={},t.updateMatrixWorld(!0),t.traverse(r=>{r.isBone&&(this.bones[r.name]=r),r.morphTargetInfluences&&(this.head=r)});for(let[r,a]of Object.entries(this.bones))this.bind[r]={q:a.getWorldQuaternion(vn()),p:a.getWorldPosition(xe()),local:a.quaternion.clone()};t.traverse(r=>{r.userData.rest&&r.quaternion.fromArray(r.userData.rest),r.userData.moved&&(r.position.fromArray(r.userData.moved[0]),r.scale.fromArray(r.userData.moved[1]))}),this.rest={};for(let[r,a]of Object.entries(this.bones))this.rest[r]=a.quaternion.clone();this.arms={};for(let r of["L","R"]){let a=u=>this.bind[u+r].p,o=u=>a(u+"c").clone().lerp(a(u+"b"),-.85),l=a("hand"),c=o("f2").add(o("f3")).multiplyScalar(.5).sub(l),h=o("f1").sub(l).cross(o("f4").sub(l)).normalize();h.z<0&&h.negate(),this.arms[r]={upper:a("upper").distanceTo(a("lower")),lower:a("lower").distanceTo(l),dUpper:a("lower").clone().sub(a("upper")).normalize(),dLower:l.clone().sub(a("lower")).normalize(),back:h,frame:Tf(c,h)}}this.grip=.105,this.floor=()=>Ya,this.touch={L:null,R:null},this.firm={L:0,R:0};let i=(r,a,o,l,c,h)=>({at:xe(r,.806,a),aim:xe(o,.752,l),roll:c,tip:0,curl:h,thumb:8,spread:.25,pace:15,elbow:xe(Math.sign(r)*.3,.5,-.9)});this.home=e?e(i):{L:i(.215,-.55,.17,-.385,6,[20,23,27,32]),R:i(-.1,-.56,-.078,-.41,-5,[17,21,26,32])},this.desk=this.home,n&&(this.home=Object.fromEntries([["L",1],["R",-1]].map(([r,a])=>[r,{...this.copy(this.desk[r]),at:xe(a*.13,.63,-.83),aim:xe(a*.1,.5,-.78),roll:0,elbow:xe(a*.28,.72,-1.15)}]))),this.hands={L:this.copy(this.home.L),R:this.copy(this.home.R)},this.live={};for(let r of["L","R"])this.live[r]={...this.copy(this.home[r]),v:{at:xe(0,0,0),aim:xe(0,0,0),elbow:xe(0,0,0),roll:0,tip:0,thumb:0,spread:0,curl:[0,0,0,0]}};this.films={L:null,R:null},this.speed=0,this.reach=0,this.extra=0,this.lack=0,this.sway=0,this.body={bend:2.6,turn:.45,most:.14,back:0,wrist:46},this.drum=0,this.face={smile:0,frown:0,browUp:0},this.mood={smile:0,frown:0,browUp:0},this.talkUntil=0,this.lean=0,this.gesture={yaw:0,pitch:0,heave:0},this.shoulders=0,this.upright=!1,this.look=xe(0,1.2,.8),this.yaw=this.pitch=0,this.seed=Math.random()*20,this.afoot=!1;for(let[r,a]of Object.entries(this.bones))Af.test(r)||a.quaternion.copy(this.bind[r].local);this.chain()}chain(){this.links=new Map;let t=e=>{e===this.root||this.links.has(e)||(t(e.parent),this.links.set(e,{below:[],old:!0,start:null}))};for(let[e,n]of Object.entries(this.bones))/^(spine|chest|clav[LR]|head|(upper|lower|hand)[LR])$/.test(e)&&(t(n),this.links.get(n).start=Af.test(e)?this.rest[e]:this.bind[e].local);for(let[e,n]of this.links)for(let i=e.parent;i!==this.root;i=i.parent)this.links.get(i).below.push(n)}world(t){let e=this.links.get(t);return e?(e.old&&(t.updateMatrix(),t.matrixWorld.multiplyMatrices(this.world(t.parent),t.matrix),e.old=!1),t.matrixWorld):this.root.matrixWorld}copy(t){return{at:t.at.clone(),aim:t.aim.clone(),roll:t.roll,tip:t.tip,curl:[...t.curl],thumb:t.thumb,spread:t.spread,pace:t.pace,elbow:t.elbow.clone()}}hand(t,e,n,i=.03,r=jt.io){let a=this.hands[t],o=this.copy(a),l={...this.copy(a),tip:0,...e};a.token={},a.pace=e.pace||15,a.fist=e.fist||0;let c=a.token;return pe(n,h=>{a.token===c&&(a.at.lerpVectors(o.at,l.at,h),a.at.y+=Math.sin(h*Math.PI)*i,a.aim.lerpVectors(o.aim,l.aim,h),a.aim.y+=Math.sin(h*Math.PI)*i*.8,a.elbow.lerpVectors(o.elbow,l.elbow,h),a.roll=o.roll+(l.roll-o.roll)*h,a.tip=o.tip+(l.tip-o.tip)*h,a.thumb=o.thumb+(l.thumb-o.thumb)*h,a.spread=o.spread+(l.spread-o.spread)*h,a.curl=o.curl.map((u,d)=>u+(l.curl[d]-u)*h))},r).then(()=>a.token===c)}yawOfSeat(){return this.root.updateWorldMatrix(!0,!1),new zn().setFromQuaternion(this.root.getWorldQuaternion(vn()),"YXZ").y}held(t,e=xe()){let n=this.rootPos(this.bones["hand"+t],xe()),i=this.live[t].aim.clone().sub(n).setY(0).normalize();return this.root.localToWorld(e.copy(n).addScaledVector(i,this.grip))}inHand(t,e){let n=this.held(t),i=this.root.localToWorld(this.rootPos(this.bones["hand"+t],xe())),r=n.clone().sub(i).setY(0).normalize(),a=e.clone().sub(n);return[a.x*r.x+a.z*r.z,a.x*r.z-a.z*r.x]}fromHand(t,[e,n]){let i=this.held(t),r=this.root.localToWorld(this.rootPos(this.bones["hand"+t],xe())),a=i.clone().sub(r).setY(0).normalize();return i.set(i.x+a.x*e+a.z*n,i.y,i.z+a.z*e-a.x*n)}async settle(t,e=.006,n=.3){let i=this.hands[t],r=i.token;for(let a=0;a<n&&i.token===r&&this.live[t].at.distanceTo(i.at)>e;a+=.03)await Et(.03)}film(t,e,n,i){let r=this.hands[t],a=this.live[t],o=new wc(e,t,n,i),l=o.now(),c=this.palms[t].digits;return r.token={},o.token=r.token,o.offAt=a.at.clone().sub(xe(l.at.x,l.at.y+Ya,l.at.z)),o.offTurn=(a.drawn||l.turn).clone().multiply(l.turn.clone().invert()),o.offDigits=l.digits.map((h,u)=>h.map((d,f)=>c[u].q[f]-d)),this.films[t]&&this.films[t].finish(!1),this.films[t]=o,o}project(t,e){let n=this.films[t],i=this.hands[t],r=this.live[t];if(!n)return r.taken=Math.max(0,(r.taken||0)-e/.3),!1;if(i.token!==n.token)return this.films[t]=null,n.finish(!1),!1;let a=n.step(e),o=n.now(),l=1-qa(n.age/n.blend),c=r.at.clone(),h=r.aim.clone();this.clock=(this.clock||this.seed)+e*.5,r.at.set(o.at.x+xi(this.clock,5)*.0012,o.at.y+Ya+xi(this.clock,8)*8e-4,o.at.z+xi(this.clock,2)*.0012).addScaledVector(n.offAt,l),r.turn=vn().slerp(n.offTurn,l).multiply(o.turn),r.digits=o.digits.map((m,x)=>m.map((g,p)=>g+n.offDigits[x][p]*l)),r.taken=1;let u=xe(0,1,0).applyQuaternion(r.turn),d=xe(0,0,1).applyQuaternion(r.turn),f=d.multiplyScalar(u.z).addScaledVector(u,-d.z/(u.z||1));return r.aim.copy(r.at).addScaledVector(u,.14),r.roll=De.radToDeg(Math.atan2(f.x,f.y)),e>0&&(r.v.at.copy(r.at).sub(c).divideScalar(e),r.v.aim.copy(r.aim).sub(h).divideScalar(e),r.v.roll=0),r.curl=r.digits.slice(1).map(m=>De.clamp(De.radToDeg(m[1]+m[2])/1.75,0,70)),r.tip=i.tip=r.v.tip=0,i.at.copy(r.at),i.aim.copy(r.aim),i.roll=r.roll,i.curl=[...r.curl],a&&(this.films[t]=null,n.finish(!0)),!0}goHome(t,e=.5){let n=this.copy(this.home[t]),i=r=>(Math.random()-.5)*r;return n.at.x+=i(.03),n.at.z+=i(.024),n.aim.x+=i(.04),n.aim.z+=i(.02),n.roll+=i(8),n.curl=n.curl.map(r=>r+i(9)),this.lap?this.resting(t)?this.hand(t,n,.4,0):this.hand(t,this.edge(t),e*.8,.03,jt.in).then(r=>r&&this.hand(t,n,.4,0,jt.out)):this.hand(t,n,e,.045)}edge(t){let e=t==="L"?1:-1,n=this.desk[t];return{...this.copy(n),at:xe(e*.15,.89,-.785),aim:xe(e*.12,.85,-.65),roll:0}}resting(t){let e=this.live[t].at;return e.y<.83&&e.z<yi.near}async ready(...t){this.lap&&await Promise.all(t.filter(e=>this.resting(e)).map(e=>this.hand(e,{...this.edge(e),pace:24},.3,0,jt.in)))}ease(t,e){let n=0;for(let a of["L","R"]){let o=this.hands[a],l=this.live[a],c=l.v,h=o.pace,u=a==="L"?3:9;if(this.project(a,e)){this.squeeze(a,e);for(let d of["x","y","z"])[l.elbow[d],c.elbow[d]]=ts(l.elbow[d],c.elbow[d],o.elbow[d],h*.6,e);n=Math.max(n,c.at.length());continue}for(let[d,f,m]of[["at",h,.0016],["aim",h*.8,.003],["elbow",h*.6,.012]])for(let[x,g]of["x","y","z"].entries()){let p=o[d][g]+xi(t*1.3,u+x*5+this.seed)*m*(g==="y"&&d!=="elbow"?.3:1);[l[d][g],c[d][g]]=ts(l[d][g],c[d][g],p,f,e)}[l.roll,c.roll]=ts(l.roll,c.roll,o.roll+xi(t,u+2)*1.5,h*.8,e),[l.tip,c.tip]=ts(l.tip,c.tip,o.tip,h*.8,e),[l.thumb,c.thumb]=ts(l.thumb,c.thumb,o.thumb,h,e),[l.spread,c.spread]=ts(l.spread,c.spread,o.spread,h,e),l.fist=(l.fist||0)+((o.fist||0)-(l.fist||0))*(1-Math.exp(-e*40));for(let d=0;d<4;d+=1){let f=o.curl[d]+xi(t*.9,u*2+d*3+this.seed)*2.2;if(a==="L"&&this.drum>t){let m=(t*1.55-(3-d)*.13)%1;m>0&&m<.34&&(f-=Math.sin(m/.34*Math.PI)*15)}[l.curl[d],c.curl[d]]=ts(l.curl[d],c.curl[d],f,h*(1.25-d*.1),e)}this.squeeze(a,e),n=Math.max(n,c.at.length())}this.speed=n;let i=Math.max(this.live.L.at.z,this.live.R.at.z),r=1-Math.exp(-e*6);this.extra=this.afoot?0:De.clamp(this.extra+(this.upright?-1.2*e:this.lack>.003?this.lack*28*e:i<-.47?-1.2*e:-this.body.back*e),0,.42),this.lack=0,this.reach+=((this.upright||this.afoot?0:De.clamp((i+.52)*this.body.bend,0,.5))+this.extra-this.reach)*(1-Math.exp(-e*9)),this.sway+=(De.clamp((this.live.L.at.z-this.live.R.at.z)*this.body.turn,-this.body.most,this.body.most)-this.sway)*r}squeeze(t,e){let n=this.closing&&this.closing[t];this.firm[t]+=((n?1:0)-this.firm[t])*(1-Math.exp(-e*16)),this.firm[t]<.01&&!n&&(this.touch[t]=null)}leaning(t){let e=this.bones.head.getWorldPosition(new I);return(this.reach<.004||!this.restAt)&&(this.restAt=e.clone()),t.lerp(e.sub(this.restAt),.5)}leanTo(t,e=.5){let n=this.lean;return pe(e,i=>{this.lean=n+(t-n)*i})}rootQuat(t,e){return this.world(t).decompose(Ny,e,Uy),e.premultiply(this.inv)}rootPos(t,e){return t.getWorldPosition(e),this.root.worldToLocal(e)}setQuat(t,e){t.quaternion.copy(this.rootQuat(t.parent,vn()).invert().multiply(e));let n=this.links.get(t);n.old=!0;for(let i of n.below)i.old=!0}turn(t,e,n){let i=this.bones[t];if(!i||!n)return;let r=vn().setFromAxisAngle(e,n).multiply(this.rootQuat(i,vn()));this.setQuat(i,r)}arm(t){let e=this.live[t],n=this.arms[t],i=this.bones["upper"+t],r=this.bones["lower"+t],a=this.bones["hand"+t],o=xe().setFromMatrixPosition(this.world(i)).applyMatrix4(this.back),l=e.at.clone();this.afoot||(l.y=Math.max(l.y,Ya+.034,l.z<yi.far?yi.top+.034:0)),!this.afoot&&l.z<yi.near&&(l.y=Math.max(e.at.y,yi.top+.034-(yi.near-l.z)*6)),l.y+=e.rise||0;let c=n.upper+n.lower,h=t==="L"?1:-1,u=(W,z)=>{let U=W.clone().sub(o),V=U.length()-c*.99,j=Math.min(U.length(),c*.995);U.normalize();let ct=o.clone().addScaledVector(U,j),ut=(n.upper**2+j**2-n.lower**2)/(2*n.upper*j),O=xe(0,-.6,-.8);O.addScaledVector(U,-O.dot(U)).normalize();let N=O.clone().cross(U).multiplyScalar(h).normalize();N.x*h<0&&N.negate();let Q=o.clone().addScaledVector(U,n.upper*ut).addScaledVector(O.multiplyScalar(Math.cos(z)).addScaledVector(N,Math.sin(z)),n.upper*Math.sqrt(Math.max(0,1-ut*ut)));return{T:ct,E:Q,need:V}},d=({T:W,E:z})=>{if(this.afoot||W.z<=yi.near)return .02;let U=Sf((-.665-W.z)/Math.min(-.001,z.z-W.z)),V=Sf((z.z+.64)/.14);return W.y+(z.y-W.y)*U-yi.top-.046+V*V*(3-2*V)*(yi.top-Ya)},f=Ef,m=d(u(l,Ef));for(;m<0&&f<1.7;){let W=d(u(l,f+.15));if(W>=0){f+=.15*m/(m-W);break}f+=.15,m=W}[e.wing,e.wingV]=e.wing===void 0?[f,0]:ts(e.wing,e.wingV,f,f>e.wing?12:7,this.dt);let{T:x,E:g,need:p}=u(l,e.wing);this.lack=Math.max(this.lack,p);let y=De.degToRad(e.roll),w=De.degToRad(e.tip),b=vn().setFromRotationMatrix(Tf(e.aim.clone().sub(x),xe(Math.sin(y),Math.cos(y)*Math.cos(w),-Math.cos(y)*Math.sin(w))));e.taken>0&&e.turn&&b.slerp(e.turn,qa(e.taken)),e.drawn=b.clone();for(let W=0;W<2;W+=1){let z=x.clone().sub(g).normalize(),U=xe(0,1,0).applyQuaternion(b),V=z.angleTo(U),j=this.body.wrist*Math.PI/180,ct=j*.7,ut=j-ct;if(V<=ct)break;let O=V-ct,N=vn().setFromAxisAngle(U.clone().cross(z).normalize(),O-ut*(1-Math.exp(-O/ut))),Q=x.clone().addScaledVector(U,.13);b.premultiply(N),{T:x,E:g}=u(Q.addScaledVector(U.applyQuaternion(N),-.13),e.wing)}let E=(W,z,U,V,j)=>{let ct=this.rootQuat(W.parent,vn()).multiply(vn().copy(this.bindParent(z)).invert()).multiply(this.bind[z].q),ut=U.clone().applyQuaternion(ct.clone().multiply(this.bind[z].q.clone().invert())),O=vn().setFromUnitVectors(ut,j.clone().sub(V).normalize()).multiply(ct);return this.setQuat(W,O),O};E(i,"upper"+t,n.dUpper,o,g);let M=E(r,"lower"+t,n.dLower,g,x),_=b.clone().multiply(vn().setFromRotationMatrix(n.frame).invert()),v=x.clone().sub(g).normalize(),R=W=>W.addScaledVector(v,-W.dot(v)).normalize(),A=R(n.back.clone().applyQuaternion(M.clone().multiply(this.bind["lower"+t].q.clone().invert()))),P=R(n.back.clone().applyQuaternion(_)),F=Math.atan2(v.dot(A.clone().cross(P)),A.dot(P));if(M=vn().setFromAxisAngle(v,F*.55).multiply(M),this.setQuat(r,M),this.setQuat(a,_.multiply(this.bind["hand"+t].q)),!this.palms)return;this.carrying&&this.carrying.side===t&&this.carrying();let D=this.palms[t],G=this.touch[t];if(D.group.position.copy(x),D.group.quaternion.copy(b),!G&&!this.afoot&&!(e.taken>0)&&this.resting(t)&&e.v.at.lengthSq()<.0025&&(e.nap=(e.nap||0)+1)%5){D.placed();return}D.update({curl:e.curl,thumb:e.thumb,spread:e.spread,fist:e.fist,film:e.taken>0?{q:e.digits,w:qa(e.taken)}:null},D.ground=this.afoot||x.z<yi.near?()=>-9:this.floor,G,this.firm[t],g.clone().applyMatrix4(this.root.matrixWorld).sub(x.clone().applyMatrix4(this.root.matrixWorld)));let Y=D.group.position.y-x.y;e.rise=De.clamp((e.rise||0)+(Y>4e-4?Y*.8:-.0012),0,.04)}giveHands(t,e){this.palms={L:t,R:e},this.root.add(t.group,e.group)}hold(t,e){this.touch[t]=e,this.closing={...this.closing,[t]:!0}}letGo(t){this.closing={...this.closing,[t]:!1}}bindParent(t){let e=this.bones[t].parent;return this.bind[e.name]?this.bind[e.name].q:vn()}blink(t){let e=(t+this.seed)%9.7,n=0;for(let i of[1.3,4.9,5.25,8.4]){let r=e-i;r>0&&r<.24&&(n=Math.max(n,r<.08?qa(r/.08):1-qa((r-.08)/.16)))}return n}update(t,e){this.inv=this.root.getWorldQuaternion(vn()).invert(),this.back=this.root.matrixWorld.clone().invert();for(let[c,h]of this.links)h.start&&c.quaternion.copy(h.start),h.old=!0;this.dt=e,this.ease(t,e);let n=this.lean+this.reach,i=xe(1,0,0),r=xe(0,1,0),a=xe(0,0,1),o=Math.sin(t*1.45+this.seed);this.turn("spine",i,o*.006+xi(t*.5,1+this.seed)*.006+n*.5),this.turn("chest",i,-o*.009+n*.5+this.gesture.heave*.03),this.turn("chest",r,-this.sway),this.turn("clavL",a,o*.012+this.shoulders*.16),this.turn("clavR",a,-o*.012-this.shoulders*.16);let l=this.bones.head;if(l){let c=this.look.clone().sub(xe().setFromMatrixPosition(this.world(l)).applyMatrix4(this.back)),h=1-Math.exp(-e*5);this.yaw+=(De.clamp(Math.atan2(c.x,c.z),-.8,.8)*.85-this.yaw)*h,this.pitch+=(De.clamp(-Math.atan2(c.y-.1,Math.hypot(c.x,c.z)),-.3,.52)*.8-n-this.pitch)*h,this.turn("chest",r,this.yaw*.12),this.turn("head",r,this.yaw*.88+this.sway*.8+this.gesture.yaw+xi(t,3+this.seed)*.018),this.turn("head",xe(Math.cos(this.yaw),0,-Math.sin(this.yaw)),this.pitch+this.gesture.pitch+xi(t,7+this.seed)*.014),this.turn("head",a,xi(t*.8,11+this.seed)*.02)}if(this.arm("L"),this.arm("R"),this.walker&&this.walker.draw(),this.keep&&this.keep(),this.head){let c=1-Math.exp(-e*4),h=this.head.morphTargetInfluences,u=this.head.morphTargetDictionary||{};for(let d of Object.keys(this.face))this.face[d]+=(this.mood[d]-this.face[d])*c,u[d]!==void 0&&(h[u[d]]=this.face[d]);u.talk!==void 0&&(h[u.talk]=t<this.talkUntil?.35+.65*Math.abs(Math.sin(t*13)*Math.sin(t*7.3+1)):h[u.talk]*.7),h[u.blink===void 0?0:u.blink]=Math.max(this.blink(t),De.clamp((this.pitch+n-.12)*1.1,0,.42))}}};var He=(s=0,t=0,e=0)=>new I(s,t,e),Fy=["t","f1","f2","f3","f4"],Oy=He(.62,0,-.78).normalize(),By=[-86,0,24,54,88].map(s=>s*Math.PI/180),Cu=(s,t)=>{let e=s.clone().normalize(),n=t.clone().addScaledVector(e,-t.dot(e)).normalize();return new zt().makeBasis(n,e,n.clone().cross(e))},Rs=De.clamp,Rf=s=>{let t=Rs(s,0,1);return t*t*(3-2*t)},es=Math.PI/180,Ir=[[4,46,-4,62,0,48],...[1,2,3,4].map(()=>[-7,7,-10,78,4,96])].map(s=>s.map(t=>t*es)),ky=[0,.05,-.02,-.12,-.22],zy=s=>[Rs(s*.75*es,Ir[1][2],Ir[1][3]),Rs(s*(.82+.0062*Math.max(0,s))*es,Ir[1][4],Ir[1][5])],Ec=class{constructor(t,e,n){let{joints:i,thick:r,thumb:a}=t.data;this.group=new le,this.root=t.copy(),e==="L"&&(this.root.scale.x=-1),this.group.add(this.root),this.mirror=e==="L"?-1:1,this.bones={},this.root.traverse(l=>{l.isBone&&(this.bones[l.name]=l),l.isMesh&&(this.mesh=l,l.material=l.material.clone(),l.material.color.setRGB(...n))}),this.root.updateMatrixWorld(!0),this.rest={};for(let[l,c]of Object.entries(this.bones)){let h=c.quaternion.clone();for(let u=c.parent;u&&u!==this.root;u=u.parent)h.premultiply(u.quaternion);this.rest[l]=h}let o=i.map(l=>He(...l));this.digits=Fy.map((l,c)=>{let h=1+4*c,u=[o[h],o[h+1],o[h+2],o[h+3]],d=[0,1,2].map(g=>u[g+1].clone().sub(u[g])),f=u[3].clone().sub(u[0]).normalize(),m=c?He(ky[c],0,-1).normalize():He(...a).lerp(Oy,.3).normalize(),x=f.clone().cross(m).normalize();return{name:l,i:c,at:u[0],l:d.map(g=>g.length()),palm:m,tilt:Math.atan2(f.x,f.y),inverse:d.map(g=>Cu(g,x).invert()),r:Math.min(.0085,Math.max(.0055,r[h+3]/2)),q:[0,0,0],d:He(),p:He(),pts:[He(),He(),He()],turn:[0,0,0]}}),this.foreInverse=Cu(He(0,-1,0),He(1,0,0)).invert(),this.wrist=r[0],this.palmSpots=[0,1,2,5,9,13,17].map(l=>({at:He(...i[l]),r:r[l]/2+.002})),this.palmSpots.push({at:He(...i[0]).lerp(He(...i[17]),.4),r:r[17]/2+.006}),this.tmp=He(),this.bones.fore.scale.set(.8,.6,.8)}wear(t){this.worn=t,this.bones.fore.scale.set(.88,.6,.88),this.root.add(t)}placed(){this.group.updateMatrix(),this.group.matrixWorld.multiplyMatrices(this.group.parent.matrixWorld,this.group.matrix),this.root.matrixWorld.multiplyMatrices(this.group.matrixWorld,this.root.matrix)}aim(t,e,n,i){let r=new ue().setFromRotationMatrix(Cu(n,i).multiply(e)).multiply(this.rest[t]),a=this.bones[t];a.userData.abs=r;let o=a.parent.userData.abs||this.rest[a.parent.name]||new ue;a.quaternion.copy(o.clone().invert().multiply(r))}bendTo(t,[e,n,i]){t.i?(t.d.set(Math.sin(e),Math.cos(e),0),t.turn[0]=n,t.turn[1]=n+i,t.turn[2]=n+i*1.55):(t.d.set(-Math.sin(e)*Math.cos(n),Math.cos(e)*Math.cos(n),-Math.sin(n)),t.turn[0]=0,t.turn[1]=i*.6,t.turn[2]=i*1.5),t.p.copy(t.palm).addScaledVector(t.d,-t.palm.dot(t.d)).normalize();for(let r=0;r<3;r+=1)t.pts[r].copy(r?t.pts[r-1]:t.at).addScaledVector(t.d,Math.cos(t.turn[r])*t.l[r]).addScaledVector(t.p,Math.sin(t.turn[r])*t.l[r]);return t.pts[2]}room(t,e,n){this.bendTo(t,e);let i=1;for(let r=0;r<3;r+=1){let a=this.tmp.copy(t.pts[r]).applyMatrix4(this.root.matrixWorld);i=Math.min(i,a.y-n(a.x,a.z)-t.r-(r<2?.0015:0))}return i}lay(t,e,n,i=0){let r=this.room(t,e,n),a=Ir[t.i],o=r<0?1:(1-Rf((r-.022)/.02))*(1-i);if(o<=0)return e;let l=i>.5?Math.max(a[2],e[1]-14*es):a[2],c=Math.min(a[3],e[1]+(t.i?38:45)*es);r<0?c=e[1]:l=e[1];let h=m=>this.room(t,[e[0],m,e[2]],n),u=r<0?h(l):r,d=r<0?r:h(c);if(d>0)l=c;else for(let m=0;m<5&&u>4e-4;m+=1){let x=l+(c-l)*Rs(u/(u-d),.05,.95),g=h(x);g>0?(l=x,u=g):(c=x,d=g)}let f=[e[0],e[1]+(l-e[1])*o,e[2]];for(let m=0;m<6&&i<=.5&&this.room(t,f,n)<-8e-4;m+=1)f[2]=Math.max(a[4],f[2]*.75);return f}touch(t,e,n){let i=Ir[t.i],r=[...e],a=[t.i?.02:.008,.005,.005],o=.004;for(let l=0;l<9;l+=1){let c=this.bendTo(t,r).clone().sub(n),h=[0,1,2].map(m=>{let x=[...r];return x[m]+=o,this.bendTo(t,x).clone().sub(n).sub(c).divideScalar(o)}),u=new Xt,d=He(),f=[];for(let m=0;m<3;m+=1){for(let x=0;x<3;x+=1)f.push(h[m].dot(h[x])+(m===x?a[m]**2+2e-6:0));d.setComponent(m,-(h[m].dot(c)+a[m]**2*(r[m]-e[m])))}d.applyMatrix3(u.set(...f).invert());for(let m=0;m<3;m+=1)r[m]=Rs(r[m]+Rs(d.getComponent(m),-.5,.5),i[2*m]+(m?0:t.i?t.tilt:0),i[2*m+1]+(m?0:t.i?t.tilt:0))}return t.miss=this.bendTo(t,r).distanceTo(n),r}update(t,e,n,i,r){this.placed();let a=0;for(let x of this.palmSpots){let g=this.tmp.copy(x.at).applyMatrix4(this.root.matrixWorld);a=Math.max(a,e(g.x,g.z)+x.r-g.y)}a>0&&(this.group.position.y+=a,this.placed());let o=x=>{let[g,p]=zy(t.curl[x-1]);return[this.digits[x].tilt*(.25+.75*t.spread),g,p]},l=(t.fist||0)*(1-(t.film?t.film.w:0));if(l>0){let x=0;for(let g=1;g<5;g+=1)x=Math.max(x,-this.room(this.digits[g],o(g),e));x>0&&(this.group.position.y+=(x+5e-4)*l,this.placed())}let c=this.root.matrixWorld,h=c.clone().invert(),u=He(0,1,0).transformDirection(c).setY(0).normalize(),d=He(1,0,0).transformDirection(c).setY(0).normalize(),f=(x,g)=>{let p=e(x,g);for(let y of n.columns)Math.hypot(x-n.at.x-y.x,g-n.at.z-y.z)<y.r&&(p=Math.max(p,n.at.y+y.h));return p};this.digits.forEach((x,g)=>{let p=t.thumb,y=g?o(g):[(24+t.spread*14-Math.max(0,p)*.3)*es,(16+p*.75)*es,(12+Math.max(0,p)*.4)*es],w=t.film;w&&(y=y.map((_,v)=>_+(w.q[g][v]-_)*w.w));let b=this.lay(x,y,i>.3&&n&&n.columns?f:e,Math.max(l,w?w.w:0)),E=null;if(i>.001&&n)if(n.tips)E=n.tips(g,u,d,x.r);else{let _=this.bendTo(x,y).clone().applyMatrix4(c),v=9;for(let R=-2;R<=2;R+=1){let A=By[g]+R*(g?.07:.3),P=u.clone().multiplyScalar(Math.cos(A)).addScaledVector(d,Math.sin(A)),F=.012,D=.004;for(let W of n.columns){let z=W.x*P.x+W.z*P.z,U=Math.abs(W.x*P.z-W.z*P.x),V=W.r+x.r;if(U<V){let j=z+Math.sqrt(V*V-U*U);j>F&&(F=j,D=W.h)}}let G=He(n.at.x+P.x*F,n.at.y+Rs(D*.55,x.r,.022),n.at.z+P.z*F),Y=G.distanceTo(_);Y<v&&(v=Y,E=G)}}if(x.miss=0,E){let _=this.touch(x,y,E.applyMatrix4(h)),v=i*(1-Rf((x.miss-.012)/.02));y=b.map((R,A)=>R+(_[A]-R)*v),this.room(x,y,e)<0&&(y=this.lay(x,y,e))}else y=b;x.q=y,this.bendTo(x,y);let M=x.d.clone().cross(x.p).normalize();x.turn.forEach((_,v)=>this.aim(x.name+"abc"[v],x.inverse[v],x.d.clone().multiplyScalar(Math.cos(_)).addScaledVector(x.p,Math.sin(_)),M))});let m=0;for(let x of this.digits)m=Math.max(m,-this.room(x,x.q,e));if(m>0&&(this.group.position.y+=Math.min(m,.03),this.placed()),r){let x=r.clone().normalize().transformDirection(h);this.aim("fore",this.foreInverse,x,He(1,0,0)),this.worn&&this.worn.quaternion.setFromUnitVectors(He(0,-1,0),x)}}};var Tc={grandma:["#77757a","#bdbcc0"],student:["#0b0908","#2a201b"],marek:["#231a14","#6f5a48"],red:["#4a2312","#98532c"],young:["#060607","#25201f"],vegas:["#100a0a","#3d2723"],bruno:["#51473f","#b9b0a8"],nadia:["#070607","#241d1b"],wiera:["#8d8476","#e6dfd0"],omar:["#0a0909","#2a2422"]},Hy=[0,1,2],Pr=null;function Vy(){if(Pr)return Pr;let s=1024,t=512,e=s/4,n=document.createElement("canvas");n.width=s,n.height=t;let i=n.getContext("2d");i.fillStyle="rgb(110,0,0)",i.fillRect(0,0,s,t);let r=5,a=()=>(r=r*16807%2147483647,r/2147483647);for(let[o,l,c,h]of[[0,9,15,2.6],[1,7,10,2.4],[2,6,2,2.2],[3,12,4,3.4]]){i.save(),i.beginPath(),i.rect(o*e,0,e,t),i.clip();for(let u=0;u<l;u+=1){let d=.09+.82*((u+.5+(a()-.5)*.7)/l),f=40+150*a(),m=.5+.5*Math.sqrt(a()),x=(a()-.5)*50,g=a()*.14,p=a()*6.28;for(let y=0;y<c;y+=1){let w=(a()-.5)*(.95/l)*e,b=t*(o===3?.55+.45*a():m*(.8+.2*a())),E=t*(o===3?0:g+.06*a()),M=Math.round(Math.min(255,Math.max(0,f+90*(a()-.5)))),_=o===3?14+10*a():4,v=a()*6.28,R=o===3?10:24,A=null;for(let P=E;P<=b;P+=R){let F=P/t,D=P/b,G=[o*e+d*e+w*(1-.75*D*D)+x*F*F+Math.sin((o===3?v:p)+F*(o===3?26:5))*_,P];A&&(i.strokeStyle=`rgb(${M},255,0)`,i.lineWidth=h*Math.max(.35,1-Math.max(0,D-.6)*1.6),i.lineCap="round",i.beginPath(),i.moveTo(...A),i.lineTo(...G),i.stroke()),A=G}}}i.restore()}return Pr=new Hn(n),Pr.flipY=!1,Pr.anisotropy=8,Pr}function Gy(s){let t=new _e({map:Vy(),roughness:.75,metalness:0,side:Le,alphaTest:.42,envMapIntensity:1.2});return t.alphaToCoverage=!0,t.userData.keep=!0,t.onBeforeCompile=e=>{e.uniforms.rootTint={value:new It(Tc[s][0])},e.uniforms.endTint={value:new It(Tc[s][1])},e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
attribute vec3 strand; attribute vec3 kind; varying vec3 vStrand; varying vec3 vKind;`).replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
 vStrand = normalMatrix * strand; vKind = kind;`),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
uniform vec3 rootTint, endTint; varying vec3 vStrand; varying vec3 vKind; vec3 hairs = vec3( .45 );`).replace("#include <map_fragment>",`hairs = texture2D( map, vMapUv ).rgb;
        float along = vKind.x, one = vKind.y, top = vKind.z, far_ = max( 0., log2( max( length( dFdx( vMapUv * vec2( 1024., 512. ) ) ), length( dFdy( vMapUv * vec2( 1024., 512. ) ) ) ) + .001 ) );
        diffuseColor.rgb = mix( rootTint, endTint, clamp( .25 + .35 * along + .75 * ( hairs.r - .45 ) + .14 * ( one - .5 ), 0., 1. ) ) * mix( .72, 1., smoothstep( 0., .35, along ) ) * mix( .72, 1.04, top );
        diffuseColor.a = hairs.g * ( 1. + .1 * far_ );`).replace("#include <normal_fragment_begin>",`#include <normal_fragment_begin>
 normal = normalize( vNormal ); nonPerturbedNormal = normal;`).replace("#include <lights_physical_pars_fragment>",Vt.lights_physical_pars_fragment.replace("vec3 irradiance = dotNL * directLight.color;","vec3 irradiance = saturate( ( dot( geometryNormal, directLight.direction ) + .35 ) / 1.35 ) * directLight.color;").replace("vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );",`vec3 T_ = normalize( vStrand ), H_ = normalize( directLight.direction + geometryViewDir );
          float a_ = dot( normalize( T_ + geometryNormal * ( .10 + .04 * ( vKind.y - .5 ) + .16 * ( hairs.r - .45 ) ) ), H_ ), b_ = dot( normalize( T_ - geometryNormal * ( .16 - .04 * ( vKind.y - .5 ) - .2 * ( hairs.r - .45 ) ) ), H_ );
          float open_ = smoothstep( -.1, .5, dotNL ) * mix( .25, 1., vKind.z ) * smoothstep( .0, .35, vKind.x ) * ( .6 + .8 * hairs.r );
          vec3 specularBRDF = open_ * ( vec3( .022 ) * pow( max( 0., 1. - a_ * a_ ), 60. ) + material.diffuseColor * .75 * pow( max( 0., 1. - b_ * b_ ), 14. ) );`).replace("reflectedLight.directSpecular += irradiance *","reflectedLight.directSpecular += directLight.color *"))},t.customProgramCacheKey=()=>"hair",t}function Cf(s,t,e){return s.map(([n,i,r,a])=>{let o=Object.assign(e({map:null,normalMap:null,normalScale:new yt(1,1),roughnessMap:null},i),{vertexColors:!0,side:Le,roughness:r,customProgramCacheKey:()=>a}),l=$i(n,o,t,"lining");return l.receiveShadow=!0,l})}function If(s,t,e){let{count:n,points:i}=t,r=s.material,a=r.onBeforeCompile;r.onBeforeCompile=b=>{a(b),b.uniforms.cushion={value:new It(Tc[e][0]).lerp(new It(Tc[e][1]),.3).multiplyScalar(.85)},b.vertexShader=b.vertexShader.replace("#include <common>",`#include <common>
attribute float cover; varying float vCover;`).replace("#include <begin_vertex>",`#include <begin_vertex>
 vCover = cover;`),b.fragmentShader=b.fragmentShader.replace("#include <common>",`#include <common>
uniform vec3 cushion; varying float vCover;`).replace("#include <color_fragment>",`#include <color_fragment>
 diffuseColor.rgb = mix( diffuseColor.rgb, cushion, smoothstep( .35, .9, vCover ) );`)},r.customProgramCacheKey=()=>"dressed";let o=n*i,l=new Float32Array(o*6),c=new Float32Array(o*6),h=new Float32Array(o*6),u=new Float32Array(o*6),d=new Float32Array(o*4),f=o*2>65535?new Uint32Array(n*(i-1)*6):new Uint16Array(n*(i-1)*6),{place:m,normal:x,side:g}=t,p=0;for(let b=0;b<n;b+=1){let E=t.wide[b]/1e4,M=t.tone[b]/255,_=t.level[b],v=b*i,R=e==="student"?3:Hy[_],A=M*97%1<.5;for(let P=0;P<i;P+=1){let F=P/(i-1),D=(v+P)*3,G=(v+Math.max(0,P-1))*3,Y=(v+Math.min(i-1,P+1))*3,W=E*.5*(1-.25*F*F);for(let z of[-1,1]){let U=(v+P)*2+(z>0?1:0);for(let V=0;V<3;V+=1)l[U*3+V]=m[D+V]+g[D+V]*W*z-x[D+V]*6e-4,c[U*3+V]=x[D+V]+g[D+V]*.18*z,h[U*3+V]=m[Y+V]-m[G+V];u[U*3]=F,u[U*3+1]=M,u[U*3+2]=[.1,.75,1][_],d[U*2]=(R+(z>0!==A?.98:.02))/4,d[U*2+1]=F}if(P){let z=(v+P)*2;f.set([z-2,z-1,z,z-1,z+1,z],p),p+=6}}}let y=new de;y.setAttribute("position",new re(l,3)),y.setAttribute("normal",new re(c,3)),y.setAttribute("strand",new re(h,3)),y.setAttribute("kind",new re(u,3)),y.setAttribute("uv",new re(d,2)),y.setIndex(new re(f,1));let w=new Yt(y,Gy(e));w.name="hair",w.receiveShadow=!0,s.skeleton.bones.find(b=>b.name==="head").add(w)}var ns=[["p1","grandma",-1.375,.53,2.18],["p2","student",-1.44,-.57,.96],["p3","marek",-.37,-1,.16],["p4","red",1.44,-.57,-.96],["p5","young",1.375,.53,-2.18],["dealer","vegas",.33,-.905,-.1]],Pf=.045,Iu={vegas:[1.1,.8,1.235,.09],red:[1.17,.84,1.15,-.06],grandma:[1.13,.87,1.12,-.06],young:[1.06,.92,1.12,-.03],wiera:[1.09,.92,1.13,-.04]},Wy={young:-.4},Xy={grandma:["h_old",[1,.96,.93],[1196074,.8,!1]],student:["h_dark",[1,1,1],[11895599,.85,!0,1.08,1.12]],marek:["h_man",[1,.95,.92],[2829366,.95,!0]],red:["h_lady",[1,.97,.96],[1907224,.5,!1]],young:["h_man",[1.06,.98,.92],[9348024,.9,!1]],vegas:["h_lady",[1,.93,.86],[5973104,.42,!1,.98]],bruno:["h_man",[1,.94,.9],[5904930,.95,!0,1.04]],nadia:["h_lady",[.86,.72,.6],[1003351,.45,!1]],wiera:["h_lady",[1,.94,.92],[2043781,.85,!1]],omar:["h_man",[.95,.85,.77],[3555112,.88,!1]]},Df=["h_man","h_lady","h_old","h_dark"];function qy([s,t,e,n=1,i=1]){let r=new ui([[.024,-.058],[.0305,-.06],[.0318,-.056],[.0308,-.03],[.0298,-.012],[.0288,-.0085],[.0265,-.009],[.0255,-.016]].map(([l,c])=>new yt(l,c)),60),a=r.attributes.position;if(e)for(let l=0;l<a.count;l+=1){let c=Math.round(l/8),h=1+(c%2?.014:-.014);a.setX(l,a.getX(l)*h),a.setZ(l,a.getZ(l)*h)}r.computeVertexNormals();let o=new Yt(r,new _e({color:s,roughness:t}));return o.castShadow=o.receiveShadow=!0,o.scale.set(1.07*n,i,1.02*n),o}function Yy(s){let t=new ui([[.0195,-.036],[.021,-.0365],[.0218,-.035],[.0221,-.025],[.0218,-.015],[.021,-.0135],[.0195,-.014]].map(([n,i])=>new yt(n,i)),60),e=new Yt(t,new _e({color:s,roughness:.42}));return e.castShadow=e.receiveShadow=!0,e.scale.set(1.17,1,1.15),e}function Zy(s,t){let e=Iu[t],n=new le;if(n.add(s),!e)return s.position.y+=Pf,n;let[i,,r,a=0]=e,o=s.getObjectByName("head"),l=new I;return s.updateMatrixWorld(!0),o.getWorldPosition(l),s.scale.multiplyScalar(i),s.position.set(0,r+(t==="vegas"?0:Pf)-l.y*i,l.z-l.z*i+a),n}var Jy=s=>{let t={L:s(.138,-.53,.066,-.395,8,[16,18,22,28]),R:s(-.15,-.555,-.085,-.415,-8,[24,27,32,38])};return t.L.elbow.set(.2,.45,-.95),t.R.elbow.set(-.21,.45,-.95),t};async function Pu(s,t){let e=s==="own"?"marek":s,[n,i,r]=await Promise.all([Ji("crew/"+s+".p3d",t),wr("crew/"+e+"_body",t),s==="own"?null:wr("crew/"+s+"_head",t)]);return Object.assign(n,{name:s,body:i,head:r})}function*Ac(s,t,e,n,i,r,a){let o=e.name==="own",l=o?"marek":e.name,{about:c,data:h}=e,{root:u,skeleton:d}=cc(c.bones),f=new le,m=new Set([e.body,e.head].filter(Boolean).flatMap(b=>[b.map,b.normalMap,b.roughnessMap]));for(let b of[e.body,e.head])if(b)for(let E of[b.map,b.normalMap])E.anisotropy=o?1:4;if(yield,o)u.add($i(Li(h,c.meshes.body),new _e({...e.body,side:Le,metalness:0}),d,"body"));else{u.add($i(Li(h,c.meshes.body),Za(e.body,[.07,.06,.06],Wy[l]??null),d,"body")),yield;let b=$i(Li(h,c.meshes.head,c.faces),Za(e.head,[.3,.22,.18],null),d,"head");u.add(b);for(let E of u.children)E.isMesh&&(br(E).receiveShadow=!0);yield,c.hair&&(If(b,Qd(h,c.hair),l),yield),c.lining&&u.add(...Cf(c.lining.map((E,M)=>[Li(h,E),...[[[.07,.06,.06],.9,"lining"],[[.3,.22,.18],.6,"neck"]][M]]).filter(([E])=>E.index.count),d,Za))}let x=o?u:Zy(u,l);yield;let g=new Sc(x,t==="dealer"?{home:Jy}:{lap:!0});yield,!o&&Iu[l]&&g.bones.head.scale.setScalar(Iu[l][1]);let[p,y,w]=Xy[l];return g.giveHands(...["L","R"].map(b=>{let E=new Ec(n[p],b,y);return br(E.mesh).receiveShadow=!0,E.mesh.material=Object.assign(Za(E.mesh.material,[.3,.22,.18]),{roughness:.55}),E.mesh.material.color.setRGB(...y),E.wear(l==="vegas"?Yy(w[0]):qy(w)),E})),f.rotation.y=a,f.position.set(i+Math.sin(a),0,r+Math.cos(a)),f.add(x),s.add(f),f.updateMatrixWorld(!0),g.chin=l==="marek"||l==="red"?-.075:-.113,g.guest=l,g.pictures=m,g.place=f,!o&&t!=="dealer"&&(g.walker=new bc(g,f,l)),x.traverse(b=>{b.isSkinnedMesh&&b.name!=="hand_mesh"&&(b.boundingSphere=new gn(b.worldToLocal(new I(i+Math.sin(a)*.2,.95,r+Math.cos(a)*.2)),.85/b.getWorldScale(new I).x))}),g}var Lf=async(s,t)=>{for(;;){let e=s.next();if(e.done)return e.value;t&&await t()}};function Nf(s,t=new Set){s.place.removeFromParent(),s.place.traverse(e=>{if(e.isSkinnedMesh&&e.skeleton.dispose(),!!e.isMesh){e.name!=="hand_mesh"&&!e.userData.shared&&e.geometry.dispose();for(let n of[e.material].flat())n.dispose()}});for(let e of s.pictures)t.has(e)||(e.dispose(),e.source.data?.close?.())}async function Uf(s,t,e,n,i=null){let r={you:await Lf(Ac(s,"you",t.own,e,0,1,Math.PI),i)};for(let[a,,o,l,c]of ns)n[a]&&(r[a]=await Lf(Ac(s,a,t[n[a]],e,o,l,c),i));return r.dealer.lean=.03,Object.assign(r.dealer.body,{bend:.7,turn:1.3,most:.42,back:.5}),r.dealer.mood={smile:.25,frown:0,browUp:0},r}function Ff(s,t,e){s.forEach((n,i)=>{let r=Math.floor(t/1.3+i*.37);if(n.beat===r)return;n.beat=r;let a=o=>{let l=Math.sin((r*7+i*13+o)*12.9898)*43758.5;return l-Math.floor(l)};if(a(1)<.55){let o=a(2)<.5?"L":"R",l=o==="L"?1:-1;n.hand(o,{at:new I(l*(.05+a(3)*.16),.8,-.38-a(4)*.14),aim:new I(l*a(3)*.1,.768,-.2-a(4)*.14),curl:[30,34,38,44],thumb:20},.6,.06).then(()=>n.goHome(o,.6))}n.look.copy(n.root.worldToLocal(a(5)<.5?e.position.clone():new I((a(6)-.5)*1.6,.8,(a(7)-.5)*.6))),n.mood={smile:a(8)<.3?1:0,frown:a(8)>.8?.8:0,browUp:a(9)*.5}})}var Rc=class{constructor({load:t,free:e,next:n,most:i=5}={}){this._load=typeof t=="function"?t:()=>Promise.resolve(),this._free=typeof e=="function"?e:()=>{},this._next=typeof n=="function"?n:()=>null,this._most=Math.max(0,Math.floor(i)),this._seated=new Set,this._leaving=new Set,this._waiting=null,this._loading=null,this._failed=new Set,this._failuresInRow=0,this._gen=0,this._loadToken=0}_count(){return this._seated.size+this._leaving.size+(this._waiting!==null?1:0)+(this._loading!==null?1:0)}_has(t){return this._seated.has(t)||this._leaving.has(t)||this._waiting===t||this._loading===t}_safeFree(t){try{this._free(t)}catch{}}_pump(){if(this._loading!==null||this._waiting!==null||this._count()>=this._most||this._failuresInRow>=3)return;let t=this.loaded;for(let a of this._failed)t.add(a);let e=this._next(t);if(e==null&&this._failed.size>0&&(e=this._next(this.loaded)),e==null||this._has(e))return;let n=this._gen,i=++this._loadToken;this._loading=e;let r;try{r=Promise.resolve(this._load(e))}catch(a){r=Promise.reject(a)}r.then(()=>{n!==this._gen||i!==this._loadToken||this._loading!==e||(this._loading=null,this._waiting=e,this._failed.delete(e),this._failuresInRow=0)},()=>{n!==this._gen||i!==this._loadToken||this._loading!==e||(this._loading=null,this._safeFree(e),this._failed.add(e),this._failuresInRow+=1,this._failuresInRow<3&&this._pump())})}begin(t=[]){this._gen+=1,this._seated.clear(),this._leaving.clear(),this._waiting=null,this._loading=null,this._failed.clear(),this._failuresInRow=0;for(let e of t)e!=null&&this._seated.add(e);this._pump()}again(){this._failuresInRow=0,this._pump()}ready(t){return t==null?!1:this._seated.has(t)||this._waiting===t}sat(t){t!=null&&(this._waiting===t&&(this._waiting=null),this._loading===t&&(this._loading=null),this._leaving.delete(t),this._failed.delete(t),this._seated.add(t),this._failuresInRow=0,this._pump())}leaving(t){t==null||!this._has(t)||(this._seated.delete(t),this._waiting===t&&(this._waiting=null),this._loading===t&&(this._loading=null),this._leaving.add(t))}out(t){t==null||!this._has(t)||(this._seated.delete(t),this._leaving.delete(t),this._waiting===t&&(this._waiting=null),this._loading===t&&(this._loading=null),this._safeFree(t),this._failuresInRow=0,this._pump())}other(){let t=this._waiting;t!==null&&(this._waiting=null,this._safeFree(t),this._pump())}get waiting(){return this._waiting}get loaded(){let t=new Set(this._seated);for(let e of this._leaving)t.add(e);return this._waiting!==null&&t.add(this._waiting),this._loading!==null&&t.add(this._loading),t}};var Of=s=>{let t=document.createElement("canvas"),e=t.getContext("2d"),n=e.createRadialGradient(64,64,0,64,64,64);t.width=t.height=128;for(let[i,r]of s)n.addColorStop(i,`rgba(255,255,255,${r})`);return e.fillStyle=n,e.fillRect(0,0,128,128),new Hn(t)};function Bf(s,t){let e=[],n=[],i=new I;t.updateMatrixWorld(!0),t.traverse(a=>{if(!a.isMesh||!a.userData.shade)return;let o=a.geometry.attributes.position;for(let l=0;l<o.count;l+=1){i.fromBufferAttribute(o,l).applyMatrix4(a.matrixWorld);let c=e.find(h=>h.sum.clone().divideScalar(h.n).distanceTo(i)<.4);c?(c.sum.add(i),c.n+=1):e.push({sum:i.clone(),n:1})}});let r=Of([[0,.5],[.18,.26],[.45,.07],[1,0]]);for(let a of e){let o=new ca(new rr({map:r,color:new It().setRGB(1,.62,.32),blending:Ca,depthWrite:!1,transparent:!0}));o.position.copy(a.sum.divideScalar(a.n)),o.position.multiplyScalar(.9).setY(a.sum.y),o.scale.setScalar(1.15),s.add(o),n.push(o)}return n}var $y=new zt,Ky=new ue,jy=new I,Qy=new I,Ja=new I,tv=new I(0,1,0),Cc=class{constructor(t,e,n,i){this.gifts=i,this.crowd=e,this.chips=n;let r=new Ci(1,1).rotateX(-Math.PI/2);this.mesh=new ci(r,new un({map:Of([[0,.85],[.35,.62],[.7,.18],[1,0]]),color:0,transparent:!0,depthWrite:!1,toneMapped:!1,polygonOffset:!0,polygonOffsetFactor:-2}),72),this.mesh.frustumCulled=!1,this.mesh.renderOrder=1,t.add(this.mesh)}put(t,e,n,i,r){this.n<72&&this.mesh.setMatrixAt(this.n++,$y.compose(jy.set(t,Ft+4e-4,e),Ky.setFromAxisAngle(tv,r),Qy.set(n,1,i)))}update(){this.n=0;for(let t of this.crowd.flatMap(e=>[e.palms.L,e.palms.R])){let e=t.digits[2].pts[2];if(Ja.copy(e).applyMatrix4(t.root.matrixWorld),Ja.y<Ft-.03)continue;let n=t.group.getWorldPosition(new I),i=Math.max(0,(n.y+Ja.y)/2-Ft-.02),r=Math.max(0,1-i/.11),a=Ja.x-n.x,o=Ja.z-n.z;r>.05&&this.put(n.x+a*.6,n.z+o*.6,.15*(.5+.5*r),(Math.hypot(a,o)+.08)*(.5+.5*r),Math.atan2(a,o))}for(let t of this.chips.piles.values())t.amount>0&&this.put(t.at.x,t.at.z,.17,.17,0);for(let t of this.gifts?this.gifts.all:[]){let e=t.position.y-Ft,n=1-e/.08,i=t.userData.round*2.7;n>.05&&this.put(t.position.x,t.position.z,i*n,i*n,0)}this.mesh.count=this.n,this.mesh.instanceMatrix.needsUpdate=!0}};var Cs=Math.PI/180,zf=[-.01,1.34,.96],kf=74*Cs,ev=7*Cs,nv=-50*Cs,iv=-76*Cs,sv=2.2,Lr=De.clamp,rv=s=>{let t=Lr(s,0,1);return t*t*(3-2*t)},Ic=class{constructor(t,e,n){this.camera=t,this.canvas=e,this.begin=n,this.place=new I,this.target=new I(0,.8,0),this.lean=new I,this.shut=!1,this.free=!1,this.yaw=this.pitch=0,this.goal={yaw:0,pitch:0,zoom:1},this.fingers=new Map,this.touched=0,e.addEventListener("pointerdown",i=>{this.fingers.set(i.pointerId,[i.clientX,i.clientY]),e.setPointerCapture?.(i.pointerId)}),e.addEventListener("pointermove",i=>{let r=this.fingers.get(i.pointerId);if(!r||this.shut)return;let a=this.apart(),o=this.fingers.size;this.fingers.set(i.pointerId,[i.clientX,i.clientY]),o>1&&a>0&&this.closer(this.apart()/a);let l=t.fov*Cs/t.zoom/Math.max(1,e.clientHeight)/o;this.turn((i.clientX-r[0])*l,(i.clientY-r[1])*l)});for(let i of["pointerup","pointercancel"])e.addEventListener(i,r=>{this.fingers.delete(r.pointerId)});e.addEventListener("wheel",i=>{i.preventDefault(),this.closer(Math.exp(-Lr(i.deltaY,-120,120)*.0016))},{passive:!1})}apart(){let[t,e]=[...this.fingers.values()];return e?Math.hypot(t[0]-e[0],t[1]-e[1]):0}get active(){return this.fingers.size>0||performance.now()-this.touched<700}take(){if(this.touched=performance.now(),this.free)return;let t=this.camera.getWorldDirection(new I);this.yaw=this.goal.yaw=Math.atan2(-t.x,-t.z),this.pitch=this.goal.pitch=Math.asin(Lr(t.y,-1,1)),this.free=!0,this.begin()}turn(t,e){this.take();let n=Math.max(nv,iv+this.camera.fov/2*Cs);this.goal.yaw=Lr(this.goal.yaw+t,-kf,kf),this.goal.pitch=Lr(this.goal.pitch+e,n,ev)}closer(t){this.shut||(this.take(),this.goal.zoom=Lr(this.goal.zoom*t,1,sv))}release(){this.free=!1,this.goal.zoom=1}update(t){let e=this.camera,n=1-Math.exp(-t*16);if(Math.abs(e.zoom-this.goal.zoom)>1e-4&&(e.zoom+=(this.goal.zoom-e.zoom)*n,e.updateProjectionMatrix()),e.position.copy(this.place).add(this.lean),!this.free){e.lookAt(this.target);return}this.yaw+=(this.goal.yaw-this.yaw)*n,this.pitch+=(this.goal.pitch-this.pitch)*n,e.position.z-=.18*rv((-this.pitch/Cs-17)/20);let i=Math.cos(this.pitch);this.target.set(-Math.sin(this.yaw)*i,Math.sin(this.pitch),-Math.cos(this.yaw)*i).add(e.position),e.lookAt(this.target)}};var Hf=[{id:"classic",pl:"Klasyczna ziele\u0144",en:"Classic green",dot:"#1f6b45"},{id:"royal-gold",pl:"Kr\xF3lewskie z\u0142oto",en:"Royal Gold",dot:"#c8ad71",felt:["#2f2d2a",.0085],leather:["#8a6326",.022],wood:["#9b7434",.14],line:"#c8ad71",ink:"#e6cf98"},{id:"neon-vegas",pl:"Neonowe Vegas",en:"Neon Vegas",dot:"#8f4fe0",felt:["#35195a",.017],leather:["#4a2f66",.013],wood:["#514061",.1],line:"#42dbe9",ink:"#9feaf2"},{id:"midnight-sapphire",pl:"Nocny szafir",en:"Midnight Sapphire",dot:"#2b62ab",felt:["#143a68",.02],leather:["#273a58",.013],wood:["#394d68",.1],line:"#83aed9",ink:"#c4dcf5"},{id:"crimson-velvet",pl:"Karmazynowy aksamit",en:"Crimson Velvet",dot:"#a32a41",felt:["#641a2b",.019],leather:["#4d2018",.012],wood:["#693524",.1],line:"#c19b55",ink:"#ecd3a0"},{id:"emerald-palace",pl:"Szmaragdowy pa\u0142ac",en:"Emerald Palace",dot:"#1d8a68",felt:["#0a4f50",.016],leather:["#6b4f22",.013],wood:["#34684b",.1],line:"#c6b06b",ink:"#e8dca8"}],Pc=[.3,.6,.1],av={felt:.0191,leather:.0129,wood:.1133},Lc=[1,1,1,0];function ov(s,t){if(!s[t])return Lc;let[e,n]=s[t],i=new It(e),r=n/(i.r*Pc[0]+i.g*Pc[1]+i.b*Pc[2])/av[t];return[i.r*r,i.g*r,i.b*r,1]}var Dr={felt:{value:new ae(...Lc)},leather:{value:new ae(...Lc)},wood:{value:new ae(...Lc)},ink:{value:new It(.86,.9,.78)}},Vf=`
{ float bright = dot( diffuseColor.rgb, vec3( ${Pc.join(", ")} ) ); diffuseColor.rgb = mix( diffuseColor.rgb, dye.rgb * bright, dye.a ); }`,Dc=class{constructor(t){this.lines=t.filter(e=>e.userData.kind==="line").map(e=>({material:e.material,own:e.material.color.clone()})),this.id="classic"}use(t){let e=Hf.find(n=>n.id===t)||Hf[0];this.id=e.id;for(let n of["felt","leather","wood"])Dr[n].value.set(...ov(e,n));e.ink?Dr.ink.value.set(e.ink):Dr.ink.value.setRGB(.86,.9,.78);for(let n of this.lines)e.line?n.material.color.set(e.line):n.material.color.copy(n.own)}};var lv=.0635,cv=.0889,Gf=1.6,Wf=1.43,hv=new It(1.7,.6,.05),Lu=new It(2.6,.95,.08);function uv(){let s=document.createElement("canvas"),t=s.getContext("2d"),e=192,n=256;s.width=e,s.height=n;let i=e/Gf,r=n/Wf,a=(e-i)/2,o=(n-r)/2,l=i*.07;t.strokeStyle="#fff";for(let[h,u]of[[40,.08],[30,.1],[21,.16]])t.globalAlpha=u,t.lineWidth=h,t.beginPath(),t.roundRect(a,o,i,r,l),t.stroke();t.globalAlpha=1,t.globalCompositeOperation="destination-out",t.beginPath(),t.roundRect(a+2,o+2,i-4,r-4,l),t.fill(),t.globalCompositeOperation="source-over",t.lineWidth=9,t.beginPath(),t.roundRect(a,o,i,r,l),t.stroke();let c=new Hn(s);return c.anisotropy=8,c}var Du=84,Nc=class{constructor(t){let e=new Ci(lv*Gf,cv*Wf).rotateX(-Math.PI/2),n=uv();this.marks=Array.from({length:7},()=>{let l=new Yt(e,new un({map:n,color:hv,transparent:!0,opacity:0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));return l.renderOrder=2,l.visible=!1,t.add(l),l}),this.own=[],this.won=null,this.level=new Map;let i=new de;i.setAttribute("position",new re(new Float32Array(Du*3),3)),i.setAttribute("color",new re(new Float32Array(Du*4),4));let r=document.createElement("canvas"),a=r.getContext("2d");r.width=r.height=32;let o=a.createRadialGradient(16,16,0,16,16,16);o.addColorStop(0,"#fff"),o.addColorStop(.35,"rgba(255,255,255,.7)"),o.addColorStop(1,"rgba(255,255,255,0)"),a.fillStyle=o,a.fillRect(0,0,32,32),this.sparks=new fa(i,new lr({map:new Hn(r),size:.02,vertexColors:!0,transparent:!0,depthWrite:!1})),this.sparks.frustumCulled=!1,this.sparks.visible=!1,this.sparks.renderOrder=3,t.add(this.sparks),this.flight=0}best(t){this.own=t||[]}winning(t){this.won=t}tick(t,e){let n=new Set(this.won||this.own),i=e.filter(a=>n.has(a.code));for(let a of i)this.level.has(a)||this.level.set(a,0);let r=0;for(let[a,o]of this.level){let l=i.includes(a)?1:0,c=o+Math.sign(l-o)*Math.min(Math.abs(l-o),t/.3),h=this.marks[r];if(!l&&c<=0||!e.includes(a)||!h){this.level.delete(a);continue}this.level.set(a,c),h.visible=!0,h.material.opacity=c,h.position.copy(a.position).y+=8e-4,h.rotation.y=a.rotation.y,r+=1}for(;r<this.marks.length;r+=1)this.marks[r].visible=!1}burst(t,e=1){let n=this.flight+=1,i=Math.round(Du*(.45+.55*e)),r=this.sparks.geometry.attributes.position,a=this.sparks.geometry.attributes.color,o=Array.from({length:i},()=>{let l=Math.random()*Math.PI*2,c=.12+Math.random()*.34;return{x:Math.cos(l)*c,z:Math.sin(l)*c,y:.55+Math.random()*.75,late:Math.random()*.35,glow:.5+Math.random()*1.6,beat:9+Math.random()*14}});return this.sparks.geometry.setDrawRange(0,i),this.sparks.visible=!0,pe(1.9,l=>{n===this.flight&&(o.forEach((c,h)=>{let u=Math.max(0,l*1.9-c.late),d=Math.max(.004,c.y*u-1.05*u*u),f=u>0?c.glow*Math.max(0,1-l)*(.65+.35*Math.sin(u*c.beat)):0;r.setXYZ(h,t.x+c.x*u,Ft+d,t.z+c.z*u),a.setXYZW(h,Lu.r,Lu.g,Lu.b,Math.min(1,f))}),r.needsUpdate=!0,a.needsUpdate=!0,l>=1&&(this.sparks.visible=!1))},jt.line)}};var Xf=[{id:"classic",pl:"Gabinet",en:"Study",dot:"#5a3420"},{id:"royal-gold",pl:"Z\u0142ota sala",en:"Golden hall",dot:"#c8ad71",floor:"#1d1812",ceiling:"#1c140b",rim:[1,.66,.34,1.6]},{id:"neon-vegas",pl:"Vegas noc\u0105",en:"Vegas by night",dot:"#8f4fe0",floor:"#17111d",ceiling:"#120b18",rim:[.72,.36,1,2.1]},{id:"midnight-sapphire",pl:"Nad miastem",en:"Above the city",dot:"#2b62ab",floor:"#141a26",ceiling:"#0e131c",rim:[.42,.62,1,1.9]},{id:"crimson-velvet",pl:"Salon karmazynowy",en:"Crimson salon",dot:"#a32a41",floor:"#1e120c",ceiling:"#1c0d07",rim:[1,.5,.3,1.7]},{id:"emerald-palace",pl:"Pa\u0142acowy ogr\xF3d",en:"Palace garden",dot:"#1d8a68",floor:"#141c16",ceiling:"#1b1f14",rim:[1,.86,.6,1.9]}],Nr=6.5,is=3.97,dv=De.degToRad(160),Nu=-.6,qf=`uniform sampler2D wall; uniform float gain;
vec3 wallAt(vec3 p, float soft) { float a = atan(p.x, -p.z); vec2 q = vec2(a / ${dv.toFixed(5)} + .5, clamp(p.y / ${is.toFixed(3)}, .004, .996)); return texture2D(wall, q, soft).rgb * gain; }`,Yf=`
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,fv={vertexShader:"varying vec3 at; void main(){ at = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:`#include <common>
varying vec3 at; ${qf}
void main(){ vec3 c = wallAt(at, -.4); c *= mix(.55, 1., smoothstep(0., .5, at.y)); gl_FragColor = vec4(c, 1.);${Yf}`},pv={vertexShader:"varying vec3 at, eye; void main(){ at = position; eye = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:`#include <common>
varying vec3 at, eye; uniform vec3 stone; ${qf}
float noise2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(rand(i), rand(i + vec2(1., 0.)), f.x), mix(rand(i + vec2(0., 1.)), rand(i + 1.), f.x), f.y); }
void main(){
  vec3 r = normalize(at - eye); float flat_ = 1. - abs(r.y); r.y = -r.y;
  float a = dot(r.xz, r.xz), b = dot(at.xz, r.xz), c = dot(at.xz, at.xz) - ${(Nr*Nr).toFixed(3)}, t = (-b + sqrt(max(0., b * b - a * c))) / max(a, 1e-4);
  vec3 hit = at + r * t; float cloud = noise2(at.xz * 1.7) * .6 + noise2(at.xz * 5.3) * .4, vein = smoothstep(.02, .0, abs(noise2(at.xz * 1.3 + 7.) - .5)) * .22;
  vec3 mirror = wallAt(hit, 3.4) * smoothstep(${(is*1.25).toFixed(2)}, ${(is*.8).toFixed(2)}, hit.y);
  vec3 col = stone * (.75 + .4 * cloud + vein) + mirror * (.10 + .55 * pow(flat_, 3.)) * (.88 + .24 * cloud);
  // the table keeps the light away from the floor under it
  col *= mix(.12, 1., smoothstep(.9, 2.1, length((at.xz - vec2(0., ${(-Nu).toFixed(2)})) * vec2(.8, 1.15))));
  gl_FragColor = vec4(col, 1.);${Yf}`},Uc=class{constructor(t,e,n,i,r){Object.assign(this,{scene:t,own:e,brass:n,rim:i,tex:r,id:"classic",turn:0}),this.old={color:i.color.clone(),power:i.intensity}}build(){let t=this.hall=new le,e=this.uniforms={wall:{value:null},gain:{value:1},stone:{value:new It}},n=(i,r,a)=>{let o=new Yt(i,new _n({...r,uniforms:e,side:a}));return o.matrixAutoUpdate=!1,t.add(o),o};n(new Gi(Nr,Nr,is,72,1,!0).translate(0,is/2,0),fv,nn),n(new cr(Nr,48).rotateX(-Math.PI/2),pv,di),this.ceiling=new Yt(new cr(Nr,48).rotateX(Math.PI/2).translate(0,is,0),new un),t.add(this.ceiling),this.lamps(),t.position.z=Nu,t.traverse(i=>{i.castShadow=!1,i.receiveShadow=!1}),this.scene.add(t)}lamps(){let{brass:t}=this,e=t.geometry,n=e.attributes.position,i=new I,r=[],a=new Map;t.updateWorldMatrix(!0,!1);let o=Array.from({length:n.count},(u,d)=>i.fromBufferAttribute(n,d).applyMatrix4(t.matrixWorld).toArray()),l=([u,,d])=>Math.abs(u)<1.35&&d>-1.1,c=e.index.array;for(let u=0;u<c.length;u+=3)l(o[c[u]])&&r.push(c[u],c[u+1],c[u+2]);this.full=e.index,this.part=new re(new c.constructor(r),1);let h=Math.max(...o.filter(l).map(u=>u[1]));for(let u of o)if(l(u)&&u[1]>h-.02){let d=Math.round(u[0]/.4),f=a.get(d)||a.set(d,[0,0,0]).get(d);f[0]+=u[0],f[1]+=u[2],f[2]+=1}for(let[u,d,f]of a.values())this.hall.add(new Yt(new Gi(.006,.006,is-h+.02,8).translate(u/f,(is+h)/2,d/f-Nu),t.material))}async use(t){let e=Xf.find(r=>r.id===t)||Xf[0],n=this.turn+=1,i=null;if(this.id=e.id,e.floor){try{i=await this.tex("rooms/"+e.id+".webp")}catch{return this.use("classic")}if(n!==this.turn)return i.dispose(),this.id;this.hall||this.build(),i.wrapS=js,i.wrapT=Bn,i.anisotropy=4,this.uniforms.wall.value?.dispose(),this.uniforms.wall.value=i,this.uniforms.gain.value=e.gain||1,this.uniforms.stone.value.set(e.floor),this.ceiling.material.color.set(e.ceiling),this.rim.color.setRGB(e.rim[0],e.rim[1],e.rim[2]),this.rim.intensity=e.rim[3]}else this.rim.color.copy(this.old.color),this.rim.intensity=this.old.power;this.hall&&(this.hall.visible=!!e.floor,this.brass.geometry.setIndex(e.floor?this.part:this.full));for(let r of this.own)r.visible=!e.floor;return e.id}};var Fc={gracz:{from:[-.01,1.33,.98],to:[-.02,.91,-.42],fov:38,wide:.342},karty:{from:[-.02,1.08,.76],to:[-.025,.815,.39],fov:25},stol:{from:[-.03,1.42,.6],to:[-.03,.76,-.05],fov:42,wide:.29},caly:{from:[0,1.72,.56],to:[0,.72,-.34],fov:66,wide:.72},krupierka:{from:[.16,1.2,.36],to:[.24,.79,-.28],fov:34,wide:.27},marek:{from:[-.2,1.2,.14],to:[-.42,.8,-.52],fov:34,wide:.27},odejscie:{from:[0,1.74,1.72],to:[0,.98,-.5],fov:52,wide:.56},p1:{from:[.12,1.36,.46],to:[-1.05,.98,.4],fov:40,wide:.42},p2:{from:[.3,1.3,.72],to:[-1.05,.95,-.36],fov:38,wide:.36},p3:{from:[.08,1.3,.72],to:[-.27,.96,-.75],fov:36,wide:.33},p4:{from:[-.3,1.3,.72],to:[1.05,.95,-.36],fov:38,wide:.36},p5:{from:[-.12,1.36,.46],to:[1.05,.98,.4],fov:40,wide:.42}},Jf=`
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
`;Vt.tonemapping_pars_fragment=Vt.tonemapping_pars_fragment.replace("vec3 CustomToneMapping( vec3 color ) { return color; }",Jf+"vec3 CustomToneMapping( vec3 color ) { return agx( color * toneMappingExposure ); }");var Zf=1.32;Vt.shadowmap_pars_fragment=Vt.shadowmap_pars_fragment.replace(/float phi = interleavedGradientNoise\( gl_FragCoord\.xy \) \* PI2;\s*shadow = \([\s\S]*?\) \* 0\.2;/,"shadow = 0.; for ( int i = 0; i < 5; i ++ ) shadow += texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( i, 5, .6 ) * radius, shadowCoord.z ) ); shadow *= .2;");function $f(s){let{canvas:t,live:e=!1,still:n=!1,plain:i=!1}=s,r=1,a=1,o=s.hd?"high":"low",l=1.5,c=Fc[s.shot]?s.shot:"gracz",h=new ic({canvas:t,antialias:!0,powerPreference:"default"});h.toneMapping=Ia,h.toneMappingExposure=Zf,h.shadowMap.enabled=!0,h.shadowMap.type=gs;let u=new ra,d=new hn(40,1,.05,12),f=new Ic(d,t,()=>{be=!1,s.free?.(!0),c="gracz",M.a.copy(f.place),M.b.fromArray(zf),M.ta.copy(f.target),M.tb.copy(f.target),M.fa=w.uniforms.focus.value,M.fb=1.5,M.t=0,E()}),m=new Aa(new It().setRGB(1,.82,.64),17,0,De.degToRad(66),.3,2);m.position.set(0,2.62,.12),m.castShadow=!0,m.shadow.mapSize.set(1024,1024),m.shadow.camera.near=.6,m.shadow.camera.far=3.6,m.shadow.radius=2.2,m.shadow.bias=-.0016,m.shadow.normalBias=.02,m.shadow.autoUpdate=!1,m.shadow.needsUpdate=!0,u.add(m,m.target);let x=new dr(new It().setRGB(1,.62,.34),1.5),g=new dr(new It().setRGB(.86,.92,1),.3);x.position.set(.4,1.7,-2.2),g.position.set(-.6,1.1,2.4),u.add(x,g);let p=0,y=new mn(4,4,{type:xn,samples:4,depthTexture:new Kn(4,4)}),w=new lc({uniforms:{tDiffuse:{value:null},tDepth:{value:null},size:{value:new yt},near:{value:.05},far:{value:12},focus:{value:1.6},blur:{value:1},time:{value:0},exposure:{value:1.32}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }",fragmentShader:`
    #include <common>
    varying vec2 vUv; uniform sampler2D tDiffuse, tDepth; uniform vec2 size; uniform float near, far, focus, blur, time, exposure;
    float dist(vec2 p){ float z = texture2D(tDepth, p).x; return near * far / (far - z * (far - near)); }
    float coc(float d){ return clamp((1. / focus - 1. / d) * .62 - .14, 0., 1.); }
    ${Jf}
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
    }`,defines:{TAPS:18}});w.renderToScreen=!0,w.material.toneMapped=!1;function b(){r=t.clientWidth||innerWidth,a=t.clientHeight||innerHeight;let k=r,X=a,tt=Math.min(devicePixelRatio||1,o==="high"?2.2:l);h.setPixelRatio(tt),h.setSize(k,X,!1),o==="high"&&y.setSize(Math.round(k*tt),Math.round(X*tt)),w.uniforms.size.value.set(k*tt,X*tt),d.aspect=k/X,E(!0)}function E(k){let X=Fc[c].fov,tt=Fc[c].wide,$=d.aspect<1&&tt?De.radToDeg(2*Math.atan(tt/d.aspect)):d.aspect<1?Math.min(72,De.radToDeg(2*Math.atan(Math.tan(De.degToRad(X)/2)/Math.max(.62,d.aspect)))):X,ft=r,pt=a,dt=i?0:c==="karty"?.1:.115;d.aspect<1?d.setViewOffset(ft,pt,0,pt*dt,ft,pt):d.setViewOffset(ft,pt,0,pt*(i?0:.07),ft,pt),k&&(d.fov=$),M.va=d.fov,M.vb=$,d.updateProjectionMatrix()}let M={t:1,va:40,vb:40,a:new I,b:new I,ta:new I,tb:new I,fa:1.6,fb:1.6};function _(k,X){c=k;let tt=Fc[k];f.release(),M.a.copy(d.position).sub(f.lean),M.b.fromArray(tt.from),M.ta.copy(f.target),M.tb.fromArray(tt.to),k==="odejscie"&&d.aspect>1.2&&(M.tb.x-=.7),M.fa=w.uniforms.focus.value,M.fb=tt.focus||M.b.distanceTo(M.tb),M.t=X?.999:0,E(X)}let v=new hr,R=new Promise((k,X)=>{v.onLoad=k,v.onError=tt=>X(new Error("Not loaded: "+tt))});R.catch(()=>{}),v.onProgress=(k,X,tt)=>{N||s.progress?.(X/tt)};let A=new ur(v),P=(k,X,tt)=>{let $=A.load(os(k));return $.colorSpace=X?$e:Ln,$.flipY=!1,$.anisotropy=8,tt&&($.wrapS=$.wrapT=ai,$.repeat.set(tt,tt)),$},F=(k,X,tt)=>new It().setRGB(k,X,tt),D=(k,X,tt,$)=>new _e({map:P(k+"_diff.webp",!0,X),normalMap:P(k+"_nor.webp",!1,X),roughnessMap:$&&$.roughness?null:P(k+"_rough.webp",!1,X),color:F(...tt),...$});function G(k){return k.name="wall",k}let Y=k=>{k.fragmentShader=k.fragmentShader.replace("#include <opaque_fragment>",`outgoingLight = mix( vec3( dot( outgoingLight, vec3( .3, .55, .15 ) ) ) * vec3( 1.16, .94, .66 ), outgoingLight, .38 ) * .72 + vec3( .0030, .0023, .0017 );
#include <opaque_fragment>`)};function W(k){let X=k.materials;return{felt:new ba({name:"pool",map:P("scuba_suede_diff.webp",!0,X.felt.scale),normalMap:P("scuba_suede_nor.webp",!1,X.felt.scale),normalScale:new yt(1.6,1.6),color:F(.045,.25,.12)}),leather:D("brown_leather",X.leather.scale,X.leather.tint,{normalScale:new yt(1.5,1.5)}),wood:D("sapele_veneer",X.wood.scale,X.wood.tint,{roughness:.28}),wall:G(new un({map:P("sapele_veneer_diff.webp",!0,X.wall.scale),color:F(...X.wall.tint)})),floor:new un({map:P("herringbone_parquet_diff.webp",!0,X.floor.scale),color:F(...X.floor.tint)}),brass:new _e({color:F(.78,.53,.24),metalness:1,roughness:.24}),lampin:new _e({color:F(.9,.85,.75),roughness:.5,side:Le}),bulb:new un({color:F(30,21.6,12.6)}),shade:new un({color:F(3.2,2,1)}),line:new _e({color:F(.62,.52,.3),roughness:.8}),thread:new _e({color:F(.55,.42,.3),roughness:.8}),dark:new _e({color:F(.02,.02,.02),roughness:.5}),cards:new un}}function z(k){let X=k.clone();return X.onBeforeCompile=tt=>{tt.vertexShader=tt.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vN, vE;`).replace("#include <project_vertex>",`#include <project_vertex>
vN = normalMatrix * normal; vE = -mvPosition.xyz;`),tt.fragmentShader=tt.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vN, vE;`).replace("#include <opaque_fragment>",`float mid = pow( abs( dot( normalize( vN ), normalize( vE ) ) ), 1.6 ); outgoingLight *= mix( vec3( .30, .17, .09 ), vec3( .85, .74, .55 ), mid );
#include <opaque_fragment>`)},X}let U={x:0,z:.205,w:.44,h:.269},V=null;function j(k){k.uniforms.mark={value:V||(V=P("felt_mark.webp",!1))},k.uniforms.inkColor=Dr.ink,k.vertexShader=k.vertexShader.replace("#include <common>",`#include <common>
varying vec2 onTable;`).replace("#include <project_vertex>",`#include <project_vertex>
onTable = ( modelMatrix * vec4( transformed, 1. ) ).xz;`),k.fragmentShader=k.fragmentShader.replace("#include <common>",`#include <common>
varying vec2 onTable; uniform sampler2D mark; uniform vec3 inkColor;`).replace("#include <map_fragment>",`#include <map_fragment>
{ vec2 q = ( onTable - vec2( ${U.x.toFixed(3)}, ${U.z.toFixed(3)} ) ) / vec2( ${U.w.toFixed(3)}, ${U.h.toFixed(3)} ) + .5; vec2 in2 = step( abs( q - .5 ), vec2( .5 ) ); float ink = texture2D( mark, q ).r * in2.x * in2.y; float weave = dot( diffuseColor.rgb, vec3( .3, .6, .1 ) ); diffuseColor.rgb = mix( diffuseColor.rgb, inkColor * ( .06 + weave * 1.5 ), ink * .52 ); }
{ float d = length( onTable * vec2( .72, 1.15 ) ); diffuseColor.rgb *= mix( 1.3, .3, smoothstep( .0, 1.0, d ) ); }`)}function ct(k,X,tt,$=null){if(k.isMeshBasicMaterial&&!k.map)return k;let ft=k.clone();return ft.lightMap=X,ft.lightMapIntensity=tt*Math.PI,ft.isMeshBasicMaterial?(ft.onBeforeCompile=Y,ft):(ft.onBeforeCompile=pt=>{k.name==="pool"&&j(pt),$&&(pt.uniforms.dye=$,pt.fragmentShader=pt.fragmentShader.replace("#include <common>",`#include <common>
uniform vec4 dye;`).replace("#include <map_fragment>","#include <map_fragment>"+Vf)),pt.fragmentShader=pt.fragmentShader.replace("#include <lights_fragment_maps>",Vt.lights_fragment_maps.replace("irradiance += getIBLIrradiance( geometryNormal );","")+`
#if defined(USE_LIGHTMAP) && defined(RE_IndirectSpecular)
 float lmL = clamp(dot(lightMapIrradiance, vec3(.33)) * 14., .06, 1.); radiance *= lmL;
 #ifdef USE_CLEARCOAT
 clearcoatRadiance *= lmL;
 #endif
#endif`)},ft.customProgramCacheKey=()=>"baked-"+k.name+($?"-dye":""),ft)}let ut=null,O=[],N=null,Q=new vc,nt=null,mt=null,at=null,Rt=null,te=null,Ct=null,$t=null,ee=!1,Ot=()=>{if(ee)throw new Error("The table was closed")};async function Ae(){let{about:k,data:X}=await Ji("room.p3d",v),tt=new le;for(let $ of k.parts){let ft=new Yt(Li(X,$.m));ft.name=$.group,ft.userData={group:$.group,kind:$.kind},ft.position.fromArray($.at),ft.scale.setScalar($.size),tt.add(ft)}return tt}async function ne(){let[{about:k,data:X},tt]=await Promise.all([Ji("gifts/cake.p3d",v),wr("gifts/cake",v,["_diff","_nor","_arm"])]),$=new le;return $.add(new Yt(Li(X,k.m),new _e({...tt,side:Le,metalnessMap:tt.roughnessMap,metalness:1}))),$}let Se=async()=>Object.fromEntries(await Promise.all(Df.map(async k=>{let[{about:X,data:tt},$]=await Promise.all([Ji("hands/"+k+".p3d",v),wr("hands/"+k,v,["_col","_nor"])]),{root:ft,skeleton:pt}=cc(X.bones);return ft.add($i(Li(tt,X.m),new _e({...$,metalness:0,roughness:.5}),pt,"hand_mesh")),[k,{data:X.hand,copy:()=>yf(ft)}]})));async function fe(k,{next:X=null,look:tt=null,breathe:$=null}={}){var Un;v.itemStart("scene");let ft=await(await fetch(os("scene.json"))).json();Ot();let[pt,dt,Mt,qt,...Ce]=await Promise.all([ef("env.webp",v),Ae(),ne(),Se(),...["own",...new Set(Object.values(k))].filter(Boolean).map(Kt=>Pu(Kt,v))]);Ot();let we=new yr(h);u.environment=we.fromEquirectangular(pt).texture,we.dispose(),pt.dispose();let ce=W(ft),An=Object.assign([],{room:[]}),Rn=null;for(let Kt of dt.children){let{group:tn,kind:Fn}=Kt.userData,Is=ce[Un="lm_"+tn]||(ce[Un]=Object.assign(P("lm_"+tn+".webp",!0),{channel:1}));Kt.userData.shade=Fn==="shade",Kt.material=ct(ce[Fn]||ce.dark,Is,ft.lightmaps[tn],tn==="table"?Dr[Fn]:null),tn==="table"&&An.push(Kt),(tn==="room"||Kt.userData.shade)&&An.room.push(Kt),Fn==="brass"&&(Rn=Kt),Kt.receiveShadow=!0,Kt.castShadow=tn==="table"&&Fn!=="felt"}for(let Kt of dt.children)Kt.userData.shade&&(Kt.material=z(Kt.material));u.add(dt);let Ze=Bf(u,dt);Rt=new Dc(An),te=new Uc(u,[...An.room,...Ze],Rn,x,Kt=>new ur().loadAsync(os(Kt)).then(tn=>(tn.colorSpace=$e,tn))),tt&&(Rt.use(tt.table),await te.use(tt.room)),Ot(),Ct=new Nc(u),ut=await Uf(u,Object.fromEntries(Ce.map(Kt=>[Kt.name,Kt])),qt,k,$),Ot(),nt=new dc(P),u.add(nt),at=new _c(u,{tex:P,cake:Mt});let Qe=Object.fromEntries(ns.map(([Kt,,tn,Fn,Is])=>[Kt,{x:tn,z:Fn,yaw:Is}]));if(O=Object.values(ut),mt=new Cc(u,O,nt,at),N=new(e?yc:Rr)({scene:u,chips:nt,materials:af(P),people:ut,sound:Q,gifts:at,seats:Qe,chairs:bf(dt,ns),camera:{position:()=>d.position,name:()=>c,shot:Kt=>{if(Kt==="odejscie")f.shut=!0,be=!0,s.free?.(!1);else if(f.shut)return;be&&_(Kt)}}}),N.shine=Ct,v.itemEnd("scene"),await R,Ot(),$?await h.compileAsync(u,d):h.compile(u,d),Ot(),!!X){for(let[Kt]of ns)k[Kt]||N.chairs[Kt].put(.14,.22);$t=new Rc({load:Kt=>Me(Kt,qt),free:Ye,next:X}),N.gone=Kt=>$t.out(Kt),$t.begin(Object.entries(k).filter(([Kt,tn])=>tn&&Kt!=="dealer").map(([,Kt])=>Kt))}}let oe=()=>new Promise(k=>{setTimeout(k,40)});async function Me(k,X){Ot();let tt=await Pu(k);Ot();let $=Ac(u,"guest",tt,X,0,3,0),ft=null;for(;!ft;){await oe(),Ot();let pt=$.next();pt.done&&(ft=pt.value)}ft.place.visible=!1,N.cast[k]=ft,await h.compileAsync(ft.place,d,u);for(let pt of ft.pictures)await oe(),Ot(),h.initTexture(pt);Ot(),O.push(ft)}function Ye(k){let X=N.cast[k];if(!X)return;delete N.cast[k];let tt=O.indexOf(X);tt>=0&&O.splice(tt,1),Nf(X,ut.you.pictures)}let Ne=new I,Ue=new Map;function H(){let k=lt.plates;if(!k||!ut)return;let X=r,tt=a,$=c==="karty",ft=X<520?134:74,pt=[],dt=N&&N.shown.size>0&&["caly","stol","gracz","odejscie"].includes(c);for(let[Mt]of ns){if(Mt==="dealer")continue;if(ut[Mt])ut[Mt].bones.head.getWorldPosition(Ne);else if(k.head)Ne.set(ns.find(ce=>ce[0]===Mt)[2],1.24,ns.find(ce=>ce[0]===Mt)[3]);else{k.plate(Mt,0,0,!1),Ue.delete(Mt);continue}Ne.y+=X>tt?-.3:.33,Ne.project(d);let qt=(Ne.x*.5+.5)*X,Ce=(.5-Ne.y*.5)*tt,we=Ne.z<1;if(k.head?.(Mt,we?qt:X-qt,Ce,we),N&&N.shown.has(Mt)){let ce=k.size(Mt),An=ce[0]||96,Rn=ce[1]||96;if(we&&(dt||qt>-30&&qt<X+30&&Ce<tt*.62)){pt.push({id:Mt,x:qt,y:Ce,sw:An+6,sh:Rn+6});continue}Ue.delete(Mt)}k.plate(Mt,Math.min(X-52,Math.max(52,qt)),Math.max(ft,Ce),!$&&we&&qt>-30&&qt<X+30&&Ce<tt*.62)}pt.length?Mn(pt,X,tt,ft-22):Ue.clear(),k.arrange?.(X,tt,ft)}function Mn(k,X,tt,$){let ft=tt*(X<tt?.6:.66),pt=Mt=>{Mt.x=Math.min(X-Mt.sw/2,Math.max(Mt.sw/2,Mt.x)),Mt.y=Math.min(ft-Mt.sh/2,Math.max($+Mt.sh/2,Mt.y))},dt=!1;k.forEach(pt);for(let Mt=0;Mt<24&&!dt;Mt+=1){dt=!0;for(let qt=0;qt<k.length;qt+=1)for(let Ce=qt+1;Ce<k.length;Ce+=1){let we=k[qt],ce=k[Ce],An=ce.x-we.x,Rn=ce.y-we.y,Ze=(we.sw+ce.sw)/2-Math.abs(An),Qe=(we.sh+ce.sh)/2-Math.abs(Rn);if(!(Ze<=.5||Qe<=.5)){if(dt=!1,Ze<Qe||ft-$<we.sh+ce.sh){let Un=(An<0?-1:1)*Ze/2;we.x-=Un,ce.x+=Un}else{let Un=(Rn<0?-1:1)*Qe/2;we.y-=Un,ce.y+=Un}pt(we),pt(ce)}}}if(!dt){let Mt=Math.max(1,Math.floor((ft-$)/Math.max(...k.map(we=>we.sh)))),qt=Math.ceil(k.length/Mt),Ce=k.slice().sort((we,ce)=>we.y-ce.y);for(let we=0;we<Mt;we+=1){let ce=Ce.slice(we*qt,(we+1)*qt).sort((Ze,Qe)=>Ze.x-Qe.x),An=Math.max(0,X-ce.reduce((Ze,Qe)=>Ze+Qe.sw,0))/Math.max(1,ce.length-1),Rn=ce.length>1?0:X/2-(ce[0]?.sw||0)/2;for(let Ze of ce)Ze.x=Rn+Ze.sw/2,Ze.y=$+Ze.sh*(we+.5),Rn+=Ze.sw+An}}for(let Mt of k){let qt=Ue.get(Mt.id);qt&&(Mt.x=qt.x+(Mt.x-qt.x)*.25,Mt.y=qt.y+(Mt.y-qt.y)*.25),Ue.set(Mt.id,{x:Mt.x,y:Mt.y}),lt.plates.plate(Mt.id,Mt.x,Mt.y,c!=="karty")}}let be=!0,Ee=0,vt=0,Fe={triangles:0},Nt=0,Gt=0,C=new hi,S=new zt;function q(k,X=!1){if(Nt+=k,s.afterStep?.(k,X),M.t<1){M.t=Math.min(1,M.t+k/1.1);let tt=M.t*M.t*(3-2*M.t);f.place.lerpVectors(M.a,M.b,tt),f.free||f.target.lerpVectors(M.ta,M.tb,tt),d.fov!==M.vb&&(d.fov=M.va+(M.vb-M.va)*tt,d.updateProjectionMatrix()),w.uniforms.focus.value=M.fa+(M.fb-M.fa)*tt,h.toneMappingExposure+=((c==="karty"?1.75:1)*Zf-h.toneMappingExposure)*tt,w.uniforms.exposure.value=h.toneMappingExposure}ut&&ut.you.leaning(f.lean),f.update(k),lf(k),lt.everyFrame?.(k),N&&!lt.meter?N.tick(Nt):ut&&Ff(Object.values(ut),Nt,d),ut&&(Gt+=1,d.updateMatrixWorld(),C.setFromProjectionMatrix(S.multiplyMatrices(d.projectionMatrix,d.matrixWorldInverse)),O.forEach((tt,$)=>{tt.walker&&!tt.walker.place.visible||(tt.late=(tt.late||0)+k,!(!n&&tt.head&&!C.intersectsObject(tt.head)&&(Gt+$)%4)&&(tt.update(Nt,tt.late),tt.late=0))})),Ct&&N&&Ct.tick(k,N.open()),at&&at.tick(Nt),mt&&mt.update(),w.uniforms.time.value=Nt}function ot(k){let X=performance.now();q(k),vt=performance.now()-X,p+=1;let tt=O.some($=>$.speed>.12);(n||p>=(tt?2:8))&&(m.shadow.needsUpdate=!0,p=0),o==="high"?(w.uniforms.tDepth.value=y.depthTexture,h.setRenderTarget(y),h.render(u,d),Fe={triangles:h.info.render.triangles},h.autoClear=!1,w.render(h,null,y),h.autoClear=!0):(h.setRenderTarget(null),h.render(u,d),Fe={triangles:h.info.render.triangles}),H()}let rt=0;function gt(k,X){X||(rt=Math.max(0,rt+(k>44?1:-.5)),rt>45&&l>1&&(l-=.25,rt=0,b()))}let xt=!1,it=0,st=()=>s.behind?.()||0;async function _t(){xt=!0;try{for(let k=0;k<400&&st()>1&&!lt.yourTurn&&!ee&&!lt.paused;k+=1)q(.05,!0),await new Promise(X=>{let tt=new MessageChannel;tt.port1.onmessage=X,tt.port2.postMessage(0)});s.caughtUp?.(lt.yourTurn)}finally{xt=!1}}function At(k){if(!ee){if(!s.failed)throw k;s.failed(k)}}function L(k){if(ee||(requestAnimationFrame(L),document.hidden||xt||lt.paused))return;if(st()>4&&!lt.yourTurn){_t().catch(At);return}let X=k-Ee;(uf()||M.t<1||O.some(ft=>ft.speed>.12||ft.films.L||ft.films.R))&&(it=k);let tt=f.active||lt.meter,$=k-it>700;if(!(X<(tt?13:$?46:30))){try{ot(Math.min(.05,Math.max(0,X/1e3))*lt.tempo)}catch(ft){At(ft);return}X>50&&X<1e3&&s.afterStep?.(X/1e3-.05,!1),o==="low"&&!lt.meter&&X<500&&gt(X,$),Ee=k,lt.meter&&X<1e3&&lt.meter.frame(X,vt,Fe)}}async function et(k,X=12,tt=!0){let $=Math.max(1,Math.round(k*X));for(let ft=0;ft<$;ft+=1)tt&&ft===$-1?ot(1/X):q(1/X),await null,await null,await null,await new Promise(pt=>{let dt=new MessageChannel;dt.port1.onmessage=pt,dt.port2.postMessage(0)})}function ht(){ee=!0,Q.close(),cf(),u.traverse(k=>{if(k.isMesh){k.geometry.dispose();for(let X of[k.material].flat()){for(let tt of Object.values(X))tt?.isTexture&&tt.dispose();X.dispose()}}}),u.environment?.dispose(),y.dispose(),h.dispose(),h.forceContextLoss()}b(),_(c,!0);let lt={yourTurn:!1,waiting:0,tempo:1,paused:!1,meter:null,plates:s.plates||null,everyFrame:s.everyFrame||null,start:fe,close:ht,resize:b,go:_,step:q,frame:ot,catchUp:_t,run:et,sound:Q,renderer:h,camera:d,controls:f,scene:u,busy:()=>hf()>0||O.some(k=>k.keep||k.carrying||k.films?.R||k.films?.L),play:()=>{Ee=performance.now(),requestAnimationFrame(L)},cut:()=>{M.t=Math.max(M.t,.999)},home:()=>{be=!0,s.free?.(!1),_("gracz")},setQuality:k=>{o=k,b()},focus:k=>{w.uniforms.focus.value=k},get quality(){return o},get shot(){return c},get still(){return n},get director(){return N},get people(){return ut},get crowd(){return O},get chips(){return nt},get gifts(){return at},get shine(){return Ct},get themes(){return Rt},get rooms(){return te},get foyer(){return $t}};return lt}var ve=(s,t,e)=>{let n=document.createElement(s);return n.className=t,e!==void 0&&(n.textContent=e),n},vi=["you","p1","p2","p3","p4","p5"],mv={S:"\u2660",H:"\u2665",D:"\u2666",C:"\u2663"},Kf={pl:{FOLD:"Pas",CHECK:"Czeka",CALL:"Sprawdza",BET:"Stawia",RAISE:"Podbija",allIn:"All in",blind:"Blind",pot:"Pula",you:"Ty",sound:"D\u017Awi\u0119k",camera:"Wr\xF3\u0107 na swoje miejsce"},en:{FOLD:"Fold",CHECK:"Check",CALL:"Call",BET:"Bet",RAISE:"Raise",allIn:"All in",blind:"Blind",pot:"Pot",you:"You",sound:"Sound",camera:"Back to your seat"}};function jf(s,{lang:t="en",onSound:e,onCamera:n,onTap:i}={}){let r=Kf[t]||Kf.en,a=new Intl.NumberFormat(t),o=ve("div","table3d-plates"),l={};o.hidden=!0;let c=ve("div","table3d-pot");o.append(c);let h=ve("div","table3d-own"),u=ve("div","table3d-hint"),d=ve("span","table3d-hint__name"),f=ve("div","table3d-hint__cards");u.append(d,f),u.hidden=!0,o.append(h);for(let O of vi){let N=ve("div","table3d-plate"+(O==="you"?" table3d-plate--you":"")),Q=ve("div","table3d-plate__head"),nt=ve("img","table3d-plate__photo"),mt=ve("span","table3d-plate__name"),at=ve("img","table3d-plate__badge"),Rt=ve("span","table3d-plate__nice","\u{1F44D}"),te=ve("div","table3d-plate__note"),Ct=ve("span","table3d-plate__dealer","D"),$t=ve("div","table3d-plate__line"),ee=ve("strong","table3d-plate__stack"),Ot=ve("span","table3d-plate__act"),Ae=ve("div","table3d-plate__open"),ne=ve("div","table3d-plate__hand"),Se=ve("div","table3d-plate__clock"),fe=ve("i","table3d-plate__bar");nt.alt="",nt.decoding=at.decoding="async";for(let oe of[nt,at])oe.addEventListener("error",()=>{oe.hidden=!0}),oe.addEventListener("load",()=>{oe.hidden=!oe.dataset.url,b(l[O])});Q.append(nt,mt,at,Ct),$t.append(ee,Ot),Se.append(fe),N.append(Q,$t,te,Ae,ne,Se,Rt),nt.hidden=at.hidden=Rt.hidden=te.hidden=Ct.hidden=Ot.hidden=Ae.hidden=ne.hidden=Se.hidden=N.hidden=!0,O==="you"?h.append(u,N):(o.append(N),N.tabIndex=0,N.setAttribute("role","button"),N.addEventListener("click",()=>i?.(O)),N.addEventListener("keydown",oe=>{(oe.key==="Enter"||oe.key===" ")&&(oe.preventDefault(),i?.(O))})),l[O]={box:N,name:mt,photo:nt,badge:at,nice:Rt,note:te,head:null,dealer:Ct,stack:ee,act:Ot,open:Ae,hand:ne,track:Se,bar:fe,user:null,seen:!1,x:0,y:0,size:null}}let m=(O,N)=>{let Q=ve("button","table3d-button");return Q.type="button",Q.setAttribute("aria-label",N),Q.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+O+'"/></svg>',Q},x=ve("div","table3d-tools"),g=m("M4 9v6h4l5 4V5L8 9H4Zm12-1a5 5 0 0 1 0 8m2.5-10.5a9 9 0 0 1 0 13",r.sound),p=m("M4 12a8 8 0 1 0 2.5-5.8M4 4v4.5h4.5",r.camera),y={sound:!0};try{y.sound=localStorage.getItem("poker:table3d:sound")!=="off"}catch{}g.setAttribute("aria-pressed",String(y.sound)),g.addEventListener("click",()=>{y.sound=!y.sound,g.setAttribute("aria-pressed",String(y.sound));try{localStorage.setItem("poker:table3d:sound",y.sound?"on":"off")}catch{}e?.(y.sound)}),p.hidden=!0,p.addEventListener("click",()=>n?.()),x.append(p,g),o.append(x),s.append(o);let w=(O,N)=>{O.textContent!==N&&(O.textContent=N)},b=O=>{O.size=null},E=(O,N)=>O.size?.[0]?O.size:O.size=[N.offsetWidth,N.offsetHeight],M=O=>{let N=!!O.user&&(O.seen||O===l.you);O.box.hidden===N&&(O.box.hidden=!N,b(O))},_=(O,N,Q="")=>{w(O.act,N||""),O.act.hidden=!N,O.act.dataset.kind=Q,b(O)},v=O=>{for(let N of vi)O&&l[N].user&&(w(l[N].stack,a.format(O[N]||0)),b(l[N]))},R=O=>{c.hidden=!(O>0),O>0&&w(c,r.pot+" "+a.format(O))},A=O=>{for(let N of vi)l[N].box.classList.toggle("is-turn",N===O),N!==O&&(l[N].track.hidden=!0)},P=O=>{for(let N of vi)l[N].dealer.hidden=N!==O},F=O=>{let N=ve("span","table3d-card"+("HD".includes(O[1])?" is-red":""));return N.append(ve("b","",O[0]==="T"?"10":O[0]),ve("i","",mv[O[1]]||"")),N},D=null,G=(O=D)=>{if(D=O,u.hidden=!O||!l.you.open.hidden,u.hidden)return;w(d,O.name||"");let N=O.cards.join();u.dataset.cards!==N&&(u.dataset.cards=N,f.replaceChildren(...O.cards.map(F)))},Y=(O,N,Q)=>{let nt=l[O];nt.open.replaceChildren(...(N||[]).map(F)),nt.open.hidden=!N,w(nt.hand,Q?.name||""),nt.hand.hidden=!Q?.name,N&&_(nt,""),b(nt),O==="you"&&G()},W=(O,N,Q="")=>{O.dataset.url!==(N||"")&&(O.dataset.url=N||"",O.hidden=!0,N?O.src=N:O.removeAttribute("src")),O.title=O.alt=Q},z=new Map,U=(O,N=()=>!1)=>{for(let[Q,nt]of z)!N(nt.chair,nt.user)&&(O.some(mt=>mt.id===Q)||nt.to&&performance.now()-nt.since<3e3)||(nt.node.remove(),z.delete(Q));for(let Q of O){if(z.has(Q.id))continue;let nt=ve("div","table3d-bubble"+(Q.chair==="you"?" table3d-bubble--you":"")),mt=ve("b","table3d-bubble__who",l[Q.chair].name.textContent);nt.setAttribute("role","status"),nt.append(mt,ve("span","table3d-bubble__emoji",Q.emoji),ve("span","table3d-bubble__text",Q.text+(Q.to?" \u2192 "+Q.to:""))),mt.hidden=!0,Q.chair==="you"?h.prepend(nt):o.append(nt),z.set(Q.id,{node:nt,who:mt,chair:Q.chair,user:Q.user,to:Q.to,since:performance.now(),size:null,far:null})}},V=(O,N,Q)=>{if(!z.size)return;let nt=[],mt={right:h.offsetLeft+h.offsetWidth,top:h.offsetTop};for(let at of z.values()){let Rt=l[at.chair];if(at.chair==="you")continue;if(!Rt.user||!Rt.head){at.node.hidden=!0;continue}let te=Rt.box.hidden,[Ct,$t,ee]=Rt.head,Ot=!ee||Ct<0||Ct>O,Ae=te&&Ot?Ct<O/2?"left":"right":"";at.node.dataset.side!==Ae&&(at.node.dataset.side=Ae,at.size=null),(at.far!==te||at.node.hidden)&&(at.far=te,at.node.hidden=!1,at.who.hidden=!te,at.size=null);let[ne,Se]=E(at,at.node),fe=te?[0,0]:E(Rt,Rt.box),oe=te?Ot?Ct<O/2?0:O:Ct:Rt.x,Me=te?ee?$t:N*.4:Rt.y-fe[1]/2-Se/2-5;!te&&Me-Se/2<Q-30&&(Me=Rt.y+fe[1]/2+Se/2+5,oe+=(oe<O/2?1:-1)*(ne/2+48)),oe=Math.min(O-ne/2-8,Math.max(ne/2+8,oe)),Me=Math.min(N*.56,Math.max(Q-30+Se/2,Me)),Me+Se/2>mt.top-4&&oe-ne/2<mt.right+6&&(oe=mt.right+8+ne/2);for(let Ye=0;Ye<6;Ye+=1){let Ne=nt.find(Ue=>Math.abs(Ue.x-oe)<(Ue.w+ne)/2+4&&Math.abs(Ue.y-Me)<(Ue.h+Se)/2+4);if(!Ne)break;Me=Ne.y+(Ne.h+Se)/2+5}nt.push({x:oe,y:Me,w:ne,h:Se}),at.node.style.transform="translate("+Math.round(oe)+"px,"+Math.round(Me)+"px) translate(-50%,-50%)"}},j=O=>{_(l[O],""),Y(O,null,null),l[O].box.classList.remove("is-folded","is-winner")},ct=()=>vi.forEach(j),ut=O=>l[O].box.classList.add("is-folded");return{buttons:y,free(O){p.hidden=!O},show(O){o.hidden=!O},seats(O){vi.forEach((N,Q)=>{l[N].box.dataset.seatNo=O[Q]||""})},people(O,N){for(let Q of vi){let nt=l[Q],mt=O[Q]?N(O[Q]):null;nt.user!==(O[Q]||null)&&(j(Q),nt.box.classList.remove("is-turn"),nt.track.hidden=nt.dealer.hidden=!0),nt.user=O[Q]||null;let at=[nt.name.textContent,nt.photo.dataset.url,nt.badge.dataset.url,nt.note.textContent].join("|");w(nt.name,Q==="you"?r.you:mt?.name||""),W(nt.photo,mt&&!mt.isBot?mt.avatar:null),W(nt.badge,mt?.badge?"/img/supporter/supporter-"+mt.badge.tier+"-small.svg":null,mt?.badge?.label),w(nt.note,mt?.note||""),nt.note.hidden=!mt?.note,M(nt),at!==[nt.name.textContent,nt.photo.dataset.url,nt.badge.dataset.url,nt.note.textContent].join("|")&&b(nt)}},away(O,N){let Q=l[O];Q.user===N&&(Q.user=null,Q.box.classList.remove("is-turn","is-folded","is-winner"),M(Q))},state(O){ct(),v(O.stacks),P(O.button),O.folded.forEach(N=>N&&ut(N)),A(O.actor);for(let[N,Q]of Object.entries(O.shown))Y(N,Q,null);R(O.pot)},hand(O){ct(),P(O.button),v(O.stacks),A(null),R(0)},turn:A,best:O=>G(O),bubbles:U,arrange:V,head(O,N,Q,nt){l[O].head=[N,Q,nt]},offers(O){for(let N of vi)l[N].nice.hidden=!O.includes(N)},street(){A(null);for(let O of vi)!l[O].box.classList.contains("is-folded")&&l[O].act.dataset.kind!=="allin"&&_(l[O],"")},stacks:v,reveal:Y,event(O){if(O.stacks&&v(O.stacks),O.pot!==void 0&&R(O.pot),O.type==="blind"&&_(l[O.who],r.blind+" "+a.format(O.amount)),O.type!=="action")return;A(null);let N=O.amount>0?" "+a.format(O.amount):"";_(l[O.who],(O.allIn?r.allIn:r[O.action])+N,O.allIn?"allin":O.action.toLowerCase()),O.action==="FOLD"&&ut(O.who)},award(O,N){A(null);for(let Q of N)l[Q].box.classList.add("is-winner"),_(l[Q],"+"+a.format(O[Q]||0),"win")},clock(O,N){let Q=O&&N(O.userId),nt=Q&&l[Q];if(!nt||!(O.totalMs>0)){for(let mt of vi)l[mt].track.hidden=!0;return}nt.track.hidden=!1,nt.track.classList.toggle("is-short",O.leftMs<5e3),nt.bar.style.transform="scaleX("+Math.max(0,Math.min(1,O.leftMs/O.totalMs)).toFixed(3)+")"},plate(O,N,Q,nt){let mt=l[O];if(O==="you"||(mt.seen!==nt&&(mt.seen=nt,M(mt)),!nt||!mt.user))return;let at=Math.round(N),Rt=Math.round(Q);at===mt.x&&Rt===mt.y||(mt.x=at,mt.y=Rt,mt.box.style.transform="translate("+at+"px,"+Rt+"px) translate(-50%,-50%)")},size(O){let N=l[O];return N.box.hidden?[0,0]:E(N,N.box)},close(){o.remove()}}}var gv={PREFLOP:"FLOP",FLOP:"TURN",TURN:"RIVER"},Qf=new Set(["PREFLOP","FLOP","TURN","RIVER"]);function qe(s){return!!s&&typeof s=="object"&&!Array.isArray(s)}function Fr(s,t){return Object.prototype.hasOwnProperty.call(s,t)}function Ur(s,t){return s.length===t.length&&s.every((e,n)=>e===t[n])}function Oc(s,t,e){return Object.keys(s).length===e.length&&e.every(n=>Fr(s,n)&&s[n]===t[n])}function Ni(s){return typeof s=="number"?s:typeof s=="string"&&s.trim()?Number(s):NaN}function Uu(s){return Object.fromEntries(Object.entries(s).filter(([,t])=>t===null||["string","number","boolean"].includes(typeof t)))}function Bc(s){if(!qe(s))return null;let t={};return typeof s.handle=="string"&&(t.handle=s.handle),typeof s.displayName=="string"&&(t.displayName=s.displayName),qe(s.avatar)&&(t.avatar=Uu(s.avatar)),typeof s.supporterBadge=="string"&&(t.supporterBadge=s.supporterBadge),t}function _v(s){return s.map(t=>({userId:t.userId,seatNo:t.seatNo,status:t.status,isBot:t.isBot,profile:Bc(t.profile),botProfile:t.botProfile}))}function tp(s){let t={};for(let[e,n]of Object.entries(s))t[e]=Array.isArray(n)?n.slice():null;return t}function np(s){return{handId:s.handId,phase:s.phase,button:s.button,seats:_v(s.seats),stacks:{...s.stacks},bets:{...s.bets},pot:s.pot,board:s.board.slice(),hole:tp(s.hole),shown:tp(s.shown),folded:s.folded.slice(),actor:s.actor}}function xv(s){return{...np(s),tableId:s.tableId,stateVersion:s.stateVersion,viewerId:s.viewerId,dealerSeatNo:s.dealerSeatNo,potTotal:s.potTotal,turn:{...s.turn},lastActions:{...s.lastActions},showdown:s.showdown?{...s.showdown,winners:s.showdown.winners.slice(),potsAwarded:s.showdown.potsAwarded.map(t=>({amount:t.amount,winners:t.winners.slice(),eligibleUserIds:t.eligibleUserIds.slice()})),...s.showdown.revealedShowdownParticipants?{revealedShowdownParticipants:s.showdown.revealedShowdownParticipants.map(t=>({userId:t.userId,holeCards:t.holeCards.slice()}))}:{}}:null,handSettlement:s.handSettlement?{...s.handSettlement,...s.handSettlement.uncalledReturn?{uncalledReturn:{...s.handSettlement.uncalledReturn}}:{},payouts:qe(s.handSettlement.payouts)?{...s.handSettlement.payouts}:s.handSettlement.payouts}:null}}function yv(s){if(!qe(s)||!qe(s.public)||!qe(s.public.hand))return null;let t=s.public,e=t.hand,n=typeof s.table?.tableId=="string"?s.table.tableId:"",i=Number.isInteger(s.stateVersion)?s.stateVersion:0,r=typeof s.you?.userId=="string"&&s.you.userId?s.you.userId:null,a=typeof e.handId=="string"&&e.handId?e.handId:null,o=typeof e.status=="string"&&e.status?e.status.trim().toUpperCase():null,l=Number.isInteger(e.dealerSeatNo)?e.dealerSeatNo:null,c=Array.isArray(t.board?.cards)?t.board.cards.filter(U=>typeof U=="string"):[],h=[],u=new Set,d=U=>qe(s.tournament)&&U!==r&&!(Ni(t.stacks?.[U])>0)&&!(qe(t.betThisRoundByUserId)&&Fr(t.betThisRoundByUserId,U));for(let U of Array.isArray(t.seats)?t.seats:[])!qe(U)||typeof U.userId!="string"||!U.userId||!Number.isInteger(U.seatNo)||u.has(U.userId)||d(U.userId)||(u.add(U.userId),h.push({userId:U.userId,seatNo:U.seatNo,status:typeof U.status=="string"&&U.status?U.status.trim().toUpperCase():"ACTIVE",isBot:U.isBot===!0,profile:Bc(U.profile),botProfile:typeof U.botProfile=="string"&&U.botProfile?U.botProfile:null}));h.sort((U,V)=>U.seatNo-V.seatNo||U.userId.localeCompare(V.userId));let f=qe(t.stacks)?t.stacks:{},m=qe(t.betThisRoundByUserId)?t.betThisRoundByUserId:{},x={},g={},p=new Set,y=[],w=0;for(let U of h){let V=U.userId,j=Ni(f[V]);x[V]=Number.isFinite(j)&&j>=0?j:0,Fr(m,V)&&U.status!=="WAITING_NEXT_HAND"&&U.status!=="OUT_OF_CHIPS"&&p.add(V),U.status==="FOLDED"&&y.push(V);let ct=o!=="SETTLED"&&Fr(m,V)?Ni(m[V]):0;g[V]=Number.isFinite(ct)&&ct>=0?ct:0,w+=g[V]}let b=o==="SETTLED"?0:Math.max(0,...Object.values(m).map(Ni).filter(Number.isFinite)),E=Ni(t.pot?.total),M=Number.isFinite(E)&&E>=0?E:0,_=!a||o==="SETTLED"?0:M-w,v=(l!==null?h.find(U=>U.seatNo===l)?.userId:null)??null,R=qe(t.turn)?t.turn:{},A={userId:typeof R.userId=="string"&&R.userId?R.userId:null,startedAt:Number.isFinite(R.startedAt)?R.startedAt:null,deadlineAt:Number.isFinite(R.deadlineAt)?R.deadlineAt:null},P={};if(qe(t.lastBettingRoundActionByUserId))for(let[U,V]of Object.entries(t.lastBettingRoundActionByUserId))typeof V=="string"&&V&&(P[U]=V);let F=null,D={};if(qe(t.showdown)){let U=t.showdown,V=typeof U.reason=="string"?U.reason:null;if(F={handId:typeof U.handId=="string"?U.handId:null,reason:V,potAwardedTotal:Number.isFinite(Ni(U.potAwardedTotal))?Ni(U.potAwardedTotal):0,winners:Array.isArray(U.winners)?U.winners.filter(j=>typeof j=="string"):[],potsAwarded:Array.isArray(U.potsAwarded)?U.potsAwarded.filter(qe).map(j=>({amount:Number.isFinite(Ni(j.amount))?Ni(j.amount):0,winners:Array.isArray(j.winners)?j.winners.filter(ct=>typeof ct=="string"):[],eligibleUserIds:Array.isArray(j.eligibleUserIds)?j.eligibleUserIds.filter(ct=>typeof ct=="string"):[]})):[]},V!=="all_folded"&&Array.isArray(U.revealedShowdownParticipants)){let j=[];for(let ct of U.revealedShowdownParticipants){if(!qe(ct)||typeof ct.userId!="string"||!Array.isArray(ct.holeCards))continue;let ut=ct.holeCards.filter(O=>typeof O=="string");ut.length===2&&(j.push({userId:ct.userId,holeCards:ut}),D[ct.userId]=ut.slice())}j.length&&(F.revealedShowdownParticipants=j)}}let G=null;if(qe(t.handSettlement)){let U=t.handSettlement;G={handId:typeof U.handId=="string"?U.handId:null,settledAt:typeof U.settledAt=="string"?U.settledAt:null,payouts:qe(U.payouts)?Uu(U.payouts):null,...qe(U.uncalledReturn)?{uncalledReturn:Uu(U.uncalledReturn)}:{}}}let Y=Array.isArray(s.private?.holeCards)?s.private.holeCards.filter(U=>typeof U=="string"):[],W=r&&p.has(r)&&Y.length===2?Y.slice():[],z={};for(let U of h)p.has(U.userId)&&U.status!=="FOLDED"&&(z[U.userId]=U.userId===r&&W.length===2?W.slice():null);return{tableId:n,stateVersion:i,viewerId:r,handId:a,phase:o,dealerSeatNo:l,button:v,seats:h,stacks:x,bets:g,pot:_,potTotal:M,board:c,hole:z,shown:D,folded:y,actor:A.userId,turn:A,lastActions:P,showdown:F,handSettlement:G,_dealtIn:p,_viewerCards:W,_topBet:b}}function ep(s,t,e,n,i,r,a){let o=t.showdown?.reason==="all_folded"?{extra:!0}:{};for(let[u,d,f]of[["FLOP",3,0],["TURN",4,3],["RIVER",5,4]])s.board.length<d&&t.board.length>=d&&a.push({type:"street",street:u,cards:t.board.slice(f,d),board:t.board.slice(0,d),pot:e,...o});if(t.showdown?.reason!=="all_folded"){let u={},d={};for(let[f,m]of Object.entries(t.shown)){u[f]=m.slice();try{d[f]=r(m.slice(),t.board.slice())}catch{d[f]=null}}a.push({type:"showdown",hands:u,best:d})}for(let u of i.pots){if(u.kind!=="return")continue;let d=u.recipients[0].userId;n[d]=(n[d]??0)+u.amount,a.push({type:"refund",who:d,amount:u.amount})}let l=[],c={};for(let u of i.pots){if(u.kind==="return")continue;let d=u.recipients.map(x=>x.userId),f={};for(let x of u.recipients)f[x.userId]=x.amount,c[x.userId]=(c[x.userId]||0)+x.amount,n[x.userId]=(n[x.userId]??0)+x.amount;let m=l[l.length-1];if(m&&Ur(m.winners,d)){m.amount+=u.amount;for(let x of d)m.shares[x]+=f[x]}else l.push({amount:u.amount,winners:d,shares:f})}let h=t.showdown?.winners?.length?t.showdown.winners.filter(u=>Fr(c,u)):Object.keys(c);a.push({type:"award",pots:l,winners:h,amounts:c,stacks:{...n}}),a.push({type:"end",handId:t.handId,stacks:{...n}})}function vv(s,t){if(s.handId!==null&&s.phase!=="SETTLED"||t.phase!=="PREFLOP"||t.board.length>0||Object.keys(t.lastActions).length>0)return null;let e=t.seats.filter(p=>t._dealtIn.has(p.userId)),n=e.findIndex(p=>p.userId===t.button);if(n===-1||e.length<2)return null;let i=e.map((p,y)=>e[(n+1+y)%e.length].userId),[r,a]=i.length===2?[t.button,i[0]]:[i[0],i[1]],o=t.bets[r]??0,l=t.bets[a]??0;if(o<=0||l<=0||t.potTotal!==o+l||t.seats.some(p=>p.userId!==r&&p.userId!==a&&t.bets[p.userId]!==0))return null;let c=[],h=new Map(s.seats.map(p=>[p.userId,p])),u=new Map(t.seats.map(p=>[p.userId,p])),d={...s.stacks},f={};for(let p of s.seats)if(!u.has(p.userId)){let y=d[p.userId]??0;delete d[p.userId],c.push({type:"leave",who:p.userId,amount:y,stacks:{...d}})}let m=p=>t.stacks[p]+(p===r?o:p===a?l:0);for(let p of t.seats)if(f[p.userId]=0,!h.has(p.userId)){let y=m(p.userId);d[p.userId]=y,c.push({type:"join",who:p.userId,seatNo:p.seatNo,isBot:p.isBot,profile:Bc(p.profile),amount:y,stacks:{...d}})}for(let p of t.seats){if(!h.has(p.userId))continue;let y=m(p.userId),w=d[p.userId]??0;if(y<w)return null;y>w&&(d[p.userId]=y,c.push({type:"rebuy",who:p.userId,amount:y-w,stacks:{...d}}))}c.push({type:"hand",handId:t.handId,button:t.button,order:i.slice(),stacks:{...d}});let x=0;for(let[p,y]of[[r,o],[a,l]])d[p]-=y,f[p]+=y,x+=y,c.push({type:"blind",who:p,amount:y,bets:{...f},stacks:{...d},pot:x});let g=t.viewerId&&t._dealtIn.has(t.viewerId)&&t._viewerCards.length===2?t._viewerCards.slice():null;if(c.push({type:"deal",order:i.slice(),you:g}),t.turn.userId){if(!t._dealtIn.has(t.turn.userId)||t.stacks[t.turn.userId]<=0)return null;c.push({type:"turn",who:t.turn.userId,startedAt:t.turn.startedAt,deadlineAt:t.turn.deadlineAt})}else if(i.length!==2||t.stacks[r]>0&&t.stacks[a]>0)return null;return c}function Mv(s,t,e,n){if(t.dealerSeatNo!==s.dealerSeatNo)return null;let i=new Map(s.seats.map(v=>[v.userId,v])),r=new Map(t.seats.map(v=>[v.userId,v])),a={...s.stacks},o={...s.bets},l=[],c=s.turn.userId,h=!1,u=!1;for(let v of s.seats)if(!r.has(v.userId))if(!s._dealtIn.has(v.userId)||v.status==="FOLDED"){let R=a[v.userId]??0;delete a[v.userId],delete o[v.userId],l.push({type:"leave",who:v.userId,amount:R,stacks:{...a}})}else if(v.userId===c&&Qf.has(s.phase)&&!h)h=!0;else if(Qf.has(s.phase)&&c){u=!0;let R=a[v.userId]??0;l.push({type:"action",who:v.userId,action:"FOLD",allIn:!1,amount:0,bets:{...o},stacks:{...a},pot:s.potTotal}),delete a[v.userId],delete o[v.userId],l.push({type:"leave",who:v.userId,amount:R,stacks:{...a}})}else return null;for(let v of t.seats)if(!i.has(v.userId)){if(t._dealtIn.has(v.userId))return null;a[v.userId]=t.stacks[v.userId],o[v.userId]=0,l.push({type:"join",who:v.userId,seatNo:v.seatNo,isBot:v.isBot,profile:Bc(v.profile),amount:t.stacks[v.userId],stacks:{...a}})}if(s.phase==="SETTLED"){if(t.phase!=="SETTLED"||t.potTotal!==s.potTotal||!Ur(s.board,t.board))return null;for(let v of t.seats)if(i.has(v.userId)){if(t.stacks[v.userId]<a[v.userId])return null;if(t.stacks[v.userId]>a[v.userId]){let R=t.stacks[v.userId]-a[v.userId];a[v.userId]=t.stacks[v.userId],l.push({type:"rebuy",who:v.userId,amount:R,stacks:{...a}})}}return l}let d={};if(t.phase==="SETTLED")for(let[v,R]of Object.entries(e.byUserId))d[v]=R.reduce((A,P)=>A+P.amount,0);let f=h||t.phase!==s.phase||!Ur(s.board,t.board)||t.potTotal!==s.potTotal;for(let v of t.seats){if(!i.has(v.userId))continue;let R=v.userId,A=v.status==="FOLDED"==(i.get(R).status==="FOLDED"),P=t.phase!==s.phase||t.bets[R]===o[R]&&t.lastActions[R]===s.lastActions[R],F=t.stacks[R]===a[R]+(d[R]||0);if(R===c){(!F||!A||!P)&&(f=!0);continue}if(!F||!A||!P)return null}if(!f)return t.turn.userId!==s.turn.userId?null:(t.turn.userId&&(u||t.turn.startedAt!==s.turn.startedAt||t.turn.deadlineAt!==s.turn.deadlineAt)&&l.push({type:"turn",who:t.turn.userId,startedAt:t.turn.startedAt,deadlineAt:t.turn.deadlineAt}),l);if(s.turn.userId===null)return s.phase!=="PREFLOP"||t.phase!=="SETTLED"||s._dealtIn.size!==2||t.board.length!==5||e.totalAmount!==s.potTotal?null:(ep(s,t,s.potTotal,a,e,n,l),l);if(!c||!s._dealtIn.has(c))return null;let m=s._topBet,x=s.bets[c]??0,g=t.phase==="SETTLED"?e.totalAmount-s.potTotal:a[c]-(h?a[c]:t.stacks[c]);if(g<0||g>a[c]||!h&&t.stacks[c]!==a[c]-g+(d[c]||0)||h&&(g!==0||(d[c]||0)!==0))return null;let p=h||r.get(c)?.status==="FOLDED",y;if(g===0)if(p){if(i.get(c).status==="FOLDED")return null;y="FOLD"}else{if(m!==x)return null;y="CHECK"}else{if(p)return null;let v=x+g;if(m===0)y="BET";else if(v<=m){if(v<m&&a[c]-g>0)return null;y="CALL"}else y="RAISE"}let w=s.potTotal+g;if(a[c]-=g,o[c]+=g,l.push({type:"action",who:c,action:y,allIn:g>0&&a[c]===0,amount:g,bets:{...o},stacks:{...a},pot:w}),h){let v=a[c];delete a[c],delete o[c],l.push({type:"leave",who:c,amount:v,stacks:{...a}})}let b=Math.max(m,x+g),E=s.seats.map(v=>v.userId).filter(v=>s._dealtIn.has(v)&&i.get(v).status!=="FOLDED"&&!(v===c&&y==="FOLD")&&(a[v]??0)>0),M=()=>{if(E.length===0)return!0;let v=R=>R===c?x+g:s.bets[R]??0;return E.some(R=>v(R)!==b)?!1:E.length===1||b>0||E.every(R=>R===c||s.lastActions[R]!=null)};if(t.phase==="SETTLED")return w!==e.totalAmount||t.showdown?.reason!=="all_folded"&&(!M()||s.phase!=="RIVER"&&E.length>1)?null:(ep(s,t,w,a,e,n,l),l);if(t.phase===s.phase)return!Ur(s.board,t.board)||t.potTotal!==w||!t.turn.userId||t.turn.userId===c?null:(l.push({type:"turn",who:t.turn.userId,startedAt:t.turn.startedAt,deadlineAt:t.turn.deadlineAt}),l);if(Object.keys(t.lastActions).length>0)return null;let _=s.board.length+(t.phase==="FLOP"?3:1);return t.phase!==gv[s.phase]||!M()||!t.turn.userId||t.potTotal!==w||t.board.length!==_||!Ur(s.board,t.board.slice(0,s.board.length))?null:(l.push({type:"street",street:t.phase,cards:t.board.slice(s.board.length),board:t.board.slice(),pot:w}),l.push({type:"turn",who:t.turn.userId,startedAt:t.turn.startedAt,deadlineAt:t.turn.deadlineAt}),l)}function bv(s,t,e){let{handId:n,phase:i,button:r,pot:a,actor:o}=s,l=new Map(s.seats.map(p=>[p.userId,p.seatNo])),c={...s.stacks},h={...s.bets},u=s.board.slice(),d=new Set(s.folded),f=()=>{for(let p of Object.keys(h))a+=h[p],h[p]=0},m=()=>a+Object.values(h).reduce((p,y)=>p+y,0);for(let p of e){if(p.type==="leave"){if(!l.has(p.who)||p.amount!==c[p.who])return!1;a+=h[p.who]||0,r===p.who&&(r=null),l.delete(p.who),delete c[p.who],delete h[p.who],d.delete(p.who)}else if(p.type==="join"){if(l.has(p.who))return!1;l.set(p.who,p.seatNo),c[p.who]=p.amount,h[p.who]=0}else if(p.type==="rebuy")c[p.who]+=p.amount;else if(p.type==="hand"){n=p.handId,i="PREFLOP",r=p.button,o=null,d.clear(),u=[],a=0;for(let w of Object.keys(h))h[w]=0}else if(p.type==="blind")c[p.who]-=p.amount,h[p.who]=(h[p.who]||0)+p.amount;else if(p.type==="turn")o=p.who;else if(p.type==="action")o=null,p.action==="FOLD"?d.add(p.who):p.amount>0&&(c[p.who]-=p.amount,h[p.who]=(h[p.who]||0)+p.amount);else if(p.type==="street")o=null,i=p.street,f(),u=u.concat(p.cards);else if(p.type==="showdown")o=null;else if(p.type==="refund")f(),c[p.who]+=p.amount,a-=p.amount;else if(p.type==="award"){o=null,f();for(let w of p.pots){for(let[b,E]of Object.entries(w.shares))c[b]+=E;a-=w.amount}}else if(p.type==="end"){i="SETTLED",o=null,a=0;for(let w of Object.keys(h))h[w]=0}let y=[...l.keys()];if(p.stacks&&!Oc(p.stacks,c,y)||p.bets&&!Oc(p.bets,h,y)||Fr(p,"pot")&&p.pot!==m())return!1}let x=t.seats.map(p=>p.userId),g=new Set(t.folded);return l.size===t.seats.length&&t.seats.every(p=>l.get(p.userId)===p.seatNo)&&n===t.handId&&i===t.phase&&r===t.button&&o===t.actor&&a===t.pot&&Ur(u,t.board)&&Oc(c,t.stacks,x)&&Oc(h,t.bets,x)&&d.size===g.size&&[...d].every(p=>g.has(p))}function ip({settlement:s,bestHand:t=()=>null}){let e=null,n=(r,a)=>(e=r,[{type:"sync",why:a,view:np(r)}]);function i(r,a={}){let o=yv(r);if(!o)return[];if(!e)return n(o,"first");if(a?.initial===!0)return n(o,"initial");if(o.tableId!==e.tableId||o.viewerId!==e.viewerId)return n(o,"table");if(o.stateVersion<e.stateVersion)return[];let l=new Map(e.seats.map(u=>[u.userId,u.seatNo]));if(o.seats.some(u=>l.has(u.userId)&&l.get(u.userId)!==u.seatNo))return n(o,"seat");let c=null;if(o.phase==="SETTLED"){try{c=s({showdown:o.showdown,handSettlement:o.handSettlement})}catch{c=null}if(!c||c.valid!==!0||c.handId!==o.handId)return n(o,"settlement")}let h=o.handId!==e.handId?vv(e,o):Mv(e,o,c,t);return h?bv(e,o,h)?(e=o,h):n(o,"mismatch"):n(o,"gap")}return{push:i,view:()=>e?xv(e):null}}var ss=["you","p1","p2","p3","p4","p5"],sp=new Set(["grandma","red","nadia","wiera"]),wv=new Set(["join","leave","rebuy"]),Sv=12,Ev=1.5,Tv=20,Av=s=>String(s).toUpperCase().replace(/^10/,"T"),ei=s=>Array.isArray(s)?s.map(Av):null,kc=class{constructor(t){this.o=t,this.queue=[],this.playing=null,this.frames=0,this.at={},this.guests=new Map,this.absent=new Map,this.fetched=new Set,this.opened=!1,this.opening=!1,this.asleep=!1,this.closed=!1,this.hurry=null,this.failures=0,this.actor=null,this.presents=[],this.seen=null,this.now=t.now||(()=>performance.now()/1e3),this.rest()}rest(){this.calm=new Promise(t=>{this.calmed=t})}attach(t){this.tools=t,this.feed=ip({settlement:t.settlement,bestHand:(e,n)=>{let i=t.bestHand?.(e,n);return i?{...i,cards:ei(i.cards)||[]}:null}})}frame({payload:t,initial:e}={}){if(this.closed||!this.feed)return;let n=this.feed.push(t,{initial:e}),i=t?.table?.maxSeats??t?.maxSeats;if(Number.isInteger(i)&&i>1&&(this.size=i),this.cup=!!t?.tournament,!this.opened){this.open();return}if(this.asleep||!n.length||this.hurry!==null)return;if(n[0].type==="sync"){this.jump();return}this.frames+=1;let r=this.now();for(let a of n)this.queue.push({e:a,at:r,frame:this.frames});this.waited()>Sv?this.jump():this.run()}visible(t){this.asleep!==!t&&(this.asleep=!t,this.o.stage.paused=!t,t&&this.opened&&this.jump())}waited(){let t=this.queue.find(e=>e.frame!==this.playing?.frame);return t?this.now()-t.at:0}behind(){if(this.hurry!==null)return 99;let t=this.waited();return t>Ev&&this.mine(this.feed.view()?.actor)?Math.max(t,4.5):t}mine(t){return!!t&&t===this.at.you}chair(t){return ss.find(e=>this.at[e]===t)||null}tick(t){if(!(this.closed||!this.opened)){if(this.hurry!==null){this.hurry+=t,this.quiet=this.o.stage.busy()?0:this.quiet+1,this.quiet>1?this.calmed():this.hurry>Tv&&this.fail(new Error("The scene does not come to rest"));return}this.o.stage.director.lag=this.waited(),this.fill(),this.company(),this.o.plates.clock(this.tools.turnClock?.()||null,e=>e===this.actor?this.chair(e):null)}}chairAt(t){let e=this.size||6;return ss[((t-this.seatNo)%e+e)%e]}places(t){let e=t.seats.find(i=>i.userId===t.viewerId);if(!e)throw new Error("The player has no seat");this.seatNo=e.seatNo;let n={};for(let i of t.seats){let r=this.chairAt(i.seatNo);if(!r||n[r])throw new Error("A table of this size cannot be shown");n[r]=i.userId}return n}pick(t,e){let n=t?this.tools.seat?.(t):null;if(n?.isBot===!1){let a=[...this.o.crew].sort(),o=7;for(let l of t)o=o*31+l.charCodeAt(0)>>>0;return a.map((l,c)=>a[(o+c)%a.length]).find(l=>!e.has(l))||null}let i=n?.gender,r=this.o.crew.filter(a=>!e.has(a));return r.find(a=>i==="female"?sp.has(a):i==="male"?!sp.has(a):!0)||r[0]||null}next(t){let e=this.absent.values().next().value;return!e&&this.cup?null:this.pick(e,t)}suits(t,e){if(this.tools.seat?.(t)?.isBot!==!1||this.fetched.has(t))return!0;let n=this.o.stage.foyer.loaded;return n.delete(e),this.pick(t,n)===e}async open(){if(this.opening||this.closed)return;let t=this.feed.view();if(!t?.seats.some(i=>i.userId===t.viewerId))return;this.opening=!0;let{stage:e,plates:n}=this.o;try{let i=this.places(t),r={dealer:"vegas"},a=l=>this.tools.seat?.(i[l])?.isBot===!1;for(let l of ss.slice(1).filter(c=>i[c]).sort((c,h)=>a(h)-a(c))){let c=this.pick(i[l],new Set(this.guests.values()));this.guests.set(i[l],c),r[l]=c}this.at={...i};let o=this.size||6;if(n.seats(ss.map((l,c)=>c<o?(this.seatNo-1+c)%o+1:null)),await e.start(r,{next:l=>this.next(l),look:this.o.look?.(this.tools.theme?.())||null,breathe:this.o.breathe}),this.closed)return;this.opened=!0,e.director.trouble=l=>{this.o.onTrouble?.(l),this.jump()},this.sync(),e.frame(.001),e.play(),n.show(!0),this.o.onReady?.()}catch(i){this.fail(i)}}fill(){let{foyer:t,director:e}=this.o.stage;if(!this.absent.size||!t.waiting)return;let[n,i]=this.absent.entries().next().value,r=t.waiting;if(!this.suits(i,r)){this.fetched.add(i),t.other();return}this.absent.delete(n),this.guests.set(i,r),t.sat(r),e.late(n,r).catch(()=>this.jump())}company(t=!1){let e=this.now();if(!this.tools.social||!t&&e-(this.asked??-1)<.14)return;this.asked=e;let n=this.tools.social(),{stage:i,plates:r}=this.o,{director:a}=i;if(!n)return;r.bubbles(n.bubbles.map(h=>({id:h.id,chair:this.chair(h.who),user:h.who,emoji:h.emoji,text:h.text,to:h.to&&this.tools.seat?.(h.to)?.name||""})).filter(h=>h.chair),(h,u)=>this.at[h]!==u||this.tools.seat?.(u)?.blocked===!0),r.offers(n.offers.map(h=>this.chair(h)));let o=h=>Math.max(0,...h.map(u=>u.seq)),l=this.seen,c=this.hurry===null&&this.waited()<4;if(this.seen={gesture:Math.max(l?.gesture||0,o(n.gestures)),move:Math.max(l?.move||0,o(n.moves))},l&&c){for(let h of n.gestures){let u=h.seq>l.gesture&&this.chair(h.who);u&&a.react(u,h.key).catch(d=>this.o.onTrouble?.(d))}for(let h of n.moves)h.seq>l.move&&this.presents.push(h);this.deliver()}if(!(!t&&e-(this.looked??-1)<1)){this.looked=e,r.people(this.at,h=>this.tools.seat?.(h));for(let h of ss){let u=this.at[h];u&&(this.heading===u||this.presents.some(d=>d.to===u))||a.going?.[h]||a.keepGifts(h,(u&&n.gifts[u]?n.gifts[u]:[]).map(d=>d.key))}}}async deliver(){if(!this.delivering){this.delivering=!0;try{for(;this.presents.length&&!this.closed&&this.hurry===null;){let t=this.presents.shift(),e=this.chair(t.from),n=this.chair(t.to);!e||!n||this.presents.length>2||this.tools.seat?.(t.from)?.blocked||(this.heading=t.to,await this.o.stage.director.give(e,n,t.key))}}catch(t){this.o.onTrouble?.(t),this.jump()}finally{this.delivering=!1,this.heading=null}}}tap(t){let e=this.at[t];e&&!this.closed&&this.tools.pick?.(e)}gone(t){this.fetched.delete(t);let e=this.guests.get(t);return this.guests.delete(t),e||null}async run(){if(!this.running){for(this.running=!0;this.queue.length&&!this.closed;){let t=this.playing=this.queue.shift();try{if(t.e.type==="sync"){if(await this.calm,this.closed)break;this.sync()}else await Promise.race([this.play(t.e),this.calm]);t.e.type==="end"&&(this.failures=0),this.hurry===null&&this.rest()}catch(e){if(this.failures+=1,this.o.onTrouble?.(e),this.failures>2){this.fail(e);break}this.jump()}}this.playing=null,this.running=!1,this.idle()}}idle(){let{stage:t}=this.o;t.yourTurn=!this.queue.length&&this.mine(this.actor),t.waiting=performance.now()}jump(){this.closed||!this.opened||this.hurry!==null||(this.queue.length=0,this.presents.length=0,this.queue.push({e:{type:"sync"},at:this.now(),frame:-1}),this.o.stage.yourTurn=!1,this.hurry=0,this.quiet=0,this.run())}sync(){let{stage:t,plates:e}=this.o,{director:n,foyer:i}=t,r=this.feed.view();this.hurry=null,this.rest();let a=this.places(r);for(let u of ss.slice(1)){if(a[u]===this.at[u]&&(n.people[u]||this.absent.has(u)))continue;let d=n.people[u],f=this.at[u],m=f&&(f!==a[u]||!d)?this.gone(f):null;m&&!d&&i.out(m),this.absent.delete(u);let x=d&&a[u]!==f;x&&n.empty(u),a[u]&&!n.people[u]&&this.absent.set(u,a[u]),x&&i.out(d.guest)}for(let u of ss)a[u]?this.at[u]=a[u]:delete this.at[u];let o=(u,d=f=>f)=>Object.fromEntries(Object.entries(u||{}).map(([f,m])=>[this.chair(f),d(m,f)]).filter(([f,m])=>f&&m!==void 0)),l=o(r.hole,(u,d)=>this.mine(d)?ei(u)||void 0:!0),c=this.stacks(r.stacks),h=o(r.shown,ei);this.unit(r.stacks,r.bets,r.pot),this.actor=r.actor,n.jump({stacks:c,bets:o(r.bets),pot:r.pot,board:ei(r.board),hole:l,shown:h,folded:r.folded.map(u=>this.chair(u)).filter(Boolean),actor:this.chair(r.actor)}),t.cut?.(),e.people(this.at,u=>this.tools.seat?.(u)),e.state({stacks:c,button:this.chair(r.button),folded:r.folded.map(u=>this.chair(u)),actor:this.chair(r.actor),shown:h,pot:r.pot+Object.values(r.bets).reduce((u,d)=>u+d,0)}),this.hand=l.you||null,this.best(ei(r.board)),this.company(!0),r.phase==="SETTLED"&&this.o.onResult?.(),this.idle()}best(t){let e=null;try{e=this.hand&&t?.length&&this.tools.bestHand?.(this.hand,t)||null}catch{}let n=ei(e?.cards)||[];this.o.stage.shine?.best(n),this.o.plates.best(n.length?{name:e.name,cards:n}:null)}stacks(t){return Object.fromEntries(ss.map(e=>[e,this.at[e]&&t?.[this.at[e]]||0]))}unit(...t){let e=t.flatMap(i=>typeof i=="number"?[i]:Object.values(i||{})).reduce((i,r)=>i+r,0),n=1;for(;e/n>3e4;)n*=10;this.o.stage.chips.unit=n}async play(t){let{stage:e,plates:n}=this.o,{director:i,foyer:r}=e,a=t.who?this.chair(t.who):null;e.waiting=performance.now(),t.type!=="turn"&&(e.yourTurn=!1,wv.has(t.type)||(this.actor=null));let o={...t,who:a};switch(t.stacks&&(o.stacks=this.stacks(t.stacks)),t.type){case"leave":{let l=this.gone(t.who),c=t.who;this.absent.delete(a),delete this.at[a],l&&r.leaving(l),await i.play({...o,up:()=>{this.at[a]||n.away(a,c)}});return}case"join":{let l=this.chairAt(t.seatNo),c=r.waiting&&this.suits(t.who,r.waiting)?r.waiting:null;if(!l||this.at[l])throw new Error("No chair for a newcomer");this.at[l]=t.who,c?(this.guests.set(t.who,c),r.sat(c)):this.absent.set(l,t.who),n.people(this.at,h=>this.tools.seat?.(h)),n.stacks(this.stacks(t.stacks)),await i.play({...o,who:l,guest:c});return}case"hand":r.again(),this.hand=null,this.best(null),this.unit(t.stacks),n.hand({button:this.chair(t.button),stacks:o.stacks}),await i.play({type:"hand",handNo:2,stacks:o.stacks});return;case"deal":this.hand=ei(t.you),await i.play({type:"deal",you:ei(t.you),order:t.order.map(l=>this.chair(l)).filter(l=>l&&(l!=="you"||t.you))});return;case"turn":this.actor=t.who,n.turn(a),!this.queue.length&&a==="you"&&(e.yourTurn=!0),await i.play({type:"turn",who:a}),a!=="you"&&i.people[a]&&i.play({type:"think",who:a,ms:1600}).catch(()=>{});return;case"street":if(t.extra)return;n.street(),await i.play({type:"street",street:t.street,cards:ei(t.cards)}),this.best(ei(t.board));return;case"showdown":{let l={},c={};for(let[h,u]of Object.entries(t.hands)){let d=this.chair(h);d&&(l[d]=ei(u),c[d]=t.best[h])}n.turn(null),await i.play({type:"showdown",hands:l,best:c,shown:h=>n.reveal(h,l[h],c[h])});return}case"award":{let l=t.pots.map(u=>({amount:u.amount,winners:u.winners.map(d=>this.chair(d)).filter(Boolean),shares:this.stacks(u.shares)})),c=this.stacks(t.amounts),h=t.winners.map(u=>this.chair(u)).filter(Boolean);n.award(c,h),h[0]&&i.celebrate({who:h[0]}),await i.play({type:"award",pots:l,winners:h,stacks:o.stacks}),n.stacks(o.stacks),this.o.onResult?.();return}default:if(!a&&t.who)return;n.event(o),t.action==="FOLD"&&a==="you"&&(this.hand=null,this.best(null)),await i.play(o)}}fail(t){this.closed||(this.close(),this.o.onFail?.(t))}close(){this.closed=!0,this.queue.length=0,this.calmed()}};function Rv({canvas:s,layer:t,base:e="/poker/table3d/",lang:n="en",crew:i=[],onReady:r,onResult:a,onFail:o,onTrouble:l}){Vu(e+"assets/"),document.querySelector('link[href$="table3d/table3d.css"]')||document.head.append(Object.assign(document.createElement("link"),{rel:"stylesheet",href:e+"table3d.css"}));let c=jf(t,{lang:n,onSound:y=>{d.sound.on!==y&&d.sound.toggle()},onCamera:()=>d.home(),onTap:y=>h.tap(y)}),h=null,u=!1,d=$f({canvas:s,live:!0,plates:c,free:y=>c.free(y),behind:()=>h?.behind()||0,everyFrame:y=>h?.tick(y),failed:y=>m(y)}),f=()=>{u||(u=!0,h.close(),s.removeEventListener("webglcontextlost",x),document.removeEventListener("pointerdown",g,!0),c.close(),d.close())},m=y=>{u||(f(),o?.(y))},x=y=>{y.preventDefault(),m(new Error("The picture was lost"))},g=()=>{document.removeEventListener("pointerdown",g,!0),d.sound.start().catch(()=>{})},p=(y="classic")=>{let w=y==="classic-casino"?"classic":y;return{table:w,room:w}};return h=new kc({stage:d,plates:c,crew:i.filter(y=>y!=="vegas"),look:p,breathe:()=>new Promise(y=>{setTimeout(y,0)}),onReady:r,onResult:a,onFail:m,onTrouble:l}),c.buttons.sound||d.sound.toggle(),s.addEventListener("webglcontextlost",x),document.addEventListener("pointerdown",g,!0),{attach:y=>h.attach(y),frame:y=>{try{h.frame(y)}catch(w){m(w)}},link:()=>{},visible:y=>h.visible(!!y),resize:()=>d.resize(),close:f,stage:d,live:h}}window.PokerTable3DScene={open:Rv};})();
