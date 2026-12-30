/*! three.js 0.188.0, MIT License, Copyright (c) 2010-2026 three.js authors */
(()=>{var l0="assets/",c0=s=>{l0=s},Up="?v=86cd0039d9dc",ys=s=>l0+s+Up;var Q0=0,qh=1,td=2;var Is=1,ed=2,Pr=3,vi=0,pn=1,Ie=2,Ps=0,Lr=1,Xa=2,Yh=3,Zh=4,nd=5;var Ls=100,id=101,sd=102,rd=103,ad=104,od=200,ld=201,cd=202,hd=203,$h=204,Jh=205,ud=206,dd=207,fd=208,pd=209,md=210,gd=211,xd=212,_d=213,yd=214,Qo=0,tl=1,el=2,hr=3,nl=4,il=5,sl=6,rl=7,Pl=0,vd=1,Md=2,Mi=0,Kh=1,jh=2,Qh=3,tu=4,qa=5,eu=6,nu=7,Fh="attached",bd="detached",iu=300,Fi=301,ns=302,Ds=303,Ya=304,di=1e3,Gn=1001,Zi=1002,ze=1003,Ll=1004;var su=1005;var je=1006,wd=1007;var Oi=1008;var Pn=1009,ru=1010,au=1011,Dr=1012,Dl=1013,ii=1014,bn=1015,mn=1016,Nl=1017,Ul=1018,Ns=1020,ou=35902,lu=35899,cu=1021,hu=1022,Ln=1023,fi=1026,bi=1027,Fl=1028,Ol=1029,is=1030,Bl=1031;var zl=1033,Za=33776,$a=33777,Ja=33778,Ka=33779,kl=35840,Hl=35841,Vl=35842,Gl=35843,Wl=36196,Xl=37492,ql=37496,Yl=37488,Zl=37489,ja=37490,$l=37491,Jl=37808,Kl=37809,jl=37810,Ql=37811,tc=37812,ec=37813,nc=37814,ic=37815,sc=37816,rc=37817,ac=37818,oc=37819,lc=37820,cc=37821,hc=36492,uc=36494,dc=36495,fc=36283,pc=36284,Qa=36285,mc=36286;var Ma=2300,al=2301,Ko=2302,Oh=2303,Bh=2400,zh=2401,kh=2402;var Sd=3200;var to=0,Ed=1,zn="",ln="srgb",ba="srgb-linear",wa="linear",Ce="srgb";var jo=7680;var Td=519,Ad=512,Rd=513,Cd=514,uu=515,Id=516,Pd=517,du=518,fu=519,pu=35044;var mu="300 es",Wn=2e3,ur=2001;function Fp(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}var Op={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(Op.Float16Array=Float16Array);function Bp(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}function dr(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function Ld(){let s=dr("canvas");return s.style.display="block",s}var h0={},fr=null;function Sa(...s){let t="THREE."+s.shift();fr?fr("log",t,...s):console.log(t,...s)}function Dd(s){let t=s[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=s[1];e&&e.isStackTrace?s[0]+=" "+e.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function Ft(...s){s=Dd(s);let t="THREE."+s.shift();if(fr)fr("warn",t,...s);else{let e=s[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...s)}}function Wt(...s){s=Dd(s);let t="THREE."+s.shift();if(fr)fr("error",t,...s);else{let e=s[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...s)}}function ui(...s){let t=s.join(" ");t in h0||(h0[t]=!0,Ft(...s))}function Nd(s,t,e){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var Ud={[Qo]:Qo,[el]:sl,[nl]:nl,[hr]:il,[tl]:tl,[sl]:el,[rl]:rl,[il]:hr},pi=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let i=n[t];if(i!==void 0){let r=i.indexOf(e);r!==-1&&i.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let i=n.slice(0);for(let r=0,a=i.length;r<a;r++)i[r].call(this,t);t.target=null}}},yn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],u0=1234567,xa=Math.PI/180,Es=180/Math.PI;function Bi(){let s=crypto.getRandomValues(new Int32Array(1))[0],t=crypto.getRandomValues(new Int32Array(1))[0],e=crypto.getRandomValues(new Int32Array(1))[0],n=crypto.getRandomValues(new Int32Array(1))[0];return(yn[s&255]+yn[s>>8&255]+yn[s>>16&255]+yn[s>>24&255]+"-"+yn[t&255]+yn[t>>8&255]+"-"+yn[t>>16&15|64]+yn[t>>24&255]+"-"+yn[e&63|128]+yn[e>>8&255]+"-"+yn[e>>16&255]+yn[e>>24&255]+yn[n&255]+yn[n>>8&255]+yn[n>>16&255]+yn[n>>24&255]).toLowerCase()}function ee(s,t,e){return Math.max(t,Math.min(e,s))}function gu(s,t){return(s%t+t)%t}function zp(s,t,e,n,i){return n+(s-t)*(i-n)/(e-t)}function kp(s,t,e){return s!==t?(e-s)/(t-s):0}function _a(s,t,e){return(1-e)*s+e*t}function Hp(s,t,e,n){return _a(s,t,1-Math.exp(-e*n))}function Vp(s,t=1){return t-Math.abs(gu(s,t*2)-t)}function Gp(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*(3-2*s))}function Wp(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*s*(s*(s*6-15)+10))}function Xp(s,t){return s+Math.floor(Math.random()*(t-s+1))}function qp(s,t){return s+Math.random()*(t-s)}function Yp(s){return s*(.5-Math.random())}function Zp(s){s!==void 0&&(u0=s);let t=u0+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function $p(s){return s*xa}function Jp(s){return s*Es}function Kp(s){return s>0&&Number.isInteger(s)&&2**Math.round(Math.log2(s))===s}function jp(s){return Math.pow(2,Math.ceil(Math.log2(s)))}function eo(s){return Math.pow(2,Math.floor(Math.log2(s)))}function Qp(s,t,e,n,i){let r=Math.cos,a=Math.sin,o=r(e/2),l=a(e/2),c=r((t+n)/2),h=a((t+n)/2),u=r((t-n)/2),d=a((t-n)/2),f=r((n-t)/2),p=a((n-t)/2);switch(i){case"XYX":s.set(o*h,l*u,l*d,o*c);break;case"YZY":s.set(l*d,o*h,l*u,o*c);break;case"ZXZ":s.set(l*u,l*d,o*h,o*c);break;case"XZX":s.set(o*h,l*p,l*f,o*c);break;case"YXY":s.set(l*f,o*h,l*p,o*c);break;case"ZYZ":s.set(l*p,l*f,o*h,o*c);break;default:Ft("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function gc(s){switch(s.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function xu(s,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return s;let e=gc(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(s/e,-1)}function _u(s,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return s;let e=gc(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(s*e)}var De={DEG2RAD:xa,RAD2DEG:Es,generateUUID:Bi,clamp:ee,euclideanModulo:gu,mapLinear:zp,inverseLerp:kp,lerp:_a,damp:Hp,pingpong:Vp,smoothstep:Gp,smootherstep:Wp,randInt:Xp,randFloat:qp,randFloatSpread:Yp,seededRandom:Zp,degToRad:$p,radToDeg:Jp,isPowerOfTwo:Kp,ceilPowerOfTwo:jp,floorPowerOfTwo:eo,setQuaternionFromProperEuler:Qp,normalize:_u,denormalize:xu},Su=class Su{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=ee(this.x,t.x,e.x),this.y=ee(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=ee(this.x,t,e),this.y=ee(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ee(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(ee(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),i=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*i+t.x,this.y=r*i+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Su.prototype.isVector2=!0;var gt=Su,ve=class{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,r,a,o){let l=n[i+0],c=n[i+1],h=n[i+2],u=n[i+3],d=r[a+0],f=r[a+1],p=r[a+2],x=r[a+3];if(u!==x||l!==d||c!==f||h!==p){let g=l*d+c*f+h*p+u*x;g<0&&(d=-d,f=-f,p=-p,x=-x,g=-g);let m=1-o;if(g<.9995){let y=Math.acos(g),S=Math.sin(y);m=Math.sin(m*y)/S,o=Math.sin(o*y)/S,l=l*m+d*o,c=c*m+f*o,h=h*m+p*o,u=u*m+x*o}else{l=l*m+d*o,c=c*m+f*o,h=h*m+p*o,u=u*m+x*o;let y=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=y,c*=y,h*=y,u*=y}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,i,r,a){let o=n[i],l=n[i+1],c=n[i+2],h=n[i+3],u=r[a],d=r[a+1],f=r[a+2],p=r[a+3];return t[e]=o*p+h*u+l*f-c*d,t[e+1]=l*p+h*d+c*u-o*f,t[e+2]=c*p+h*f+o*d-l*u,t[e+3]=h*p-o*u-l*d-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,i=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(i/2),u=o(r/2),d=l(n/2),f=l(i/2),p=l(r/2);switch(a){case"XYZ":this._x=d*h*u+c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u-d*f*p;break;case"YXZ":this._x=d*h*u+c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u+d*f*p;break;case"ZXY":this._x=d*h*u-c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u-d*f*p;break;case"ZYX":this._x=d*h*u-c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u+d*f*p;break;case"YZX":this._x=d*h*u+c*f*p,this._y=c*f*u+d*h*p,this._z=c*h*p-d*f*u,this._w=c*h*u-d*f*p;break;case"XZY":this._x=d*h*u-c*f*p,this._y=c*f*u-d*h*p,this._z=c*h*p+d*f*u,this._w=c*h*u+d*f*p;break;default:Ft("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],i=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],d=n+o+u;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(a-i)*f}else if(n>o&&n>u){let f=2*Math.sqrt(1+n-o-u);this._w=(h-l)/f,this._x=.25*f,this._y=(i+a)/f,this._z=(r+c)/f}else if(o>u){let f=2*Math.sqrt(1+o-n-u);this._w=(r-c)/f,this._x=(i+a)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+u-n-o);this._w=(a-i)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(ee(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,i=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+i*c-r*l,this._y=i*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-i*o,this._w=a*h-n*o-i*l-r*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,i=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(n=-n,i=-i,r=-r,a=-a,o=-o);let l=1-e;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+n*e,this._y=this._y*l+i*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+i*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Eu=class Eu{constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(d0.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(d0.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*i,this.y=r[1]*e+r[4]*n+r[7]*i,this.z=r[2]*e+r[5]*n+r[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*i+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*i+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*i+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,i=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*i-o*n),h=2*(o*e-r*i),u=2*(r*n-a*e);return this.x=e+l*c+a*u-o*h,this.y=n+l*h+o*c-r*u,this.z=i+l*u+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i,this.y=r[1]*e+r[5]*n+r[9]*i,this.z=r[2]*e+r[6]*n+r[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=ee(this.x,t.x,e.x),this.y=ee(this.y,t.y,e.y),this.z=ee(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=ee(this.x,t,e),this.y=ee(this.y,t,e),this.z=ee(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ee(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,i=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=i*l-r*o,this.y=r*a-n*l,this.z=n*o-i*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return oh.copy(this).projectOnVector(t),this.sub(oh)}reflect(t){return this.sub(oh.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(ee(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Eu.prototype.isVector3=!0;var L=Eu,oh=new L,d0=new ve,Tu=class Tu{constructor(t,e,n,i,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c)}set(t,e,n,i,r,a,o,l,c){let h=this.elements;return h[0]=t,h[1]=i,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],f=n[5],p=n[8],x=i[0],g=i[3],m=i[6],y=i[1],S=i[4],b=i[7],E=i[2],M=i[5],_=i[8];return r[0]=a*x+o*y+l*E,r[3]=a*g+o*S+l*M,r[6]=a*m+o*b+l*_,r[1]=c*x+h*y+u*E,r[4]=c*g+h*S+u*M,r[7]=c*m+h*b+u*_,r[2]=d*x+f*y+p*E,r[5]=d*g+f*S+p*M,r[8]=d*m+f*b+p*_,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+i*r*c-i*a*l}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*a-o*c,d=o*l-h*r,f=c*r-a*l,p=e*u+n*d+i*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/p;return t[0]=u*x,t[1]=(i*c-h*n)*x,t[2]=(o*n-i*a)*x,t[3]=d*x,t[4]=(h*e-i*l)*x,t[5]=(i*r-o*e)*x,t[6]=f*x,t[7]=(n*l-c*e)*x,t[8]=(a*e-n*r)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-i*c,i*l,-i*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return ui("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(lh.makeScale(t,e)),this}rotate(t){return ui("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(lh.makeRotation(-t)),this}translate(t,e){return ui("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(lh.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}};Tu.prototype.isMatrix3=!0;var $t=Tu,lh=new $t,f0=new $t().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),p0=new $t().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function tm(){let s={enabled:!0,workingColorSpace:ba,spaces:{},convert:function(i,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Ce&&(i.r=Ui(i.r),i.g=Ui(i.g),i.b=Ui(i.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Ce&&(i.r=cr(i.r),i.g=cr(i.g),i.b=cr(i.b))),i},workingToColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},colorSpaceToWorking:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===zn?wa:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,a){return i.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[ba]:{primaries:t,whitePoint:n,transfer:wa,toXYZ:f0,fromXYZ:p0,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:ln},outputColorSpaceConfig:{drawingBufferColorSpace:ln}},[ln]:{primaries:t,whitePoint:n,transfer:Ce,toXYZ:f0,fromXYZ:p0,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:ln}}}),s}var ge=tm();function Ui(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function cr(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}var Ws,ol=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Ws===void 0&&(Ws=dr("canvas")),Ws.width=t.width,Ws.height=t.height;let i=Ws.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),n=Ws}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=dr("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let i=n.getImageData(0,0,t.width,t.height),r=i.data;for(let a=0;a<r.length;a++)r[a]=Ui(r[a]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Ui(e[n]/255)*255):e[n]=Ui(e[n]);return{data:e,width:t.width,height:t.height}}else return Ft("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},em=0,pr=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:em++}),this.uuid=Bi(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?r.push(ch(i[a].image)):r.push(ch(i[a]))}else r=ch(i);n.url=r}return e||(t.images[this.uuid]=n),n}};function ch(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?ol.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(Ft("Texture: Unable to serialize Texture."),{})}var nm=0,hh=new L,cn=class s extends pi{constructor(t=s.DEFAULT_IMAGE,e=s.DEFAULT_MAPPING,n=Gn,i=Gn,r=je,a=Oi,o=Ln,l=Pn,c=s.DEFAULT_ANISOTROPY,h=zn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:nm++}),this.uuid=Bi(),this.name="",this.source=new pr(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new gt(0,0),this.repeat=new gt(1,1),this.center=new gt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new $t,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(hh).x}get height(){return this.source.getSize(hh).y}get depth(){return this.source.getSize(hh).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){Ft(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){Ft(`Texture.setValues(): property '${e}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==iu)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case di:t.x=t.x-Math.floor(t.x);break;case Gn:t.x=t.x<0?0:1;break;case Zi:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case di:t.y=t.y-Math.floor(t.y);break;case Gn:t.y=t.y<0?0:1;break;case Zi:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};cn.DEFAULT_IMAGE=null;cn.DEFAULT_MAPPING=iu;cn.DEFAULT_ANISOTROPY=1;var Au=class Au{constructor(t=0,e=0,n=0,i=1){this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*i+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*i+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*i+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*i+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){let e=ee(t.w,-1,1);this.w=2*Math.acos(e);let n=Math.sqrt(1-e*e);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/n,this.y=t.y/n,this.z=t.z/n),this}setAxisAngleFromRotationMatrix(t){let e,n,i,r,l=t.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],p=l[9],x=l[2],g=l[6],m=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-x)<.01&&Math.abs(p-g)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+x)<.1&&Math.abs(p+g)<.1&&Math.abs(c+f+m-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let S=(c+1)/2,b=(f+1)/2,E=(m+1)/2,M=(h+d)/4,_=(u+x)/4,v=(p+g)/4;return S>b&&S>E?S<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(S),i=M/n,r=_/n):b>E?b<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(b),n=M/i,r=v/i):E<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(E),n=_/r,i=v/r),this.set(n,i,r,e),this}let y=Math.sqrt((g-p)*(g-p)+(u-x)*(u-x)+(d-h)*(d-h));return Math.abs(y)<.001&&(y=1),this.x=(g-p)/y,this.y=(u-x)/y,this.z=(d-h)/y,this.w=Math.acos((c+f+m-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=ee(this.x,t.x,e.x),this.y=ee(this.y,t.y,e.y),this.z=ee(this.z,t.z,e.z),this.w=ee(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=ee(this.x,t,e),this.y=ee(this.y,t,e),this.z=ee(this.z,t,e),this.w=ee(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ee(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Au.prototype.isVector4=!0;var ne=Au,ll=class extends pi{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:je,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new ne(0,0,t,e),this.scissorTest=!1,this.viewport=new ne(0,0,t,e),this.textures=[];let i=n.count;for(let r=0;r<i;r++)this.textures[r]=new cn({width:t,height:e,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:je,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let r=0,a=this.textures.length;r<a;r++){let o=this.textures[r],l=o.images?o.images[0]:o.image;l.width=t,l.height=e,l.depth=n,o.isData3DTexture!==!0&&(o.isArrayTexture=l.depth>1)}let i=this._depthTexture;this.textures.length===0&&i!==null&&i.renderTarget===this&&(i.image.width=t,i.image.height=e,i.image.depth=n),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let i=Object.assign({},t.textures[e].image);this.textures[e].source=new pr(i)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},dn=class extends ll{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Ea=class extends cn{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=ze,this.minFilter=ze,this.wrapR=Gn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var cl=class extends cn{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=ze,this.minFilter=ze,this.wrapR=Gn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var Il=class Il{constructor(t,e,n,i,r,a,o,l,c,h,u,d,f,p,x,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,l,c,h,u,d,f,p,x,g)}set(t,e,n,i,r,a,o,l,c,h,u,d,f,p,x,g){let m=this.elements;return m[0]=t,m[4]=e,m[8]=n,m[12]=i,m[1]=r,m[5]=a,m[9]=o,m[13]=l,m[2]=c,m[6]=h,m[10]=u,m[14]=d,m[3]=f,m[7]=p,m[11]=x,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Il().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,i=1/Xs.setFromMatrixColumn(t,0).length(),r=1/Xs.setFromMatrixColumn(t,1).length(),a=1/Xs.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,i=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){let d=a*h,f=a*u,p=o*h,x=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=f+p*c,e[5]=d-x*c,e[9]=-o*l,e[2]=x-d*c,e[6]=p+f*c,e[10]=a*l}else if(t.order==="YXZ"){let d=l*h,f=l*u,p=c*h,x=c*u;e[0]=d+x*o,e[4]=p*o-f,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=f*o-p,e[6]=x+d*o,e[10]=a*l}else if(t.order==="ZXY"){let d=l*h,f=l*u,p=c*h,x=c*u;e[0]=d-x*o,e[4]=-a*u,e[8]=p+f*o,e[1]=f+p*o,e[5]=a*h,e[9]=x-d*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let d=a*h,f=a*u,p=o*h,x=o*u;e[0]=l*h,e[4]=p*c-f,e[8]=d*c+x,e[1]=l*u,e[5]=x*c+d,e[9]=f*c-p,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let d=a*l,f=a*c,p=o*l,x=o*c;e[0]=l*h,e[4]=x-d*u,e[8]=p*u+f,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=f*u+p,e[10]=d-x*u}else if(t.order==="XZY"){let d=a*l,f=a*c,p=o*l,x=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=d*u+x,e[5]=a*h,e[9]=f*u-p,e[2]=p*u-f,e[6]=o*h,e[10]=x*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(im,t,sm)}lookAt(t,e,n){let i=this.elements;return Un.subVectors(t,e),Un.lengthSq()===0&&(Un.z=1),Un.normalize(),Gi.crossVectors(n,Un),Gi.lengthSq()===0&&(Math.abs(n.z)===1?Un.x+=1e-4:Un.z+=1e-4,Un.normalize(),Gi.crossVectors(n,Un)),Gi.normalize(),yo.crossVectors(Un,Gi),i[0]=Gi.x,i[4]=yo.x,i[8]=Un.x,i[1]=Gi.y,i[5]=yo.y,i[9]=Un.y,i[2]=Gi.z,i[6]=yo.z,i[10]=Un.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],f=n[13],p=n[2],x=n[6],g=n[10],m=n[14],y=n[3],S=n[7],b=n[11],E=n[15],M=i[0],_=i[4],v=i[8],R=i[12],A=i[1],P=i[5],F=i[9],C=i[13],V=i[2],G=i[6],U=i[10],N=i[14],D=i[3],k=i[7],Y=i[11],it=i[15];return r[0]=a*M+o*A+l*V+c*D,r[4]=a*_+o*P+l*G+c*k,r[8]=a*v+o*F+l*U+c*Y,r[12]=a*R+o*C+l*N+c*it,r[1]=h*M+u*A+d*V+f*D,r[5]=h*_+u*P+d*G+f*k,r[9]=h*v+u*F+d*U+f*Y,r[13]=h*R+u*C+d*N+f*it,r[2]=p*M+x*A+g*V+m*D,r[6]=p*_+x*P+g*G+m*k,r[10]=p*v+x*F+g*U+m*Y,r[14]=p*R+x*C+g*N+m*it,r[3]=y*M+S*A+b*V+E*D,r[7]=y*_+S*P+b*G+E*k,r[11]=y*v+S*F+b*U+E*Y,r[15]=y*R+S*C+b*N+E*it,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],i=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],d=t[10],f=t[14],p=t[3],x=t[7],g=t[11],m=t[15],y=l*f-c*d,S=o*f-c*u,b=o*d-l*u,E=a*f-c*h,M=a*d-l*h,_=a*u-o*h;return e*(x*y-g*S+m*b)-n*(p*y-g*E+m*M)+i*(p*S-x*E+m*_)-r*(p*b-x*M+g*_)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],i=t[8],r=t[1],a=t[5],o=t[9],l=t[2],c=t[6],h=t[10];return e*(a*h-o*c)-n*(r*h-o*l)+i*(r*c-a*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],d=t[10],f=t[11],p=t[12],x=t[13],g=t[14],m=t[15],y=e*o-n*a,S=e*l-i*a,b=e*c-r*a,E=n*l-i*o,M=n*c-r*o,_=i*c-r*l,v=h*x-u*p,R=h*g-d*p,A=h*m-f*p,P=u*g-d*x,F=u*m-f*x,C=d*m-f*g,V=y*C-S*F+b*P+E*A-M*R+_*v;if(V===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let G=1/V;return t[0]=(o*C-l*F+c*P)*G,t[1]=(i*F-n*C-r*P)*G,t[2]=(x*_-g*M+m*E)*G,t[3]=(d*M-u*_-f*E)*G,t[4]=(l*A-a*C-c*R)*G,t[5]=(e*C-i*A+r*R)*G,t[6]=(g*b-p*_-m*S)*G,t[7]=(h*_-d*b+f*S)*G,t[8]=(a*F-o*A+c*v)*G,t[9]=(n*A-e*F-r*v)*G,t[10]=(p*M-x*b+m*y)*G,t[11]=(u*b-h*M-f*y)*G,t[12]=(o*R-a*P-l*v)*G,t[13]=(e*P-n*R+i*v)*G,t[14]=(x*S-p*E-g*y)*G,t[15]=(h*E-u*S+d*y)*G,this}scale(t){let e=this.elements,n=t.x,i=t.y,r=t.z;return e[0]*=n,e[4]*=i,e[8]*=r,e[1]*=n,e[5]*=i,e[9]*=r,e[2]*=n,e[6]*=i,e[10]*=r,e[3]*=n,e[7]*=i,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),i=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-i*l,c*l+i*o,0,c*o+i*l,h*o+n,h*l-i*a,0,c*l-i*o,h*l+i*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,r,a){return this.set(1,n,r,0,t,1,a,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){let i=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,u=o+o,d=r*c,f=r*h,p=r*u,x=a*h,g=a*u,m=o*u,y=l*c,S=l*h,b=l*u,E=n.x,M=n.y,_=n.z;return i[0]=(1-(x+m))*E,i[1]=(f+b)*E,i[2]=(p-S)*E,i[3]=0,i[4]=(f-b)*M,i[5]=(1-(d+m))*M,i[6]=(g+y)*M,i[7]=0,i[8]=(p+S)*_,i[9]=(g-y)*_,i[10]=(1-(d+x))*_,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){let i=this.elements;t.x=i[12],t.y=i[13],t.z=i[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let a=Xs.set(i[0],i[1],i[2]).length(),o=Xs.set(i[4],i[5],i[6]).length(),l=Xs.set(i[8],i[9],i[10]).length();r<0&&(a=-a),$n.copy(this);let c=1/a,h=1/o,u=1/l;return $n.elements[0]*=c,$n.elements[1]*=c,$n.elements[2]*=c,$n.elements[4]*=h,$n.elements[5]*=h,$n.elements[6]*=h,$n.elements[8]*=u,$n.elements[9]*=u,$n.elements[10]*=u,e.setFromRotationMatrix($n),n.x=a,n.y=o,n.z=l,this}makePerspective(t,e,n,i,r,a,o=Wn,l=!1){let c=this.elements,h=2*r/(e-t),u=2*r/(n-i),d=(e+t)/(e-t),f=(n+i)/(n-i),p,x;if(l)p=r/(a-r),x=a*r/(a-r);else if(o===Wn)p=-(a+r)/(a-r),x=-2*a*r/(a-r);else if(o===ur)p=-a/(a-r),x=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,i,r,a,o=Wn,l=!1){let c=this.elements,h=2/(e-t),u=2/(n-i),d=-(e+t)/(e-t),f=-(n+i)/(n-i),p,x;if(l)p=1/(a-r),x=a/(a-r);else if(o===Wn)p=-2/(a-r),x=-(a+r)/(a-r);else if(o===ur)p=-1/(a-r),x=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}};Il.prototype.isMatrix4=!0;var Ot=Il,Xs=new L,$n=new Ot,im=new L(0,0,0),sm=new L(1,1,1),Gi=new L,yo=new L,Un=new L,m0=new Ot,g0=new ve,Xn=class s{constructor(t=0,e=0,n=0,i=s.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let i=t.elements,r=i[0],a=i[4],o=i[8],l=i[1],c=i[5],h=i[9],u=i[2],d=i[6],f=i[10];switch(e){case"XYZ":this._y=Math.asin(ee(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-ee(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(ee(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-ee(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(ee(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-ee(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:Ft("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return m0.makeRotationFromQuaternion(t),this.setFromRotationMatrix(m0,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return g0.setFromEuler(this),this.setFromQuaternion(g0,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Xn.DEFAULT_ORDER="XYZ";var Ta=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},rm=0,x0=new L,qs=new ve,Ci=new Ot,vo=new L,aa=new L,am=new L,om=new ve,_0=new L(1,0,0),y0=new L(0,1,0),v0=new L(0,0,1),M0={type:"added"},lm={type:"removed"},Ys={type:"childadded",child:null},uh={type:"childremoved",child:null},dh=!0,fh=!0,Ge=class s extends pi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:rm++}),this.uuid=Bi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let t=new L,e=new Xn,n=new ve,i=new L(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Ot},normalMatrix:{value:new $t}}),this.matrix=new Ot,this.matrixWorld=new Ot,this.matrixAutoUpdate=dh,this.matrixWorldAutoUpdate=fh,this.matrixWorldNeedsUpdate=!1,this.layers=new Ta,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return qs.setFromAxisAngle(t,e),this.quaternion.multiply(qs),this}rotateOnWorldAxis(t,e){return qs.setFromAxisAngle(t,e),this.quaternion.premultiply(qs),this}rotateX(t){return this.rotateOnAxis(_0,t)}rotateY(t){return this.rotateOnAxis(y0,t)}rotateZ(t){return this.rotateOnAxis(v0,t)}translateOnAxis(t,e){return x0.copy(t).applyQuaternion(this.quaternion),this.position.add(x0.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(_0,t)}translateY(t){return this.translateOnAxis(y0,t)}translateZ(t){return this.translateOnAxis(v0,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Ci.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?vo.copy(t):vo.set(t,e,n);let i=this.parent;this.updateWorldMatrix(!0,!1),aa.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ci.lookAt(aa,vo,this.up):Ci.lookAt(vo,aa,this.up),this.quaternion.setFromRotationMatrix(Ci),i&&(Ci.extractRotation(i.matrixWorld),qs.setFromRotationMatrix(Ci),this.quaternion.premultiply(qs.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Wt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(M0),Ys.child=t,this.dispatchEvent(Ys),Ys.child=null):Wt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(lm),uh.child=t,this.dispatchEvent(uh),uh.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Ci.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Ci.multiply(t.parent.matrixWorld)),t.applyMatrix4(Ci),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(M0),Ys.child=t,this.dispatchEvent(Ys),Ys.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(aa,t,am),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(aa,om,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,i=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*i,r[13]+=n-r[1]*e-r[5]*n-r[9]*i,r[14]+=i-r[2]*e-r[6]*n-r[10]*i}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}return n}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,i.name=this.name,i.castShadow=this.castShadow,i.receiveShadow=this.receiveShadow,i.visible=this.visible,i.frustumCulled=this.frustumCulled,i.renderOrder=this.renderOrder,i.static=this.static,i.matrixAutoUpdate=this.matrixAutoUpdate,i.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.pivot!==null&&(i.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(i.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(i.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(i.count=this.count),this.isInstancedMesh&&(i.type="InstancedMesh",i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(i.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(o=>({...o})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(t),i.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));i.material=o}else i.material=r(t.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];i.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),d=a(t.skeletons),f=a(t.animations),p=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),p.length>0&&(n.nodes=p)}return n.object=i,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let i=t.children[n];this.add(i.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return ui('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),dh}static set DEFAULT_MATRIX_AUTO_UPDATE(t){ui('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),dh=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return ui('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),fh}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){ui('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),fh=t}};Ge.DEFAULT_UP=new L(0,1,0);var ce=class extends Ge{constructor(){super(),this.isGroup=!0,this.type="Group"}},cm={type:"move"},mr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ce,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ce,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new L,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new L),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ce,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new L,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new L,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let x of t.hand.values()){let g=e.getJointPose(x,n),m=this._getHandJoint(c,x);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,p=.005;c.inputState.pinching&&d>f+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=f-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(cm)))}return o!==null&&(o.visible=i!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new ce;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},Fd={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Jn={h:0,s:0,l:0},vs={h:0,s:0,l:0};function ph(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}var Ct=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=ln){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ge.colorSpaceToWorking(this,e),this}setRGB(t,e,n,i=ge.workingColorSpace){return this.r=t,this.g=e,this.b=n,ge.colorSpaceToWorking(this,i),this}setHSL(t,e,n,i=ge.workingColorSpace){if(t=gu(t,1),e=ee(e,0,1),n=ee(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=ph(a,r,t+1/3),this.g=ph(a,r,t),this.b=ph(a,r,t-1/3)}return ge.colorSpaceToWorking(this,i),this}setStyle(t,e=ln){function n(r){r!==void 0&&parseFloat(r)<1&&Ft("Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Ft("Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=i[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);Ft("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=ln){let n=Fd[t.toLowerCase()];return n!==void 0?this.setHex(n,e):Ft("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Ui(t.r),this.g=Ui(t.g),this.b=Ui(t.b),this}copyLinearToSRGB(t){return this.r=cr(t.r),this.g=cr(t.g),this.b=cr(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=ln){return ge.workingToColorSpace(vn.copy(this),t),Math.round(ee(vn.r*255,0,255))*65536+Math.round(ee(vn.g*255,0,255))*256+Math.round(ee(vn.b*255,0,255))}getHexString(t=ln){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ge.workingColorSpace){ge.workingToColorSpace(vn.copy(this),e);let n=vn.r,i=vn.g,r=vn.b,a=Math.max(n,i,r),o=Math.min(n,i,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(i-r)/u+(i<r?6:0);break;case i:l=(r-n)/u+2;break;case r:l=(n-i)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=ge.workingColorSpace){return ge.workingToColorSpace(vn.copy(this),e),t.r=vn.r,t.g=vn.g,t.b=vn.b,t}getStyle(t=ln){ge.workingToColorSpace(vn.copy(this),t);let e=vn.r,n=vn.g,i=vn.b;return t!==ln?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(Jn),this.setHSL(Jn.h+t,Jn.s+e,Jn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Jn),t.getHSL(vs),Jn.s===0&&(Jn.h=vs.h),vs.s===0&&(vs.h=Jn.h);let n=_a(Jn.h,vs.h,e),i=_a(Jn.s,vs.s,e),r=_a(Jn.l,vs.l,e);return this.setHSL(n,i,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,i=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*i,this.g=r[1]*e+r[4]*n+r[7]*i,this.b=r[2]*e+r[5]*n+r[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},vn=new Ct;Ct.NAMES=Fd;var $i=class extends Ge{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Xn,this.environmentIntensity=1,this.environmentRotation=new Xn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},Kn=new L,Ii=new L,mh=new L,Pi=new L,Zs=new L,$s=new L,b0=new L,gh=new L,xh=new L,_h=new L,yh=new ne,vh=new ne,Mh=new ne,gr=class s{constructor(t=new L,e=new L,n=new L){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),Kn.subVectors(t,e),i.cross(Kn);let r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(t,e,n,i,r){Kn.subVectors(i,e),Ii.subVectors(n,e),mh.subVectors(t,e);let a=Kn.dot(Kn),o=Kn.dot(Ii),l=Kn.dot(mh),c=Ii.dot(Ii),h=Ii.dot(mh),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;let d=1/u,f=(c*l-o*h)*d,p=(a*h-o*l)*d;return r.set(1-f-p,p,f)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,Pi)===null?!1:Pi.x>=0&&Pi.y>=0&&Pi.x+Pi.y<=1}static getInterpolation(t,e,n,i,r,a,o,l){return this.getBarycoord(t,e,n,i,Pi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Pi.x),l.addScaledVector(a,Pi.y),l.addScaledVector(o,Pi.z),l)}static getInterpolatedAttribute(t,e,n,i,r,a){return yh.setScalar(0),vh.setScalar(0),Mh.setScalar(0),yh.fromBufferAttribute(t,e),vh.fromBufferAttribute(t,n),Mh.fromBufferAttribute(t,i),a.setScalar(0),a.addScaledVector(yh,r.x),a.addScaledVector(vh,r.y),a.addScaledVector(Mh,r.z),a}static isFrontFacing(t,e,n,i){return Kn.subVectors(n,e),Ii.subVectors(t,e),Kn.cross(Ii).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Kn.subVectors(this.c,this.b),Ii.subVectors(this.a,this.b),Kn.cross(Ii).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return s.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return s.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,r){return s.getInterpolation(t,this.a,this.b,this.c,e,n,i,r)}containsPoint(t){return s.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return s.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,i=this.b,r=this.c,a,o;Zs.subVectors(i,n),$s.subVectors(r,n),gh.subVectors(t,n);let l=Zs.dot(gh),c=$s.dot(gh);if(l<=0&&c<=0)return e.copy(n);xh.subVectors(t,i);let h=Zs.dot(xh),u=$s.dot(xh);if(h>=0&&u<=h)return e.copy(i);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),e.copy(n).addScaledVector(Zs,a);_h.subVectors(t,r);let f=Zs.dot(_h),p=$s.dot(_h);if(p>=0&&f<=p)return e.copy(r);let x=f*c-l*p;if(x<=0&&c>=0&&p<=0)return o=c/(c-p),e.copy(n).addScaledVector($s,o);let g=h*p-f*u;if(g<=0&&u-h>=0&&f-p>=0)return b0.subVectors(r,i),o=(u-h)/(u-h+(f-p)),e.copy(i).addScaledVector(b0,o);let m=1/(g+x+d);return a=x*m,o=d*m,e.copy(n).addScaledVector(Zs,a).addScaledVector($s,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},In=class{constructor(t=new L(1/0,1/0,1/0),e=new L(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(jn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(jn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=jn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,jn):jn.fromBufferAttribute(r,a),jn.applyMatrix4(t.matrixWorld),this.expandByPoint(jn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Mo.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Mo.copy(n.boundingBox)),Mo.applyMatrix4(t.matrixWorld),this.union(Mo)}let i=t.children;for(let r=0,a=i.length;r<a;r++)this.expandByObject(i[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,jn),jn.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(oa),bo.subVectors(this.max,oa),Js.subVectors(t.a,oa),Ks.subVectors(t.b,oa),js.subVectors(t.c,oa),!bh(hm,Js,Ks,js,bo)))return!1;Wi.subVectors(Ks,Js),Xi.subVectors(js,Ks),Ms.subVectors(Js,js);let e=[0,-Wi.z,Wi.y,0,-Xi.z,Xi.y,0,-Ms.z,Ms.y,Wi.z,0,-Wi.x,Xi.z,0,-Xi.x,Ms.z,0,-Ms.x,-Wi.y,Wi.x,0,-Xi.y,Xi.x,0,-Ms.y,Ms.x,0];return bh(e,Js,Ks,js,bo)?(wo.crossVectors(Wi,Xi),e=[wo.x,wo.y,wo.z],bh(e,Js,Ks,js,bo)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,jn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(jn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Li[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Li[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Li[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Li[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Li[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Li[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Li[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Li[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Li),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Li=[new L,new L,new L,new L,new L,new L,new L,new L],jn=new L,Mo=new In,Js=new L,Ks=new L,js=new L,Wi=new L,Xi=new L,Ms=new L,oa=new L,bo=new L,wo=new L,bs=new L,hm=[1,0,0,0,1,0,0,0,1];function bh(s,t,e,n,i){for(let r=0,a=s.length-3;r<=a;r+=3){bs.fromArray(s,r);let o=i.x*Math.abs(bs.x)+i.y*Math.abs(bs.y)+i.z*Math.abs(bs.z),l=t.dot(bs),c=e.dot(bs),h=n.dot(bs);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var $e=new L,So=new gt,um=0,oe=class extends pi{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:um++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=pu,this.updateRanges=[],this.gpuType=bn,this.version=0,this._normalizationScale=t!==void 0?gc(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)So.fromBufferAttribute(this,e),So.applyMatrix3(t),this.setXY(e,So.x,So.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)$e.fromBufferAttribute(this,e),$e.applyMatrix3(t),this.setXYZ(e,$e.x,$e.y,$e.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)$e.fromBufferAttribute(this,e),$e.applyMatrix4(t),this.setXYZ(e,$e.x,$e.y,$e.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)$e.fromBufferAttribute(this,e),$e.applyNormalMatrix(t),this.setXYZ(e,$e.x,$e.y,$e.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)$e.fromBufferAttribute(this,e),$e.transformDirection(t),this.setXYZ(e,$e.x,$e.y,$e.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):xu(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):_u(t,this.array)}};var xr=class extends oe{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var _r=class extends oe{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var Kt=class extends oe{constructor(t,e,n){super(new Float32Array(t),e,n)}},dm=new In,la=new L,wh=new L,An=class{constructor(t=new L,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):dm.setFromPoints(t).getCenter(n);let i=0;for(let r=0,a=t.length;r<a;r++)i=Math.max(i,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;la.subVectors(t,this.center);let e=la.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(la,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(wh.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(la.copy(t.center).add(wh)),this.expandByPoint(la.copy(t.center).sub(wh))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},fm=0,Vn=new Ot,Sh=new Ge,Qs=new L,Fn=new In,ca=new In,ci=new L,Eo=new L,To=new L,le=class s extends pi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:fm++}),this.uuid=Bi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Fp(t)?_r:xr)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new $t().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return Vn.makeRotationFromQuaternion(t),this.applyMatrix4(Vn),this}rotateX(t){return Vn.makeRotationX(t),this.applyMatrix4(Vn),this}rotateY(t){return Vn.makeRotationY(t),this.applyMatrix4(Vn),this}rotateZ(t){return Vn.makeRotationZ(t),this.applyMatrix4(Vn),this}translate(t,e,n){return Vn.makeTranslation(t,e,n),this.applyMatrix4(Vn),this}scale(t,e,n){return Vn.makeScale(t,e,n),this.applyMatrix4(Vn),this}lookAt(t){return Sh.lookAt(t),Sh.updateMatrix(),this.applyMatrix4(Sh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Qs).negate(),this.translate(Qs.x,Qs.y,Qs.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let i=0,r=t.length;i<r;i++){let a=t[i];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Kt(n,3))}else{let n=Math.min(t.length,e.count);for(let i=0;i<n;i++){let r=t[i];e.setXYZ(i,r.x,r.y,r.z||0)}t.length>e.count&&Ft("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new In);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Wt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new L(-1/0,-1/0,-1/0),new L(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){let r=e[n];Fn.setFromBufferAttribute(r),this.morphTargetsRelative?(Eo.addVectors(this.boundingBox.min,Fn.min),To.addVectors(this.boundingBox.max,Fn.max),this.boundingBox.expandByPoint(Eo),this.boundingBox.expandByPoint(To)):(this.boundingBox.expandByPoint(Fn.min),this.boundingBox.expandByPoint(Fn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Wt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new An);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Wt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new L,1/0);return}if(t){let n=this.boundingSphere.center;if(Fn.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];ca.setFromBufferAttribute(o),this.morphTargetsRelative?(Eo.addVectors(Fn.min,ca.min),To.addVectors(Fn.max,ca.max),Fn.expandByPoint(Eo),Fn.expandByPoint(To)):(Fn.expandByPoint(ca.min),Fn.expandByPoint(ca.max))}Fn.getCenter(n);let i=0;for(let r=0,a=t.count;r<a;r++)ci.fromBufferAttribute(t,r),i=Math.max(i,n.distanceToSquared(ci));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)ci.fromBufferAttribute(o,c),l&&(Qs.fromBufferAttribute(t,c),ci.add(Qs)),i=Math.max(i,n.distanceToSquared(ci))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&Wt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Wt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,i=e.normal,r=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new oe(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(n.count);for(let R=0;R<n.count;R++)o[R]=new L,l[R]=new L;let h=new L,u=new L,d=new L,f=new gt,p=new gt,x=new gt,g=new L,m=new L;function y(R,A,P){c[R]=c[A]=c[P]=1,h.fromBufferAttribute(n,R),u.fromBufferAttribute(n,A),d.fromBufferAttribute(n,P),f.fromBufferAttribute(r,R),p.fromBufferAttribute(r,A),x.fromBufferAttribute(r,P),u.sub(h),d.sub(h),p.sub(f),x.sub(f);let F=1/(p.x*x.y-x.x*p.y);isFinite(F)&&(g.copy(u).multiplyScalar(x.y).addScaledVector(d,-p.y).multiplyScalar(F),m.copy(d).multiplyScalar(p.x).addScaledVector(u,-x.x).multiplyScalar(F),o[R].add(g),o[A].add(g),o[P].add(g),l[R].add(m),l[A].add(m),l[P].add(m))}let S=this.groups;S.length===0&&(S=[{start:0,count:t.count}]);for(let R=0,A=S.length;R<A;++R){let P=S[R],F=P.start,C=P.count;for(let V=F,G=Math.min(t.count,F+C);V<G;V+=3)y(t.getX(V+0),t.getX(V+1),t.getX(V+2))}let b=new L,E=new L,M=new L,_=new L;function v(R){M.fromBufferAttribute(i,R),_.copy(M);let A=o[R];b.copy(A),b.sub(M.multiplyScalar(M.dot(A))).normalize(),b.lengthSq()===0&&(Math.abs(_.x)<.9?b.set(1,0,0):b.set(0,1,0),b.crossVectors(_,b).normalize()),E.crossVectors(_,A);let F=E.dot(l[R])<0?-1:1;a.setXYZW(R,b.x,b.y,b.z,F)}for(let R=0,A=n.count;R<A;++R)c[R]&&v(R);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new oe(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);let i=new L,r=new L,a=new L,o=new L,l=new L,c=new L,h=new L,u=new L;if(t)for(let d=0,f=t.count;d<f;d+=3){let p=t.getX(d+0),x=t.getX(d+1),g=t.getX(d+2);i.fromBufferAttribute(e,p),r.fromBufferAttribute(e,x),a.fromBufferAttribute(e,g),h.subVectors(a,r),u.subVectors(i,r),h.cross(u),o.fromBufferAttribute(n,p),l.fromBufferAttribute(n,x),c.fromBufferAttribute(n,g),o.add(h),l.add(h),c.add(h),n.setXYZ(p,o.x,o.y,o.z),n.setXYZ(x,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let d=0,f=e.count;d<f;d+=3)i.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),a.fromBufferAttribute(e,d+2),h.subVectors(a,r),u.subVectors(i,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)ci.fromBufferAttribute(t,e),ci.normalize(),t.setXYZ(e,ci.x,ci.y,ci.z)}toNonIndexed(){function t(o,l){let c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h),f=0,p=0;for(let x=0,g=l.length;x<g;x++){o.isInterleavedBufferAttribute?f=l[x]*o.data.stride+o.offset:f=l[x]*h;for(let m=0;m<h;m++)d[p++]=c[f++]}return new oe(d,h,u)}if(this.index===null)return Ft("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new s,n=this.index.array,i=this.attributes;for(let o in i){let l=i[o],c=t(l,n);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){let d=c[h],f=t(d,n);l.push(f)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let i={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let f=c[u];h.push(f.toJSON(t.data))}h.length>0&&(i[l]=h,r=!0)}r&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let i=t.attributes;for(let c in i){let h=i[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],u=r[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Aa=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=pu,this.updateRanges=[],this.version=0,this.uuid=Bi()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let i=0,r=this.stride;i<r;i++)this.array[t+i]=e.array[n+i];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});let e=w0(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=this.array.slice(0).buffer);let n=new this.array.constructor(t.arrayBuffers[e]),i=new this.constructor(n,this.stride);return i.setUsage(this.usage),i}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});let e=w0(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:e,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function w0(s){return s.buffer._uuid===void 0&&(s.buffer._uuid=Bi()),s.byteOffset===0&&s.byteLength===s.buffer.byteLength?s.buffer._uuid:s.buffer._uuid+":"+s.byteOffset+":"+s.byteLength}var Tn=new L,yr=class s{constructor(t,e,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=i,this._normalizationScale=t!==void 0?gc(t.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)Tn.fromBufferAttribute(this,e),Tn.applyMatrix4(t),this.setXYZ(e,Tn.x,Tn.y,Tn.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Tn.fromBufferAttribute(this,e),Tn.applyNormalMatrix(t),this.setXYZ(e,Tn.x,Tn.y,Tn.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Tn.fromBufferAttribute(this,e),Tn.transformDirection(t),this.setXYZ(e,Tn.x,Tn.y,Tn.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=this._denormalize(e)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=this._denormalize(e)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=this._denormalize(e)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=this._denormalize(e)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i),r=this._normalize(r)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this.data.array[t+3]=r,this}clone(t){if(t===void 0){Sa("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[i+r])}return new oe(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new s(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){Sa("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[i+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):xu(t,this.data.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):_u(t,this.data.array)}},Eh=new L,pm=new L,mm=new $t,Qn=class{constructor(t=new L(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let i=Eh.subVectors(n,e).cross(pm.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let i=t.delta(Eh),r=this.normal.dot(i);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(i,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||mm.getNormalMatrix(t),i=this.coplanarPoint(Eh).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},gm=0,ti=class extends pi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:gm++}),this.uuid=Bi(),this.name="",this.type="Material",this.blending=Lr,this.side=vi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=$h,this.blendDst=Jh,this.blendEquation=Ls,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ct(0,0,0),this.blendAlpha=0,this.depthFunc=hr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Td,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=jo,this.stencilZFail=jo,this.stencilZPass=jo,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){Ft(`Material: parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){Ft(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector2&&n&&n.isVector2||i&&i.isEuler&&n&&n.isEuler||i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=i(t.textures),a=i(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Ct().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new Qn().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new gt().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new gt().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let i=e.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},vr=class extends ti{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Ct(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},tr,ha=new L,er=new L,nr=new L,ir=new gt,ua=new gt,Od=new Ot,Ao=new L,da=new L,Ro=new L,S0=new gt,Th=new gt,E0=new gt,Ra=class extends Ge{constructor(t=new vr){if(super(),this.isSprite=!0,this.type="Sprite",tr===void 0){tr=new le;let e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Aa(e,5);tr.setIndex([0,1,2,0,2,3]),tr.setAttribute("position",new yr(n,3,0,!1)),tr.setAttribute("uv",new yr(n,2,3,!1))}this.geometry=tr,this.material=t,this.center=new gt(.5,.5),this.count=1}intersectsFrustum(t){return t.intersectsSprite(this)}raycast(t,e){t.camera===null&&Wt('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),er.setFromMatrixScale(this.matrixWorld),Od.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),nr.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&er.multiplyScalar(-nr.z);let n=this.material.rotation,i,r;n!==0&&(r=Math.cos(n),i=Math.sin(n));let a=this.center;Co(Ao.set(-.5,-.5,0),nr,a,er,i,r),Co(da.set(.5,-.5,0),nr,a,er,i,r),Co(Ro.set(.5,.5,0),nr,a,er,i,r),S0.set(0,0),Th.set(1,0),E0.set(1,1);let o=t.ray.intersectTriangle(Ao,da,Ro,!1,ha);if(o===null&&(Co(da.set(-.5,.5,0),nr,a,er,i,r),Th.set(0,1),o=t.ray.intersectTriangle(Ao,Ro,da,!1,ha),o===null))return;let l=t.ray.origin.distanceTo(ha);l<t.near||l>t.far||e.push({distance:l,point:ha.clone(),uv:gr.getInterpolation(ha,Ao,da,Ro,S0,Th,E0,new gt),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this.count=t.count,this}toJSON(t){let e=super.toJSON(t);return e.object.center=this.center.toArray(),e.object.count=this.count,e}};function Co(s,t,e,n,i,r){ir.subVectors(s,e).addScalar(.5).multiply(n),i!==void 0?(ua.x=r*ir.x-i*ir.y,ua.y=i*ir.x+r*ir.y):ua.copy(ir),s.copy(t),s.x+=ua.x,s.y+=ua.y,s.applyMatrix4(Od)}var Di=new L,Ah=new L,Io=new L,Po=new L,Mr=class{constructor(t=new L,e=new L(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Di)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Di.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Di.copy(this.origin).addScaledVector(this.direction,e),Di.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){Ah.copy(t).add(e).multiplyScalar(.5),Io.copy(e).sub(t).normalize(),Po.copy(this.origin).sub(Ah);let r=t.distanceTo(e)*.5,a=-this.direction.dot(Io),o=Po.dot(this.direction),l=-Po.dot(Io),c=Po.lengthSq(),h=Math.abs(1-a*a),u,d,f,p;if(h>0)if(u=a*l-o,d=a*o-l,p=r*h,u>=0)if(d>=-p)if(d<=p){let x=1/h;u*=x,d*=x,f=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;else d<=-p?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c):d<=p?(u=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(Ah).addScaledVector(Io,d),f}intersectSphere(t,e){if(t.radius<0)return null;Di.subVectors(t.center,this.origin);let n=Di.dot(this.direction),i=Di.dot(Di)-n*n,r=t.radius*t.radius;if(i>r)return null;let a=Math.sqrt(r-i),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(t.min.x-d.x)*c,i=(t.max.x-d.x)*c):(n=(t.max.x-d.x)*c,i=(t.min.x-d.x)*c),h>=0?(r=(t.min.y-d.y)*h,a=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,a=(t.min.y-d.y)*h),n>a||r>i||((r>n||isNaN(n))&&(n=r),(a<i||isNaN(i))&&(i=a),u>=0?(o=(t.min.z-d.z)*u,l=(t.max.z-d.z)*u):(o=(t.max.z-d.z)*u,l=(t.min.z-d.z)*u),n>l||o>i)||((o>n||n!==n)&&(n=o),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,Di)!==null}intersectTriangle(t,e,n,i,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,u=t.x-a.x,d=t.y-a.y,f=t.z-a.z,p=e.x-a.x,x=e.y-a.y,g=e.z-a.z,m=n.x-a.x,y=n.y-a.y,S=n.z-a.z,b=Math.abs(l),E=Math.abs(c),M=Math.abs(h),_,v,R,A,P,F,C,V,G,U,N,D;if(b>=E&&b>=M?(R=l,F=u,G=p,D=m,l>=0?(_=c,v=h,A=d,P=f,C=x,V=g,U=y,N=S):(_=h,v=c,A=f,P=d,C=g,V=x,U=S,N=y)):E>=M?(R=c,F=d,G=x,D=y,c>=0?(_=h,v=l,A=f,P=u,C=g,V=p,U=S,N=m):(_=l,v=h,A=u,P=f,C=p,V=g,U=m,N=S)):(R=h,F=f,G=g,D=S,h>=0?(_=l,v=c,A=u,P=d,C=p,V=x,U=m,N=y):(_=c,v=l,A=d,P=u,C=x,V=p,U=y,N=m)),R===0)return null;let k=_/R,Y=v/R,it=1/R,ht=A-k*F,H=P-Y*F,B=C-k*G,K=V-Y*G,et=U-k*D,pt=N-Y*D,lt=et*K-pt*B,St=ht*pt-H*et,jt=B*H-K*ht;if(i){if(lt<0||St<0||jt<0)return null}else if((lt<0||St<0||jt<0)&&(lt>0||St>0||jt>0))return null;let Et=lt+St+jt;if(Et===0)return null;let se=it*(lt*F+St*G+jt*D);return(Et>0?se<0:se>0)?null:this.at(se/Et,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},hn=class extends ti{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ct(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Xn,this.combine=Pl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},T0=new Ot,ws=new Mr,Lo=new An,A0=new L,Do=new L,No=new L,Uo=new L,R0=new L,C0=new L,I0=new L,Fo=new gt,Oo=new gt,Bo=new gt,Rh=new ne,zo=new ne,P0=new L,ko=new L,Vt=class extends Ge{constructor(t=new le,e=new hn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,n){let i=this.geometry,r=i.attributes[t],a=i.morphAttributes[t],o=i.morphTargetsRelative;n.fromBufferAttribute(r,e);let l=this.morphTargetInfluences;if(a&&l){zo.setScalar(0);for(let c=0,h=a.length;c<h;c++){let u=l[c];u!==0&&(Rh.fromBufferAttribute(a[c],e),o?zo.addScaledVector(Rh,u):zo.addScaledVector(Rh.sub(n),u))}n.add(zo)}return n}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Lo.copy(n.boundingSphere),Lo.applyMatrix4(r),ws.copy(t.ray).recast(t.near),!(Lo.containsPoint(ws.origin)===!1&&(ws.intersectSphere(Lo,A0)===null||ws.origin.distanceToSquared(A0)>(t.far-t.near)**2))&&(T0.copy(r).invert(),ws.copy(t.ray).applyMatrix4(T0),!(n.boundingBox!==null&&ws.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,ws)))}_computeIntersections(t,e,n){let i,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,x=d.length;p<x;p++){let g=d[p],m=a[g.materialIndex],y=Math.max(g.start,f.start),S=Math.min(o.count,Math.min(g.start+g.count,f.start+f.count));for(let b=y,E=S;b<E;b+=3){let M=o.getX(b),_=o.getX(b+1),v=o.getX(b+2);i=Ho(this,m,t,n,c,h,u,M,_,v),i&&(i.faceIndex=Math.floor(b/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{let p=Math.max(0,f.start),x=Math.min(o.count,f.start+f.count);for(let g=p,m=x;g<m;g+=3){let y=o.getX(g),S=o.getX(g+1),b=o.getX(g+2);i=Ho(this,a,t,n,c,h,u,y,S,b),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}else if(l!==void 0)if(Array.isArray(a))for(let p=0,x=d.length;p<x;p++){let g=d[p],m=a[g.materialIndex],y=Math.max(g.start,f.start),S=Math.min(l.count,Math.min(g.start+g.count,f.start+f.count));for(let b=y,E=S;b<E;b+=3){let M=b,_=b+1,v=b+2;i=Ho(this,m,t,n,c,h,u,M,_,v),i&&(i.faceIndex=Math.floor(b/3),i.face.materialIndex=g.materialIndex,e.push(i))}}else{let p=Math.max(0,f.start),x=Math.min(l.count,f.start+f.count);for(let g=p,m=x;g<m;g+=3){let y=g,S=g+1,b=g+2;i=Ho(this,a,t,n,c,h,u,y,S,b),i&&(i.faceIndex=Math.floor(g/3),e.push(i))}}}};function xm(s,t,e,n,i,r,a,o){let l;if(t.side===pn?l=n.intersectTriangle(a,r,i,!0,o):l=n.intersectTriangle(i,r,a,t.side===vi,o),l===null)return null;ko.copy(o),ko.applyMatrix4(s.matrixWorld);let c=e.ray.origin.distanceTo(ko);return c<e.near||c>e.far?null:{distance:c,point:ko.clone(),object:s}}function Ho(s,t,e,n,i,r,a,o,l,c){s.getVertexAttribute("position",o,Do),s.getVertexAttribute("position",l,No),s.getVertexAttribute("position",c,Uo);let h=xm(s,t,e,n,Do,No,Uo,P0);if(h){let u=new L;gr.getBarycoord(P0,Do,No,Uo,u),i&&(s.getVertexAttribute("uv",o,Fo),s.getVertexAttribute("uv",l,Oo),s.getVertexAttribute("uv",c,Bo),h.uv=new gt().addScaledVector(Fo,u.x).addScaledVector(Oo,u.y).addScaledVector(Bo,u.z)),r&&(s.getVertexAttribute("uv1",o,Fo),s.getVertexAttribute("uv1",l,Oo),s.getVertexAttribute("uv1",c,Bo),h.uv1=new gt().addScaledVector(Fo,u.x).addScaledVector(Oo,u.y).addScaledVector(Bo,u.z)),a&&(s.getVertexAttribute("normal",o,R0),s.getVertexAttribute("normal",l,C0),s.getVertexAttribute("normal",c,I0),h.normal=new L().addScaledVector(R0,u.x).addScaledVector(C0,u.y).addScaledVector(I0,u.z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let d={a:o,b:l,c,normal:new L,materialIndex:0};gr.getNormal(Do,No,Uo,d.normal),h.face=d,h.barycoord=u}return h}var fa=new ne,L0=new ne,D0=new ne,N0=new ne,pa=new ne,Vo=new L,Ch=new An,U0=new Ot,Ih=new Mr,Ca=class extends Vt{constructor(t,e){super(t,e),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Fh,this.bindMatrix=new Ot,this.bindMatrixInverse=new Ot,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let t=this.geometry;this.boundingBox===null&&(this.boundingBox=new In),this.boundingBox.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,Vo),this.boundingBox.expandByPoint(Vo)}computeBoundingSphere(){let t=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new An),this.boundingSphere.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,Vo),this.boundingSphere.expandByPoint(Vo)}copy(t,e){return super.copy(t,e),this.bindMode=t.bindMode,this.bindMatrix.copy(t.bindMatrix),this.bindMatrixInverse.copy(t.bindMatrixInverse),this.skeleton=t.skeleton,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}raycast(t,e){let n=this.material,i=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ch.copy(this.boundingSphere),Ch.applyMatrix4(i),t.ray.intersectsSphere(Ch)!==!1&&(U0.copy(i).invert(),Ih.copy(t.ray).applyMatrix4(U0),!(this.boundingBox!==null&&Ih.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(t,e,Ih)))}getVertexAttribute(t,e,n){return super.getVertexAttribute(t,e,n),t==="position"?this.applyBoneTransform(e,n):(t==="normal"||t==="tangent")&&(pa.set(n.x,n.y,n.z,0),this.applyBoneTransform(e,pa),n.x=pa.x,n.y=pa.y,n.z=pa.z),n}bind(t,e){this.skeleton=t,e===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),e=this.matrixWorld),this.bindMatrix.copy(e),this.bindMatrixInverse.copy(e).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let t=new ne,e=this.geometry.attributes.skinWeight;for(let n=0,i=e.count;n<i;n++){t.fromBufferAttribute(e,n);let r=1/t.manhattanLength();r!==1/0?t.multiplyScalar(r):t.set(1,0,0,0),e.setXYZW(n,t.x,t.y,t.z,t.w)}}updateMatrixWorld(t){super.updateMatrixWorld(t),this.bindMode===Fh?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===bd?this.bindMatrixInverse.copy(this.bindMatrix).invert():Ft("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(t,e){let n=this.skeleton,i=this.geometry;L0.fromBufferAttribute(i.attributes.skinIndex,t),D0.fromBufferAttribute(i.attributes.skinWeight,t),e.isVector4?(fa.copy(e),e.set(0,0,0,0)):(fa.set(e.x,e.y,e.z,1),e.set(0,0,0)),fa.applyMatrix4(this.bindMatrix);for(let r=0;r<4;r++){let a=D0.getComponent(r);if(a!==0){let o=L0.getComponent(r);N0.copy(fa).applyMatrix4(n.boneInverses[o]).applyMatrix4(n.bones[o].matrixWorld),e.addScaledVector(N0,a)}}return e.isVector4&&(e.w=fa.w),e.applyMatrix4(this.bindMatrixInverse)}},br=class extends Ge{constructor(){super(),this.isBone=!0,this.type="Bone"}},Ji=class extends cn{constructor(t=null,e=1,n=1,i,r,a,o,l,c=ze,h=ze,u,d){super(null,a,o,l,c,h,i,r,u,d),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},F0=new Ot,_m=new Ot,Ia=class s{constructor(t=[],e=[]){this.uuid=Bi(),this.bones=t.slice(0),this.boneInverses=e,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let t=this.bones,e=this.boneInverses;if(this.boneMatrices=new Float32Array(t.length*16),e.length===0)this.calculateInverses();else if(t.length!==e.length){Ft("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,i=this.bones.length;n<i;n++)this.boneInverses.push(new Ot)}}calculateInverses(){this.boneInverses.length=0;for(let t=0,e=this.bones.length;t<e;t++){let n=new Ot;this.bones[t]&&n.copy(this.bones[t].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&n.matrixWorld.copy(this.boneInverses[t]).invert()}for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let t=this.bones,e=this.boneInverses,n=this.boneMatrices,i=this.boneTexture;for(let r=0,a=t.length;r<a;r++){let o=t[r]?t[r].matrixWorld:_m;F0.multiplyMatrices(o,e[r]),F0.toArray(n,r*16)}i!==null&&(i.needsUpdate=!0)}clone(){return new s(this.bones,this.boneInverses)}computeBoneTexture(){let t=Math.sqrt(this.bones.length*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4);e.set(this.boneMatrices);let n=new Ji(e,t,t,Ln,bn);return n.needsUpdate=!0,this.boneMatrices=e,this.boneTexture=n,this}getBoneByName(t){for(let e=0,n=this.bones.length;e<n;e++){let i=this.bones[e];if(i.name===t)return i}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(t,e){this.uuid=t.uuid;for(let n=0,i=t.bones.length;n<i;n++){let r=t.bones[n],a=e[r];a===void 0&&(Ft("Skeleton: No bone found with UUID:",r),a=new br),this.bones.push(a),this.boneInverses.push(new Ot().fromArray(t.boneInverses[n]))}return this.init(),this}toJSON(){let t={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};t.uuid=this.uuid;let e=this.bones,n=this.boneInverses;for(let i=0,r=e.length;i<r;i++){let a=e[i];t.bones.push(a.uuid);let o=n[i];t.boneInverses.push(o.toArray())}return t}},wr=class extends oe{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},sr=new Ot,O0=new Ot,Go=[],B0=new In,ym=new Ot,ma=new Vt,ga=new An,mi=class extends Vt{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new wr(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,ym)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new In),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,sr),B0.copy(t.boundingBox).applyMatrix4(sr),this.boundingBox.union(B0)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new An),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,sr),ga.copy(t.boundingSphere).applyMatrix4(sr),this.boundingSphere.union(ga)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,a=t*r+1;for(let o=0;o<n.length;o++)n[o]=i[a+o]}raycast(t,e){let n=this.matrixWorld,i=this.count;if(ma.geometry=this.geometry,ma.material=this.material,ma.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ga.copy(this.boundingSphere),ga.applyMatrix4(n),t.ray.intersectsSphere(ga)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,sr),O0.multiplyMatrices(n,sr),ma.matrixWorld=O0,ma.raycast(t,Go);for(let a=0,o=Go.length;a<o;a++){let l=Go[a];l.instanceId=r,l.object=this,e.push(l)}Go.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new wr(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new Ji(new Float32Array(i*this.count),i,this.count,Fl,bn));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<n.length;c++)a+=n[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=i*t;return r[l]=o,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},Ss=new An,vm=new gt(.5,.5),Wo=new L,gi=class{constructor(t=new Qn,e=new Qn,n=new Qn,i=new Qn,r=new Qn,a=new Qn){this.planes=[t,e,n,i,r,a]}set(t,e,n,i,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(i),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Wn,n=!1){let i=this.planes,r=t.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],u=r[5],d=r[6],f=r[7],p=r[8],x=r[9],g=r[10],m=r[11],y=r[12],S=r[13],b=r[14],E=r[15];if(i[0].setComponents(c-a,f-h,m-p,E-y).normalize(),i[1].setComponents(c+a,f+h,m+p,E+y).normalize(),i[2].setComponents(c+o,f+u,m+x,E+S).normalize(),i[3].setComponents(c-o,f-u,m-x,E-S).normalize(),n)i[4].setComponents(l,d,g,b).normalize(),i[5].setComponents(c-l,f-d,m-g,E-b).normalize();else if(i[4].setComponents(c-l,f-d,m-g,E-b).normalize(),e===Wn)i[5].setComponents(c+l,f+d,m+g,E+b).normalize();else if(e===ur)i[5].setComponents(l,d,g,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Ss.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Ss.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Ss)}intersectsSprite(t){Ss.center.set(0,0,0);let e=vm.distanceTo(t.center);return Ss.radius=.7071067811865476+e,Ss.applyMatrix4(t.matrixWorld),this.intersectsSphere(Ss)}intersectsSphere(t){let e=this.planes,n=t.center,i=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let i=e[n];if(Wo.x=i.normal.x>0?t.max.x:t.min.x,Wo.y=i.normal.y>0?t.max.y:t.min.y,Wo.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(Wo)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},z0=new Ot,hl=class s{constructor(){this.coordinateSystem=Wn,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let i=0;i<e.length;i++){let r=e[i];z0.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[i]===void 0&&(n[i]=new gi),n[i].setFromProjectionMatrix(z0,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let i=0;i<t._count;i++)e[i]===void 0&&(e[i]=new gi),e[i].copy(n[i]);return this._count=t._count,this}clone(){return new s().copy(this)}};var Sr=class extends ti{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ct(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},k0=new Ot,Hh=new Mr,Xo=new An,qo=new L,Pa=class extends Ge{constructor(t=new le,e=new Sr){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Xo.copy(n.boundingSphere),Xo.applyMatrix4(i),Xo.radius+=r,t.ray.intersectsSphere(Xo)===!1)return;k0.copy(i).invert(),Hh.copy(t.ray).applyMatrix4(k0);let o=r/i.getMaxScaleOnAxis(),l=o*o,c=n.index,u=n.attributes.position;if(c!==null){let d=Math.max(0,a.start),f=Math.min(c.count,a.start+a.count);for(let p=d,x=f;p<x;p++){let g=c.getX(p);qo.fromBufferAttribute(u,g),H0(qo,g,l,i,t,e,this)}}else{let d=Math.max(0,a.start),f=Math.min(u.count,a.start+a.count);for(let p=d,x=f;p<x;p++)qo.fromBufferAttribute(u,p),H0(qo,p,l,i,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function H0(s,t,e,n,i,r,a){let o=Hh.distanceSqToPoint(s);if(o<e){let l=new L;Hh.closestPointToPoint(s,l),l.applyMatrix4(n);let c=i.ray.origin.distanceTo(l);if(c<i.near||c>i.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}var La=class extends cn{constructor(t=[],e=Fi,n,i,r,a,o,l,c,h){super(t,e,n,i,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},qn=class extends cn{constructor(t,e,n,i,r,a,o,l,c){super(t,e,n,i,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var ei=class extends cn{constructor(t,e,n=ii,i,r,a,o=ze,l=ze,c,h=fi,u=1){if(h!==fi&&h!==bi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:t,height:e,depth:u};super(d,i,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new pr(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},Da=class extends ei{constructor(t,e=ii,n=Fi,i,r,a=ze,o=ze,l,c=fi){let h={width:t,height:t,depth:1},u=[h,h,h,h,h,h];super(t,t,e,n,i,r,a,o,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},Na=class extends cn{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},Ki=class s extends le{constructor(t=1,e=1,n=1,i=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:r,depthSegments:a};let o=this;i=Math.floor(i),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],u=[],d=0,f=0;p("z","y","x",-1,-1,n,e,t,a,r,0),p("z","y","x",1,-1,n,e,-t,a,r,1),p("x","z","y",1,1,t,n,e,i,a,2),p("x","z","y",1,-1,t,n,-e,i,a,3),p("x","y","z",1,-1,t,e,n,i,r,4),p("x","y","z",-1,-1,t,e,-n,i,r,5),this.setIndex(l),this.setAttribute("position",new Kt(c,3)),this.setAttribute("normal",new Kt(h,3)),this.setAttribute("uv",new Kt(u,2));function p(x,g,m,y,S,b,E,M,_,v,R){let A=b/_,P=E/v,F=b/2,C=E/2,V=M/2,G=_+1,U=v+1,N=0,D=0,k=new L;for(let Y=0;Y<U;Y++){let it=Y*P-C;for(let ht=0;ht<G;ht++){let H=ht*A-F;k[x]=H*y,k[g]=it*S,k[m]=V,c.push(k.x,k.y,k.z),k[x]=0,k[g]=0,k[m]=M>0?1:-1,h.push(k.x,k.y,k.z),u.push(ht/_),u.push(1-Y/v),N+=1}}for(let Y=0;Y<v;Y++)for(let it=0;it<_;it++){let ht=d+it+G*Y,H=d+it+G*(Y+1),B=d+(it+1)+G*(Y+1),K=d+(it+1)+G*Y;l.push(ht,H,K),l.push(H,B,K),D+=6}o.addGroup(f,D,R),f+=D,d+=N}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},Ua=class s extends le{constructor(t=1,e=1,n=4,i=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:t,height:e,capSegments:n,radialSegments:i,heightSegments:r},e=Math.max(0,e),n=Math.max(1,Math.floor(n)),i=Math.max(3,Math.floor(i)),r=Math.max(1,Math.floor(r));let a=[],o=[],l=[],c=[],h=e/2,u=Math.PI/2*t,d=e,f=2*u+d,p=n*2+r,x=i+1,g=new L,m=new L;for(let y=0;y<=p;y++){let S=0,b=0,E=0,M=0;if(y<=n){let R=y/n,A=R*Math.PI/2;b=-h-t*Math.cos(A),E=t*Math.sin(A),M=-t*Math.cos(A),S=R*u}else if(y<=n+r){let R=(y-n)/r;b=-h+R*e,E=t,M=0,S=u+R*d}else{let R=(y-n-r)/n,A=R*Math.PI/2;b=h+t*Math.sin(A),E=t*Math.cos(A),M=t*Math.sin(A),S=u+d+R*u}let _=Math.max(0,Math.min(1,S/f)),v=0;y===0?v=-.5/i:y===p&&(v=.5/i);for(let R=0;R<=i;R++){let A=R/i,P=A*Math.PI*2,F=Math.sin(P),C=Math.cos(P);m.x=-E*C,m.y=b,m.z=E*F,o.push(m.x,m.y,m.z),g.set(-E*C,M,E*F),g.normalize(),l.push(g.x,g.y,g.z),c.push(A+v,_)}if(y>0){let R=(y-1)*x;for(let A=0;A<i;A++){let P=R+A,F=R+A+1,C=y*x+A,V=y*x+A+1;a.push(P,F,C),a.push(F,V,C)}}}this.setIndex(a),this.setAttribute("position",new Kt(o,3)),this.setAttribute("normal",new Kt(l,3)),this.setAttribute("uv",new Kt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}},xi=class s extends le{constructor(t=1,e=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:i},e=Math.max(3,e);let r=[],a=[],o=[],l=[],c=new L,h=new gt;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=e;u++,d+=3){let f=n+u/e*i;c.x=t*Math.cos(f),c.y=t*Math.sin(f),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[d]/t+1)/2,h.y=(a[d+1]/t+1)/2,l.push(h.x,h.y)}for(let u=1;u<=e;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new Kt(a,3)),this.setAttribute("normal",new Kt(o,3)),this.setAttribute("uv",new Kt(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.segments,t.thetaStart,t.thetaLength)}},ji=class s extends le{constructor(t=1,e=1,n=1,i=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;i=Math.floor(i),r=Math.floor(r);let h=[],u=[],d=[],f=[],p=0,x=[],g=n/2,m=0;y(),a===!1&&(t>0&&S(!0),e>0&&S(!1)),this.setIndex(h),this.setAttribute("position",new Kt(u,3)),this.setAttribute("normal",new Kt(d,3)),this.setAttribute("uv",new Kt(f,2));function y(){let b=new L,E=new L,M=0,_=(e-t)/n;for(let v=0;v<=r;v++){let R=[],A=v/r,P=A*(e-t)+t;for(let F=0;F<=i;F++){let C=F/i,V=C*l+o,G=Math.sin(V),U=Math.cos(V);E.x=P*G,E.y=-A*n+g,E.z=P*U,u.push(E.x,E.y,E.z),b.set(G,_,U).normalize(),d.push(b.x,b.y,b.z),f.push(C,1-A),R.push(p++)}x.push(R)}for(let v=0;v<i;v++)for(let R=0;R<r;R++){let A=x[R][v],P=x[R+1][v],F=x[R+1][v+1],C=x[R][v+1];(t>0||R!==0)&&(h.push(A,P,C),M+=3),(e>0||R!==r-1)&&(h.push(P,F,C),M+=3)}c.addGroup(m,M,0),m+=M}function S(b){let E=p,M=new gt,_=new L,v=0,R=b===!0?t:e,A=b===!0?1:-1;for(let F=1;F<=i;F++)u.push(0,g*A,0),d.push(0,A,0),f.push(.5,.5),p++;let P=p;for(let F=0;F<=i;F++){let V=F/i*l+o,G=Math.cos(V),U=Math.sin(V);_.x=R*U,_.y=g*A,_.z=R*G,u.push(_.x,_.y,_.z),d.push(0,A,0),M.x=G*.5+.5,M.y=U*.5*A+.5,f.push(M.x,M.y),p++}for(let F=0;F<i;F++){let C=E+F,V=P+F;b===!0?h.push(V,V+1,C):h.push(V+1,V,C),v+=3}c.addGroup(m,v,b===!0?1:2),m+=v}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var Yn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Ft("Curve: .getPoint() not implemented.")}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,i=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(i),e.push(r),i=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let n=this.getLengths(),i=0,r=n.length,a;e?a=e:a=t*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(i=Math.floor(o+(l-o)/2),c=n[i]-a,c<0)o=i+1;else if(c>0)l=i-1;else{l=i;break}if(i=l,n[i]===a)return i/(r-1);let h=n[i],d=n[i+1]-h,f=(a-h)/d;return(i+f)/(r-1)}getTangent(t,e){let i=t-1e-4,r=t+1e-4;i<0&&(i=0),r>1&&(r=1);let a=this.getPoint(i),o=this.getPoint(r),l=e||(a.isVector2?new gt:new L);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){let n=new L,i=[],r=[],a=[],o=new L,l=new Ot;for(let f=0;f<=t;f++){let p=f/t;i[f]=this.getTangentAt(p,new L)}r[0]=new L,a[0]=new L;let c=Number.MAX_VALUE,h=Math.abs(i[0].x),u=Math.abs(i[0].y),d=Math.abs(i[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(i[0],n).normalize(),r[0].crossVectors(i[0],o),a[0].crossVectors(i[0],r[0]);for(let f=1;f<=t;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(i[f-1],i[f]),o.length()>Number.EPSILON){o.normalize();let p=Math.acos(ee(i[f-1].dot(i[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(o,p))}a[f].crossVectors(i[f],r[f])}if(e===!0){let f=Math.acos(ee(r[0].dot(r[t]),-1,1));f/=t,i[0].dot(o.crossVectors(r[0],r[t]))>0&&(f=-f);for(let p=1;p<=t;p++)r[p].applyMatrix4(l.makeRotationAxis(i[p],f*p)),a[p].crossVectors(i[p],r[p])}return{tangents:i,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}},Fa=class extends Yn{constructor(t=0,e=0,n=1,i=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=i,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new gt){let n=e,i=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=i;for(;r>i;)r-=i;r<Number.EPSILON&&(a?r=0:r=i),this.aClockwise===!0&&!a&&(r===i?r=-i:r=r-i);let o=this.aStartAngle+t*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*h-f*u+this.aX,c=d*u+f*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},ul=class extends Fa{constructor(t,e,n,i,r,a){super(t,e,n,n,i,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function yu(){let s=0,t=0,e=0,n=0;function i(r,a,o,l){s=r,t=o,e=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){i(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let d=(a-r)/c-(o-r)/(c+h)+(o-a)/h,f=(o-a)/h-(l-a)/(h+u)+(l-o)/u;d*=h,f*=h,i(a,o,d,f)},calc:function(r){let a=r*r,o=a*r;return s+t*r+e*a+n*o}}}var V0=new L,G0=new L,Ph=new yu,Lh=new yu,Dh=new yu,ni=class extends Yn{constructor(t=[],e=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=i}getPoint(t,e=new L){let n=e,i=this.points,r=i.length,a=(r-(this.closed?0:1))*t,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=i[(o-1)%r]:(G0.subVectors(i[0],i[1]).add(i[0]),c=G0);let u=i[o%r],d=i[(o+1)%r];if(this.closed||o+2<r?h=i[(o+2)%r]:(V0.subVectors(i[r-1],i[r-2]).add(i[r-1]),h=V0),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,p=Math.pow(c.distanceToSquared(u),f),x=Math.pow(u.distanceToSquared(d),f),g=Math.pow(d.distanceToSquared(h),f);x<1e-4&&(x=1),p<1e-4&&(p=x),g<1e-4&&(g=x),Ph.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,p,x,g),Lh.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,p,x,g),Dh.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,p,x,g)}else this.curveType==="catmullrom"&&(Ph.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),Lh.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),Dh.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return n.set(Ph.calc(l),Lh.calc(l),Dh.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(i.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let i=this.points[e];t.points.push(i.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(new L().fromArray(i))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function W0(s,t,e,n,i){let r=(n-t)*.5,a=(i-e)*.5,o=s*s,l=s*o;return(2*e-2*n+r+a)*l+(-3*e+3*n-2*r-a)*o+r*s+e}function Mm(s,t){let e=1-s;return e*e*t}function bm(s,t){return 2*(1-s)*s*t}function wm(s,t){return s*s*t}function ya(s,t,e,n){return Mm(s,t)+bm(s,e)+wm(s,n)}function Sm(s,t){let e=1-s;return e*e*e*t}function Em(s,t){let e=1-s;return 3*e*e*s*t}function Tm(s,t){return 3*(1-s)*s*s*t}function Am(s,t){return s*s*s*t}function va(s,t,e,n,i){return Sm(s,t)+Em(s,e)+Tm(s,n)+Am(s,i)}var dl=class extends Yn{constructor(t=new gt,e=new gt,n=new gt,i=new gt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new gt){let n=e,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(va(t,i.x,r.x,a.x,o.x),va(t,i.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Er=class extends Yn{constructor(t=new L,e=new L,n=new L,i=new L){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new L){let n=e,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(va(t,i.x,r.x,a.x,o.x),va(t,i.y,r.y,a.y,o.y),va(t,i.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},fl=class extends Yn{constructor(t=new gt,e=new gt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new gt){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new gt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},pl=class extends Yn{constructor(t=new L,e=new L){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new L){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new L){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},ml=class extends Yn{constructor(t=new gt,e=new gt,n=new gt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new gt){let n=e,i=this.v0,r=this.v1,a=this.v2;return n.set(ya(t,i.x,r.x,a.x),ya(t,i.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Oa=class extends Yn{constructor(t=new L,e=new L,n=new L){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new L){let n=e,i=this.v0,r=this.v1,a=this.v2;return n.set(ya(t,i.x,r.x,a.x),ya(t,i.y,r.y,a.y),ya(t,i.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},gl=class extends Yn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new gt){let n=e,i=this.points,r=(i.length-1)*t,a=Math.floor(r),o=r-a,l=i[a===0?a:a-1],c=i[a],h=i[a>i.length-2?i.length-1:a+1],u=i[a>i.length-3?i.length-1:a+2];return n.set(W0(o,l.x,c.x,h.x,u.x),W0(o,l.y,c.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(i.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let i=this.points[e];t.points.push(i.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(new gt().fromArray(i))}return this}},Rm=Object.freeze({__proto__:null,ArcCurve:ul,CatmullRomCurve3:ni,CubicBezierCurve:dl,CubicBezierCurve3:Er,EllipseCurve:Fa,LineCurve:fl,LineCurve3:pl,QuadraticBezierCurve:ml,QuadraticBezierCurve3:Oa,SplineCurve:gl});var _i=class s extends le{constructor(t=[new gt(0,-.5),new gt(.5,0),new gt(0,.5)],e=12,n=0,i=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:i},e=Math.floor(e),i=ee(i,0,Math.PI*2);let r=[],a=[],o=[],l=[],c=[],h=1/e,u=new L,d=new gt,f=new L,p=new L,x=new L,g=0,m=0;for(let y=0;y<=t.length-1;y++)switch(y){case 0:g=t[y+1].x-t[y].x,m=t[y+1].y-t[y].y,f.x=m*1,f.y=-g,f.z=m*0,x.copy(f),f.normalize(),l.push(f.x,f.y,f.z);break;case t.length-1:x.normalize(),l.push(x.x,x.y,x.z);break;default:g=t[y+1].x-t[y].x,m=t[y+1].y-t[y].y,f.x=m*1,f.y=-g,f.z=m*0,p.copy(f),f.x+=x.x,f.y+=x.y,f.z+=x.z,f.normalize(),l.push(f.x,f.y,f.z),x.copy(p)}for(let y=0;y<=e;y++){let S=n+y*h*i,b=Math.sin(S),E=Math.cos(S);for(let M=0;M<=t.length-1;M++){u.x=t[M].x*b,u.y=t[M].y,u.z=t[M].x*E,a.push(u.x,u.y,u.z),d.x=y/e,d.y=M/(t.length-1),o.push(d.x,d.y);let _=l[3*M+0]*b,v=l[3*M+1],R=l[3*M+0]*E;c.push(_,v,R)}}for(let y=0;y<e;y++)for(let S=0;S<t.length-1;S++){let b=S+y*t.length,E=b,M=b+t.length,_=b+t.length+1,v=b+1;r.push(E,M,v),r.push(_,v,M)}this.setIndex(r),this.setAttribute("position",new Kt(a,3)),this.setAttribute("uv",new Kt(o,2)),this.setAttribute("normal",new Kt(c,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.points,t.segments,t.phiStart,t.phiLength)}};var On=class s extends le{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};let r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(i),c=o+1,h=l+1,u=t/o,d=e/l,f=[],p=[],x=[],g=[];for(let m=0;m<h;m++){let y=m*d-a;for(let S=0;S<c;S++){let b=S*u-r;p.push(b,-y,0),x.push(0,0,1),g.push(S/o),g.push(1-m/l)}}for(let m=0;m<l;m++)for(let y=0;y<o;y++){let S=y+c*m,b=y+c*(m+1),E=y+1+c*(m+1),M=y+1+c*m;f.push(S,b,M),f.push(b,E,M)}this.setIndex(f),this.setAttribute("position",new Kt(p,3)),this.setAttribute("normal",new Kt(x,3)),this.setAttribute("uv",new Kt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.widthSegments,t.heightSegments)}};var yi=class s extends le{constructor(t=1,e=32,n=16,i=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let l=Math.min(a+o,Math.PI),c=0,h=[],u=new L,d=new L,f=[],p=[],x=[],g=[];for(let m=0;m<=n;m++){let y=[],S=m/n,b=a+S*o,E=t*Math.cos(b),M=Math.sqrt(t*t-E*E),_=0;m===0&&a===0?_=.5/e:m===n&&l===Math.PI&&(_=-.5/e);for(let v=0;v<=e;v++){let R=v/e,A=i+R*r;u.x=-M*Math.cos(A),u.y=E,u.z=M*Math.sin(A),p.push(u.x,u.y,u.z),d.copy(u).normalize(),x.push(d.x,d.y,d.z),g.push(R+_,1-S),y.push(c++)}h.push(y)}for(let m=0;m<n;m++)for(let y=0;y<e;y++){let S=h[m][y+1],b=h[m][y],E=h[m+1][y],M=h[m+1][y+1];(m!==0||a>0)&&f.push(S,b,M),(m!==n-1||l<Math.PI)&&f.push(b,E,M)}this.setIndex(f),this.setAttribute("position",new Kt(p,3)),this.setAttribute("normal",new Kt(x,3)),this.setAttribute("uv",new Kt(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var Ba=class s extends le{constructor(t=1,e=.4,n=12,i=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:i,arc:r,thetaStart:a,thetaLength:o},n=Math.floor(n),i=Math.floor(i);let l=[],c=[],h=[],u=[],d=new L,f=new L,p=new L;for(let x=0;x<=n;x++){let g=a+x/n*o;for(let m=0;m<=i;m++){let y=m/i*r;f.x=(t+e*Math.cos(g))*Math.cos(y),f.y=(t+e*Math.cos(g))*Math.sin(y),f.z=e*Math.sin(g),c.push(f.x,f.y,f.z),d.x=t*Math.cos(y),d.y=t*Math.sin(y),p.subVectors(f,d).normalize(),h.push(p.x,p.y,p.z),u.push(m/i),u.push(x/n)}}for(let x=1;x<=n;x++)for(let g=1;g<=i;g++){let m=(i+1)*x+g-1,y=(i+1)*(x-1)+g-1,S=(i+1)*(x-1)+g,b=(i+1)*x+g;l.push(m,y,b),l.push(y,S,b)}this.setIndex(l),this.setAttribute("position",new Kt(c,3)),this.setAttribute("normal",new Kt(h,3)),this.setAttribute("uv",new Kt(u,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};var Ts=class s extends le{constructor(t=new Oa(new L(-1,-1,0),new L(-1,1,0),new L(1,1,0)),e=64,n=1,i=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:n,radialSegments:i,closed:r};let a=t.computeFrenetFrames(e,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new L,l=new L,c=new gt,h=new L,u=[],d=[],f=[],p=[];x(),this.setIndex(p),this.setAttribute("position",new Kt(u,3)),this.setAttribute("normal",new Kt(d,3)),this.setAttribute("uv",new Kt(f,2));function x(){for(let S=0;S<e;S++)g(S);g(r===!1?e:0),y(),m()}function g(S){h=t.getPointAt(S/e,h);let b=a.normals[S],E=a.binormals[S];for(let M=0;M<=i;M++){let _=M/i*Math.PI*2,v=Math.sin(_),R=-Math.cos(_);l.x=R*b.x+v*E.x,l.y=R*b.y+v*E.y,l.z=R*b.z+v*E.z,l.normalize(),d.push(l.x,l.y,l.z),o.x=h.x+n*l.x,o.y=h.y+n*l.y,o.z=h.z+n*l.z,u.push(o.x,o.y,o.z)}}function m(){for(let S=1;S<=e;S++)for(let b=1;b<=i;b++){let E=(i+1)*(S-1)+(b-1),M=(i+1)*S+(b-1),_=(i+1)*S+b,v=(i+1)*(S-1)+b;p.push(E,M,v),p.push(M,_,v)}}function y(){for(let S=0;S<=e;S++)for(let b=0;b<=i;b++)c.x=S/e,c.y=b/i,f.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this.tangents=t.tangents,this.normals=t.normals,this.binormals=t.binormals,this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new s(new Rm[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};function Us(s){let t={};for(let e in s){t[e]={};for(let n in s[e]){let i=s[e][n];if(X0(i))i.isRenderTargetTexture?(Ft("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone();else if(Array.isArray(i))if(X0(i[0])){let r=[];for(let a=0,o=i.length;a<o;a++)r[a]=i[a].clone();t[e][n]=r}else t[e][n]=i.slice();else t[e][n]=i}}return t}function wn(s){let t={};for(let e=0;e<s.length;e++){let n=Us(s[e]);for(let i in n)t[i]=n[i]}return t}function X0(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function Cm(s){let t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function vu(s){let t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ge.workingColorSpace}var xc={clone:Us,merge:wn},Im=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Pm=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,fn=class extends ti{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Im,this.fragmentShader=Pm,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Us(t.uniforms),this.uniformsGroups=Cm(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let i in this.uniforms){let a=this.uniforms[i].value;a&&a.isTexture?e.uniforms[i]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[i]={type:"m4",value:a.toArray()}:e.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let i=t.uniforms[n];switch(this.uniforms[n]={},i.type){case"t":this.uniforms[n].value=e[i.value]||null;break;case"c":this.uniforms[n].value=new Ct().setHex(i.value);break;case"v2":this.uniforms[n].value=new gt().fromArray(i.value);break;case"v3":this.uniforms[n].value=new L().fromArray(i.value);break;case"v4":this.uniforms[n].value=new ne().fromArray(i.value);break;case"m3":this.uniforms[n].value=new $t().fromArray(i.value);break;case"m4":this.uniforms[n].value=new Ot().fromArray(i.value);break;default:this.uniforms[n].value=i.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},xl=class extends fn{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},he=class extends ti{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ct(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ct(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=to,this.normalScale=new gt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Xn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};var za=class extends ti{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Ct(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ct(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=to,this.normalScale=new gt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Xn,this.combine=Pl,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},_l=class extends ti{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Sd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},yl=class extends ti{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function rr(s,t){return!s||s.constructor===t?s:typeof t.BYTES_PER_ELEMENT=="number"?new t(s):Array.prototype.slice.call(s)}function Yo(s){return s!==void 0&&s.inTangents!==void 0&&s.outTangents!==void 0}var Qi=class{constructor(t,e,n,i){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,i=e[n],r=e[n-1];t:{e:{let a;n:{i:if(!(t<i)){for(let o=n+2;;){if(i===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=i,i=e[++n],t<i)break e}a=e.length;break n}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(i=r,r=e[--n-1],t>=r)break e}a=n,n=0;break n}break t}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(i=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,i)}return this.interpolate_(n,r,t,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=t*i;for(let a=0;a!==i;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},vl=class extends Qi{constructor(t,e,n,i){super(t,e,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Bh,endingEnd:Bh}}intervalChanged_(t,e,n){let i=this.parameterPositions,r=t-2,a=t+1,o=i[r],l=i[a];if(o===void 0)switch(this.getSettings_().endingStart){case zh:r=t,o=2*e-n;break;case kh:r=i.length-2,o=e+i[r]-i[r+1];break;default:r=t,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case zh:a=t,l=2*n-e;break;case kh:a=1,l=n+i[1]-i[0];break;default:a=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-e)/(i-e),x=p*p,g=x*p,m=-d*g+2*d*x-d*p,y=(1+d)*g+(-1.5-2*d)*x+(-.5+d)*p+1,S=(-1-f)*g+(1.5+f)*x+.5*p,b=f*g-f*x;for(let E=0;E!==o;++E)r[E]=m*a[h+E]+y*a[c+E]+S*a[l+E]+b*a[u+E];return r}},Ml=class extends Qi{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(n-e)/(i-e),u=1-h;for(let d=0;d!==o;++d)r[d]=a[c+d]*u+a[l+d]*h;return r}},bl=class extends Qi{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t){return this.copySampleValue_(t-1)}},wl=class extends Qi{interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this.inTangents,u=this.outTangents;if(!h||!u){let p=(n-e)/(i-e),x=1-p;for(let g=0;g!==o;++g)r[g]=a[c+g]*x+a[l+g]*p;return r}let d=o*2,f=t-1;for(let p=0;p!==o;++p){let x=a[c+p],g=a[l+p],m=f*d+p*2,y=u[m],S=u[m+1],b=t*d+p*2,E=h[b],M=h[b+1],_=Dm(n,e,y,E,i);r[p]=Bd(_,x,S,M,g)}return r}};function Bd(s,t,e,n,i){let r=1-s;return r*r*r*t+3*r*r*s*e+3*r*s*s*n+s*s*s*i}function Lm(s,t,e,n,i){let r=1-s;return 3*r*r*(e-t)+6*r*s*(n-e)+3*s*s*(i-n)}function Dm(s,t,e,n,i){let r=(s-t)/(i-t);for(let a=0;a<8;a++){let o=Bd(r,t,e,n,i)-s;if(Math.abs(o)<1e-10)break;let l=Lm(r,t,e,n,i);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var Bn=class{constructor(t,e,n,i){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=rr(e,this.TimeBufferType),this.values=rr(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:rr(t.times,Array),values:rr(t.values,Array)};let i=t.getInterpolation();i!==t.DefaultInterpolation&&(n.interpolation=i),Yo(t.settings)&&(n.settings={inTangents:rr(t.settings.inTangents,Array),outTangents:rr(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new bl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Ml(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new vl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new wl(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Ma:e=this.InterpolantFactoryMethodDiscrete;break;case al:e=this.InterpolantFactoryMethodLinear;break;case Ko:e=this.InterpolantFactoryMethodSmooth;break;case Oh:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Ft("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ma;case this.InterpolantFactoryMethodLinear:return al;case this.InterpolantFactoryMethodSmooth:return Ko;case this.InterpolantFactoryMethodBezier:return Oh}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]+=t;Yo(this.settings)&&(q0(this.settings.inTangents,t),q0(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]*=t;Yo(this.settings)&&(Y0(this.settings.inTangents,t),Y0(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,i=n.length,r=0,a=i-1;for(;r!==i&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==i){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Wt("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,i=this.values,r=n.length;r===0&&(Wt("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){Wt("KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){Wt("KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(i!==void 0&&Bp(i))for(let o=0,l=i.length;o!==l;++o){let c=i[o];if(isNaN(c)){Wt("KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===Ko,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],h=t[o+1];if(c!==h&&(o!==1||c!==t[0]))if(i)l=!0;else{let u=o*n,d=u-n,f=u+n;for(let p=0;p!==n;++p){let x=e[u+p];if(x!==e[d+p]||x!==e[f+p]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let u=o*n,d=a*n;for(let f=0;f!==n;++f)e[d+f]=e[u+f]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,i=new n(this.name,t,e);return i.createInterpolant=this.createInterpolant,Yo(this.settings)&&(i.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),i}};function q0(s,t){for(let e=0,n=s.length;e!==n;e+=2)s[e]+=t}function Y0(s,t){for(let e=0,n=s.length;e!==n;e+=2)s[e]*=t}Bn.prototype.ValueTypeName="";Bn.prototype.TimeBufferType=Float32Array;Bn.prototype.ValueBufferType=Float32Array;Bn.prototype.DefaultInterpolation=al;var ts=class extends Bn{constructor(t,e,n){super(t,e,n)}};ts.prototype.ValueTypeName="bool";ts.prototype.ValueBufferType=Array;ts.prototype.DefaultInterpolation=Ma;ts.prototype.InterpolantFactoryMethodLinear=void 0;ts.prototype.InterpolantFactoryMethodSmooth=void 0;var Sl=class extends Bn{constructor(t,e,n,i){super(t,e,n,i)}};Sl.prototype.ValueTypeName="color";var El=class extends Bn{constructor(t,e,n,i){super(t,e,n,i)}};El.prototype.ValueTypeName="number";var Tl=class extends Qi{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-e)/(i-e),c=t*o;for(let h=c+o;c!==h;c+=4)ve.slerpFlat(r,0,a,c-o,a,c,l);return r}},ka=class extends Bn{constructor(t,e,n,i){super(t,e,n,i)}InterpolantFactoryMethodLinear(t){return new Tl(this.times,this.values,this.getValueSize(),t)}};ka.prototype.ValueTypeName="quaternion";ka.prototype.InterpolantFactoryMethodSmooth=void 0;var es=class extends Bn{constructor(t,e,n){super(t,e,n)}};es.prototype.ValueTypeName="string";es.prototype.ValueBufferType=Array;es.prototype.DefaultInterpolation=Ma;es.prototype.InterpolantFactoryMethodLinear=void 0;es.prototype.InterpolantFactoryMethodSmooth=void 0;var Al=class extends Bn{constructor(t,e,n,i){super(t,e,n,i)}};Al.prototype.ValueTypeName="vector";var Yi={enabled:!1,files:{},add:function(s,t){this.enabled!==!1&&(Z0(s)||(this.files[s]=t))},get:function(s){if(this.enabled!==!1&&!Z0(s))return this.files[s]},remove:function(s){delete this.files[s]},clear:function(){this.files={}}};function Z0(s){try{let t=s.slice(s.indexOf(":")+1);return new URL(t).protocol==="blob:"}catch{return!1}}var Tr=class{constructor(t,e,n){let i=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(h){o++,r===!1&&i.onStart!==void 0&&i.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,i.onProgress!==void 0&&i.onProgress(h,a,o),a===o&&(r=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let f=c[u],p=c[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},zd=new Tr,As=class{constructor(t){this.manager=t!==void 0?t:zd,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(i,r){n.load(t,i,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};As.DEFAULT_MATERIAL_NAME="__DEFAULT";var ar=new WeakMap,Rl=class extends As{constructor(t){super(t)}load(t,e,n,i){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,a=Yi.get(`image:${t}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(t),setTimeout(function(){e&&e(a),r.manager.itemEnd(t)},0);else{let u=ar.get(a);u===void 0&&(u=[],ar.set(a,u)),u.push({onLoad:e,onError:i})}return a}let o=dr("img");function l(){h(),e&&e(this);let u=ar.get(this)||[];for(let d=0;d<u.length;d++){let f=u[d];f.onLoad&&f.onLoad(this)}ar.delete(this),r.manager.itemEnd(t)}function c(u){h(),i&&i(u),Yi.remove(`image:${t}`);let d=ar.get(this)||[];for(let f=0;f<d.length;f++){let p=d[f];p.onError&&p.onError(u)}ar.delete(this),r.manager.itemError(t),r.manager.itemEnd(t)}function h(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),Yi.add(`image:${t}`,o),r.manager.itemStart(t),o.fetchPriority=this.priority,o.src=t,o}};var Ar=class extends As{constructor(t){super(t)}load(t,e,n,i){let r=new cn,a=new Rl(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(t,function(o){r.image=o,r.needsUpdate=!0,e!==void 0&&e(r)},n,i),r}},Ha=class extends Ge{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Ct(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}};var Nh=new Ot,$0=new L,J0=new L,Va=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new gt(512,512),this.mapType=Pn,this.map=null,this.mapPass=null,this.matrix=new Ot,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new gi,this._frameExtents=new gt(1,1),this._viewportCount=1,this._viewports=[new ne(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;$0.setFromMatrixPosition(t.matrixWorld),e.position.copy($0),J0.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(J0),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,i){Nh.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(Nh,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,a=i?i.z/r.x:1,o=i?i.w/r.y:1,l=i?i.x/r.x:0,c=i?i.y/r.y:0;t.coordinateSystem===ur||t.reversedDepth?e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),e.multiply(Nh)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this.filterNode=t.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.autoUpdate=this.autoUpdate,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},Zo=new L,$o=new ve,hi=new L,Rs=class extends Ge{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ot,this.projectionMatrix=new Ot,this.projectionMatrixInverse=new Ot,this.coordinateSystem=Wn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(Zo,$o,hi),hi.x===1&&hi.y===1&&hi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Zo,$o,hi.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){let i=super.updateWorldMatrix(t,e,n);return this.matrixWorld.decompose(Zo,$o,hi),hi.x===1&&hi.y===1&&hi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Zo,$o,hi.set(1,1,1)).invert(),i}clone(){return new this.constructor().copy(this)}},qi=new L,K0=new gt,j0=new gt,Mn=class extends Rs{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Es*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(xa*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Es*2*Math.atan(Math.tan(xa*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){qi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(qi.x,qi.y).multiplyScalar(-t/qi.z),qi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(qi.x,qi.y).multiplyScalar(-t/qi.z)}getViewSize(t,e){return this.getViewBounds(t,K0,j0),e.subVectors(j0,K0)}setViewOffset(t,e,n,i,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(xa*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,r=-.5*i,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*i/l,e-=a.offsetY*n/c,i*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},Vh=class extends Va{constructor(){super(new Mn(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(t){let e=this.camera,n=Es*2*t.angle*this.focus,i=this.mapSize.width/this.mapSize.height*this.aspect,r=t.distance||e.far;(n!==e.fov||i!==e.aspect||r!==e.far)&&(e.fov=n,e.aspect=i,e.far=r,e.updateProjectionMatrix()),super.updateMatrices(t)}copy(t){return super.copy(t),this.focus=t.focus,this.aspect=t.aspect,this}toJSON(){let t=super.toJSON();return t.focus=this.focus,t.aspect=this.aspect,t}},Ga=class extends Ha{constructor(t,e,n=0,i=Math.PI/3,r=0,a=2){super(t,e),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Ge.DEFAULT_UP),this.updateMatrix(),this.target=new Ge,this.distance=n,this.angle=i,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new Vh}get power(){return this.intensity*Math.PI}set power(t){this.intensity=t/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.angle=t.angle,this.penumbra=t.penumbra,this.decay=t.decay,this.target=t.target.clone(),this.map=t.map,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.angle=this.angle,e.object.decay=this.decay,e.object.penumbra=this.penumbra,e.object.target=this.target.uuid,this.map&&this.map.isTexture&&(e.object.map=this.map.toJSON(t).uuid),e.object.shadow=this.shadow.toJSON(),e}};var Cs=class extends Rs{constructor(t=-1,e=1,n=1,i=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,r=n-t,a=n+t,o=i+e,l=i-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Gh=class extends Va{constructor(){super(new Cs(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Rr=class extends Ha{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ge.DEFAULT_UP),this.updateMatrix(),this.target=new Ge,this.shadow=new Gh}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var Uh=new WeakMap,Wa=class extends As{constructor(t){super(t),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&Ft("ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&Ft("ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(t){return this.options=t,this}load(t,e,n,i){t===void 0&&(t=""),this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,a=Yi.get(`image-bitmap:${t}`);if(a!==void 0){if(r.manager.itemStart(t),a.then){a.then(c=>{Uh.has(a)===!0?(i&&i(Uh.get(a)),r.manager.itemError(t),r.manager.itemEnd(t)):(e&&e(c),r.manager.itemEnd(t))});return}setTimeout(function(){e&&e(a),r.manager.itemEnd(t)},0);return}let o={};o.credentials=this.withCredentials||this.crossOrigin!=="anonymous"?"include":"same-origin",o.headers=this.requestHeader,o.priority=this.priority,o.cache=this.cache,o.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let l=fetch(t,o).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign({},r.options,{colorSpaceConversion:"none"}))}).then(function(c){return Yi.add(`image-bitmap:${t}`,c),e&&e(c),r.manager.itemEnd(t),c}).catch(function(c){i&&i(c),Uh.set(l,c),Yi.remove(`image-bitmap:${t}`),r.manager.itemError(t),r.manager.itemEnd(t)});Yi.add(`image-bitmap:${t}`,l),r.manager.itemStart(t)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var or=-90,lr=1,Cr=class extends Ge{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let i=new Mn(or,lr,t,e);i.layers=this.layers,this.add(i);let r=new Mn(or,lr,t,e);r.layers=this.layers,this.add(r);let a=new Mn(or,lr,t,e);a.layers=this.layers,this.add(a);let o=new Mn(or,lr,t,e);o.layers=this.layers,this.add(o);let l=new Mn(or,lr,t,e);l.layers=this.layers,this.add(l);let c=new Mn(or,lr,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,i,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===Wn)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===ur)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;let x=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let g=!1;t.isWebGLRenderer===!0?g=t.state.buffers.depth.getReversed():g=t.reversedDepthBuffer,t.setRenderTarget(n,0,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,2,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,3,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,4,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.mipmapsAutoUpdate=x,t.setRenderTarget(n,5,i),g&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(u,d,f),t.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},Cl=class extends Mn{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}};var Mu="\\[\\]\\.:\\/",Nm=new RegExp("["+Mu+"]","g"),bu="[^"+Mu+"]",Um="[^"+Mu.replace("\\.","")+"]",Fm=/((?:WC+[\/:])*)/.source.replace("WC",bu),Om=/(WCOD+)?/.source.replace("WCOD",Um),Bm=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",bu),zm=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",bu),km=new RegExp("^"+Fm+Om+Bm+zm+"$"),Hm=["material","materials","bones","map"],Jo=["__proto__","constructor","prototype"],Wh=class{constructor(t,e,n){let i=n||Be.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,i)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,r=n.length;i!==r;++i)n[i].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},Be=class s{constructor(t,e,n){this.path=e,this.parsedPath=n||s.parseTrackName(e),this.node=s.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new s.Composite(t,e,n):new s(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Nm,"")}static parseTrackName(t){let e=km.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let r=n.nodeName.substring(i+1);Hm.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=n(o.children);if(l)return l}return null},i=n(t.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)t[e++]=n[i]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,i=e.propertyName,r=e.propertyIndex;if(t||(t=s.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Ft("PropertyBinding: No target node found for track: "+this.path+".");return}if(Jo.includes(n)||Jo.includes(e.objectIndex)||Jo.includes(i)||Jo.includes(r)){Wt("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){Wt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Wt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Wt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Wt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Wt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){Wt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){Wt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[i];if(a===void 0){let c=e.nodeName;Wt("PropertyBinding: Trying to update property for track: "+c+"."+i+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(i==="morphTargetInfluences"){if(!t.geometry){Wt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Wt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}if(a[r]===void 0){Wt("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",t);return}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=i;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Be.Composite=Wh;Be.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Be.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Be.prototype.GetterByBindingType=[Be.prototype._getValue_direct,Be.prototype._getValue_array,Be.prototype._getValue_arrayElement,Be.prototype._getValue_toArray];Be.prototype.SetterByBindingTypeAndVersioning=[[Be.prototype._setValue_direct,Be.prototype._setValue_direct_setNeedsUpdate,Be.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Be.prototype._setValue_array,Be.prototype._setValue_array_setNeedsUpdate,Be.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Be.prototype._setValue_arrayElement,Be.prototype._setValue_arrayElement_setNeedsUpdate,Be.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Be.prototype._setValue_fromArray,Be.prototype._setValue_fromArray_setNeedsUpdate,Be.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var xM=new Float32Array(1);var Ru=class Ru{constructor(t,e,n,i){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,i)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,i){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=i,this}};Ru.prototype.isMatrix2=!0;var Xh=Ru;var Ni=Vm();function Vm(){let s=new ArrayBuffer(4),t=new Float32Array(s),e=new Uint32Array(s),n=new Uint32Array(512),i=new Uint32Array(512);for(let l=0;l<256;++l){let c=l-127;c<-27?(n[l]=0,n[l|256]=32768,i[l]=24,i[l|256]=24):c<-14?(n[l]=1024>>-c-14,n[l|256]=1024>>-c-14|32768,i[l]=-c-1,i[l|256]=-c-1):c<=15?(n[l]=c+15<<10,n[l|256]=c+15<<10|32768,i[l]=13,i[l|256]=13):c<128?(n[l]=31744,n[l|256]=64512,i[l]=24,i[l|256]=24):(n[l]=31744,n[l|256]=64512,i[l]=13,i[l|256]=13)}let r=new Uint32Array(2048),a=new Uint32Array(64),o=new Uint32Array(64);for(let l=1;l<1024;++l){let c=l<<13,h=0;for(;(c&8388608)===0;)c<<=1,h-=8388608;c&=-8388609,h+=947912704,r[l]=c|h}for(let l=1024;l<2048;++l)r[l]=939524096+(l-1024<<13);for(let l=1;l<31;++l)a[l]=l<<23;a[31]=1199570944,a[32]=2147483648;for(let l=33;l<63;++l)a[l]=2147483648+(l-32<<23);a[63]=3347054592;for(let l=1;l<64;++l)l!==32&&(o[l]=1024);return{floatView:t,uint32View:e,baseTable:n,shiftTable:i,mantissaTable:r,exponentTable:a,offsetTable:o}}function Gm(s){Math.abs(s)>65504&&Ft("DataUtils.toHalfFloat(): Value out of range."),s=ee(s,-65504,65504),Ni.floatView[0]=s;let t=Ni.uint32View[0],e=t>>23&511;return Ni.baseTable[e]+((t&8388607)>>Ni.shiftTable[e])}function Wm(s){let t=s>>10;return Ni.uint32View[0]=Ni.mantissaTable[Ni.offsetTable[t]+(s&1023)]+Ni.exponentTable[t],Ni.floatView[0]}var Ir=class{static toHalfFloat(t){return Gm(t)}static fromHalfFloat(t){return Wm(t)}};function wu(s,t,e,n){let i=Xm(n);switch(e){case cu:return s*t;case Fl:return s*t/i.components*i.byteLength;case Ol:return s*t/i.components*i.byteLength;case is:return s*t*2/i.components*i.byteLength;case Bl:return s*t*2/i.components*i.byteLength;case hu:return s*t*3/i.components*i.byteLength;case Ln:return s*t*4/i.components*i.byteLength;case zl:return s*t*4/i.components*i.byteLength;case Za:case $a:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Ja:case Ka:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Hl:case Gl:return Math.max(s,16)*Math.max(t,8)/4;case kl:case Vl:return Math.max(s,8)*Math.max(t,8)/2;case Wl:case Xl:case Yl:case Zl:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case ql:case ja:case $l:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Jl:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Kl:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case jl:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case Ql:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case tc:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case ec:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case nc:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case ic:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case sc:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case rc:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case ac:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case oc:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case lc:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case cc:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case hc:case uc:case dc:return Math.ceil(s/4)*Math.ceil(t/4)*16;case fc:case pc:return Math.ceil(s/4)*Math.ceil(t/4)*8;case Qa:case mc:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Xm(s){switch(s){case Pn:case ru:return{byteLength:1,components:1};case Dr:case au:case mn:return{byteLength:2,components:1};case Nl:case Ul:return{byteLength:2,components:4};case ii:case Dl:case bn:return{byteLength:4,components:1};case ou:case lu:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?Ft("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function lf(){let s=null,t=!1,e=null,n=null;function i(r,a){n=s.requestAnimationFrame(i),e(r,a)}return{start:function(){t!==!0&&e!==null&&s!==null&&(n=s.requestAnimationFrame(i),t=!0)},stop:function(){s!==null&&s.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function Jm(s){let t=new WeakMap;function e(l,c){let h=l.array,u=l.usage,d=h.byteLength,f=s.createBuffer();s.bindBuffer(c,f),s.bufferData(c,h,u),l.onUploadCallback();let p;if(h instanceof Float32Array)p=s.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)p=s.HALF_FLOAT;else if(h instanceof Uint16Array)p=s.UNSIGNED_SHORT;else if(h instanceof Int16Array)p=s.SHORT;else if(h instanceof Uint32Array)p=s.UNSIGNED_INT;else if(h instanceof Int32Array)p=s.INT;else if(h instanceof Int8Array)p=s.BYTE;else if(h instanceof Uint8Array)p=s.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)p=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:f,type:p,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:d}}function n(l,c,h){let u=c.array,d=c.updateRanges;if(s.bindBuffer(h,l),d.length===0)s.bufferSubData(h,0,u);else{d.sort(i);let f=0;for(let p=1;p<d.length;p++){let x=d[f],g=d[p];g.start<=x.start+x.count+1?x.count=Math.max(x.count,g.start+g.count-x.start):(++f,d[f]=g)}d.length=f+1;for(let p=0,x=d.length;p<x;p++){let g=d[p];s.bufferSubData(h,g.start*u.BYTES_PER_ELEMENT,u,g.start,g.count)}c.clearUpdateRanges()}c.onUploadCallback()}function i(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),t.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);let c=t.get(l);c&&(s.deleteBuffer(c.buffer),t.delete(l))}function o(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let u=t.get(l);(!u||u.version<l.version)&&t.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let h=t.get(l);if(h===void 0)t.set(l,e(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,l,c),h.version=l.version}}return{get:r,remove:a,update:o}}var Km=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,jm=`#ifdef USE_ALPHAHASH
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
#endif`,Qm=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,tg=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,eg=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,ng=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,ig=`#ifdef USE_AOMAP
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
#endif`,sg=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,rg=`#ifdef USE_BATCHING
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
#endif`,ag=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,og=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,lg=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,cg=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,hg=`#ifdef USE_IRIDESCENCE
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
#endif`,ug=`#ifdef USE_BUMPMAP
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
#endif`,dg=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,fg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,pg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,mg=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,gg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,xg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,_g=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,yg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,vg=`#define PI 3.141592653589793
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
} // validated`,Mg=`vec3 transformedNormal = objectNormal;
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
#endif`,bg=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,wg=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Sg=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Eg=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Tg="gl_FragColor = linearToOutputTexel( gl_FragColor );",Ag=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Rg=`#ifdef USE_ENVMAP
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
#endif`,Cg=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Ig=`#ifdef USE_ENVMAP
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
#endif`,Pg=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Lg=`#ifdef USE_ENVMAP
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
#endif`,Dg=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Ng=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Ug=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Fg=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Og=`#ifdef USE_GRADIENTMAP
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
}`,Bg=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,zg=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,kg=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Hg=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,Vg=`#ifdef USE_ANISOTROPY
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
#endif`,Gg=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Wg=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Xg=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,qg=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Yg=`PhysicalMaterial material;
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
#endif`,Zg=`uniform sampler2D dfgLUT;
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
}`,$g=`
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
#endif`,Jg=`#if defined( RE_IndirectDiffuse )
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
#endif`,Kg=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,jg=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,Qg=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,t1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,e1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,n1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,i1=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,s1=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,r1=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,a1=`#if defined( USE_POINTS_UV )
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
#endif`,o1=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,l1=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,c1=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,h1=`#if defined( USE_MORPHCOLORS )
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
#endif`,u1=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,d1=`#ifdef USE_MORPHTARGETS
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
#endif`,f1=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,p1=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,m1=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,g1=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,x1=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,_1=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,y1=`#ifdef USE_NORMALMAP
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
#endif`,v1=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,M1=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,b1=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,w1=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,S1=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,E1=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,T1=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,A1=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,R1=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,C1=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,I1=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,P1=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,L1=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,D1=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,N1=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,U1=`float getShadowMask() {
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
}`,F1=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,O1=`#ifdef USE_SKINNING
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
#endif`,B1=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,z1=`#ifdef USE_SKINNING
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
#endif`,k1=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,H1=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,V1=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,G1=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,W1=`#ifdef USE_TRANSMISSION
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
#endif`,X1=`#ifdef USE_TRANSMISSION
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
#endif`,q1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Y1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Z1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,$1=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,J1=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,K1=`uniform sampler2D t2D;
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
}`,j1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Q1=`uniform float backgroundBlurriness;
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
}`,tx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,ex=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,nx=`#include <common>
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
}`,ix=`#if DEPTH_PACKING == 3200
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
}`,sx=`#define DISTANCE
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
}`,rx=`#define DISTANCE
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
}`,ax=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,ox=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,lx=`uniform float scale;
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
}`,cx=`uniform vec3 diffuse;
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
}`,hx=`#include <common>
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
}`,ux=`uniform vec3 diffuse;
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
}`,dx=`#define LAMBERT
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
}`,fx=`#define LAMBERT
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
}`,px=`#define MATCAP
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
}`,mx=`#define MATCAP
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
}`,gx=`#define NORMAL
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
}`,xx=`#define NORMAL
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
}`,_x=`#define PHONG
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
}`,yx=`#define PHONG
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
}`,vx=`#define STANDARD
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
}`,Mx=`#define STANDARD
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
}`,bx=`#define TOON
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
}`,wx=`#define TOON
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
}`,Sx=`uniform float size;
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
}`,Ex=`uniform vec3 diffuse;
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
}`,Tx=`#include <common>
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
}`,Ax=`uniform vec3 color;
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
}`,Rx=`uniform float rotation;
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
}`,Cx=`uniform vec3 diffuse;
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
}`,Xt={alphahash_fragment:Km,alphahash_pars_fragment:jm,alphamap_fragment:Qm,alphamap_pars_fragment:tg,alphatest_fragment:eg,alphatest_pars_fragment:ng,aomap_fragment:ig,aomap_pars_fragment:sg,batching_pars_vertex:rg,batching_vertex:ag,begin_vertex:og,beginnormal_vertex:lg,bsdfs:cg,iridescence_fragment:hg,bumpmap_pars_fragment:ug,clipping_planes_fragment:dg,clipping_planes_pars_fragment:fg,clipping_planes_pars_vertex:pg,clipping_planes_vertex:mg,color_fragment:gg,color_pars_fragment:xg,color_pars_vertex:_g,color_vertex:yg,common:vg,defaultnormal_vertex:Mg,displacementmap_pars_vertex:bg,displacementmap_vertex:wg,emissivemap_fragment:Sg,emissivemap_pars_fragment:Eg,colorspace_fragment:Tg,colorspace_pars_fragment:Ag,envmap_fragment:Rg,envmap_common_pars_fragment:Cg,envmap_pars_fragment:Ig,envmap_pars_vertex:Pg,envmap_physical_pars_fragment:Vg,envmap_vertex:Lg,fog_vertex:Dg,fog_pars_vertex:Ng,fog_fragment:Ug,fog_pars_fragment:Fg,gradientmap_pars_fragment:Og,lightmap_pars_fragment:Bg,lights_lambert_fragment:zg,lights_lambert_pars_fragment:kg,lights_pars_begin:Hg,lights_toon_fragment:Gg,lights_toon_pars_fragment:Wg,lights_phong_fragment:Xg,lights_phong_pars_fragment:qg,lights_physical_fragment:Yg,lights_physical_pars_fragment:Zg,lights_fragment_begin:$g,lights_fragment_maps:Jg,lights_fragment_end:Kg,lightprobes_pars_fragment:jg,logdepthbuf_fragment:Qg,logdepthbuf_pars_fragment:t1,logdepthbuf_pars_vertex:e1,logdepthbuf_vertex:n1,map_fragment:i1,map_pars_fragment:s1,map_particle_fragment:r1,map_particle_pars_fragment:a1,metalnessmap_fragment:o1,metalnessmap_pars_fragment:l1,morphinstance_vertex:c1,morphcolor_vertex:h1,morphnormal_vertex:u1,morphtarget_pars_vertex:d1,morphtarget_vertex:f1,normal_fragment_begin:p1,normal_fragment_maps:m1,normal_pars_fragment:g1,normal_pars_vertex:x1,normal_vertex:_1,normalmap_pars_fragment:y1,clearcoat_normal_fragment_begin:v1,clearcoat_normal_fragment_maps:M1,clearcoat_pars_fragment:b1,iridescence_pars_fragment:w1,opaque_fragment:S1,packing:E1,premultiplied_alpha_fragment:T1,project_vertex:A1,dithering_fragment:R1,dithering_pars_fragment:C1,roughnessmap_fragment:I1,roughnessmap_pars_fragment:P1,shadowmap_pars_fragment:L1,shadowmap_pars_vertex:D1,shadowmap_vertex:N1,shadowmask_pars_fragment:U1,skinbase_vertex:F1,skinning_pars_vertex:O1,skinning_vertex:B1,skinnormal_vertex:z1,specularmap_fragment:k1,specularmap_pars_fragment:H1,tonemapping_fragment:V1,tonemapping_pars_fragment:G1,transmission_fragment:W1,transmission_pars_fragment:X1,uv_pars_fragment:q1,uv_pars_vertex:Y1,uv_vertex:Z1,worldpos_vertex:$1,background_vert:J1,background_frag:K1,backgroundCube_vert:j1,backgroundCube_frag:Q1,cube_vert:tx,cube_frag:ex,depth_vert:nx,depth_frag:ix,distance_vert:sx,distance_frag:rx,equirect_vert:ax,equirect_frag:ox,linedashed_vert:lx,linedashed_frag:cx,meshbasic_vert:hx,meshbasic_frag:ux,meshlambert_vert:dx,meshlambert_frag:fx,meshmatcap_vert:px,meshmatcap_frag:mx,meshnormal_vert:gx,meshnormal_frag:xx,meshphong_vert:_x,meshphong_frag:yx,meshphysical_vert:vx,meshphysical_frag:Mx,meshtoon_vert:bx,meshtoon_frag:wx,points_vert:Sx,points_frag:Ex,shadow_vert:Tx,shadow_frag:Ax,sprite_vert:Rx,sprite_frag:Cx},so=class extends dn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new La(i),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},i=new Ki(5,5,5),r=new fn({name:"CubemapFromEquirect",uniforms:Us(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:pn,blending:Ps});r.uniforms.tEquirect.value=e;let a=new Vt(i,r),o=e.minFilter;return e.minFilter===Oi&&(e.minFilter=je),new Cr(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,i=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,i);t.setRenderTarget(r)}},vc=class{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new Cr(1,10,null),this._boxMesh=new Vt(new Ki(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let n;return t.mapping===Fi||t.mapping===ns?(this._cubemapMaterial===null&&(this._cubemapMaterial=Hd(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=kd(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=t,this.render(e,0,n),e}render(t,e,n){let i=this._boxMesh,r=this._cubeCamera;i.material=n,r.renderTarget=t,r.activeMipmapLevel=e;let a=t.width>>e;t.viewport.set(0,0,a,a),r.update(this._renderer,i),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Hd(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=kd(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function Mc(s,t,e){return new so(s,{minFilter:Oi,generateMipmaps:t,type:mn,colorSpace:ba,depthBuffer:e})}function Ur(s,t,e){return new fn({name:s,uniforms:t,vertexShader:Xt.cube_vert,fragmentShader:e,side:pn,blending:Ps,depthTest:!1,depthWrite:!1})}function kd(s){return Ur(s+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function Hd(s){return Ur(s+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var Ix=256,Vd=256,Px=512,Pu=class{constructor(t){this._cubeMapGenerator=new vc(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,n=null){let i=e*9-1,r=(i<0?Math.max(i+1,0):Math.pow(2,i))/64,a=Math.min(Math.max(eo(6/r),16),Ix),o=Math.min(2*a,Vd),l=2/o,c=2/a,h=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=Mc(a,!1,!1),n.texture.minFilter=je);let u=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=Lx());let d=this._blurMaterial.uniforms;return d.envMap.value=u.texture,d.falloff.value=-.5/(h*h),d.level.value=Math.log2(u.width/o),d.sourceSize.value=o,d.radius.value=a>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){let e=t.image,i=t.mapping===Fi||t.mapping===ns?e[0].width||e[0].image.width:e.width/8,r=Math.min(Math.max(eo(i),Vd),Px);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Mc(r,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}};function Lx(){return Ur("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}var Tt={common:{diffuse:{value:new Ct(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new $t},alphaMap:{value:null},alphaMapTransform:{value:new $t},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new $t}},envmap:{envMap:{value:null},envMapRotation:{value:new $t},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new $t}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new $t}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new $t},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new $t},normalScale:{value:new gt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new $t},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new $t}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new $t}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new $t}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ct(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Ct(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new $t},alphaTest:{value:0},uvTransform:{value:new $t}},sprite:{diffuse:{value:new Ct(16777215)},opacity:{value:1},center:{value:new gt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new $t},alphaMap:{value:null},alphaMapTransform:{value:new $t},alphaTest:{value:0}}},Si={basic:{uniforms:wn([Tt.common,Tt.specularmap,Tt.envmap,Tt.aomap,Tt.lightmap,Tt.fog]),vertexShader:Xt.meshbasic_vert,fragmentShader:Xt.meshbasic_frag},lambert:{uniforms:wn([Tt.common,Tt.specularmap,Tt.envmap,Tt.aomap,Tt.lightmap,Tt.emissivemap,Tt.bumpmap,Tt.normalmap,Tt.displacementmap,Tt.fog,Tt.lights,{emissive:{value:new Ct(0)},envMapIntensity:{value:1}}]),vertexShader:Xt.meshlambert_vert,fragmentShader:Xt.meshlambert_frag},phong:{uniforms:wn([Tt.common,Tt.specularmap,Tt.envmap,Tt.aomap,Tt.lightmap,Tt.emissivemap,Tt.bumpmap,Tt.normalmap,Tt.displacementmap,Tt.fog,Tt.lights,{emissive:{value:new Ct(0)},specular:{value:new Ct(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Xt.meshphong_vert,fragmentShader:Xt.meshphong_frag},standard:{uniforms:wn([Tt.common,Tt.envmap,Tt.aomap,Tt.lightmap,Tt.emissivemap,Tt.bumpmap,Tt.normalmap,Tt.displacementmap,Tt.roughnessmap,Tt.metalnessmap,Tt.fog,Tt.lights,{emissive:{value:new Ct(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Xt.meshphysical_vert,fragmentShader:Xt.meshphysical_frag},toon:{uniforms:wn([Tt.common,Tt.aomap,Tt.lightmap,Tt.emissivemap,Tt.bumpmap,Tt.normalmap,Tt.displacementmap,Tt.gradientmap,Tt.fog,Tt.lights,{emissive:{value:new Ct(0)}}]),vertexShader:Xt.meshtoon_vert,fragmentShader:Xt.meshtoon_frag},matcap:{uniforms:wn([Tt.common,Tt.bumpmap,Tt.normalmap,Tt.displacementmap,Tt.fog,{matcap:{value:null}}]),vertexShader:Xt.meshmatcap_vert,fragmentShader:Xt.meshmatcap_frag},points:{uniforms:wn([Tt.points,Tt.fog]),vertexShader:Xt.points_vert,fragmentShader:Xt.points_frag},dashed:{uniforms:wn([Tt.common,Tt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Xt.linedashed_vert,fragmentShader:Xt.linedashed_frag},depth:{uniforms:wn([Tt.common,Tt.displacementmap]),vertexShader:Xt.depth_vert,fragmentShader:Xt.depth_frag},normal:{uniforms:wn([Tt.common,Tt.bumpmap,Tt.normalmap,Tt.displacementmap,{opacity:{value:1}}]),vertexShader:Xt.meshnormal_vert,fragmentShader:Xt.meshnormal_frag},sprite:{uniforms:wn([Tt.sprite,Tt.fog]),vertexShader:Xt.sprite_vert,fragmentShader:Xt.sprite_frag},background:{uniforms:{uvTransform:{value:new $t},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Xt.background_vert,fragmentShader:Xt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new $t}},vertexShader:Xt.backgroundCube_vert,fragmentShader:Xt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Xt.cube_vert,fragmentShader:Xt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Xt.equirect_vert,fragmentShader:Xt.equirect_frag},distance:{uniforms:wn([Tt.common,Tt.displacementmap,{referencePosition:{value:new L},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Xt.distance_vert,fragmentShader:Xt.distance_frag},shadow:{uniforms:wn([Tt.lights,Tt.fog,{color:{value:new Ct(0)},opacity:{value:1}}]),vertexShader:Xt.shadow_vert,fragmentShader:Xt.shadow_frag}};Si.physical={uniforms:wn([Si.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new $t},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new $t},clearcoatNormalScale:{value:new gt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new $t},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new $t},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new $t},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new $t},sheen:{value:0},sheenColor:{value:new Ct(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new $t},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new $t},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new $t},transmissionSamplerSize:{value:new gt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new $t},attenuationDistance:{value:0},attenuationColor:{value:new Ct(0)},specularColor:{value:new Ct(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new $t},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new $t},anisotropyVector:{value:new gt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new $t}}]),vertexShader:Xt.meshphysical_vert,fragmentShader:Xt.meshphysical_frag};var _c={r:0,b:0,g:0},Dx=new Ot,cf=new $t;cf.set(-1,0,0,0,1,0,0,0,1);function Nx(s,t,e,n,i,r){let a=new Ct(0),o=i===!0?0:1,l,c,h=null,u=0,d=null,f=new WeakMap,p=null;function x(E){let M=E.isScene===!0?E.background:null;if(M&&M.isTexture){let _=M.mapping;(_===Fi||_===ns||_===Ds||_===Ya)&&E.backgroundBlurriness>0&&M.isPMREMTexture===!1?M=g(E):M=t.get(M)}return M}function g(E){let M=E.background,_=f.get(E);_===void 0&&(_={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){_.texture.removeEventListener("dispose",_.onTextureDispose),_.texture=null,_.renderTarget.dispose(),_.renderTarget=null}},f.set(E,_));let v=E.backgroundBlurriness;if(_.texture!==M||_.version!==M.pmremVersion||_.blurriness!==v){let R=M.image;if(!(R&&(M.isCubeTexture===!0?R.length===6&&R.includes(void 0)===!1:R.height>0)))return null;p===null&&(p=new Pu(s)),_.renderTarget=p.fromTexture(M,v,_.renderTarget),_.texture!==M&&(_.texture!==null&&_.texture.removeEventListener("dispose",_.onTextureDispose),M.addEventListener("dispose",_.onTextureDispose),_.texture=M),_.version=M.pmremVersion,_.blurriness=v}return _.renderTarget.texture}function m(E){let M=!1,_=x(E);_===null?S(a,o):_&&_.isColor&&(S(_,1),M=!0);let v=s.xr.getEnvironmentBlendMode();v==="additive"?e.buffers.color.setClear(0,0,0,1,r):v==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(s.autoClear||M)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function y(E,M){let _=x(M);_&&_.isCubeTexture?(c===void 0&&(c=new Vt(new Ki(1,1,1),new fn({name:"BackgroundCubeMaterial",uniforms:Us(Si.backgroundCube.uniforms),vertexShader:Si.backgroundCube.vertexShader,fragmentShader:Si.backgroundCube.fragmentShader,side:pn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(v,R,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=_,c.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Dx.makeRotationFromEuler(M.backgroundRotation)).transpose(),_.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(cf),c.material.toneMapped=ge.getTransfer(_.colorSpace)!==Ce,(h!==_||u!==_.version||d!==s.toneMapping)&&(c.material.needsUpdate=!0,h=_,u=_.version,d=s.toneMapping),c.layers.enableAll(),E.unshift(c,c.geometry,c.material,0,0,null)):_&&_.isTexture&&(l===void 0&&(l=new Vt(new On(2,2),new fn({name:"BackgroundMaterial",uniforms:Us(Si.background.uniforms),vertexShader:Si.background.vertexShader,fragmentShader:Si.background.fragmentShader,side:vi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=_,l.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,l.material.toneMapped=ge.getTransfer(_.colorSpace)!==Ce,_.matrixAutoUpdate===!0&&_.updateMatrix(),l.material.uniforms.uvTransform.value.copy(_.matrix),(h!==_||u!==_.version||d!==s.toneMapping)&&(l.material.needsUpdate=!0,h=_,u=_.version,d=s.toneMapping),l.layers.enableAll(),E.unshift(l,l.geometry,l.material,0,0,null))}function S(E,M){E.getRGB(_c,vu(s)),e.buffers.color.setClear(_c.r,_c.g,_c.b,M,r)}function b(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),f=new WeakMap,p!==null&&(p.dispose(),p=null)}return{getClearColor:function(){return a},setClearColor:function(E,M=1){a.set(E),o=M,S(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(E){o=E,S(a,o)},render:m,addToRenderList:y,dispose:b}}function Ux(s,t){let e=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=d(null),r=i,a=!1;function o(P,F,C,V,G){let U=!1,N=u(P,V,C,F);r!==N&&(r=N,c(r.object)),U=f(P,V,C,G),U&&p(P,V,C,G),G!==null&&t.update(G,s.ELEMENT_ARRAY_BUFFER),(U||a)&&(a=!1,b(P,F,C,V),G!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(G).buffer))}function l(){return s.createVertexArray()}function c(P){return s.bindVertexArray(P)}function h(P){return s.deleteVertexArray(P)}function u(P,F,C,V){let G=V.wireframe===!0,U=n[F.id];U===void 0&&(U={},n[F.id]=U);let N=P.isInstancedMesh===!0?P.id:0,D=U[N];D===void 0&&(D={},U[N]=D);let k=D[C.id];k===void 0&&(k={},D[C.id]=k);let Y=k[G];return Y===void 0&&(Y=d(l()),k[G]=Y),Y}function d(P){let F=[],C=[],V=[];for(let G=0;G<e;G++)F[G]=0,C[G]=0,V[G]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:F,enabledAttributes:C,attributeDivisors:V,object:P,attributes:{},index:null}}function f(P,F,C,V){let G=r.attributes,U=F.attributes,N=0,D=C.getAttributes();for(let k in D)if(D[k].location>=0){let it=G[k],ht=U[k];if(ht===void 0&&(k==="instanceMatrix"&&P.instanceMatrix&&(ht=P.instanceMatrix),k==="instanceColor"&&P.instanceColor&&(ht=P.instanceColor)),it===void 0||it.attribute!==ht||ht&&it.data!==ht.data)return!0;N++}return r.attributesNum!==N||r.index!==V}function p(P,F,C,V){let G={},U=F.attributes,N=0,D=C.getAttributes();for(let k in D)if(D[k].location>=0){let it=U[k];it===void 0&&(k==="instanceMatrix"&&P.instanceMatrix&&(it=P.instanceMatrix),k==="instanceColor"&&P.instanceColor&&(it=P.instanceColor));let ht={};ht.attribute=it,it&&it.data&&(ht.data=it.data),G[k]=ht,N++}r.attributes=G,r.attributesNum=N,r.index=V}function x(){let P=r.newAttributes;for(let F=0,C=P.length;F<C;F++)P[F]=0}function g(P){m(P,0)}function m(P,F){let C=r.newAttributes,V=r.enabledAttributes,G=r.attributeDivisors;C[P]=1,V[P]===0&&(s.enableVertexAttribArray(P),V[P]=1),G[P]!==F&&(s.vertexAttribDivisor(P,F),G[P]=F)}function y(){let P=r.newAttributes,F=r.enabledAttributes;for(let C=0,V=F.length;C<V;C++)F[C]!==P[C]&&(s.disableVertexAttribArray(C),F[C]=0)}function S(P,F,C,V,G,U,N){N===!0?s.vertexAttribIPointer(P,F,C,G,U):s.vertexAttribPointer(P,F,C,V,G,U)}function b(P,F,C,V){x();let G=V.attributes,U=C.getAttributes(),N=F.defaultAttributeValues;for(let D in U){let k=U[D];if(k.location>=0){let Y=G[D];if(Y===void 0&&(D==="instanceMatrix"&&P.instanceMatrix&&(Y=P.instanceMatrix),D==="instanceColor"&&P.instanceColor&&(Y=P.instanceColor)),Y!==void 0){let it=Y.normalized,ht=Y.itemSize,H=t.get(Y);if(H===void 0)continue;let B=H.buffer,K=H.type,et=H.bytesPerElement,pt=K===s.INT||K===s.UNSIGNED_INT||Y.gpuType===Dl;if(Y.isInterleavedBufferAttribute){let lt=Y.data,St=lt.isInterleavedBuffer===!0?lt.stride:lt.itemSize,jt=Y.offset;if(lt.isInstancedInterleavedBuffer||lt.isInstancedBufferAttribute){for(let Et=0;Et<k.locationSize;Et++)m(k.location+Et,lt.meshPerAttribute);P.isInstancedMesh!==!0&&V._maxInstanceCount===void 0&&(V._maxInstanceCount=lt.meshPerAttribute*lt.count)}else for(let Et=0;Et<k.locationSize;Et++)g(k.location+Et);s.bindBuffer(s.ARRAY_BUFFER,B);for(let Et=0;Et<k.locationSize;Et++)S(k.location+Et,ht/k.locationSize,K,it,St*et,(jt+ht/k.locationSize*Et)*et,pt)}else{if(Y.isInstancedBufferAttribute){for(let lt=0;lt<k.locationSize;lt++)m(k.location+lt,Y.meshPerAttribute);P.isInstancedMesh!==!0&&V._maxInstanceCount===void 0&&(V._maxInstanceCount=Y.meshPerAttribute*Y.count)}else for(let lt=0;lt<k.locationSize;lt++)g(k.location+lt);s.bindBuffer(s.ARRAY_BUFFER,B);for(let lt=0;lt<k.locationSize;lt++)S(k.location+lt,ht/k.locationSize,K,it,ht*et,ht/k.locationSize*lt*et,pt)}}else if(N!==void 0){let it=N[D];if(it!==void 0)switch(it.length){case 2:s.vertexAttrib2fv(k.location,it);break;case 3:s.vertexAttrib3fv(k.location,it);break;case 4:s.vertexAttrib4fv(k.location,it);break;default:s.vertexAttrib1fv(k.location,it)}}}}y()}function E(){R();for(let P in n){let F=n[P];for(let C in F){let V=F[C];for(let G in V){let U=V[G];for(let N in U)h(U[N].object),delete U[N];delete V[G]}}delete n[P]}}function M(P){if(n[P.id]===void 0)return;let F=n[P.id];for(let C in F){let V=F[C];for(let G in V){let U=V[G];for(let N in U)h(U[N].object),delete U[N];delete V[G]}}delete n[P.id]}function _(P){for(let F in n){let C=n[F];for(let V in C){let G=C[V];if(G[P.id]===void 0)continue;let U=G[P.id];for(let N in U)h(U[N].object),delete U[N];delete G[P.id]}}}function v(P){for(let F in n){let C=n[F],V=P.isInstancedMesh===!0?P.id:0,G=C[V];if(G!==void 0){for(let U in G){let N=G[U];for(let D in N)h(N[D].object),delete N[D];delete G[U]}delete C[V],Object.keys(C).length===0&&delete n[F]}}}function R(){A(),a=!0,r!==i&&(r=i,c(r.object))}function A(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:o,reset:R,resetDefaultState:A,dispose:E,releaseStatesOfGeometry:M,releaseStatesOfObject:v,releaseStatesOfProgram:_,initAttributes:x,enableAttribute:g,disableUnusedAttributes:y}}function Fx(s,t,e){let n;function i(l){n=l}function r(l,c){s.drawArrays(n,l,c),e.update(c,n,1)}function a(l,c,h){h!==0&&(s.drawArraysInstanced(n,l,c,h),e.update(c,n,h))}function o(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let d=0;for(let f=0;f<h;f++)d+=c[f];e.update(d,n,1)}this.setMode=i,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function Ox(s,t,e,n){let i;function r(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){let _=t.get("EXT_texture_filter_anisotropic");i=s.getParameter(_.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function a(_){return!(_!==Ln&&n.convert(_)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(_){let v=_===mn&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(_!==Pn&&_!==bn&&!v&&n.convert(_)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE))}function l(_){if(_==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";_="mediump"}return _==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(Ft("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),d=e.logarithmicDepthBuffer===!0&&u===!1;e.reversedDepthBuffer===!0&&u===!1&&Ft("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&u===!0&&Ft("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),p=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=s.getParameter(s.MAX_TEXTURE_SIZE),g=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),m=s.getParameter(s.MAX_VERTEX_ATTRIBS),y=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),S=s.getParameter(s.MAX_VARYING_VECTORS),b=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),E=s.getParameter(s.MAX_SAMPLES),M=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:u,maxTextures:f,maxVertexTextures:p,maxTextureSize:x,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:y,maxVaryings:S,maxFragmentUniforms:b,maxSamples:E,samples:M}}function Bx(s){let t=this,e=null,n=0,i=!1,r=!1,a=new Qn,o=new $t,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||n!==0||i;return i=d,n=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,f){let p=u.clippingPlanes,x=u.clipIntersection,g=u.clipShadows,m=s.get(u);if(!i||p===null||p.length===0||r&&!g)r?h(null):c();else{let y=r?0:n,S=y*4,b=m.clippingState||null;l.value=b,b=h(p,d,S,f);for(let E=0;E!==S;++E)b[E]=e[E];m.clippingState=b,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,d,f,p){let x=u!==null?u.length:0,g=null;if(x!==0){if(g=l.value,p!==!0||g===null){let m=f+x*4,y=d.matrixWorldInverse;o.getNormalMatrix(y),(g===null||g.length<m)&&(g=new Float32Array(m));for(let S=0,b=f;S!==x;++S,b+=4)a.copy(u[S]).applyMatrix4(y,o),a.normal.toArray(g,b),g[b+3]=a.constant}l.value=g,l.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,g}}var Gd=256,zx=3,kx=20,hf=256,uf=16,Hx=3,Vx=new L,Gx=new Ct,ss=class s{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new vc(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,i=100,r={}){let{size:a=256,position:o=Vx}=r,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);let u=l.autoClear,d=l.autoClearColor,f=l.autoClearDepth,p=l.autoClearStencil,x=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,x===null&&(t.background=l.getClearColor(Gx));let g=new Cr(n,i,h);return g.position.copy(o),g.update(l,t),l.autoClear=u,l.autoClearColor=d,l.autoClearDepth=f,l.autoClearStencil=p,t.background=x,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(Gd,eo(t))}_fromTexture(t,e){t.mapping===Fi||t.mapping===ns?this._setSize(t.image.length===0?Gd:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let n=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let t=this._cubeSize,e=Mc(t,!1,!1),n=Math.log2(t)-zx;for(let i=0;i<=n;i++)e.texture.mipmaps.push({width:t>>i,height:t>>i});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Mc(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=Wx(),this._integrationMaterial=Xx());let e=this._cubeSize,n=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/uf);for(let a=0;a<=n;a++){let o=s.lodToRoughness(a,n);if(a>n-Hx)r.roughness.value=o,this._cubeMapGenerator.render(t,a,this._integrationMaterial);else{let l=o>0?Math.log2(e)+.5*Math.log2(6/(hf*Math.pow(o,4)))+.5:0;i.roughness.value=o,i.lodBias.value=l,this._cubeMapGenerator.render(t,a,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=qx());let n=this._blurMaterial,i=n.uniforms,r=this._sourceTarget;i.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,i.envMap.value=r.texture,this._cubeMapGenerator.render(t,0,n),i.envMap.value=t.texture,this._cubeMapGenerator.render(r,0,n)}};function Wx(){return Ur("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${hf}u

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
	`)}function Xx(){return Ur("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:uf}},`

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
	`)}function qx(){return Ur("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${kx}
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
	`)}function Yx(s){let t=new WeakMap,e=new WeakMap,n=null;function i(d,f=!1){return d==null?null:f?a(d):r(d)}function r(d){if(d&&d.isTexture){let f=d.mapping;if(f===Ds||f===Ya)if(t.has(d)){let p=t.get(d).texture;return o(p,d.mapping)}else{let p=d.image;if(p&&p.height>0){let x=new so(p.height);return x.fromEquirectangularTexture(s,d),t.set(d,x),d.addEventListener("dispose",c),o(x.texture,d.mapping)}else return null}}return d}function a(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let f=d.mapping,p=f===Ds||f===Ya,x=f===Fi||f===ns;if(p||x){let g=e.get(d),m=g!==void 0?g.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==m)return n===null&&(n=new ss(s)),g=p?n.fromEquirectangular(d,g):n.fromCubemap(d,g),g.texture.pmremVersion=d.pmremVersion,e.set(d,g),g.texture;if(g!==void 0)return g.texture;{let y=d.image;return p&&y&&y.height>0||x&&y&&l(y)?(n===null&&(n=new ss(s)),g=p?n.fromEquirectangular(d):n.fromCubemap(d),g.texture.pmremVersion=d.pmremVersion,e.set(d,g),d.addEventListener("dispose",h),g.texture):null}}}return d}function o(d,f){return f===Ds?d.mapping=Fi:f===Ya&&(d.mapping=ns),d}function l(d){let f=0,p=6;for(let x=0;x<p;x++)d[x]!==void 0&&f++;return f===p}function c(d){let f=d.target;f.removeEventListener("dispose",c);let p=t.get(f);p!==void 0&&(t.delete(f),p.dispose())}function h(d){let f=d.target;f.removeEventListener("dispose",h);let p=e.get(f);p!==void 0&&(e.delete(f),p.dispose())}function u(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:i,dispose:u}}function Zx(s){let t={};function e(n){if(t[n]!==void 0)return t[n];let i=s.getExtension(n);return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let i=e(n);return i===null&&ui("WebGLRenderer: "+n+" extension not supported."),i}}}function $x(s,t,e,n){let i={},r=new WeakMap,a=new FinalizationRegistry(p=>delete i[p]);function o(p){l(p.target)}function l(p){p.index!==null&&t.remove(p.index);for(let g in p.attributes)t.remove(p.attributes[g]);p.removeEventListener("dispose",o),delete i[p.id],a.unregister(p);let x=r.get(p);x&&(t.remove(x),r.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function c(p,x){return i[x.id]!==void 0||(x.addEventListener("dispose",o),i[x.id]=new WeakRef(x),a.register(x,x.id,x),e.memory.geometries++),x}function h(p){let x=p.attributes;for(let g in x)t.update(x[g],s.ARRAY_BUFFER)}function u(p){let x=p.index,g=p.attributes.position,m=0;if(g===void 0)return;let y=x!==null?x.count:g.count-1,S=g.count>=65535?_r:xr,b=new S(Math.ceil(y/3)*6,1),E=b.array;if(x!==null){let _=x.array;m=x.version;for(let v=0,R=0;v<y;v+=3){let A=_[v+0],P=_[v+1],F=_[v+2];E[R++]=A,E[R++]=P,E[R++]=P,E[R++]=F,E[R++]=F,E[R++]=A}}else{m=g.version;for(let _=0,v=0;_<y;_+=3){let R=_+0,A=_+1,P=_+2;E[v++]=R,E[v++]=A,E[v++]=A,E[v++]=P,E[v++]=P,E[v++]=R}}b.version=m;let M=r.get(p);M&&t.remove(M),r.set(p,b)}function d(p){let x=r.get(p);if(x){let g=p.index;g!==null&&x.version<g.version&&u(p)}else u(p);return r.get(p)}function f(){for(let p in i){let x=i[p].deref();x!==void 0&&l(x)}}return{get:c,update:h,getWireframeAttribute:d,dispose:f}}function Jx(s,t,e){let n;function i(u){n=u}let r,a;function o(u){r=u.type,a=u.bytesPerElement}function l(u,d){s.drawElements(n,d,r,u*a),e.update(d,n,1)}function c(u,d,f){f!==0&&(s.drawElementsInstanced(n,d,r,u*a,f),e.update(d,n,f))}function h(u,d,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,u,0,f);let x=0;for(let g=0;g<f;g++)x+=d[g];e.update(x,n,1)}this.setMode=i,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function Kx(s){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case s.TRIANGLES:e.triangles+=o*(r/3);break;case s.LINES:e.lines+=o*(r/2);break;case s.LINE_STRIP:e.lines+=o*(r-1);break;case s.LINE_LOOP:e.lines+=o*r;break;case s.POINTS:e.points+=o*r;break;default:Wt("WebGLInfo: Unknown draw mode:",a);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function jx(s,t,e){let n=new WeakMap,i=new ne;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,d=n.get(o);if(d===void 0||d.count!==u){let R=function(){_.dispose(),n.delete(o),o.removeEventListener("dispose",R)};d!==void 0&&d.texture.dispose();let f=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,g=o.morphAttributes.position||[],m=o.morphAttributes.normal||[],y=o.morphAttributes.color||[],S=0;f===!0&&(S=1),p===!0&&(S=2),x===!0&&(S=3);let b=o.attributes.position.count*S,E=1;b>t.maxTextureSize&&(E=Math.ceil(b/t.maxTextureSize),b=t.maxTextureSize);let M=new Float32Array(b*E*4*u),_=new Ea(M,b,E,u);_.type=bn,_.needsUpdate=!0;let v=S*4;for(let A=0;A<u;A++){let P=g[A],F=m[A],C=y[A],V=b*E*4*A;for(let G=0;G<P.count;G++){let U=G*v;f===!0&&(i.fromBufferAttribute(P,G),M[V+U+0]=i.x,M[V+U+1]=i.y,M[V+U+2]=i.z,M[V+U+3]=0),p===!0&&(i.fromBufferAttribute(F,G),M[V+U+4]=i.x,M[V+U+5]=i.y,M[V+U+6]=i.z,M[V+U+7]=0),x===!0&&(i.fromBufferAttribute(C,G),M[V+U+8]=i.x,M[V+U+9]=i.y,M[V+U+10]=i.z,M[V+U+11]=C.itemSize===4?i.w:1)}}d={count:u,texture:_,size:new gt(b,E)},n.set(o,d),o.addEventListener("dispose",R)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",a.morphTexture,e);else{let f=0;for(let x=0;x<c.length;x++)f+=c[x];let p=o.morphTargetsRelative?1:1-f;l.getUniforms().setValue(s,"morphTargetBaseInfluence",p),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",d.size)}return{update:r}}function Qx(s,t,e,n,i){let r=new WeakMap;function a(c){let h=i.render.frame,u=c.geometry,d=t.get(c,u);if(r.get(d)!==h&&(t.update(d),r.set(d,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(e.update(c.instanceMatrix,s.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,s.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let f=c.skeleton;r.get(f)!==h&&(f.update(),r.set(f,h))}return d}function o(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:a,dispose:o}}var t_={[Kh]:"LINEAR_TONE_MAPPING",[jh]:"REINHARD_TONE_MAPPING",[Qh]:"CINEON_TONE_MAPPING",[tu]:"ACES_FILMIC_TONE_MAPPING",[eu]:"AGX_TONE_MAPPING",[nu]:"NEUTRAL_TONE_MAPPING",[qa]:"CUSTOM_TONE_MAPPING"};function e_(s,t,e,n,i,r){let a=new dn(t,e,{type:s,depthBuffer:i,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,h=new le;h.setAttribute("position",new Kt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new Kt([0,2,0,0,2,0],2));let u=new xl({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),d=new Vt(h,u),f=new Cs(-1,1,1,-1,0,1),p=null,x=null,g=!1,m,y=null,S=[],b=!1,E=performance.now();this.setSize=function(M,_){a.setSize(M,_),o!==null&&o.setSize(M,_),l!==null&&l.setSize(M,_);for(let v=0;v<S.length;v++){let R=S[v];R.setSize&&R.setSize(M,_)}},this.setEffects=function(M){S=M,b=S.length>0&&S[0].isRenderPass===!0;let _=a.width,v=a.height;S.length>0&&o===null&&(o=new dn(_,v,{type:mn,depthBuffer:!1,stencilBuffer:!1}),l=new dn(_,v,{type:mn,depthBuffer:!1,stencilBuffer:!1}));let R=i===!0&&S.some(A=>A.needsDepthTexture===!0);R!==(a.depthTexture!==null)&&(R===!0&&c===null&&(c=new ei(_,v),r===!0&&(c.format=bi,c.type=Ns)),a.dispose(),a.depthTexture=R?c:null,a.resolveDepthBuffer=R,a.storeMultisampledDepthBuffer=R);for(let A=0;A<S.length;A++){let P=S[A];P.setSize&&P.setSize(_,v),R&&P.needsDepthTexture===!0&&P.setDepthTexture&&P.setDepthTexture(c)}},this.begin=function(M,_){if(g||M.toneMapping===Mi&&S.length===0)return!1;if(y=_,_!==null){let v=_.width,R=_.height;(a.width!==v||a.height!==R)&&this.setSize(v,R)}return b===!1&&M.setRenderTarget(a),m=M.toneMapping,M.toneMapping=Mi,!0},this.hasRenderPass=function(){return b},this.end=function(M){M.toneMapping=m,g=!0;let _=performance.now(),v=(_-E)/1e3;E=_;let R=a,A=o;for(let P=0;P<S.length;P++){let F=S[P];F.enabled!==!1&&(F.render(M,A,R,v),F.needsSwap!==!1&&(R=A,A=A===o?l:o))}if(p!==M.outputColorSpace||x!==M.toneMapping){p=M.outputColorSpace,x=M.toneMapping,u.defines={},ge.getTransfer(p)===Ce&&(u.defines.SRGB_TRANSFER="");let P=t_[x];P&&(u.defines[P]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=R.texture,M.setRenderTarget(y),M.render(d,f),y=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),u.dispose()}}var df=new cn,ff=new ei(1,1),pf=new Da(1),mf=new Ea,gf=new cl,xf=new La,Wd=[],Xd=[],qd=new Float32Array(16),Yd=new Float32Array(9),Zd=new Float32Array(4);function Fr(s,t,e){let n=s[0];if(n<=0||n>0)return s;let i=t*e,r=Wd[i];if(r===void 0&&(r=new Float32Array(i),Wd[i]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,s[a].toArray(r,o)}return r}function Qe(s,t){if(s.length!==t.length)return!1;for(let e=0,n=s.length;e<n;e++)if(s[e]!==t[e])return!1;return!0}function tn(s,t){for(let e=0,n=t.length;e<n;e++)s[e]=t[e]}function wc(s,t){let e=Xd[t];e===void 0&&(e=new Int32Array(t),Xd[t]=e);for(let n=0;n!==t;++n)e[n]=s.allocateTextureUnit();return e}function n_(s,t){let e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function i_(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Qe(e,t))return;s.uniform2fv(this.addr,t),tn(e,t)}}function s_(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Qe(e,t))return;s.uniform3fv(this.addr,t),tn(e,t)}}function r_(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Qe(e,t))return;s.uniform4fv(this.addr,t),tn(e,t)}}function a_(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(Qe(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),tn(e,t)}else{if(Qe(e,n))return;Zd.set(n),s.uniformMatrix2fv(this.addr,!1,Zd),tn(e,n)}}function o_(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(Qe(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),tn(e,t)}else{if(Qe(e,n))return;Yd.set(n),s.uniformMatrix3fv(this.addr,!1,Yd),tn(e,n)}}function l_(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(Qe(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),tn(e,t)}else{if(Qe(e,n))return;qd.set(n),s.uniformMatrix4fv(this.addr,!1,qd),tn(e,n)}}function c_(s,t){let e=this.cache;t=Number(t),e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function h_(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Qe(e,t))return;s.uniform2iv(this.addr,t),tn(e,t)}}function u_(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Qe(e,t))return;s.uniform3iv(this.addr,t),tn(e,t)}}function d_(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Qe(e,t))return;s.uniform4iv(this.addr,t),tn(e,t)}}function f_(s,t){let e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function p_(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Qe(e,t))return;s.uniform2uiv(this.addr,t),tn(e,t)}}function m_(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Qe(e,t))return;s.uniform3uiv(this.addr,t),tn(e,t)}}function g_(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Qe(e,t))return;s.uniform4uiv(this.addr,t),tn(e,t)}}function Sc(s){return s.version===0&&(s.compareFunction=fu,s.needsUpdate=!0),s}function x_(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?r=Sc(ff):r=df,e.setTexture2D(t||r,i)}function __(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||gf,i)}function y_(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_CUBE_SHADOW?r=Sc(pf):r=xf,e.setTextureCube(t||r,i)}function v_(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||mf,i)}function M_(s){switch(s){case 5126:return n_;case 35664:return i_;case 35665:return s_;case 35666:return r_;case 35674:return a_;case 35675:return o_;case 35676:return l_;case 5124:case 35670:return c_;case 35667:case 35671:return h_;case 35668:case 35672:return u_;case 35669:case 35673:return d_;case 5125:return f_;case 36294:return p_;case 36295:return m_;case 36296:return g_;case 35678:case 36198:case 36298:case 36306:case 35682:return x_;case 35679:case 36299:case 36307:return __;case 35680:case 36300:case 36308:case 36293:return y_;case 36289:case 36303:case 36311:case 36292:return v_}}function b_(s,t){s.uniform1fv(this.addr,t)}function w_(s,t){let e=Fr(t,this.size,2);s.uniform2fv(this.addr,e)}function S_(s,t){let e=Fr(t,this.size,3);s.uniform3fv(this.addr,e)}function E_(s,t){let e=Fr(t,this.size,4);s.uniform4fv(this.addr,e)}function T_(s,t){let e=Fr(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function A_(s,t){let e=Fr(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function R_(s,t){let e=Fr(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function C_(s,t){s.uniform1iv(this.addr,t)}function I_(s,t){s.uniform2iv(this.addr,t)}function P_(s,t){s.uniform3iv(this.addr,t)}function L_(s,t){s.uniform4iv(this.addr,t)}function D_(s,t){s.uniform1uiv(this.addr,t)}function N_(s,t){s.uniform2uiv(this.addr,t)}function U_(s,t){s.uniform3uiv(this.addr,t)}function F_(s,t){s.uniform4uiv(this.addr,t)}function O_(s,t,e){let n=this.cache,i=t.length,r=wc(e,i);Qe(n,r)||(s.uniform1iv(this.addr,r),tn(n,r));let a;this.type===s.SAMPLER_2D_SHADOW?a=Sc(ff):a=df;for(let o=0;o!==i;++o)e.setTexture2D(t[o]||a,r[o])}function B_(s,t,e){let n=this.cache,i=t.length,r=wc(e,i);Qe(n,r)||(s.uniform1iv(this.addr,r),tn(n,r));for(let a=0;a!==i;++a)e.setTexture3D(t[a]||gf,r[a])}function z_(s,t,e){let n=this.cache,i=t.length,r=wc(e,i);Qe(n,r)||(s.uniform1iv(this.addr,r),tn(n,r));let a;this.type===s.SAMPLER_CUBE_SHADOW?a=Sc(pf):a=xf;for(let o=0;o!==i;++o)e.setTextureCube(t[o]||a,r[o])}function k_(s,t,e){let n=this.cache,i=t.length,r=wc(e,i);Qe(n,r)||(s.uniform1iv(this.addr,r),tn(n,r));for(let a=0;a!==i;++a)e.setTexture2DArray(t[a]||mf,r[a])}function H_(s){switch(s){case 5126:return b_;case 35664:return w_;case 35665:return S_;case 35666:return E_;case 35674:return T_;case 35675:return A_;case 35676:return R_;case 5124:case 35670:return C_;case 35667:case 35671:return I_;case 35668:case 35672:return P_;case 35669:case 35673:return L_;case 5125:return D_;case 36294:return N_;case 36295:return U_;case 36296:return F_;case 35678:case 36198:case 36298:case 36306:case 35682:return O_;case 35679:case 36299:case 36307:return B_;case 35680:case 36300:case 36308:case 36293:return z_;case 36289:case 36303:case 36311:case 36292:return k_}}var Lu=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=M_(e.type)}},Du=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=H_(e.type)}},Nu=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let i=this.seq;for(let r=0,a=i.length;r!==a;++r){let o=i[r];o.setValue(t,e[o.id],n)}}},Cu=/(\w+)(\])?(\[|\.)?/g;function $d(s,t){s.seq.push(t),s.map[t.id]=t}function V_(s,t,e){let n=s.name,i=n.length;for(Cu.lastIndex=0;;){let r=Cu.exec(n),a=Cu.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===i){$d(e,c===void 0?new Lu(o,s,t):new Du(o,s,t));break}else{let u=e.map[o];u===void 0&&(u=new Nu(o),$d(e,u)),e=u}}}var Nr=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=t.getActiveUniform(e,a),l=t.getUniformLocation(e,o.name);V_(o,l,this)}let i=[],r=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?i.push(a):r.push(a);i.length>0&&(this.seq=i.concat(r))}setValue(t,e,n,i){let r=this.map[e];r!==void 0&&r.setValue(t,n,i)}setOptional(t,e,n){let i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,i)}}static seqWithValue(t,e){let n=[];for(let i=0,r=t.length;i!==r;++i){let a=t[i];a.id in e&&n.push(a)}return n}};function Jd(s,t,e){let n=s.createShader(t);return s.shaderSource(n,e),s.compileShader(n),n}var G_=37297,W_=0;function X_(s,t){let e=s.split(`
`),n=[],i=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=i;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}var Kd=new $t;function q_(s){ge._getMatrix(Kd,ge.workingColorSpace,s);let t=`mat3( ${Kd.elements.map(e=>e.toFixed(4))} )`;switch(ge.getTransfer(s)){case wa:return[t,"LinearTransferOETF"];case Ce:return[t,"sRGBTransferOETF"];default:return Ft("WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function jd(s,t,e){let n=s.getShaderParameter(t,s.COMPILE_STATUS),r=(s.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+X_(s.getShaderSource(t),o)}else return r}function Y_(s,t){let e=q_(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var Z_={[Kh]:"Linear",[jh]:"Reinhard",[Qh]:"Cineon",[tu]:"ACESFilmic",[eu]:"AgX",[nu]:"Neutral",[qa]:"Custom"};function $_(s,t){let e=Z_[t];return e===void 0?(Ft("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var yc=new L;function J_(){ge.getLuminanceCoefficients(yc);let s=yc.x.toFixed(4),t=yc.y.toFixed(4),e=yc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function K_(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(io).join(`
`)}function j_(s){let t=[];for(let e in s){let n=s[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Q_(s,t){let e={},n=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){let r=s.getActiveAttrib(t,i),a=r.name,o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:s.getAttribLocation(t,a),locationSize:o}}return e}function io(s){return s!==""}function Qd(s,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function tf(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var ty=/^[ \t]*#include +<([\w\d./]+)>/gm;function Uu(s){return s.replace(ty,ey)}function ey(s,t){let e=Xt[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return Uu(e)}var ny=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function ef(s){return s.replace(ny,iy)}function iy(s,t,e,n){let i="";for(let r=parseInt(t);r<parseInt(e);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function nf(s){let t=`precision ${s.precision} float;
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
#define LOW_PRECISION`),t}var sy={[Is]:"SHADOWMAP_TYPE_PCF",[Pr]:"SHADOWMAP_TYPE_VSM"};function ry(s){return sy[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var ay={[ns]:"ENVMAP_MODE_REFRACTION"};function oy(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":ay[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}var ly={[Pl]:"ENVMAP_BLENDING_MULTIPLY",[vd]:"ENVMAP_BLENDING_MIX",[Md]:"ENVMAP_BLENDING_ADD"};function cy(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":ly[s.combine]||"ENVMAP_BLENDING_NONE"}function hy(s,t,e,n){let i=s.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=ry(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=oy(e),u=cy(e),d=K_(e),f=j_(r),p=i.createProgram(),x,g,m=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(x=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(io).join(`
`),x.length>0&&(x+=`
`),g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(io).join(`
`),g.length>0&&(g+=`
`)):(x=[nf(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(io).join(`
`),g=[nf(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Mi?"#define TONE_MAPPING":"",e.toneMapping!==Mi?Xt.tonemapping_pars_fragment:"",e.toneMapping!==Mi?$_("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Xt.colorspace_pars_fragment,Y_("linearToOutputTexel",e.outputColorSpace),J_(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(io).join(`
`)),a=Uu(a),a=Qd(a,e),a=tf(a,e),o=Uu(o),o=Qd(o,e),o=tf(o,e),a=ef(a),o=ef(o),e.isRawShaderMaterial!==!0&&(m=`#version 300 es
`,x=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,g=["#define varying in",e.glslVersion===mu?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===mu?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let y=m+x+a,S=m+g+o,b=Jd(i,i.VERTEX_SHADER,y),E=Jd(i,i.FRAGMENT_SHADER,S);i.attachShader(p,b),i.attachShader(p,E),e.index0AttributeName!==void 0?i.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&i.bindAttribLocation(p,0,"position"),i.linkProgram(p);function M(A){if(s.debug.checkShaderErrors){let P=i.getProgramInfoLog(p)||"",F=i.getShaderInfoLog(b)||"",C=i.getShaderInfoLog(E)||"",V=P.trim(),G=F.trim(),U=C.trim(),N=!0,D=!0;if(i.getProgramParameter(p,i.LINK_STATUS)===!1)if(N=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,p,b,E);else{let k=jd(i,b,"vertex"),Y=jd(i,E,"fragment");Wt("WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(p,i.VALIDATE_STATUS)+`

Material Name: `+A.name+`
Material Type: `+A.type+`

Program Info Log: `+V+`
`+k+`
`+Y)}else V!==""?Ft("WebGLProgram: Program Info Log:",V):(G===""||U==="")&&(D=!1);D&&(A.diagnostics={runnable:N,programLog:V,vertexShader:{log:G,prefix:x},fragmentShader:{log:U,prefix:g}})}i.deleteShader(b),i.deleteShader(E),_=new Nr(i,p),v=Q_(i,p)}let _;this.getUniforms=function(){return _===void 0&&M(this),_};let v;this.getAttributes=function(){return v===void 0&&M(this),v};let R=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return R===!1&&(R=i.getProgramParameter(p,G_)),R},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=W_++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=b,this.fragmentShader=E,this}var uy=0,Fu=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let i=this._getShaderCacheForMaterial(t);return i.has(e)===!1&&(i.add(e),e.usedTimes++),i.has(n)===!1&&(i.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new Ou(t),e.set(t,n)),n}},Ou=class{constructor(t){this.id=uy++,this.code=t,this.usedTimes=0}};function dy(s){return s===is||s===ja||s===Qa}function fy(s,t,e,n,i,r){let a=new Ta,o=new Fu,l=new Set,c=[],h=new Map,u=n.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(_){return l.add(_),_===0?"uv":`uv${_}`}function p(_,v,R,A,P,F){let C=A.fog,V=P.geometry,G=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?A.environment:null,U=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,N=t.get(_.envMap||G,U),D=d[_.type],k=n.precision;_.precision!==null&&(k=n.getMaxPrecision(_.precision),k!==_.precision&&Ft("WebGLProgram.getParameters:",_.precision,"not supported, using",k,"instead."));let Y=V.morphAttributes.position||V.morphAttributes.normal||V.morphAttributes.color,it=Y!==void 0?Y.length:0,ht=0;V.morphAttributes.position!==void 0&&(ht=1),V.morphAttributes.normal!==void 0&&(ht=2),V.morphAttributes.color!==void 0&&(ht=3);let H,B,K,et;if(D){let wt=Si[D];H=wt.vertexShader,B=wt.fragmentShader}else{H=_.vertexShader,B=_.fragmentShader;let wt=o.getVertexShaderStage(_),Qt=o.getFragmentShaderStage(_);o.update(_,wt,Qt),K=wt.id,et=Qt.id}let pt=s.getRenderTarget(),lt=s.state.buffers.depth.getReversed(),St=P.isInstancedMesh===!0,jt=P.isBatchedMesh===!0,Et=!!_.map,se=!!_.matcap,ue=!!N,Jt=ue&&N.isPMREMTexture===!0,Se=!!_.aoMap,re=!!_.lightMap,Ee=!!_.bumpMap&&_.wireframe===!1,de=!!_.normalMap,fe=!!_.displacementMap,_e=!!_.emissiveMap,Me=!!_.metalnessMap,sn=!!_.roughnessMap,Je=_.anisotropy>0,X=_.clearcoat>0,rn=_.diffuseRoughness>0,Ue=_.dispersion>0,Le=_.retroreflectivity>0,xt=_.iridescence>0,ke=_.sheen>0,kt=_.transmission>0,qt=Je&&!!_.anisotropyMap,I=X&&!!_.clearcoatMap,T=X&&!!_.clearcoatNormalMap,Z=X&&!!_.clearcoatRoughnessMap,at=rn&&!!_.diffuseRoughnessMap,nt=xt&&!!_.iridescenceMap,mt=xt&&!!_.iridescenceThicknessMap,_t=ke&&!!_.sheenColorMap,tt=ke&&!!_.sheenRoughnessMap,Q=!!_.specularMap,ft=!!_.specularColorMap,Pt=!!_.specularIntensityMap,O=kt&&!!_.transmissionMap,j=kt&&!!_.thicknessMap,rt=!!_.gradientMap,dt=!!_.alphaMap,yt=_.alphaTest>0,vt=!!_.alphaHash,Gt=!!_.extensions,ot=Mi;_.toneMapped&&(pt===null||pt.isXRRenderTarget===!0)&&(ot=s.toneMapping);let te=Jt?N.isCompressedCubeTexture?N.image[0].mipmaps:N.mipmaps:null,Dt={shaderID:D,shaderType:_.type,shaderName:_.name,vertexShader:H,fragmentShader:B,defines:_.defines,customVertexShaderID:K,customFragmentShaderID:et,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:k,batching:jt,batchingColor:jt&&P._colorsTexture!==null,instancing:St,instancingColor:St&&P.instanceColor!==null,instancingMorph:St&&P.morphTexture!==null,outputColorSpace:pt===null?s.outputColorSpace:pt.isXRRenderTarget===!0?pt.texture.colorSpace:ge.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:Et,matcap:se,envMap:ue,envMapMode:ue&&N.mapping,envMapPMREM:Jt,envMapMaxLod:Jt?te.length-1:null,envMapSize:Jt?te[0].width:null,aoMap:Se,lightMap:re,bumpMap:Ee,normalMap:de,displacementMap:fe,emissiveMap:_e,normalMapObjectSpace:de&&_.normalMapType===Ed,normalMapTangentSpace:de&&_.normalMapType===to,packedNormalMap:de&&_.normalMapType===to&&dy(_.normalMap.format),metalnessMap:Me,roughnessMap:sn,anisotropy:Je,anisotropyMap:qt,clearcoat:X,clearcoatMap:I,clearcoatNormalMap:T,clearcoatRoughnessMap:Z,diffuseRoughness:rn,diffuseRoughnessMap:at,dispersion:Ue,retroreflection:Le,iridescence:xt,iridescenceMap:nt,iridescenceThicknessMap:mt,sheen:ke,sheenColorMap:_t,sheenRoughnessMap:tt,specularMap:Q,specularColorMap:ft,specularIntensityMap:Pt,transmission:kt,transmissionMap:O,thicknessMap:j,gradientMap:rt,opaque:_.transparent===!1&&_.blending===Lr&&_.alphaToCoverage===!1,alphaMap:dt,alphaTest:yt,alphaHash:vt,combine:_.combine,mapUv:Et&&f(_.map.channel),aoMapUv:Se&&f(_.aoMap.channel),lightMapUv:re&&f(_.lightMap.channel),bumpMapUv:Ee&&f(_.bumpMap.channel),normalMapUv:de&&f(_.normalMap.channel),displacementMapUv:fe&&f(_.displacementMap.channel),emissiveMapUv:_e&&f(_.emissiveMap.channel),metalnessMapUv:Me&&f(_.metalnessMap.channel),roughnessMapUv:sn&&f(_.roughnessMap.channel),anisotropyMapUv:qt&&f(_.anisotropyMap.channel),clearcoatMapUv:I&&f(_.clearcoatMap.channel),clearcoatNormalMapUv:T&&f(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Z&&f(_.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:at&&f(_.diffuseRoughnessMap.channel),iridescenceMapUv:nt&&f(_.iridescenceMap.channel),iridescenceThicknessMapUv:mt&&f(_.iridescenceThicknessMap.channel),sheenColorMapUv:_t&&f(_.sheenColorMap.channel),sheenRoughnessMapUv:tt&&f(_.sheenRoughnessMap.channel),specularMapUv:Q&&f(_.specularMap.channel),specularColorMapUv:ft&&f(_.specularColorMap.channel),specularIntensityMapUv:Pt&&f(_.specularIntensityMap.channel),transmissionMapUv:O&&f(_.transmissionMap.channel),thicknessMapUv:j&&f(_.thicknessMap.channel),alphaMapUv:dt&&f(_.alphaMap.channel),vertexTangents:!!V.attributes.tangent&&(de||Je),vertexNormals:!!V.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!V.attributes.color&&V.attributes.color.itemSize===4,pointsUvs:P.isPoints===!0&&!!V.attributes.uv&&(Et||dt),fog:!!C,useFog:_.fog===!0,fogExp2:!!C&&C.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||V.attributes.normal===void 0&&de===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:lt,skinning:P.isSkinnedMesh===!0,hasPositionAttribute:V.attributes.position!==void 0,morphTargets:V.morphAttributes.position!==void 0,morphNormals:V.morphAttributes.normal!==void 0,morphColors:V.morphAttributes.color!==void 0,morphTargetsCount:it,morphTextureStride:ht,numSunLights:v.sun.length,numDirLights:v.directional.length,numPointLights:v.point.length,numSpotLights:v.spot.length,numSpotLightMaps:v.spotLightMap.length,numRectAreaLights:v.rectArea.length,numHemiLights:v.hemi.length,numSunLightShadows:v.sunShadowMap.length,numDirLightShadows:v.directionalShadowMap.length,numPointLightShadows:v.pointShadowMap.length,numSpotLightShadows:v.spotShadowMap.length,numSpotLightShadowsWithMaps:v.numSpotLightShadowsWithMaps,numLightProbeGrids:F.filter(wt=>wt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:_.dithering,shadowMapEnabled:s.shadowMap.enabled&&R.length>0,shadowMapType:s.shadowMap.type,toneMapping:ot,decodeVideoTexture:Et&&_.map.isVideoTexture===!0&&ge.getTransfer(_.map.colorSpace)===Ce,decodeVideoTextureEmissive:_e&&_.emissiveMap.isVideoTexture===!0&&ge.getTransfer(_.emissiveMap.colorSpace)===Ce,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===Ie,flipSided:_.side===pn,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:Gt&&_.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Gt&&_.extensions.multiDraw===!0||jt)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return Dt.vertexUv1s=l.has(1),Dt.vertexUv2s=l.has(2),Dt.vertexUv3s=l.has(3),l.clear(),Dt}function x(_){let v=[];if(_.shaderID?v.push(_.shaderID):(v.push(_.customVertexShaderID),v.push(_.customFragmentShaderID)),_.defines!==void 0)for(let R in _.defines)v.push(R),v.push(_.defines[R]);return _.isRawShaderMaterial===!1&&(g(v,_),m(v,_)),v.push(_.customProgramCacheKey),v.join()}function g(_,v){_.push(v.precision),_.push(v.outputColorSpace),_.push(v.envMapMode),_.push(v.envMapPMREM),_.push(v.envMapMaxLod),_.push(v.envMapSize),_.push(v.mapUv),_.push(v.alphaMapUv),_.push(v.lightMapUv),_.push(v.aoMapUv),_.push(v.bumpMapUv),_.push(v.normalMapUv),_.push(v.displacementMapUv),_.push(v.emissiveMapUv),_.push(v.metalnessMapUv),_.push(v.roughnessMapUv),_.push(v.anisotropyMapUv),_.push(v.clearcoatMapUv),_.push(v.clearcoatNormalMapUv),_.push(v.clearcoatRoughnessMapUv),_.push(v.diffuseRoughnessMapUv),_.push(v.iridescenceMapUv),_.push(v.iridescenceThicknessMapUv),_.push(v.sheenColorMapUv),_.push(v.sheenRoughnessMapUv),_.push(v.specularMapUv),_.push(v.specularColorMapUv),_.push(v.specularIntensityMapUv),_.push(v.transmissionMapUv),_.push(v.thicknessMapUv),_.push(v.combine),_.push(v.fogExp2),_.push(v.sizeAttenuation),_.push(v.morphTargetsCount),_.push(v.numSunLights),_.push(v.numDirLights),_.push(v.numPointLights),_.push(v.numSpotLights),_.push(v.numSpotLightMaps),_.push(v.numHemiLights),_.push(v.numRectAreaLights),_.push(v.numSunLightShadows),_.push(v.numDirLightShadows),_.push(v.numPointLightShadows),_.push(v.numSpotLightShadows),_.push(v.numSpotLightShadowsWithMaps),_.push(v.numLightProbeGrids),_.push(v.shadowMapType),_.push(v.toneMapping),_.push(v.numClippingPlanes),_.push(v.numClipIntersection),_.push(v.depthPacking)}function m(_,v){a.disableAll(),v.instancing&&a.enable(0),v.instancingColor&&a.enable(1),v.instancingMorph&&a.enable(2),v.matcap&&a.enable(3),v.envMap&&a.enable(4),v.normalMapObjectSpace&&a.enable(5),v.normalMapTangentSpace&&a.enable(6),v.clearcoat&&a.enable(7),v.iridescence&&a.enable(8),v.alphaTest&&a.enable(9),v.vertexColors&&a.enable(10),v.vertexAlphas&&a.enable(11),v.vertexUv1s&&a.enable(12),v.vertexUv2s&&a.enable(13),v.vertexUv3s&&a.enable(14),v.vertexTangents&&a.enable(15),v.anisotropy&&a.enable(16),v.alphaHash&&a.enable(17),v.batching&&a.enable(18),v.dispersion&&a.enable(19),v.retroreflection&&a.enable(24),v.diffuseRoughness&&a.enable(25),v.batchingColor&&a.enable(20),v.gradientMap&&a.enable(21),v.packedNormalMap&&a.enable(22),v.vertexNormals&&a.enable(23),_.push(a.mask),a.disableAll(),v.fog&&a.enable(0),v.useFog&&a.enable(1),v.flatShading&&a.enable(2),v.logarithmicDepthBuffer&&a.enable(3),v.reversedDepthBuffer&&a.enable(4),v.skinning&&a.enable(5),v.morphTargets&&a.enable(6),v.morphNormals&&a.enable(7),v.morphColors&&a.enable(8),v.premultipliedAlpha&&a.enable(9),v.shadowMapEnabled&&a.enable(10),v.doubleSided&&a.enable(11),v.flipSided&&a.enable(12),v.useDepthPacking&&a.enable(13),v.dithering&&a.enable(14),v.transmission&&a.enable(15),v.sheen&&a.enable(16),v.opaque&&a.enable(17),v.pointsUvs&&a.enable(18),v.decodeVideoTexture&&a.enable(19),v.decodeVideoTextureEmissive&&a.enable(20),v.alphaToCoverage&&a.enable(21),v.numLightProbeGrids>0&&a.enable(22),v.hasPositionAttribute&&a.enable(23),_.push(a.mask)}function y(_){let v=d[_.type],R;if(v){let A=Si[v];R=xc.clone(A.uniforms)}else R=_.uniforms;return R}function S(_,v){let R=h.get(v);return R!==void 0?++R.usedTimes:(R=new hy(s,v,_,i),c.push(R),h.set(v,R)),R}function b(_){if(--_.usedTimes===0){let v=c.indexOf(_);c[v]=c[c.length-1],c.pop(),h.delete(_.cacheKey),_.destroy()}}function E(_){o.remove(_)}function M(){o.dispose()}return{getParameters:p,getProgramCacheKey:x,getUniforms:y,acquireProgram:S,releaseProgram:b,releaseShaderCache:E,programs:c,dispose:M}}function py(){let s=new WeakMap;function t(a){return s.has(a)}function e(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function n(a){s.delete(a)}function i(a,o,l){s.get(a)[o]=l}function r(){s=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:r}}function my(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.materialVariant!==t.materialVariant?s.materialVariant-t.materialVariant:s.z!==t.z?s.z-t.z:s.id-t.id}function sf(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function rf(){let s=[],t=0,e=[],n=[],i=[];function r(){t=0,e.length=0,n.length=0,i.length=0}function a(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function o(d,f,p,x,g,m){let y=s[t];return y===void 0?(y={id:d.id,object:d,geometry:f,material:p,materialVariant:a(d),groupOrder:x,renderOrder:d.renderOrder,z:g,group:m},s[t]=y):(y.id=d.id,y.object=d,y.geometry=f,y.material=p,y.materialVariant=a(d),y.groupOrder=x,y.renderOrder=d.renderOrder,y.z=g,y.group=m),t++,y}function l(d,f,p,x,g,m,y){y.reversedDepth===!0&&(g=-g);let S=o(d,f,p,x,g,m);p.transmission>0?n.push(S):p.transparent===!0?i.push(S):e.push(S)}function c(d,f,p,x,g,m){let y=o(d,f,p,x,g,m);p.transmission>0?n.unshift(y):p.transparent===!0?i.unshift(y):e.unshift(y)}function h(d,f){e.length>1&&e.sort(d||my),n.length>1&&n.sort(f||sf),i.length>1&&i.sort(f||sf)}function u(){for(let d=t,f=s.length;d<f;d++){let p=s[d];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:i,init:r,push:l,unshift:c,finish:u,sort:h}}function gy(){let s=new WeakMap;function t(n,i){let r=s.get(n),a;return r===void 0?(a=new rf,s.set(n,[a])):i>=r.length?(a=new rf,r.push(a)):a=r[i],a}function e(){s=new WeakMap}return{get:t,dispose:e}}function xy(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new L,color:new Ct};break;case"SpotLight":e={position:new L,direction:new L,color:new Ct,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new L,color:new Ct,distance:0,decay:0};break;case"HemisphereLight":e={direction:new L,skyColor:new Ct,groundColor:new Ct};break;case"RectAreaLight":e={color:new Ct,position:new L,halfWidth:new L,halfHeight:new L};break}return s[t.id]=e,e}}}function _y(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new gt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new gt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new gt,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}var yy=0;function vy(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function My(s){let t=new xy,e=_y(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new L,r=new Ot,a=new Ot;function o(c){let h=0,u=0,d=0,f=0,p=0,x=0,g=0,m=0,y=0,S=0,b=0,E=0,M=0,_=0,v=0,R=0;c.sort(vy);for(let P=0,F=c.length;P<F;P++){let C=c[P],V=C.color,G=C.intensity,U=C.distance,N=null;if(C.shadow&&C.shadow.map&&(C.shadow.map.texture.format===is?N=C.shadow.map.texture:N=C.shadow.map.depthTexture||C.shadow.map.texture),C.isAmbientLight)h+=V.r*G,u+=V.g*G,d+=V.b*G;else if(C.isSunLight){let D=t.get(C);if(D.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){let k=C.shadow,Y=e.get(C);Y.shadowIntensity=k.intensity,Y.shadowBias=k.bias,Y.shadowNormalBias=k.normalBias,Y.shadowRadius=k.radius,Y.shadowMapSize.copy(k.mapSize).multiply(k.getFrameExtents()),n.sunShadow[p]=Y,n.sunShadowMap[p]=N;let it=k.getViewportCount();for(let ht=0;ht<it;ht++)n.sunShadowMatrix[x+ht]=k.getMatrix(ht),n.sunShadowCascade[x+ht]=k._cascadeData[ht];x+=it,p++}n.sun[f]=D,f++}else if(C.isDirectionalLight){let D=t.get(C);if(D.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){let k=C.shadow,Y=e.get(C);Y.shadowIntensity=k.intensity,Y.shadowBias=k.bias,Y.shadowNormalBias=k.normalBias,Y.shadowRadius=k.radius,Y.shadowMapSize=k.mapSize,n.directionalShadow[g]=Y,n.directionalShadowMap[g]=N,n.directionalShadowMatrix[g]=C.shadow.matrix,E++}n.directional[g]=D,g++}else if(C.isSpotLight){let D=t.get(C);D.position.setFromMatrixPosition(C.matrixWorld),D.color.copy(V).multiplyScalar(G),D.distance=U,D.coneCos=Math.cos(C.angle),D.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),D.decay=C.decay,n.spot[y]=D;let k=C.shadow;if(C.map&&(n.spotLightMap[v]=C.map,v++,k.updateMatrices(C),C.castShadow&&R++),n.spotLightMatrix[y]=k.matrix,C.castShadow){let Y=e.get(C);Y.shadowIntensity=k.intensity,Y.shadowBias=k.bias,Y.shadowNormalBias=k.normalBias,Y.shadowRadius=k.radius,Y.shadowMapSize=k.mapSize,n.spotShadow[y]=Y,n.spotShadowMap[y]=N,_++}y++}else if(C.isRectAreaLight){let D=t.get(C);D.color.copy(V).multiplyScalar(G),D.halfWidth.set(C.width*.5,0,0),D.halfHeight.set(0,C.height*.5,0),n.rectArea[S]=D,S++}else if(C.isPointLight){let D=t.get(C);if(D.color.copy(C.color).multiplyScalar(C.intensity),D.distance=C.distance,D.decay=C.decay,C.castShadow){let k=C.shadow,Y=e.get(C);Y.shadowIntensity=k.intensity,Y.shadowBias=k.bias,Y.shadowNormalBias=k.normalBias,Y.shadowRadius=k.radius,Y.shadowMapSize=k.mapSize,Y.shadowCameraNear=k.camera.near,Y.shadowCameraFar=k.camera.far,n.pointShadow[m]=Y,n.pointShadowMap[m]=N,n.pointShadowMatrix[m]=C.shadow.matrix,M++}n.point[m]=D,m++}else if(C.isHemisphereLight){let D=t.get(C);D.skyColor.copy(C.color).multiplyScalar(G),D.groundColor.copy(C.groundColor).multiplyScalar(G),n.hemi[b]=D,b++}}S>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Tt.LTC_FLOAT_1,n.rectAreaLTC2=Tt.LTC_FLOAT_2):(n.rectAreaLTC1=Tt.LTC_HALF_1,n.rectAreaLTC2=Tt.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;let A=n.hash;(A.sunLength!==f||A.directionalLength!==g||A.pointLength!==m||A.spotLength!==y||A.rectAreaLength!==S||A.hemiLength!==b||A.numSunShadows!==p||A.numDirectionalShadows!==E||A.numPointShadows!==M||A.numSpotShadows!==_||A.numSpotMaps!==v)&&(n.sun.length=f,n.directional.length=g,n.spot.length=y,n.rectArea.length=S,n.point.length=m,n.hemi.length=b,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=x,n.sunShadowCascade.length=x,n.directionalShadow.length=E,n.directionalShadowMap.length=E,n.directionalShadowMatrix.length=E,n.pointShadow.length=M,n.pointShadowMap.length=M,n.pointShadowMatrix.length=M,n.spotShadow.length=_,n.spotShadowMap.length=_,n.spotLightMatrix.length=_+v-R,n.spotLightMap.length=v,n.numSpotLightShadowsWithMaps=R,A.sunLength=f,A.directionalLength=g,A.pointLength=m,A.spotLength=y,A.rectAreaLength=S,A.hemiLength=b,A.numSunShadows=p,A.numDirectionalShadows=E,A.numPointShadows=M,A.numSpotShadows=_,A.numSpotMaps=v,n.version=yy++)}function l(c,h){let u=0,d=0,f=0,p=0,x=0,g=0,m=h.matrixWorldInverse;for(let y=0,S=c.length;y<S;y++){let b=c[y];if(b.isSunLight){let E=n.sun[u];E.direction.setFromMatrixPosition(b.matrixWorld),E.direction.transformDirection(m),u++}else if(b.isDirectionalLight){let E=n.directional[d];E.direction.setFromMatrixPosition(b.matrixWorld),i.setFromMatrixPosition(b.target.matrixWorld),E.direction.sub(i),E.direction.transformDirection(m),d++}else if(b.isSpotLight){let E=n.spot[p];E.position.setFromMatrixPosition(b.matrixWorld),E.position.applyMatrix4(m),E.direction.setFromMatrixPosition(b.matrixWorld),i.setFromMatrixPosition(b.target.matrixWorld),E.direction.sub(i),E.direction.transformDirection(m),p++}else if(b.isRectAreaLight){let E=n.rectArea[x];E.position.setFromMatrixPosition(b.matrixWorld),E.position.applyMatrix4(m),a.identity(),r.copy(b.matrixWorld),r.premultiply(m),a.extractRotation(r),E.halfWidth.set(b.width*.5,0,0),E.halfHeight.set(0,b.height*.5,0),E.halfWidth.applyMatrix4(a),E.halfHeight.applyMatrix4(a),x++}else if(b.isPointLight){let E=n.point[f];E.position.setFromMatrixPosition(b.matrixWorld),E.position.applyMatrix4(m),f++}else if(b.isHemisphereLight){let E=n.hemi[g];E.direction.setFromMatrixPosition(b.matrixWorld),E.direction.transformDirection(m),g++}}}return{setup:o,setupView:l,state:n}}function af(s){let t=new My(s),e=[],n=[],i=[];function r(u){h.camera=u,e.length=0,n.length=0,i.length=0}function a(u){u.isLightProbeGrid?i.push(u):e.push(u)}function o(u){n.push(u)}function l(){t.setup(e),i.sort((u,d)=>u.priority-d.priority||u.id-d.id)}function c(u){t.setupView(e,u)}let h={lightsArray:e,shadowsArray:n,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function by(s){let t=new WeakMap;function e(i,r=0){let a=t.get(i),o;return a===void 0?(o=new af(s),t.set(i,[o])):r>=a.length?(o=new af(s),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}var wy=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Sy=`uniform sampler2D shadow_pass;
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
}`,Ey=[new L(1,0,0),new L(-1,0,0),new L(0,1,0),new L(0,-1,0),new L(0,0,1),new L(0,0,-1)],Ty=[new L(0,-1,0),new L(0,-1,0),new L(0,0,1),new L(0,0,-1),new L(0,-1,0),new L(0,-1,0)],of=new Ot,no=new L,Iu=new L;function Ay(s,t,e){let n=new gi,i=new gt,r=new gt,a=new ne,o=new _l,l=new yl,c={},h=e.maxTextureSize,u={[vi]:pn,[pn]:vi,[Ie]:Ie},d=new fn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new gt},radius:{value:4}},vertexShader:wy,fragmentShader:Sy}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let p=new le;p.setAttribute("position",new oe(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new Vt(p,d),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Is;let m=this.type;this.render=function(M,_,v){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||M.length===0)return;this.type===ed&&(Ft("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Is);let R=s.getRenderTarget(),A=s.getActiveCubeFace(),P=s.getActiveMipmapLevel(),F=s.state;F.setBlending(Ps),F.buffers.depth.getReversed()===!0?F.buffers.color.setClear(0,0,0,0):F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);let C=m!==this.type;C&&_.traverse(function(V){V.material&&(Array.isArray(V.material)?V.material.forEach(G=>G.needsUpdate=!0):V.material.needsUpdate=!0)});for(let V=0,G=M.length;V<G;V++){let U=M[V],N=U.shadow;if(N===void 0){Ft("WebGLShadowMap:",U,"has no shadow.");continue}if(N.autoUpdate===!1&&N.needsUpdate===!1)continue;i.copy(N.mapSize);let D=N.getFrameExtents();i.multiply(D),r.copy(N.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(r.x=Math.floor(h/D.x),i.x=r.x*D.x,N.mapSize.x=r.x),i.y>h&&(r.y=Math.floor(h/D.y),i.y=r.y*D.y,N.mapSize.y=r.y));let k=s.state.buffers.depth.getReversed();if(N.camera._reversedDepth=k,N.map===null||C===!0){if(N.map!==null&&(N.map.depthTexture!==null&&(N.map.depthTexture.dispose(),N.map.depthTexture=null),N.map.dispose()),this.type===Pr){if(U.isPointLight){Ft("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}N.map=new dn(i.x,i.y,{format:is,type:mn,minFilter:je,magFilter:je,generateMipmaps:!1}),N.map.texture.name=U.name+".shadowMap",N.map.depthTexture=new ei(i.x,i.y,bn),N.map.depthTexture.name=U.name+".shadowMapDepth",N.map.depthTexture.format=fi,N.map.depthTexture.compareFunction=null,N.map.depthTexture.minFilter=ze,N.map.depthTexture.magFilter=ze}else U.isPointLight?(N.map=new so(i.x),N.map.depthTexture=new Da(i.x,ii)):(N.map=new dn(i.x,i.y),N.map.depthTexture=new ei(i.x,i.y,ii)),N.map.depthTexture.name=U.name+".shadowMap",N.map.depthTexture.format=fi,this.type===Is?(N.map.depthTexture.compareFunction=k?du:uu,N.map.depthTexture.minFilter=je,N.map.depthTexture.magFilter=je):(N.map.depthTexture.compareFunction=null,N.map.depthTexture.minFilter=ze,N.map.depthTexture.magFilter=ze);N.camera.updateProjectionMatrix()}N.map.isWebGLCubeRenderTarget!==!0&&(N.map.width!==i.x||N.map.height!==i.y)&&N.map.setSize(i.x,i.y);let Y=N.map.isWebGLCubeRenderTarget?6:N.getViewportCount();U.isPointLight!==!0&&N.updateMatrices(U,v);let it=(N.camera.layers.mask&4294967294)!==0?N.camera.layers:v.layers;for(let ht=0;ht<Y;ht++){let H=N.getCamera(ht);if(U.isPointLight){let B=N.camera,K=N.matrix,et=U.distance||B.far;et!==B.far&&(B.far=et,B.updateProjectionMatrix()),no.setFromMatrixPosition(U.matrixWorld),B.position.copy(no),Iu.copy(B.position),Iu.add(Ey[ht]),B.up.copy(Ty[ht]),B.lookAt(Iu),B.updateMatrixWorld(),K.makeTranslation(-no.x,-no.y,-no.z),of.multiplyMatrices(B.projectionMatrix,B.matrixWorldInverse),N._frustum.setFromProjectionMatrix(of,B.coordinateSystem,B.reversedDepth)}if(N.map.isWebGLCubeRenderTarget)s.setRenderTarget(N.map,ht),s.clear();else{ht===0&&(s.setRenderTarget(N.map),s.clear());let B=N.getViewport(ht);a.set(r.x*B.x,r.y*B.y,r.x*B.z,r.y*B.w),F.viewport(a)}n=N.getFrustum(ht),b(_,v,H,U,it,this.type)}N.isPointLightShadow!==!0&&this.type===Pr&&y(N,v),N.needsUpdate=!1}m=this.type,g.needsUpdate=!1,s.setRenderTarget(R,A,P)};function y(M,_){let v=t.update(x);d.defines.VSM_SAMPLES!==M.blurSamples&&(d.defines.VSM_SAMPLES=M.blurSamples,f.defines.VSM_SAMPLES=M.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),M.mapPass===null?M.mapPass=new dn(i.x,i.y,{format:is,type:mn}):(M.mapPass.width!==M.map.width||M.mapPass.height!==M.map.height)&&M.mapPass.setSize(M.map.width,M.map.height),d.uniforms.shadow_pass.value=M.map.depthTexture,d.uniforms.resolution.value.set(M.map.width,M.map.height),d.uniforms.radius.value=M.radius,s.setRenderTarget(M.mapPass),s.clear(),s.renderBufferDirect(_,null,v,d,x,null),f.uniforms.shadow_pass.value=M.mapPass.texture,f.uniforms.resolution.value.set(M.map.width,M.map.height),f.uniforms.radius.value=M.radius,s.setRenderTarget(M.map),s.clear(),s.renderBufferDirect(_,null,v,f,x,null)}function S(M,_,v,R){let A=null,P=v.isPointLight===!0?M.customDistanceMaterial:M.customDepthMaterial;if(P!==void 0)A=P;else if(A=v.isPointLight===!0?l:o,s.localClippingEnabled&&_.clipShadows===!0&&Array.isArray(_.clippingPlanes)&&_.clippingPlanes.length!==0||_.displacementMap&&_.displacementScale!==0||_.alphaMap&&_.alphaTest>0||_.map&&_.alphaTest>0||_.alphaToCoverage===!0){let F=A.uuid,C=_.uuid,V=c[F];V===void 0&&(V={},c[F]=V);let G=V[C];G===void 0&&(G=A.clone(),V[C]=G,_.addEventListener("dispose",E)),A=G}if(A.visible=_.visible,A.wireframe=_.wireframe,R===Pr?A.side=_.shadowSide!==null?_.shadowSide:_.side:A.side=_.shadowSide!==null?_.shadowSide:u[_.side],A.alphaMap=_.alphaMap,A.alphaTest=_.alphaToCoverage===!0?.5:_.alphaTest,A.map=_.map,A.clipShadows=_.clipShadows,A.clippingPlanes=_.clippingPlanes,A.clipIntersection=_.clipIntersection,A.displacementMap=_.displacementMap,A.displacementScale=_.displacementScale,A.displacementBias=_.displacementBias,A.wireframeLinewidth=_.wireframeLinewidth,A.linewidth=_.linewidth,v.isPointLight===!0&&A.isMeshDistanceMaterial===!0){let F=s.properties.get(A);F.light=v}return A}function b(M,_,v,R,A,P){if(M.visible===!1)return;if(M.layers.test(A)&&(M.isMesh||M.isLine||M.isPoints)&&(M.castShadow||M.receiveShadow&&P===Pr)&&(!M.frustumCulled||M.intersectsFrustum(n))){M.modelViewMatrix.multiplyMatrices(v.matrixWorldInverse,M.matrixWorld);let V=t.update(M),G=M.material;if(Array.isArray(G)){let U=V.groups;for(let N=0,D=U.length;N<D;N++){let k=U[N],Y=G[k.materialIndex];if(Y&&Y.visible){let it=S(M,Y,R,P);M.onBeforeShadow(s,M,_,v,V,it,k),s.renderBufferDirect(v,null,V,it,M,k),M.onAfterShadow(s,M,_,v,V,it,k)}}}else if(G.visible){let U=S(M,G,R,P);M.onBeforeShadow(s,M,_,v,V,U,null),s.renderBufferDirect(v,null,V,U,M,null),M.onAfterShadow(s,M,_,v,V,U,null)}}let C=M.children;for(let V=0,G=C.length;V<G;V++)b(C[V],_,v,R,A,P)}function E(M){M.target.removeEventListener("dispose",E);for(let v in c){let R=c[v],A=M.target.uuid;A in R&&(R[A].dispose(),delete R[A])}}}function Ry(s,t){function e(){let O=!1,j=new ne,rt=null,dt=new ne(0,0,0,0);return{setMask:function(yt){rt!==yt&&!O&&(s.colorMask(yt,yt,yt,yt),rt=yt)},setLocked:function(yt){O=yt},setClear:function(yt,vt,Gt,ot,te){te===!0&&(yt*=ot,vt*=ot,Gt*=ot),j.set(yt,vt,Gt,ot),dt.equals(j)===!1&&(s.clearColor(yt,vt,Gt,ot),dt.copy(j))},reset:function(){O=!1,rt=null,dt.set(-1,0,0,0)}}}function n(){let O=!1,j=!1,rt=null,dt=null,yt=null;return{setReversed:function(vt){if(j!==vt){let Gt=t.get("EXT_clip_control");vt?Gt.clipControlEXT(Gt.LOWER_LEFT_EXT,Gt.ZERO_TO_ONE_EXT):Gt.clipControlEXT(Gt.LOWER_LEFT_EXT,Gt.NEGATIVE_ONE_TO_ONE_EXT),j=vt;let ot=yt;yt=null,this.setClear(ot)}},getReversed:function(){return j},setTest:function(vt){vt?lt(s.DEPTH_TEST):St(s.DEPTH_TEST)},setMask:function(vt){rt!==vt&&!O&&(s.depthMask(vt),rt=vt)},setFunc:function(vt){if(j&&(vt=Ud[vt]),dt!==vt){switch(vt){case Qo:s.depthFunc(s.NEVER);break;case tl:s.depthFunc(s.ALWAYS);break;case el:s.depthFunc(s.LESS);break;case hr:s.depthFunc(s.LEQUAL);break;case nl:s.depthFunc(s.EQUAL);break;case il:s.depthFunc(s.GEQUAL);break;case sl:s.depthFunc(s.GREATER);break;case rl:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}dt=vt}},setLocked:function(vt){O=vt},setClear:function(vt){yt!==vt&&(yt=vt,j&&(vt=1-vt),s.clearDepth(vt))},reset:function(){O=!1,rt=null,dt=null,yt=null,j=!1}}}function i(){let O=!1,j=null,rt=null,dt=null,yt=null,vt=null,Gt=null,ot=null,te=null;return{setTest:function(Dt){O||(Dt?lt(s.STENCIL_TEST):St(s.STENCIL_TEST))},setMask:function(Dt){j!==Dt&&!O&&(s.stencilMask(Dt),j=Dt)},setFunc:function(Dt,wt,Qt){(rt!==Dt||dt!==wt||yt!==Qt)&&(s.stencilFunc(Dt,wt,Qt),rt=Dt,dt=wt,yt=Qt)},setOp:function(Dt,wt,Qt){(vt!==Dt||Gt!==wt||ot!==Qt)&&(s.stencilOp(Dt,wt,Qt),vt=Dt,Gt=wt,ot=Qt)},setLocked:function(Dt){O=Dt},setClear:function(Dt){te!==Dt&&(s.clearStencil(Dt),te=Dt)},reset:function(){O=!1,j=null,rt=null,dt=null,yt=null,vt=null,Gt=null,ot=null,te=null}}}let r=new e,a=new n,o=new i,l={},c=new WeakMap,h={},u={},d={},f=new WeakMap,p=[],x=null,g=!1,m=null,y=null,S=null,b=null,E=null,M=null,_=null,v=new Ct(0,0,0),R=0,A=!1,P=null,F=null,C=null,V=null,G=null,U=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS),N=!1,D=0,k=s.getParameter(s.VERSION);k.indexOf("WebGL")!==-1?(D=parseFloat(/^WebGL (\d)/.exec(k)[1]),N=D>=1):k.indexOf("OpenGL ES")!==-1&&(D=parseFloat(/^OpenGL ES (\d)/.exec(k)[1]),N=D>=2);let Y=null,it={},ht=s.getParameter(s.SCISSOR_BOX),H=s.getParameter(s.VIEWPORT),B=new ne().fromArray(ht),K=new ne().fromArray(H);function et(O,j,rt,dt){let yt=new Uint8Array(4),vt=s.createTexture();s.bindTexture(O,vt),s.texParameteri(O,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(O,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Gt=0;Gt<rt;Gt++)O===s.TEXTURE_3D||O===s.TEXTURE_2D_ARRAY?s.texImage3D(j,0,s.RGBA,1,1,dt,0,s.RGBA,s.UNSIGNED_BYTE,yt):s.texImage2D(j+Gt,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,yt);return vt}let pt={};pt[s.TEXTURE_2D]=et(s.TEXTURE_2D,s.TEXTURE_2D,1),pt[s.TEXTURE_CUBE_MAP]=et(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),pt[s.TEXTURE_2D_ARRAY]=et(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),pt[s.TEXTURE_3D]=et(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),lt(s.DEPTH_TEST),a.setFunc(hr),de(!1),fe(qh),lt(s.CULL_FACE),re(Ps);function lt(O){h[O]!==!0&&(s.enable(O),h[O]=!0)}function St(O){h[O]!==!1&&(s.disable(O),h[O]=!1)}function jt(O,j){return O===s.FRAMEBUFFER?d[s.DRAW_FRAMEBUFFER]===j&&d[s.READ_FRAMEBUFFER]===j?!1:(s.bindFramebuffer(s.FRAMEBUFFER,j),d[s.DRAW_FRAMEBUFFER]=j,d[s.READ_FRAMEBUFFER]=j,!0):d[O]===j?!1:(s.bindFramebuffer(O,j),d[O]=j,!0)}function Et(O){return O===s.FRAMEBUFFER&&(O=s.DRAW_FRAMEBUFFER),d[O]||null}function se(O,j){let rt=p,dt=!1;if(O){rt=f.get(j),rt===void 0&&(rt=[],f.set(j,rt));let yt=O.textures;if(rt.length!==yt.length||rt[0]!==s.COLOR_ATTACHMENT0){for(let vt=0,Gt=yt.length;vt<Gt;vt++)rt[vt]=s.COLOR_ATTACHMENT0+vt;rt.length=yt.length,dt=!0}}else rt[0]!==s.BACK&&(rt[0]=s.BACK,dt=!0);dt&&s.drawBuffers(rt)}function ue(O){return x!==O?(s.useProgram(O),x=O,!0):!1}let Jt={[Ls]:s.FUNC_ADD,[id]:s.FUNC_SUBTRACT,[sd]:s.FUNC_REVERSE_SUBTRACT};Jt[rd]=s.MIN,Jt[ad]=s.MAX;let Se={[od]:s.ZERO,[ld]:s.ONE,[cd]:s.SRC_COLOR,[$h]:s.SRC_ALPHA,[md]:s.SRC_ALPHA_SATURATE,[fd]:s.DST_COLOR,[ud]:s.DST_ALPHA,[hd]:s.ONE_MINUS_SRC_COLOR,[Jh]:s.ONE_MINUS_SRC_ALPHA,[pd]:s.ONE_MINUS_DST_COLOR,[dd]:s.ONE_MINUS_DST_ALPHA,[gd]:s.CONSTANT_COLOR,[xd]:s.ONE_MINUS_CONSTANT_COLOR,[_d]:s.CONSTANT_ALPHA,[yd]:s.ONE_MINUS_CONSTANT_ALPHA};function re(O,j,rt,dt,yt,vt,Gt,ot,te,Dt){if(O===Ps){g===!0&&(St(s.BLEND),g=!1);return}if(g===!1&&(lt(s.BLEND),g=!0),O!==nd){if(O!==m||Dt!==A){if((y!==Ls||E!==Ls)&&(s.blendEquation(s.FUNC_ADD),y=Ls,E=Ls),Dt)switch(O){case Lr:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Xa:s.blendFunc(s.ONE,s.ONE);break;case Yh:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case Zh:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:Wt("WebGLState: Invalid blending: ",O);break}else switch(O){case Lr:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Xa:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case Yh:Wt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Zh:Wt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Wt("WebGLState: Invalid blending: ",O);break}S=null,b=null,M=null,_=null,v.set(0,0,0),R=0,m=O,A=Dt}return}yt=yt||j,vt=vt||rt,Gt=Gt||dt,(j!==y||yt!==E)&&(s.blendEquationSeparate(Jt[j],Jt[yt]),y=j,E=yt),(rt!==S||dt!==b||vt!==M||Gt!==_)&&(s.blendFuncSeparate(Se[rt],Se[dt],Se[vt],Se[Gt]),S=rt,b=dt,M=vt,_=Gt),(ot.equals(v)===!1||te!==R)&&(s.blendColor(ot.r,ot.g,ot.b,te),v.copy(ot),R=te),m=O,A=!1}function Ee(O,j){O.side===Ie?St(s.CULL_FACE):lt(s.CULL_FACE);let rt=O.side===pn;j&&(rt=!rt),de(rt),O.blending===Lr&&O.transparent===!1?re(Ps):re(O.blending,O.blendEquation,O.blendSrc,O.blendDst,O.blendEquationAlpha,O.blendSrcAlpha,O.blendDstAlpha,O.blendColor,O.blendAlpha,O.premultipliedAlpha),a.setFunc(O.depthFunc),a.setTest(O.depthTest),a.setMask(O.depthWrite),r.setMask(O.colorWrite);let dt=O.stencilWrite;o.setTest(dt),dt&&(o.setMask(O.stencilWriteMask),o.setFunc(O.stencilFunc,O.stencilRef,O.stencilFuncMask),o.setOp(O.stencilFail,O.stencilZFail,O.stencilZPass)),Me(O.polygonOffset,O.polygonOffsetFactor,O.polygonOffsetUnits),O.alphaToCoverage===!0?lt(s.SAMPLE_ALPHA_TO_COVERAGE):St(s.SAMPLE_ALPHA_TO_COVERAGE)}function de(O){P!==O&&(O?s.frontFace(s.CW):s.frontFace(s.CCW),P=O)}function fe(O){O!==Q0?(lt(s.CULL_FACE),O!==F&&(O===qh?s.cullFace(s.BACK):O===td?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):St(s.CULL_FACE),F=O}function _e(O){O!==C&&(N&&s.lineWidth(O),C=O)}function Me(O,j,rt){O?(lt(s.POLYGON_OFFSET_FILL),(V!==j||G!==rt)&&(V=j,G=rt,a.getReversed()&&(j=-j,rt=-rt),s.polygonOffset(j,rt))):St(s.POLYGON_OFFSET_FILL)}function sn(O){O?lt(s.SCISSOR_TEST):St(s.SCISSOR_TEST)}function Je(O){O===void 0&&(O=s.TEXTURE0+U-1),Y!==O&&(s.activeTexture(O),Y=O)}function X(O,j,rt){rt===void 0&&(Y===null?rt=s.TEXTURE0+U-1:rt=Y);let dt=it[rt];dt===void 0&&(dt={type:void 0,texture:void 0},it[rt]=dt),(dt.type!==O||dt.texture!==j)&&(Y!==rt&&(s.activeTexture(rt),Y=rt),s.bindTexture(O,j||pt[O]),dt.type=O,dt.texture=j)}function rn(){let O=it[Y];O!==void 0&&O.type!==void 0&&(s.bindTexture(O.type,null),O.type=void 0,O.texture=void 0)}function Ue(){try{s.compressedTexImage2D(...arguments)}catch(O){Wt("WebGLState:",O)}}function Le(){try{s.compressedTexImage3D(...arguments)}catch(O){Wt("WebGLState:",O)}}function xt(){try{s.texSubImage2D(...arguments)}catch(O){Wt("WebGLState:",O)}}function ke(){try{s.texSubImage3D(...arguments)}catch(O){Wt("WebGLState:",O)}}function kt(){try{s.compressedTexSubImage2D(...arguments)}catch(O){Wt("WebGLState:",O)}}function qt(){try{s.compressedTexSubImage3D(...arguments)}catch(O){Wt("WebGLState:",O)}}function I(){try{s.texStorage2D(...arguments)}catch(O){Wt("WebGLState:",O)}}function T(){try{s.texStorage3D(...arguments)}catch(O){Wt("WebGLState:",O)}}function Z(){try{s.texImage2D(...arguments)}catch(O){Wt("WebGLState:",O)}}function at(){try{s.texImage3D(...arguments)}catch(O){Wt("WebGLState:",O)}}function nt(O){return u[O]!==void 0?u[O]:s.getParameter(O)}function mt(O,j){u[O]!==j&&(s.pixelStorei(O,j),u[O]=j)}function _t(O){B.equals(O)===!1&&(s.scissor(O.x,O.y,O.z,O.w),B.copy(O))}function tt(O){K.equals(O)===!1&&(s.viewport(O.x,O.y,O.z,O.w),K.copy(O))}function Q(O,j){let rt=c.get(j);rt===void 0&&(rt=new WeakMap,c.set(j,rt));let dt=rt.get(O);dt===void 0&&(dt=s.getUniformBlockIndex(j,O.name),s.uniformBlockBinding(j,dt,dt),rt.set(O,dt))}function ft(O,j,rt){let yt=c.get(j).get(O);l[yt]!==rt&&(s.bindBufferBase(s.UNIFORM_BUFFER,yt,rt),l[yt]=rt)}function Pt(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),s.pixelStorei(s.PACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.pixelStorei(s.PACK_ROW_LENGTH,0),s.pixelStorei(s.PACK_SKIP_PIXELS,0),s.pixelStorei(s.PACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_ROW_LENGTH,0),s.pixelStorei(s.UNPACK_IMAGE_HEIGHT,0),s.pixelStorei(s.UNPACK_SKIP_PIXELS,0),s.pixelStorei(s.UNPACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_SKIP_IMAGES,0),h={},u={},Y=null,it={},d={},l={},f=new WeakMap,p=[],x=null,g=!1,m=null,y=null,S=null,b=null,E=null,M=null,_=null,v=new Ct(0,0,0),R=0,A=!1,P=null,F=null,C=null,V=null,G=null,B.set(0,0,s.canvas.width,s.canvas.height),K.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:lt,disable:St,bindFramebuffer:jt,getBoundFramebuffer:Et,drawBuffers:se,useProgram:ue,setBlending:re,setMaterial:Ee,setFlipSided:de,setCullFace:fe,setLineWidth:_e,setPolygonOffset:Me,setScissorTest:sn,activeTexture:Je,bindTexture:X,unbindTexture:rn,compressedTexImage2D:Ue,compressedTexImage3D:Le,texImage2D:Z,texImage3D:at,pixelStorei:mt,getParameter:nt,updateUBOMapping:Q,uniformBlockBinding:ft,texStorage2D:I,texStorage3D:T,texSubImage2D:xt,texSubImage3D:ke,compressedTexSubImage2D:kt,compressedTexSubImage3D:qt,scissor:_t,viewport:tt,reset:Pt}}function Cy(s,t,e,n,i,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new gt,h=new WeakMap,u=new Set,d,f=new WeakMap,p=new Set,x=new FinalizationRegistry(I=>p.delete(I)),g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(I,T){return g?new OffscreenCanvas(I,T):dr("canvas")}function y(I,T,Z){let at=1,nt=qt(I);if((nt.width>Z||nt.height>Z)&&(at=Z/Math.max(nt.width,nt.height)),at<1)if(typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&I instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&I instanceof ImageBitmap||typeof VideoFrame<"u"&&I instanceof VideoFrame){let mt=Math.floor(at*nt.width),_t=Math.floor(at*nt.height);d===void 0&&(d=m(mt,_t));let tt=T?m(mt,_t):d;return tt.width=mt,tt.height=_t,tt.getContext("2d").drawImage(I,0,0,mt,_t),Ft("WebGLRenderer: Texture has been resized from ("+nt.width+"x"+nt.height+") to ("+mt+"x"+_t+")."),tt}else return"data"in I&&Ft("WebGLRenderer: Image in DataTexture is too big ("+nt.width+"x"+nt.height+")."),I;return I}function S(I){return I.type===bn&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:I.generateMipmaps}function b(I){s.generateMipmap(I)}function E(I){return I.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:I.isWebGL3DRenderTarget?s.TEXTURE_3D:I.isWebGLArrayRenderTarget||I.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function M(I,T,Z,at,nt,mt=!1){if(I!==null){if(s[I]!==void 0)return s[I];Ft("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+I+"'")}let _t;at&&(_t=t.get("EXT_texture_norm16"),_t||Ft("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let tt=T;if(T===s.RED&&(Z===s.FLOAT&&(tt=s.R32F),Z===s.HALF_FLOAT&&(tt=s.R16F),Z===s.UNSIGNED_BYTE&&(tt=s.R8),Z===s.UNSIGNED_SHORT&&_t&&(tt=_t.R16_EXT),Z===s.SHORT&&_t&&(tt=_t.R16_SNORM_EXT)),T===s.RED_INTEGER&&(Z===s.UNSIGNED_BYTE&&(tt=s.R8UI),Z===s.UNSIGNED_SHORT&&(tt=s.R16UI),Z===s.UNSIGNED_INT&&(tt=s.R32UI),Z===s.BYTE&&(tt=s.R8I),Z===s.SHORT&&(tt=s.R16I),Z===s.INT&&(tt=s.R32I)),T===s.RG&&(Z===s.FLOAT&&(tt=s.RG32F),Z===s.HALF_FLOAT&&(tt=s.RG16F),Z===s.UNSIGNED_BYTE&&(tt=s.RG8),Z===s.UNSIGNED_SHORT&&_t&&(tt=_t.RG16_EXT),Z===s.SHORT&&_t&&(tt=_t.RG16_SNORM_EXT)),T===s.RG_INTEGER&&(Z===s.UNSIGNED_BYTE&&(tt=s.RG8UI),Z===s.UNSIGNED_SHORT&&(tt=s.RG16UI),Z===s.UNSIGNED_INT&&(tt=s.RG32UI),Z===s.BYTE&&(tt=s.RG8I),Z===s.SHORT&&(tt=s.RG16I),Z===s.INT&&(tt=s.RG32I)),T===s.RGB_INTEGER&&(Z===s.UNSIGNED_BYTE&&(tt=s.RGB8UI),Z===s.UNSIGNED_SHORT&&(tt=s.RGB16UI),Z===s.UNSIGNED_INT&&(tt=s.RGB32UI),Z===s.BYTE&&(tt=s.RGB8I),Z===s.SHORT&&(tt=s.RGB16I),Z===s.INT&&(tt=s.RGB32I)),T===s.RGBA_INTEGER&&(Z===s.UNSIGNED_BYTE&&(tt=s.RGBA8UI),Z===s.UNSIGNED_SHORT&&(tt=s.RGBA16UI),Z===s.UNSIGNED_INT&&(tt=s.RGBA32UI),Z===s.BYTE&&(tt=s.RGBA8I),Z===s.SHORT&&(tt=s.RGBA16I),Z===s.INT&&(tt=s.RGBA32I)),T===s.RGB&&(Z===s.UNSIGNED_SHORT&&_t&&(tt=_t.RGB16_EXT),Z===s.SHORT&&_t&&(tt=_t.RGB16_SNORM_EXT),Z===s.UNSIGNED_INT_5_9_9_9_REV&&(tt=s.RGB9_E5),Z===s.UNSIGNED_INT_10F_11F_11F_REV&&(tt=s.R11F_G11F_B10F)),T===s.RGBA){let Q=mt?wa:ge.getTransfer(nt);Z===s.FLOAT&&(tt=s.RGBA32F),Z===s.HALF_FLOAT&&(tt=s.RGBA16F),Z===s.UNSIGNED_BYTE&&(tt=Q===Ce?s.SRGB8_ALPHA8:s.RGBA8),Z===s.UNSIGNED_SHORT&&_t&&(tt=_t.RGBA16_EXT),Z===s.SHORT&&_t&&(tt=_t.RGBA16_SNORM_EXT),Z===s.UNSIGNED_SHORT_4_4_4_4&&(tt=s.RGBA4),Z===s.UNSIGNED_SHORT_5_5_5_1&&(tt=s.RGB5_A1)}return(tt===s.R16F||tt===s.R32F||tt===s.RG16F||tt===s.RG32F||tt===s.RGBA16F||tt===s.RGBA32F)&&t.get("EXT_color_buffer_float"),tt}function _(I,T){let Z;return I?T===null||T===ii||T===Ns?Z=s.DEPTH24_STENCIL8:T===bn?Z=s.DEPTH32F_STENCIL8:T===Dr&&(Z=s.DEPTH24_STENCIL8,Ft("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):T===null||T===ii||T===Ns?Z=s.DEPTH_COMPONENT24:T===bn?Z=s.DEPTH_COMPONENT32F:T===Dr&&(Z=s.DEPTH_COMPONENT16),Z}function v(I,T){return S(I)===!0||I.isFramebufferTexture&&I.minFilter!==ze&&I.minFilter!==je?Math.log2(Math.max(T.width,T.height))+1:I.mipmaps.length>0?I.mipmaps.length:I.isCompressedTexture&&Array.isArray(I.image)?T.mipmaps.length:1}function R(I){let T=new WeakRef(I);n.get(I).__ref=T,p.add(T),x.register(I,T,T)}function A(I){let T=n.get(I).__ref;T!==void 0&&(p.delete(T),x.unregister(T))}function P(I){C(I.target)}function F(I){V(I.target)}function C(I){I.removeEventListener("dispose",P),A(I),U(I),I.isVideoTexture&&h.delete(I),I.isHTMLTexture&&u.delete(I)}function V(I){I.removeEventListener("dispose",F),A(I),D(I)}function G(){for(let I of p){let T=I.deref();T!==void 0&&(T.isRenderTarget===!0?V(T):C(T))}p.clear(),u.clear()}function U(I){let T=n.get(I);if(T.__webglInit===void 0)return;let Z=I.source,at=f.get(Z);if(at){let nt=at[T.__cacheKey];nt.usedTimes--,nt.usedTimes===0&&N(I),Object.keys(at).length===0&&f.delete(Z)}n.remove(I)}function N(I){let T=n.get(I);s.deleteTexture(T.__webglTexture);let Z=I.source,at=f.get(Z);delete at[T.__cacheKey],a.memory.textures--}function D(I){let T=n.get(I);T.__depthDisposeCallback&&T.__depthDisposeCallback();let Z=I.depthTexture;if(Z&&Z.renderTarget===I&&C(Z),I.isWebGLCubeRenderTarget)for(let nt=0;nt<6;nt++){if(Array.isArray(T.__webglFramebuffer[nt]))for(let mt=0;mt<T.__webglFramebuffer[nt].length;mt++)s.deleteFramebuffer(T.__webglFramebuffer[nt][mt]);else s.deleteFramebuffer(T.__webglFramebuffer[nt]);T.__webglDepthbuffer&&s.deleteRenderbuffer(T.__webglDepthbuffer[nt])}else{if(Array.isArray(T.__webglFramebuffer))for(let nt=0;nt<T.__webglFramebuffer.length;nt++)s.deleteFramebuffer(T.__webglFramebuffer[nt]);else s.deleteFramebuffer(T.__webglFramebuffer);if(T.__webglDepthbuffer&&s.deleteRenderbuffer(T.__webglDepthbuffer),T.__webglMultisampledFramebuffer&&s.deleteFramebuffer(T.__webglMultisampledFramebuffer),T.__webglColorRenderbuffer)for(let nt=0;nt<T.__webglColorRenderbuffer.length;nt++)T.__webglColorRenderbuffer[nt]&&s.deleteRenderbuffer(T.__webglColorRenderbuffer[nt]);T.__webglDepthRenderbuffer&&s.deleteRenderbuffer(T.__webglDepthRenderbuffer)}let at=I.textures;for(let nt=0,mt=at.length;nt<mt;nt++){let _t=n.get(at[nt]);_t.__webglTexture&&(s.deleteTexture(_t.__webglTexture),a.memory.textures--),n.remove(at[nt])}n.remove(I)}let k=0;function Y(){k=0}function it(){return k}function ht(I){k=I}function H(){let I=k;return I>=i.maxTextures&&Ft("WebGLTextures: Trying to use "+(I+1)+" texture units while this GPU supports only "+i.maxTextures),k+=1,I}function B(I){let T=[];return T.push(I.wrapS),T.push(I.wrapT),T.push(I.wrapR||0),T.push(I.magFilter),T.push(I.minFilter),T.push(I.anisotropy),T.push(I.internalFormat),T.push(I.format),T.push(I.type),T.push(I.generateMipmaps),T.push(I.mipmapsAutoUpdate),T.push(I.premultiplyAlpha),T.push(I.flipY),T.push(I.unpackAlignment),T.push(I.colorSpace),T.join()}function K(I,T){let Z=n.get(I);if(I.isVideoTexture&&ke(I),I.isRenderTargetTexture===!1&&I.isExternalTexture!==!0&&I.version>0&&Z.__version!==I.version){let at=I.image;if(at===null)Ft("WebGLRenderer: Texture marked for update but no image data found.");else if(at.complete===!1)Ft("WebGLRenderer: Texture marked for update but image is incomplete");else{re(Z,I,T);return}}else I.isExternalTexture&&(Z.__webglTexture=I.sourceTexture?I.sourceTexture:null);e.bindTexture(s.TEXTURE_2D,Z.__webglTexture,s.TEXTURE0+T)}function et(I,T){let Z=n.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&Z.__version!==I.version){re(Z,I,T);return}else I.isExternalTexture&&(Z.__webglTexture=I.sourceTexture?I.sourceTexture:null);e.bindTexture(s.TEXTURE_2D_ARRAY,Z.__webglTexture,s.TEXTURE0+T)}function pt(I,T){let Z=n.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&Z.__version!==I.version){re(Z,I,T);return}e.bindTexture(s.TEXTURE_3D,Z.__webglTexture,s.TEXTURE0+T)}function lt(I,T){let Z=n.get(I);if(I.version>0&&Z.__version!==I.version){Ee(Z,I,T);return}e.bindTexture(s.TEXTURE_CUBE_MAP,Z.__webglTexture,s.TEXTURE0+T)}let St={[di]:s.REPEAT,[Gn]:s.CLAMP_TO_EDGE,[Zi]:s.MIRRORED_REPEAT},jt={[ze]:s.NEAREST,[Ll]:s.NEAREST_MIPMAP_NEAREST,[su]:s.NEAREST_MIPMAP_LINEAR,[je]:s.LINEAR,[wd]:s.LINEAR_MIPMAP_NEAREST,[Oi]:s.LINEAR_MIPMAP_LINEAR},Et={[Ad]:s.NEVER,[fu]:s.ALWAYS,[Rd]:s.LESS,[uu]:s.LEQUAL,[Cd]:s.EQUAL,[du]:s.GEQUAL,[Id]:s.GREATER,[Pd]:s.NOTEQUAL};function se(I,T){let Z=T.magFilter,at=T.minFilter;if(T.type===bn&&T.format!==fi&&T.format!==bi&&t.has("OES_texture_float_linear")===!1&&((Z!==ze||at!==ze&&at!==Ll)&&ui("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),Z=ze,at=at!==ze&&at!==je&&T.mipmaps.length>0?Ll:ze),s.texParameteri(I,s.TEXTURE_WRAP_S,St[T.wrapS]),s.texParameteri(I,s.TEXTURE_WRAP_T,St[T.wrapT]),(I===s.TEXTURE_3D||I===s.TEXTURE_2D_ARRAY)&&s.texParameteri(I,s.TEXTURE_WRAP_R,St[T.wrapR]),s.texParameteri(I,s.TEXTURE_MAG_FILTER,jt[Z]),s.texParameteri(I,s.TEXTURE_MIN_FILTER,jt[at]),T.compareFunction&&(s.texParameteri(I,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(I,s.TEXTURE_COMPARE_FUNC,Et[T.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(T.magFilter===ze||T.minFilter!==su&&T.minFilter!==Oi||T.type===bn&&t.has("OES_texture_float_linear")===!1)return;if(T.anisotropy>1||n.get(T).__currentAnisotropy){let nt=t.get("EXT_texture_filter_anisotropic");s.texParameterf(I,nt.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(T.anisotropy,i.getMaxAnisotropy())),n.get(T).__currentAnisotropy=T.anisotropy}}}function ue(I,T){let Z=!1;I.__webglInit===void 0&&(I.__webglInit=!0,T.addEventListener("dispose",P),R(T));let at=T.source,nt=f.get(at);nt===void 0&&(nt={},f.set(at,nt));let mt=B(T);if(mt!==I.__cacheKey){nt[mt]===void 0&&(nt[mt]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,Z=!0),nt[mt].usedTimes++;let _t=nt[I.__cacheKey];_t!==void 0&&(nt[I.__cacheKey].usedTimes--,_t.usedTimes===0&&N(T)),I.__cacheKey=mt,I.__webglTexture=nt[mt].texture}return Z}function Jt(I,T,Z){return Math.floor(Math.floor(I/Z)/T)}function Se(I,T,Z,at){let mt=I.updateRanges;if(mt.length===0)e.texSubImage2D(s.TEXTURE_2D,0,0,0,T.width,T.height,Z,at,T.data);else{mt.sort((Pt,O)=>Pt.start-O.start);let _t=0;for(let Pt=1;Pt<mt.length;Pt++){let O=mt[_t],j=mt[Pt],rt=O.start+O.count,dt=Jt(j.start,T.width,4),yt=Jt(O.start,T.width,4);j.start<=rt+1&&dt===yt&&Jt(j.start+j.count-1,T.width,4)===dt?O.count=Math.max(O.count,j.start+j.count-O.start):(++_t,mt[_t]=j)}mt.length=_t+1;let tt=e.getParameter(s.UNPACK_ROW_LENGTH),Q=e.getParameter(s.UNPACK_SKIP_PIXELS),ft=e.getParameter(s.UNPACK_SKIP_ROWS);e.pixelStorei(s.UNPACK_ROW_LENGTH,T.width);for(let Pt=0,O=mt.length;Pt<O;Pt++){let j=mt[Pt],rt=Math.floor(j.start/4),dt=Math.ceil(j.count/4),yt=rt%T.width,vt=Math.floor(rt/T.width),Gt=dt,ot=1;e.pixelStorei(s.UNPACK_SKIP_PIXELS,yt),e.pixelStorei(s.UNPACK_SKIP_ROWS,vt),e.texSubImage2D(s.TEXTURE_2D,0,yt,vt,Gt,ot,Z,at,T.data)}I.clearUpdateRanges(),e.pixelStorei(s.UNPACK_ROW_LENGTH,tt),e.pixelStorei(s.UNPACK_SKIP_PIXELS,Q),e.pixelStorei(s.UNPACK_SKIP_ROWS,ft)}}function re(I,T,Z){let at=s.TEXTURE_2D;(T.isDataArrayTexture||T.isCompressedArrayTexture)&&(at=s.TEXTURE_2D_ARRAY),T.isData3DTexture&&(at=s.TEXTURE_3D);let nt=ue(I,T),mt=T.source;e.bindTexture(at,I.__webglTexture,s.TEXTURE0+Z);let _t=n.get(mt);if(mt.version!==_t.__version||nt===!0){if(e.activeTexture(s.TEXTURE0+Z),(typeof ImageBitmap<"u"&&T.image instanceof ImageBitmap)===!1){let ot=ge.getPrimaries(ge.workingColorSpace),te=T.colorSpace===zn?null:ge.getPrimaries(T.colorSpace),Dt=T.colorSpace===zn||ot===te?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,T.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Dt)}e.pixelStorei(s.UNPACK_ALIGNMENT,T.unpackAlignment);let Q=y(T.image,!1,i.maxTextureSize);Q=kt(T,Q);let ft=r.convert(T.format,T.colorSpace),Pt=r.convert(T.type),O=M(T.internalFormat,ft,Pt,T.normalized,T.colorSpace,T.isVideoTexture);se(at,T);let j,rt=T.mipmaps,dt=T.isVideoTexture!==!0,yt=_t.__version===void 0||nt===!0,vt=mt.dataReady,Gt=v(T,Q);if(T.isDepthTexture)O=_(T.format===bi,T.type),yt&&(dt?e.texStorage2D(s.TEXTURE_2D,1,O,Q.width,Q.height):e.texImage2D(s.TEXTURE_2D,0,O,Q.width,Q.height,0,ft,Pt,null));else if(T.isDataTexture)if(rt.length>0){dt&&yt&&e.texStorage2D(s.TEXTURE_2D,Gt,O,rt[0].width,rt[0].height);for(let ot=0,te=rt.length;ot<te;ot++)j=rt[ot],dt?vt&&e.texSubImage2D(s.TEXTURE_2D,ot,0,0,j.width,j.height,ft,Pt,j.data):e.texImage2D(s.TEXTURE_2D,ot,O,j.width,j.height,0,ft,Pt,j.data);T.generateMipmaps=!1}else dt?(yt&&e.texStorage2D(s.TEXTURE_2D,Gt,O,Q.width,Q.height),vt&&Se(T,Q,ft,Pt)):e.texImage2D(s.TEXTURE_2D,0,O,Q.width,Q.height,0,ft,Pt,Q.data);else if(T.isCompressedTexture)if(T.isCompressedArrayTexture){dt&&yt&&e.texStorage3D(s.TEXTURE_2D_ARRAY,Gt,O,rt[0].width,rt[0].height,Q.depth);for(let ot=0,te=rt.length;ot<te;ot++)if(j=rt[ot],T.format!==Ln)if(ft!==null)if(dt){if(vt)if(T.layerUpdates.size>0){let Dt=wu(j.width,j.height,T.format,T.type);for(let wt of T.layerUpdates){let Qt=j.data.subarray(wt*Dt/j.data.BYTES_PER_ELEMENT,(wt+1)*Dt/j.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,ot,0,0,wt,j.width,j.height,1,ft,Qt)}}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,ot,0,0,0,j.width,j.height,Q.depth,ft,j.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,ot,O,j.width,j.height,Q.depth,0,j.data,0,0);else Ft("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else dt?vt&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,ot,0,0,0,j.width,j.height,Q.depth,ft,Pt,j.data):e.texImage3D(s.TEXTURE_2D_ARRAY,ot,O,j.width,j.height,Q.depth,0,ft,Pt,j.data);T.layerUpdates.size>0&&T.clearLayerUpdates()}else{dt&&yt&&e.texStorage2D(s.TEXTURE_2D,Gt,O,rt[0].width,rt[0].height);for(let ot=0,te=rt.length;ot<te;ot++)j=rt[ot],T.format!==Ln?ft!==null?dt?vt&&e.compressedTexSubImage2D(s.TEXTURE_2D,ot,0,0,j.width,j.height,ft,j.data):e.compressedTexImage2D(s.TEXTURE_2D,ot,O,j.width,j.height,0,j.data):Ft("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):dt?vt&&e.texSubImage2D(s.TEXTURE_2D,ot,0,0,j.width,j.height,ft,Pt,j.data):e.texImage2D(s.TEXTURE_2D,ot,O,j.width,j.height,0,ft,Pt,j.data)}else if(T.isDataArrayTexture)if(dt){if(yt&&e.texStorage3D(s.TEXTURE_2D_ARRAY,Gt,O,Q.width,Q.height,Q.depth),vt)if(T.layerUpdates.size>0){let ot=wu(Q.width,Q.height,T.format,T.type);for(let te of T.layerUpdates){let Dt=Q.data.subarray(te*ot/Q.data.BYTES_PER_ELEMENT,(te+1)*ot/Q.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,te,Q.width,Q.height,1,ft,Pt,Dt)}T.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,Q.width,Q.height,Q.depth,ft,Pt,Q.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,O,Q.width,Q.height,Q.depth,0,ft,Pt,Q.data);else if(T.isData3DTexture)dt?(yt&&e.texStorage3D(s.TEXTURE_3D,Gt,O,Q.width,Q.height,Q.depth),vt&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,Q.width,Q.height,Q.depth,ft,Pt,Q.data)):e.texImage3D(s.TEXTURE_3D,0,O,Q.width,Q.height,Q.depth,0,ft,Pt,Q.data);else if(T.isFramebufferTexture){if(yt)if(dt)e.texStorage2D(s.TEXTURE_2D,Gt,O,Q.width,Q.height);else{let ot=Q.width,te=Q.height;for(let Dt=0;Dt<Gt;Dt++)e.texImage2D(s.TEXTURE_2D,Dt,O,ot,te,0,ft,Pt,null),ot>>=1,te>>=1}}else if(T.isHTMLTexture){if(typeof s.texElementSubImage2D=="function"){let ot=s.canvas;if(ot.getAttribute("content")!=="drawable"&&ot.setAttribute("content","drawable"),Q.hasAttribute("drawable")||Q.setAttribute("drawable",""),Q.parentNode!==ot){ot.appendChild(Q),u.add(T),ot.onpaint=Qt=>{let He=Qt.changedElements;for(let Sn of u)He.includes(Sn.image)&&(Sn.needsUpdate=!0)},ot.requestPaint();return}let te;try{te=ot.getElementImageDefaultSize(Q)}catch(Qt){if(Qt.name!=="InvalidStateError")throw Qt;ot.requestPaint();return}let Dt=Math.ceil(te.width),wt=Math.ceil(te.height);if(Dt===0||wt===0)return;(yt||I.__width!==Dt||I.__height!==wt)&&(e.texImage2D(s.TEXTURE_2D,0,s.RGBA8,Dt,wt,0,s.RGBA,s.UNSIGNED_BYTE,null),I.__width=Dt,I.__height=wt),s.texElementSubImage2D(s.TEXTURE_2D,0,0,0,Q,{width:Dt,height:wt}),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE)}}else if(rt.length>0){if(dt&&yt){let ot=qt(rt[0]);e.texStorage2D(s.TEXTURE_2D,Gt,O,ot.width,ot.height)}for(let ot=0,te=rt.length;ot<te;ot++)j=rt[ot],dt?vt&&e.texSubImage2D(s.TEXTURE_2D,ot,0,0,ft,Pt,j):e.texImage2D(s.TEXTURE_2D,ot,O,ft,Pt,j);T.generateMipmaps=!1}else if(dt){if(yt){let ot=qt(Q);e.texStorage2D(s.TEXTURE_2D,Gt,O,ot.width,ot.height)}vt&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,ft,Pt,Q)}else e.texImage2D(s.TEXTURE_2D,0,O,ft,Pt,Q);S(T)&&T.mipmapsAutoUpdate===!0&&b(at),_t.__version=mt.version,T.onUpdate&&T.onUpdate(T)}I.__version=T.version}function Ee(I,T,Z){if(T.image.length!==6)return;let at=ue(I,T),nt=T.source;e.bindTexture(s.TEXTURE_CUBE_MAP,I.__webglTexture,s.TEXTURE0+Z);let mt=n.get(nt);if(nt.version!==mt.__version||at===!0){e.activeTexture(s.TEXTURE0+Z);let _t=ge.getPrimaries(ge.workingColorSpace),tt=T.colorSpace===zn?null:ge.getPrimaries(T.colorSpace),Q=T.colorSpace===zn||_t===tt?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,T.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),e.pixelStorei(s.UNPACK_ALIGNMENT,T.unpackAlignment),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Q);let ft=T.isCompressedTexture||T.image[0].isCompressedTexture,Pt=T.image[0]&&T.image[0].isDataTexture,O=[];for(let wt=0;wt<6;wt++)!ft&&!Pt?O[wt]=y(T.image[wt],!0,i.maxCubemapSize):O[wt]=Pt?T.image[wt].image:T.image[wt],O[wt]=kt(T,O[wt]);let j=O[0],rt=r.convert(T.format,T.colorSpace),dt=r.convert(T.type),yt=M(T.internalFormat,rt,dt,T.normalized,T.colorSpace),vt=T.isVideoTexture!==!0,Gt=mt.__version===void 0||at===!0,ot=nt.dataReady,te=v(T,j);se(s.TEXTURE_CUBE_MAP,T);let Dt;if(T.isDepthTexture){if(yt=_(T.format===bi,T.type),Gt)if(vt)e.texStorage2D(s.TEXTURE_CUBE_MAP,1,yt,j.width,j.height);else for(let wt=0;wt<6;wt++)e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+wt,0,yt,j.width,j.height,0,rt,dt,null)}else if(ft){vt&&Gt&&e.texStorage2D(s.TEXTURE_CUBE_MAP,te,yt,j.width,j.height);for(let wt=0;wt<6;wt++){Dt=O[wt].mipmaps;for(let Qt=0;Qt<Dt.length;Qt++){let He=Dt[Qt];T.format!==Ln?rt!==null?vt?ot&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+wt,Qt,0,0,He.width,He.height,rt,He.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+wt,Qt,yt,He.width,He.height,0,He.data):Ft("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):vt?ot&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+wt,Qt,0,0,He.width,He.height,rt,dt,He.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+wt,Qt,yt,He.width,He.height,0,rt,dt,He.data)}}}else{if(Dt=T.mipmaps,vt&&Gt){Dt.length>0&&te++;let wt=qt(O[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,te,yt,wt.width,wt.height)}for(let wt=0;wt<6;wt++)if(Pt){vt?ot&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+wt,0,0,0,O[wt].width,O[wt].height,rt,dt,O[wt].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+wt,0,yt,O[wt].width,O[wt].height,0,rt,dt,O[wt].data);for(let Qt=0;Qt<Dt.length;Qt++){let Sn=Dt[Qt].image[wt].image;vt?ot&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+wt,Qt+1,0,0,Sn.width,Sn.height,rt,dt,Sn.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+wt,Qt+1,yt,Sn.width,Sn.height,0,rt,dt,Sn.data)}}else{vt?ot&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+wt,0,0,0,rt,dt,O[wt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+wt,0,yt,rt,dt,O[wt]);for(let Qt=0;Qt<Dt.length;Qt++){let He=Dt[Qt];vt?ot&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+wt,Qt+1,0,0,rt,dt,He.image[wt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+wt,Qt+1,yt,rt,dt,He.image[wt])}}}S(T)&&T.mipmapsAutoUpdate===!0&&b(s.TEXTURE_CUBE_MAP),mt.__version=nt.version,T.onUpdate&&T.onUpdate(T)}I.__version=T.version}function de(I,T,Z,at,nt,mt){let _t=r.convert(Z.format,Z.colorSpace),tt=r.convert(Z.type),Q=M(Z.internalFormat,_t,tt,Z.normalized,Z.colorSpace),ft=n.get(T),Pt=n.get(Z);if(Pt.__renderTarget=T,!ft.__hasExternalTextures){let O=Math.max(1,T.width>>mt),j=Math.max(1,T.height>>mt);nt===s.TEXTURE_3D||nt===s.TEXTURE_2D_ARRAY?e.texImage3D(nt,mt,Q,O,j,T.depth,0,_t,tt,null):e.texImage2D(nt,mt,Q,O,j,0,_t,tt,null)}e.bindFramebuffer(s.FRAMEBUFFER,I),xt(T)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,at,nt,Pt.__webglTexture,0,Le(T)):(nt===s.TEXTURE_2D||nt>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&nt<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,at,nt,Pt.__webglTexture,mt),e.bindFramebuffer(s.FRAMEBUFFER,null)}function fe(I,T,Z){if(s.bindRenderbuffer(s.RENDERBUFFER,I),T.depthBuffer){let at=T.depthTexture,nt=at&&at.isDepthTexture?at.type:null,mt=_(T.stencilBuffer,nt),_t=T.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;xt(T)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Le(T),mt,T.width,T.height):Z?s.renderbufferStorageMultisample(s.RENDERBUFFER,Le(T),mt,T.width,T.height):s.renderbufferStorage(s.RENDERBUFFER,mt,T.width,T.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,_t,s.RENDERBUFFER,I)}else{let at=T.textures;for(let nt=0;nt<at.length;nt++){let mt=at[nt],_t=r.convert(mt.format,mt.colorSpace),tt=r.convert(mt.type),Q=M(mt.internalFormat,_t,tt,mt.normalized,mt.colorSpace);xt(T)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Le(T),Q,T.width,T.height):Z?s.renderbufferStorageMultisample(s.RENDERBUFFER,Le(T),Q,T.width,T.height):s.renderbufferStorage(s.RENDERBUFFER,Q,T.width,T.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function _e(I,T,Z){let at=T.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(s.FRAMEBUFFER,I),!(T.depthTexture&&T.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let nt=n.get(T.depthTexture);nt.__renderTarget=T;let mt=at?T.depthTexture.image[0]:T.depthTexture.image;(!nt.__webglTexture||mt.width!==T.width||mt.height!==T.height)&&(mt.width=T.width,mt.height=T.height,T.depthTexture.needsUpdate=!0),at?lt(T.depthTexture,0):K(T.depthTexture,0);let _t=nt.__webglTexture,tt=Le(T),Q=at?s.TEXTURE_CUBE_MAP_POSITIVE_X+Z:s.TEXTURE_2D,ft=T.depthTexture.format===bi?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(T.depthTexture.format===fi)xt(T)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,ft,Q,_t,0,tt):s.framebufferTexture2D(s.FRAMEBUFFER,ft,Q,_t,0);else if(T.depthTexture.format===bi)xt(T)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,ft,Q,_t,0,tt):s.framebufferTexture2D(s.FRAMEBUFFER,ft,Q,_t,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Me(I){let T=n.get(I),Z=I.isWebGLCubeRenderTarget===!0;if(T.__boundDepthTexture!==I.depthTexture){let at=I.depthTexture;if(T.__depthDisposeCallback&&T.__depthDisposeCallback(),at){let nt=()=>{delete T.__boundDepthTexture,delete T.__depthDisposeCallback,at.removeEventListener("dispose",nt)};at.addEventListener("dispose",nt),T.__depthDisposeCallback=nt}T.__boundDepthTexture=at}if(I.depthTexture&&!T.__autoAllocateDepthBuffer)if(Z)for(let at=0;at<6;at++)_e(T.__webglFramebuffer[at],I,at);else I.texture.mipmaps.length>0?_e(T.__webglFramebuffer[0],I,0):_e(T.__webglFramebuffer,I,0);else if(Z){T.__webglDepthbuffer=[];for(let at=0;at<6;at++)if(e.bindFramebuffer(s.FRAMEBUFFER,T.__webglFramebuffer[at]),T.__webglDepthbuffer[at]===void 0)T.__webglDepthbuffer[at]=s.createRenderbuffer(),fe(T.__webglDepthbuffer[at],I,!1);else{let nt=I.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,mt=T.__webglDepthbuffer[at];s.bindRenderbuffer(s.RENDERBUFFER,mt),s.framebufferRenderbuffer(s.FRAMEBUFFER,nt,s.RENDERBUFFER,mt)}}else if(I.texture.mipmaps.length>0?e.bindFramebuffer(s.FRAMEBUFFER,T.__webglFramebuffer[0]):e.bindFramebuffer(s.FRAMEBUFFER,T.__webglFramebuffer),T.__webglDepthbuffer===void 0)T.__webglDepthbuffer=s.createRenderbuffer(),fe(T.__webglDepthbuffer,I,!1);else{let nt=I.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,mt=T.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,mt),s.framebufferRenderbuffer(s.FRAMEBUFFER,nt,s.RENDERBUFFER,mt)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function sn(I,T,Z){let at=n.get(I);T!==void 0&&de(at.__webglFramebuffer,I,I.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),Z!==void 0&&Me(I)}function Je(I){let T=I.texture,Z=n.get(I),at=n.get(T);I.addEventListener("dispose",F),R(I);let nt=I.textures,mt=I.isWebGLCubeRenderTarget===!0,_t=nt.length>1;if(_t||(at.__webglTexture===void 0&&(at.__webglTexture=s.createTexture()),at.__version=T.version,a.memory.textures++),mt){Z.__webglFramebuffer=[];for(let tt=0;tt<6;tt++)if(T.mipmaps.length>0){Z.__webglFramebuffer[tt]=[];for(let Q=0;Q<T.mipmaps.length;Q++)Z.__webglFramebuffer[tt][Q]=s.createFramebuffer()}else Z.__webglFramebuffer[tt]=s.createFramebuffer()}else{if(T.mipmaps.length>0){Z.__webglFramebuffer=[];for(let tt=0;tt<T.mipmaps.length;tt++)Z.__webglFramebuffer[tt]=s.createFramebuffer()}else Z.__webglFramebuffer=s.createFramebuffer();if(_t)for(let tt=0,Q=nt.length;tt<Q;tt++){let ft=n.get(nt[tt]);ft.__webglTexture===void 0&&(ft.__webglTexture=s.createTexture(),a.memory.textures++)}if(I.samples>0&&xt(I)===!1){Z.__webglMultisampledFramebuffer=s.createFramebuffer(),Z.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,Z.__webglMultisampledFramebuffer);for(let tt=0;tt<nt.length;tt++){let Q=nt[tt];Z.__webglColorRenderbuffer[tt]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,Z.__webglColorRenderbuffer[tt]);let ft=r.convert(Q.format,Q.colorSpace),Pt=r.convert(Q.type),O=M(Q.internalFormat,ft,Pt,Q.normalized,Q.colorSpace,I.isXRRenderTarget===!0),j=Le(I);s.renderbufferStorageMultisample(s.RENDERBUFFER,j,O,I.width,I.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+tt,s.RENDERBUFFER,Z.__webglColorRenderbuffer[tt])}s.bindRenderbuffer(s.RENDERBUFFER,null),I.depthBuffer&&(Z.__webglDepthRenderbuffer=s.createRenderbuffer(),fe(Z.__webglDepthRenderbuffer,I,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(mt){e.bindTexture(s.TEXTURE_CUBE_MAP,at.__webglTexture),se(s.TEXTURE_CUBE_MAP,T);for(let tt=0;tt<6;tt++)if(T.mipmaps.length>0)for(let Q=0;Q<T.mipmaps.length;Q++)de(Z.__webglFramebuffer[tt][Q],I,T,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+tt,Q);else de(Z.__webglFramebuffer[tt],I,T,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0);S(T)?b(s.TEXTURE_CUBE_MAP):T.mipmaps.length>0&&s.texParameteri(s.TEXTURE_CUBE_MAP,s.TEXTURE_MAX_LEVEL,T.mipmaps.length-1),e.unbindTexture()}else if(_t){for(let tt=0,Q=nt.length;tt<Q;tt++){let ft=nt[tt],Pt=n.get(ft),O=s.TEXTURE_2D;(I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(O=I.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(O,Pt.__webglTexture),se(O,ft),de(Z.__webglFramebuffer,I,ft,s.COLOR_ATTACHMENT0+tt,O,0),S(ft)&&b(O)}e.unbindTexture()}else{let tt=s.TEXTURE_2D;if((I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(tt=I.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(tt,at.__webglTexture),se(tt,T),T.mipmaps.length>0)for(let Q=0;Q<T.mipmaps.length;Q++)de(Z.__webglFramebuffer[Q],I,T,s.COLOR_ATTACHMENT0,tt,Q);else de(Z.__webglFramebuffer,I,T,s.COLOR_ATTACHMENT0,tt,0);S(T)?b(tt):T.mipmaps.length>0&&s.texParameteri(tt,s.TEXTURE_MAX_LEVEL,T.mipmaps.length-1),e.unbindTexture()}I.depthBuffer&&Me(I)}function X(I){let T=I.textures;for(let Z=0,at=T.length;Z<at;Z++){let nt=T[Z];if(S(nt)&&nt.mipmapsAutoUpdate===!0){let mt=E(I),_t=n.get(nt).__webglTexture;e.bindTexture(mt,_t),b(mt),e.unbindTexture()}}}let rn=[];function Ue(I){if(I.samples>0){if(xt(I)===!1){let T=I.textures,Z=I.width,at=I.height,nt=s.COLOR_BUFFER_BIT,mt=I.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,_t=n.get(I),tt=T.length>1;if(tt)for(let ft=0;ft<T.length;ft++)e.bindFramebuffer(s.FRAMEBUFFER,_t.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ft,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,_t.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+ft,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,_t.__webglMultisampledFramebuffer),I.texture.mipmaps.length>0?e.bindFramebuffer(s.DRAW_FRAMEBUFFER,_t.__webglFramebuffer[0]):e.bindFramebuffer(s.DRAW_FRAMEBUFFER,_t.__webglFramebuffer);for(let ft=0;ft<T.length;ft++){if(I.resolveDepthBuffer&&(I.depthBuffer&&(nt|=s.DEPTH_BUFFER_BIT),I.stencilBuffer&&I.resolveStencilBuffer&&(nt|=s.STENCIL_BUFFER_BIT)),tt){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,_t.__webglColorRenderbuffer[ft]);let Pt=n.get(T[ft]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,Pt,0)}s.blitFramebuffer(0,0,Z,at,0,0,Z,at,nt,s.NEAREST),l===!0&&(rn.length=0,rn.push(s.COLOR_ATTACHMENT0+ft),I.depthBuffer&&I.storeMultisampledDepthBuffer===!1&&rn.push(mt),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,rn))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),tt)for(let ft=0;ft<T.length;ft++){e.bindFramebuffer(s.FRAMEBUFFER,_t.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ft,s.RENDERBUFFER,_t.__webglColorRenderbuffer[ft]);let Pt=n.get(T[ft]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,_t.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+ft,s.TEXTURE_2D,Pt,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,_t.__webglMultisampledFramebuffer)}else if(I.depthBuffer&&I.storeMultisampledDepthBuffer===!1&&l){let T=I.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[T])}}}function Le(I){return Math.min(i.maxSamples,I.samples)}function xt(I){let T=n.get(I);return I.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&T.__useRenderToTexture!==!1}function ke(I){let T=a.render.frame;h.get(I)!==T&&(h.set(I,T),I.update())}function kt(I,T){let Z=I.colorSpace,at=I.format,nt=I.type;return I.isCompressedTexture===!0||I.isVideoTexture===!0||Z!==ba&&Z!==zn&&(ge.getTransfer(Z)===Ce?(at!==Ln||nt!==Pn)&&Ft("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Wt("WebGLTextures: Unsupported texture color space:",Z)),T}function qt(I){return typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement?(c.width=I.naturalWidth||I.width,c.height=I.naturalHeight||I.height):typeof VideoFrame<"u"&&I instanceof VideoFrame?(c.width=I.displayWidth,c.height=I.displayHeight):(c.width=I.width,c.height=I.height),c}this.allocateTextureUnit=H,this.resetTextureUnits=Y,this.getTextureUnits=it,this.setTextureUnits=ht,this.setTexture2D=K,this.setTexture2DArray=et,this.setTexture3D=pt,this.setTextureCube=lt,this.rebindTextures=sn,this.setupRenderTarget=Je,this.updateRenderTargetMipmap=X,this.updateMultisampleRenderTarget=Ue,this.setupDepthRenderbuffer=Me,this.setupFrameBufferTexture=de,this.useMultisampledRTT=xt,this.dispose=G}function Iy(s,t){function e(n,i=zn){let r,a=ge.getTransfer(i);if(n===Pn)return s.UNSIGNED_BYTE;if(n===Nl)return s.UNSIGNED_SHORT_4_4_4_4;if(n===Ul)return s.UNSIGNED_SHORT_5_5_5_1;if(n===ou)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===lu)return s.UNSIGNED_INT_10F_11F_11F_REV;if(n===ru)return s.BYTE;if(n===au)return s.SHORT;if(n===Dr)return s.UNSIGNED_SHORT;if(n===Dl)return s.INT;if(n===ii)return s.UNSIGNED_INT;if(n===bn)return s.FLOAT;if(n===mn)return s.HALF_FLOAT;if(n===cu)return s.ALPHA;if(n===hu)return s.RGB;if(n===Ln)return s.RGBA;if(n===fi)return s.DEPTH_COMPONENT;if(n===bi)return s.DEPTH_STENCIL;if(n===Fl)return s.RED;if(n===Ol)return s.RED_INTEGER;if(n===is)return s.RG;if(n===Bl)return s.RG_INTEGER;if(n===zl)return s.RGBA_INTEGER;if(n===Za||n===$a||n===Ja||n===Ka)if(a===Ce)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Za)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===$a)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Ja)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Ka)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Za)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===$a)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Ja)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Ka)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===kl||n===Hl||n===Vl||n===Gl)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===kl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Hl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Vl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Gl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Wl||n===Xl||n===ql||n===Yl||n===Zl||n===ja||n===$l)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Wl||n===Xl)return a===Ce?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===ql)return a===Ce?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Yl)return r.COMPRESSED_R11_EAC;if(n===Zl)return r.COMPRESSED_SIGNED_R11_EAC;if(n===ja)return r.COMPRESSED_RG11_EAC;if(n===$l)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Jl||n===Kl||n===jl||n===Ql||n===tc||n===ec||n===nc||n===ic||n===sc||n===rc||n===ac||n===oc||n===lc||n===cc)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Jl)return a===Ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Kl)return a===Ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===jl)return a===Ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Ql)return a===Ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===tc)return a===Ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===ec)return a===Ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===nc)return a===Ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===ic)return a===Ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===sc)return a===Ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===rc)return a===Ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===ac)return a===Ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===oc)return a===Ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===lc)return a===Ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===cc)return a===Ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===hc||n===uc||n===dc)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===hc)return a===Ce?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===uc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===dc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===fc||n===pc||n===Qa||n===mc)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===fc)return r.COMPRESSED_RED_RGTC1_EXT;if(n===pc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Qa)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===mc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ns?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:e}}var Py=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Ly=`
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

}`,Bu=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new Na(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new fn({vertexShader:Py,fragmentShader:Ly,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Vt(new On(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},zu=class extends pi{constructor(t,e){super();let n=this,i=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,p=null,x=typeof XRWebGLBinding<"u",g=new Bu,m={},y=e.getContextAttributes(),S=null,b=null,E=[],M=[],_=new gt,v=null,R=null,A=new Mn;A.viewport=new ne;let P=new Mn;P.viewport=new ne;let F=[A,P],C=new Cl,V=null,G=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(B){let K=E[B];return K===void 0&&(K=new mr,E[B]=K),K.getTargetRaySpace()},this.getControllerGrip=function(B){let K=E[B];return K===void 0&&(K=new mr,E[B]=K),K.getGripSpace()},this.getHand=function(B){let K=E[B];return K===void 0&&(K=new mr,E[B]=K),K.getHandSpace()};function U(B){let K=M.indexOf(B.inputSource);if(K===-1)return;let et=E[K];et!==void 0&&(et.update(B.inputSource,B.frame,c||a),et.dispatchEvent({type:B.type,data:B.inputSource}))}function N(){i.removeEventListener("select",U),i.removeEventListener("selectstart",U),i.removeEventListener("selectend",U),i.removeEventListener("squeeze",U),i.removeEventListener("squeezestart",U),i.removeEventListener("squeezeend",U),i.removeEventListener("end",N),i.removeEventListener("inputsourceschange",D);for(let B=0;B<E.length;B++){let K=M[B];K!==null&&(M[B]=null,E[B].disconnect(K))}V=null,G=null,g.reset();for(let B in m)delete m[B];if(t.setRenderTarget(S),f=null,d=null,u=null,i=null,b=null,H.stop(),n.isPresenting=!1,t.setPixelRatio(v),t.setSize(_.width,_.height,!1),R!==null){let B=R.camera;B.fov=R.fov,B.zoom=R.zoom,B.updateProjectionMatrix(),R=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(B){r=B,n.isPresenting===!0&&Ft("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(B){o=B,n.isPresenting===!0&&Ft("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(B){c=B},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u===null&&x&&(u=new XRWebGLBinding(i,e)),u},this.getFrame=function(){return p},this.getSession=function(){return i},this.setSession=async function(B){if(i=B,i!==null){if(S=t.getRenderTarget(),i.addEventListener("select",U),i.addEventListener("selectstart",U),i.addEventListener("selectend",U),i.addEventListener("squeeze",U),i.addEventListener("squeezestart",U),i.addEventListener("squeezeend",U),i.addEventListener("end",N),i.addEventListener("inputsourceschange",D),y.xrCompatible!==!0&&await e.makeXRCompatible(),v=t.getPixelRatio(),t.getSize(_),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let et=null,pt=null,lt=null;y.depth&&(lt=y.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,et=y.stencil?bi:fi,pt=y.stencil?Ns:ii);let St={colorFormat:e.RGBA8,depthFormat:lt,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer(St),i.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),b=new dn(d.textureWidth,d.textureHeight,{format:Ln,type:Pn,depthTexture:new ei(d.textureWidth,d.textureHeight,pt,void 0,void 0,void 0,void 0,void 0,void 0,et),stencilBuffer:y.stencil,colorSpace:t.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let et={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(i,e,et),i.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),b=new dn(f.framebufferWidth,f.framebufferHeight,{format:Ln,type:Pn,colorSpace:t.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await i.requestReferenceSpace(o),H.setContext(i),H.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function D(B){for(let K=0;K<B.removed.length;K++){let et=B.removed[K],pt=M.indexOf(et);pt>=0&&(M[pt]=null,E[pt].disconnect(et))}for(let K=0;K<B.added.length;K++){let et=B.added[K],pt=M.indexOf(et);if(pt===-1){for(let St=0;St<E.length;St++)if(St>=M.length){M.push(et),pt=St;break}else if(M[St]===null){M[St]=et,pt=St;break}if(pt===-1)break}let lt=E[pt];lt&&lt.connect(et)}}function k(B,K){K===null?B.matrixWorld.copy(B.matrix):B.matrixWorld.multiplyMatrices(K.matrixWorld,B.matrix),B.matrixWorldInverse.copy(B.matrixWorld).invert()}this.updateCamera=function(B){if(i===null)return;let K=B.near,et=B.far;g.texture!==null&&(g.depthNear>0&&(K=g.depthNear),g.depthFar>0&&(et=g.depthFar)),C.near=P.near=A.near=K,C.far=P.far=A.far=et,(V!==C.near||G!==C.far)&&(i.updateRenderState({depthNear:C.near,depthFar:C.far}),V=C.near,G=C.far),C.layers.mask=B.layers.mask|6,A.layers.mask=C.layers.mask&-5,P.layers.mask=C.layers.mask&-3;let pt=B.parent,lt=C.cameras;k(C,pt);for(let St=0;St<lt.length;St++)k(lt[St],pt);C.projectionMatrix.copy(A.projectionMatrix),C.projectionMatrixInverse.copy(A.projectionMatrixInverse),R===null&&B.isPerspectiveCamera&&(R={camera:B,fov:B.fov,zoom:B.zoom}),Y(B,C,pt)};function Y(B,K,et){et===null?B.matrix.copy(K.matrixWorld):(B.matrix.copy(et.matrixWorld),B.matrix.invert(),B.matrix.multiply(K.matrixWorld)),B.matrix.decompose(B.position,B.quaternion,B.scale),B.updateMatrixWorld(!0),B.projectionMatrix.copy(K.projectionMatrix),B.projectionMatrixInverse.copy(K.projectionMatrixInverse),B.isPerspectiveCamera&&(B.fov=Es*2*Math.atan(1/B.projectionMatrix.elements[5]),B.zoom=1)}this.getCamera=function(){return C},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(B){l=B,d!==null&&(d.fixedFoveation=B),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=B)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(C)},this.getCameraTexture=function(B){return m[B]};let it=null;function ht(B,K){if(h=K.getViewerPose(c||a),p=K,h!==null){let et=h.views;f!==null&&(t.setRenderTargetFramebuffer(b,f.framebuffer),t.setRenderTarget(b));let pt=!1;et.length!==C.cameras.length&&(C.cameras.length=0,pt=!0);for(let Et=0;Et<et.length;Et++){let se=et[Et],ue=null;if(f!==null)ue=f.getViewport(se);else{let Se=u.getViewSubImage(d,se);ue=Se.viewport,Et===0&&(t.setRenderTargetTextures(b,Se.colorTexture,Se.depthStencilTexture),t.setRenderTarget(b))}let Jt=F[Et];Jt===void 0&&(Jt=new Mn,Jt.layers.enable(Et),Jt.viewport=new ne,F[Et]=Jt),Jt.matrix.fromArray(se.transform.matrix),Jt.matrix.decompose(Jt.position,Jt.quaternion,Jt.scale),Jt.projectionMatrix.fromArray(se.projectionMatrix),Jt.projectionMatrixInverse.copy(Jt.projectionMatrix).invert(),Jt.viewport.set(ue.x,ue.y,ue.width,ue.height),Et===0&&(C.matrix.copy(Jt.matrix),C.matrix.decompose(C.position,C.quaternion,C.scale)),pt===!0&&C.cameras.push(Jt)}let lt=i.enabledFeatures;if(lt&&lt.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&x){u=n.getBinding();let Et=u.getDepthInformation(et[0]);Et&&Et.isValid&&Et.texture&&g.init(Et,i.renderState)}if(lt&&lt.includes("camera-access")&&x){t.state.unbindTexture(),u=n.getBinding();for(let Et=0;Et<et.length;Et++){let se=et[Et].camera;if(se){let ue=m[se];ue||(ue=new Na,m[se]=ue);let Jt=u.getCameraImage(se);ue.sourceTexture=Jt}}}}for(let et=0;et<E.length;et++){let pt=M[et],lt=E[et];pt!==null&&lt!==void 0&&lt.update(pt,K,c||a)}it&&it(B,K),K.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:K}),p=null}let H=new lf;H.setAnimationLoop(ht),this.setAnimationLoop=function(B){it=B},this.dispose=function(){}}},Dy=new Ot,_f=new $t;_f.set(-1,0,0,0,1,0,0,0,1);function Ny(s,t){function e(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function n(g,m){m.color.getRGB(g.fogColor.value,vu(s)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function i(g,m,y,S,b){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?r(g,m):m.isMeshLambertMaterial?(r(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(r(g,m),u(g,m)):m.isMeshPhongMaterial?(r(g,m),h(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(r(g,m),d(g,m),m.isMeshPhysicalMaterial&&f(g,m,b)):m.isMeshMatcapMaterial?(r(g,m),p(g,m)):m.isMeshDepthMaterial?r(g,m):m.isMeshDistanceMaterial?(r(g,m),x(g,m)):m.isMeshNormalMaterial?r(g,m):m.isLineBasicMaterial?(a(g,m),m.isLineDashedMaterial&&o(g,m)):m.isPointsMaterial?l(g,m,y,S):m.isSpriteMaterial?c(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,e(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===pn&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,e(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===pn&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,e(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,e(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,e(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);let y=t.get(m),S=y.envMap,b=y.envMapRotation;S&&(g.envMap.value=S,g.envMapRotation.value.setFromMatrix4(Dy.makeRotationFromEuler(b)).transpose(),S.isCubeTexture&&S.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(_f),g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,e(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,e(m.aoMap,g.aoMapTransform))}function a(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform))}function o(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function l(g,m,y,S){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*y,g.scale.value=S*.5,m.map&&(g.map.value=m.map,e(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function c(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function h(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function u(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function d(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,e(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,e(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function f(g,m,y){g.ior.value=m.ior,m.diffuseRoughness>0&&(g.diffuseRoughness.value=m.diffuseRoughness,m.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=m.diffuseRoughnessMap,e(m.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,e(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,e(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,e(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,e(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,e(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===pn&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.retroreflectivity>0&&(g.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=m.iridescenceThicknessMaximum,m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,e(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,e(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=y.texture,g.transmissionSamplerSize.value.set(y.width,y.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,e(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,e(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,e(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,e(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,e(m.specularIntensityMap,g.specularIntensityMapTransform))}function p(g,m){m.matcap&&(g.matcap.value=m.matcap)}function x(g,m){let y=t.get(m).light;g.referencePosition.value.setFromMatrixPosition(y.matrixWorld),g.nearDistance.value=y.shadow.camera.near,g.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function Uy(s,t,e,n){let i={},r={};function a(y,S){let b=S.program;n.uniformBlockBinding(y,b,i[y.id])}function o(y,S){let b=i[y.id];b===void 0&&(p(y),b=l(y),i[y.id]=b,y.addEventListener("dispose",g));let E=S.program;n.updateUBOMapping(y,E);let M=t.render.frame;r[y.id]!==M&&(c(y),r[y.id]=M)}function l(y){let S=s.createBuffer(),b=y.__size,E=y.usage;return s.bindBuffer(s.UNIFORM_BUFFER,S),s.bufferData(s.UNIFORM_BUFFER,b,E),s.bindBuffer(s.UNIFORM_BUFFER,null),S}function c(y){let S=i[y.id],b=y.uniforms,E=y.__cache;s.bindBuffer(s.UNIFORM_BUFFER,S);for(let M=0,_=b.length;M<_;M++){let v=b[M];if(Array.isArray(v))for(let R=0,A=v.length;R<A;R++)h(v[R],M,R,E);else h(v,M,0,E)}s.bindBuffer(s.UNIFORM_BUFFER,null)}function h(y,S,b,E){if(d(y,S,b,E)===!0){let M=y.__offset,_=y.value;if(Array.isArray(_)){let v=0;for(let R=0;R<_.length;R++){let A=_[R],P=x(A,!0);u(A,y.__data,v),v+=P.storage/Float32Array.BYTES_PER_ELEMENT}}else u(_,y.__data,0);s.bufferSubData(s.UNIFORM_BUFFER,M,y.__data)}}function u(y,S,b){typeof y=="number"||typeof y=="boolean"?S[b]=y:y.isMatrix3?(S[b]=y.elements[0],S[b+1]=y.elements[1],S[b+2]=y.elements[2],S[b+3]=0,S[b+4]=y.elements[3],S[b+5]=y.elements[4],S[b+6]=y.elements[5],S[b+7]=0,S[b+8]=y.elements[6],S[b+9]=y.elements[7],S[b+10]=y.elements[8],S[b+11]=0):ArrayBuffer.isView(y)?S.set(y.subarray(0,S.length-b),b):y.toArray(S,b)}function d(y,S,b,E){let M=y.value,_=S+"_"+b;if(Array.isArray(M)){E[_]===void 0&&(E[_]=[]);let v=E[_],R=!1;for(let A=0;A<M.length;A++)f(M[A],v,A)===!0&&(R=!0);return R}return f(M,E,_)}function f(y,S,b){if(S[b]===void 0)return typeof y=="number"||typeof y=="boolean"?S[b]=y:ArrayBuffer.isView(y)?S[b]=y.slice():S[b]=y.clone(),!0;{let E=S[b];if(typeof y=="number"||typeof y=="boolean"){if(E!==y)return S[b]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(E.equals(y)===!1)return E.copy(y),!0}}return!1}function p(y){let S=y.uniforms,b=0,E=16;for(let _=0,v=S.length;_<v;_++){let R=Array.isArray(S[_])?S[_]:[S[_]];for(let A=0,P=R.length;A<P;A++){let F=R[A],C=Array.isArray(F.value)?F.value:[F.value],V=Array.isArray(S[_])||Array.isArray(F.value),G=b;for(let N=0,D=C.length;N<D;N++){let k=C[N],Y=x(k,V),it=b%E,ht=it%Y.boundary,H=it+ht;b+=ht,H!==0&&E-H<Y.storage&&(b+=E-H),N===0&&(G=b),b+=Y.storage}let U=F.type==="int"?Int32Array:F.type==="uint"?Uint32Array:Float32Array;F.__data=new U((b-G)/Float32Array.BYTES_PER_ELEMENT),F.__offset=G}}let M=b%E;return M>0&&(b+=E-M),y.__size=b,y.__cache={},this}function x(y,S){let b={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(b.boundary=4,b.storage=4):y.isVector2?(b.boundary=8,b.storage=8):y.isVector3||y.isColor?(b.boundary=16,b.storage=12):y.isVector4?(b.boundary=16,b.storage=16):y.isMatrix3?(b.boundary=16,b.storage=48):y.isMatrix4?(b.boundary=16,b.storage=64):y.isTexture?Ft("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(b.boundary=16,b.storage=y.byteLength):Ft("WebGLRenderer: Unsupported uniform value type.",y),S===!0&&(b.boundary=16,b.storage=Math.ceil(b.storage/16)*16),b}function g(y){let S=y.target;S.removeEventListener("dispose",g),s.deleteBuffer(i[S.id]),delete i[S.id],delete r[S.id]}function m(){for(let y in i)s.deleteBuffer(i[y]);i={},r={}}return{bind:a,update:o,dispose:m}}var Fy=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),wi=null;function Oy(){return wi===null&&(wi=new Ji(Fy,16,16,is,mn),wi.name="DFG_LUT",wi.minFilter=je,wi.magFilter=je,wi.wrapS=Gn,wi.wrapT=Gn,wi.generateMipmaps=!1,wi.needsUpdate=!0),wi}var bc=class{constructor(t={}){let{canvas:e=Ld(),context:n=null,depth:i=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=Pn}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=a;let x=f,g=new Set([zl,Bl,Ol]),m=new Set([Pn,ii,Dr,Ns,Nl,Ul]),y=new Uint32Array(4),S=new Int32Array(4),b={textures:[],min:[],max:[],resolution:[],intensity:[]},E=null,M=null,_=[],v=[],R=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Mi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let A=this,P=!1,F=null,C=null,V=null,G=null;this._outputColorSpace=ln;let U=0,N=0,D=null,k=-1,Y=null,it=new ne,ht=new ne,H=null,B=new Ct(0),K=0,et=e.width,pt=e.height,lt=1,St=null,jt=null,Et=new ne(0,0,et,pt),se=new ne(0,0,et,pt),ue=!1,Jt=new gi,Se=new hl,re=!1,Ee=!1,de=new Ot,fe=new L,_e=new ne,Me={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},sn=!1;function Je(){return D===null?lt:1}let X=n;function rn(w,z){return e.getContext(w,z)}let Ue,Le,xt,ke,kt,qt,I,T,Z,at,nt,mt,_t,tt,Q,ft,Pt,O,j,rt,dt,yt,vt;try{let w={alpha:!0,depth:i,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"188"}`),e.addEventListener("webglcontextlost",te,!1),e.addEventListener("webglcontextrestored",Dt,!1),e.addEventListener("webglcontextcreationerror",wt,!1),X===null){let z="webgl2";if(X=rn(z,w),X===null)throw rn(z)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Gt()}catch(w){throw e.removeEventListener("webglcontextlost",te,!1),e.removeEventListener("webglcontextrestored",Dt,!1),e.removeEventListener("webglcontextcreationerror",wt,!1),Wt("WebGLRenderer: "+w.message),w}function Gt(){Ue=new Zx(X),Ue.init(),dt=new Iy(X,Ue),Le=new Ox(X,Ue,t,dt),xt=new Ry(X,Ue),Le.reversedDepthBuffer&&d&&xt.buffers.depth.setReversed(!0),C=X.createFramebuffer(),V=X.createFramebuffer(),G=X.createFramebuffer(),ke=new Kx(X),kt=new py,qt=new Cy(X,Ue,xt,kt,Le,dt,ke),I=new Yx(A),T=new Jm(X),yt=new Ux(X,T),Z=new $x(X,T,ke,yt),at=new Qx(X,Z,T,yt,ke),O=new jx(X,Le,qt),Q=new Bx(kt),nt=new fy(A,I,Ue,Le,yt,Q),mt=new Ny(A,kt),_t=new gy,tt=new by(Ue),Pt=new Nx(A,I,xt,at,p,l),ft=new Ay(A,at,Le),vt=new Uy(X,ke,Le,xt),j=new Fx(X,Ue,ke),rt=new Jx(X,Ue,ke),ke.programs=nt.programs,A.capabilities=Le,A.extensions=Ue,A.properties=kt,A.renderLists=_t,A.shadowMap=ft,A.state=xt,A.info=ke}x!==Pn&&(R=new e_(x,e.width,e.height,o,i,r));let ot=new zu(A,X);this.xr=ot,this.getContext=function(){return X},this.getContextAttributes=function(){return X.getContextAttributes()},this.forceContextLoss=function(){let w=Ue.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){let w=Ue.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return lt},this.setPixelRatio=function(w){w===void 0||w===lt||(lt=w,this.setSize(et,pt,!1))},this.getSize=function(w){return w.set(et,pt)},this.setSize=function(w,z,J=!0){if(ot.isPresenting){Ft("WebGLRenderer: Can't change size while VR device is presenting.");return}et=w,pt=z,e.width=Math.floor(w*lt),e.height=Math.floor(z*lt),J===!0&&(e.style.width=w+"px",e.style.height=z+"px"),R!==null&&R.setSize(e.width,e.height),this.setViewport(0,0,w,z)},this.getDrawingBufferSize=function(w){return w.set(et*lt,pt*lt).floor()},this.setDrawingBufferSize=function(w,z,J){et=w,pt=z,lt=J,e.width=Math.floor(w*J),e.height=Math.floor(z*J),R!==null&&R.setSize(e.width,e.height),this.setViewport(0,0,w,z)},this.setEffects=function(w){if(x===Pn){Wt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(w){for(let z=0;z<w.length;z++)if(w[z].isOutputPass===!0){Ft("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}R.setEffects(w||[])},this.getCurrentViewport=function(w){return w.copy(it)},this.getViewport=function(w){return w.copy(Et)},this.setViewport=function(w,z,J,W){w.isVector4?Et.set(w.x,w.y,w.z,w.w):Et.set(w,z,J,W),xt.viewport(it.copy(Et).multiplyScalar(Je()).round())},this.getScissor=function(w){return w.copy(se)},this.setScissor=function(w,z,J,W){w.isVector4?se.set(w.x,w.y,w.z,w.w):se.set(w,z,J,W),xt.scissor(ht.copy(se).multiplyScalar(Je()).round())},this.getScissorTest=function(){return ue},this.setScissorTest=function(w){xt.setScissorTest(ue=w)},this.setOpaqueSort=function(w){St=w},this.setTransparentSort=function(w){jt=w},this.getClearColor=function(w){return w.copy(Pt.getClearColor())},this.setClearColor=function(){Pt.setClearColor(...arguments)},this.getClearAlpha=function(){return Pt.getClearAlpha()},this.setClearAlpha=function(){Pt.setClearAlpha(...arguments)},this.clear=function(w=!0,z=!0,J=!0){let W=0;if(w){let q=!1;if(D!==null){let ut=D.texture.format;q=g.has(ut)}if(q){let ut=D.texture.type,Lt=m.has(ut),bt=Pt.getClearColor(),At=Pt.getClearAlpha(),Ht=bt.r,Zt=bt.g,me=bt.b;Lt?(y[0]=Ht,y[1]=Zt,y[2]=me,y[3]=At,X.clearBufferuiv(X.COLOR,0,y)):(S[0]=Ht,S[1]=Zt,S[2]=me,S[3]=At,X.clearBufferiv(X.COLOR,0,S))}else W|=X.COLOR_BUFFER_BIT}z&&(W|=X.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),J&&(W|=X.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),W!==0&&X.clear(W)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(w){w.setRenderer(this),F=w},this.dispose=function(){e.removeEventListener("webglcontextlost",te,!1),e.removeEventListener("webglcontextrestored",Dt,!1),e.removeEventListener("webglcontextcreationerror",wt,!1),R!==null&&R.dispose(),Pt.dispose(),_t.dispose(),tt.dispose(),qt.dispose(),kt.dispose(),I.dispose(),at.dispose(),Z.dispose(),yt.dispose(),vt.dispose(),nt.dispose(),ot.dispose(),ot.removeEventListener("sessionstart",ia),ot.removeEventListener("sessionend",sa),oi.stop()};function te(w){w.preventDefault(),Sa("WebGLRenderer: Context Lost."),P=!0}function Dt(){Sa("WebGLRenderer: Context Restored."),P=!1;let w=ke.autoReset,z=ft.enabled,J=ft.autoUpdate,W=ft.needsUpdate,q=ft.type;Gt(),ke.autoReset=w,ft.enabled=z,ft.autoUpdate=J,ft.needsUpdate=W,ft.type=q}function wt(w){Wt("WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function Qt(w){let z=w.target;z.removeEventListener("dispose",Qt),He(z)}function He(w){Sn(w),kt.remove(w)}function Sn(w){let z=kt.get(w).programs;z!==void 0&&(z.forEach(function(J){nt.releaseProgram(J)}),(w.isShaderMaterial||w.isNodeMaterial)&&nt.releaseShaderCache(w))}this.renderBufferDirect=function(w,z,J,W,q,ut){z===null&&(z=Me);let Lt=q.isMesh&&q.matrixWorld.determinantAffine()<0,bt=Yt(w,z,J,W,q);xt.setMaterial(W,Lt);let At=J.index,Ht=1;if(W.wireframe===!0){if(At=Z.getWireframeAttribute(J),At===void 0)return;Ht=2}let Zt=J.drawRange,me=J.attributes.position,Ut=Zt.start*Ht,ae=(Zt.start+Zt.count)*Ht;ut!==null&&(Ut=Math.max(Ut,ut.start*Ht),ae=Math.min(ae,(ut.start+ut.count)*Ht)),At!==null?(Ut=Math.max(Ut,0),ae=Math.min(ae,At.count)):me!=null&&(Ut=Math.max(Ut,0),ae=Math.min(ae,me.count));let Ve=ae-Ut;if(Ve<0||Ve===1/0)return;yt.setup(q,W,bt,J,At);let Fe,Ne=j;if(At!==null&&(Fe=T.get(At),Ne=rt,Ne.setIndex(Fe)),q.isMesh)W.wireframe===!0?(xt.setLineWidth(W.wireframeLinewidth*Je()),Ne.setMode(X.LINES)):Ne.setMode(X.TRIANGLES);else if(q.isLine){let xn=W.linewidth;xn===void 0&&(xn=1),xt.setLineWidth(xn*Je()),q.isLineSegments?Ne.setMode(X.LINES):q.isLineLoop?Ne.setMode(X.LINE_LOOP):Ne.setMode(X.LINE_STRIP)}else q.isPoints?Ne.setMode(X.POINTS):q.isSprite&&Ne.setMode(X.TRIANGLES);if(q.isBatchedMesh)if(Ue.get("WEBGL_multi_draw"))Ne.renderMultiDraw(q._multiDrawStarts,q._multiDrawCounts,q._multiDrawCount);else{let xn=q._multiDrawStarts,Nt=q._multiDrawCounts,En=q._multiDrawCount,Ae=At?T.get(At).bytesPerElement:1,xs=kt.get(W).currentProgram.getUniforms();for(let _n=0;_n<En;_n++)xs.setValue(X,"_gl_DrawID",_n),Ne.render(xn[_n]/Ae,Nt[_n])}else if(q.isInstancedMesh)Ne.renderInstances(Ut,Ve,q.count);else if(J.isInstancedBufferGeometry){let xn=J._maxInstanceCount!==void 0?J._maxInstanceCount:1/0,Nt=Math.min(J.instanceCount,xn);Ne.renderInstances(Ut,Ve,Nt)}else Ne.render(Ut,Ve)};function na(w,z,J,W){F!==null&&w.isNodeMaterial&&F.setObject(W,w),re===!0&&Q.setState(w,J,!1),w.transparent===!0&&w.side===Ie&&w.forceSinglePass===!1?(w.side=pn,w.needsUpdate=!0,Mt(w,z,W),w.side=vi,w.needsUpdate=!0,Mt(w,z,W),w.side=Ie):Mt(w,z,W)}this.compile=function(w,z,J=null){J===null&&(J=w),F!==null&&F.renderStart(w,z,J),M=tt.get(J),M.init(z),v.push(M),J.traverseVisible(function(q){q.isLight&&q.layers.test(z.layers)&&(M.pushLight(q),q.castShadow&&M.pushShadow(q))}),w!==J&&w.traverseVisible(function(q){q.isLight&&q.layers.test(z.layers)&&(M.pushLight(q),q.castShadow&&M.pushShadow(q))}),M.setupLights(),F!==null&&F.updateLights(M.state.lightsArray),Ee=this.localClippingEnabled,re=Q.init(this.clippingPlanes,Ee),re===!0&&Q.setGlobalState(this.clippingPlanes,z),F!==null&&ft.render(M.state.shadowsArray,J,z);let W=new Set;return w.traverse(function(q){if(!(q.isMesh||q.isPoints||q.isLine||q.isSprite))return;let ut=q.material;if(ut)if(Array.isArray(ut))for(let Lt=0;Lt<ut.length;Lt++){let bt=ut[Lt];na(bt,J,z,q),W.add(bt)}else na(ut,J,z,q),W.add(ut)}),M=v.pop(),F!==null&&F.renderEnd(),W},this.compileAsync=function(w,z,J=null){let W=this.compile(w,z,J);return new Promise(q=>{function ut(){if(W.forEach(function(Lt){let At=kt.get(Lt).currentProgram;(At===void 0||At.isReady())&&W.delete(Lt)}),W.size===0){q(w);return}setTimeout(ut,10)}Ue.get("KHR_parallel_shader_compile")!==null?ut():setTimeout(ut,10)})};let gs=null;function go(w){gs&&gs(w)}function ia(){oi.stop()}function sa(){oi.start()}let oi=new lf;oi.setAnimationLoop(go),typeof self<"u"&&oi.setContext(self),this.setAnimationLoop=function(w){gs=w,ot.setAnimationLoop(w),w===null?oi.stop():oi.start()},ot.addEventListener("sessionstart",ia),ot.addEventListener("sessionend",sa),this.render=function(w,z){if(z!==void 0&&z.isCamera!==!0){Wt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(P===!0)return;F!==null&&F.renderStart(w,z);let J=ot.enabled===!0&&ot.isPresenting===!0,W=R!==null&&(D===null||J)&&R.begin(A,D);if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),z.parent===null&&z.matrixWorldAutoUpdate===!0&&z.updateMatrixWorld(),ot.enabled===!0&&ot.isPresenting===!0&&(R===null||R.isCompositing()===!1)&&(ot.cameraAutoUpdate===!0&&ot.updateCamera(z),z=ot.getCamera()),w.isScene===!0&&w.onBeforeRender(A,w,z,D),M=tt.get(w,v.length),M.init(z),M.state.textureUnits=qt.getTextureUnits(),v.push(M),de.multiplyMatrices(z.projectionMatrix,z.matrixWorldInverse),z.isArrayCamera?Se.setFromArrayCamera(z):Jt.setFromProjectionMatrix(de,Wn,z.reversedDepth),Ee=this.localClippingEnabled,re=Q.init(this.clippingPlanes,Ee),E=_t.get(w,_.length),E.init(),_.push(E),this.info.render.frame++,ot.enabled===!0&&ot.isPresenting===!0){let Lt=A.xr.getDepthSensingMesh();Lt!==null&&ra(Lt,z,-1/0,A.sortObjects)}ra(w,z,0,A.sortObjects),E.finish(),F!==null&&F.updateLights(M.state.lightsArray),A.sortObjects===!0&&E.sort(St,jt),sn=ot.enabled===!1||ot.isPresenting===!1||ot.hasDepthSensing()===!1,sn&&Pt.addToRenderList(E,w),this.info.autoReset===!0&&this.info.reset(),re===!0&&Q.beginShadows();let q=M.state.shadowsArray;if(ft.render(q,w,z),re===!0&&Q.endShadows(),(W&&R.hasRenderPass())===!1){let Lt=E.opaque,bt=E.transmissive;if(M.setupLights(),z.isArrayCamera){let At=z.cameras;if(bt.length>0)for(let Ht=0,Zt=At.length;Ht<Zt;Ht++){let me=At[Ht];an(Lt,bt,w,me)}sn&&Pt.render(w);for(let Ht=0,Zt=At.length;Ht<Zt;Ht++){let me=At[Ht];xo(E,w,me,me.viewport)}}else bt.length>0&&an(Lt,bt,w,z),sn&&Pt.render(w),xo(E,w,z)}D!==null&&N===0&&(qt.updateMultisampleRenderTarget(D),qt.updateRenderTargetMipmap(D)),W&&R.end(A),w.isScene===!0&&w.onAfterRender(A,w,z),yt.resetDefaultState(),k=-1,Y=null,v.pop(),v.length>0?(M=v[v.length-1],qt.setTextureUnits(M.state.textureUnits),re===!0&&Q.setGlobalState(A.clippingPlanes,M.state.camera)):M=null,_.pop(),_.length>0?E=_[_.length-1]:E=null,F!==null&&F.renderEnd()};function ra(w,z,J,W){if(w.visible===!1)return;if(w.layers.test(z.layers)){if(w.isGroup)J=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(z);else if(w.isLight)M.pushLight(w),w.castShadow&&M.pushShadow(w);else if(w.isSprite){let Lt=z.isArrayCamera?Se:Jt;if(!w.frustumCulled||w.intersectsFrustum(Lt)){W&&_e.setFromMatrixPosition(w.matrixWorld).applyMatrix4(de);let bt=at.update(w),At=w.material;At.visible&&E.push(w,bt,At,J,_e.z,null,z)}}else if(w.isMesh||w.isLine||w.isPoints){let Lt=z.isArrayCamera?Se:Jt;if(!w.frustumCulled||w.intersectsFrustum(Lt)){let bt=at.update(w),At=w.material;if(W&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),_e.copy(w.boundingSphere.center)):(bt.boundingSphere===null&&bt.computeBoundingSphere(),_e.copy(bt.boundingSphere.center)),_e.applyMatrix4(w.matrixWorld).applyMatrix4(de)),Array.isArray(At)){let Ht=bt.groups;for(let Zt=0,me=Ht.length;Zt<me;Zt++){let Ut=Ht[Zt],ae=At[Ut.materialIndex];ae&&ae.visible&&E.push(w,bt,ae,J,_e.z,Ut,z)}}else At.visible&&E.push(w,bt,At,J,_e.z,null,z)}}}let ut=w.children;for(let Lt=0,bt=ut.length;Lt<bt;Lt++)ra(ut[Lt],z,J,W)}function xo(w,z,J,W){let{opaque:q,transmissive:ut,transparent:Lt}=w;M.setupLightsView(J),re===!0&&Q.setGlobalState(A.clippingPlanes,J),W&&xt.viewport(it.copy(W)),q.length>0&&$(q,z,J),ut.length>0&&$(ut,z,J),Lt.length>0&&$(Lt,z,J),xt.buffers.depth.setTest(!0),xt.buffers.depth.setMask(!0),xt.buffers.color.setMask(!0),xt.setPolygonOffset(!1)}function an(w,z,J,W){if((J.isScene===!0?J.overrideMaterial:null)!==null)return;if(M.state.transmissionRenderTarget[W.id]===void 0){let Ut=Ue.has("EXT_color_buffer_half_float")||Ue.has("EXT_color_buffer_float");M.state.transmissionRenderTarget[W.id]=new dn(1,1,{generateMipmaps:!0,type:Ut?mn:Pn,minFilter:Oi,samples:Math.max(4,Le.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:ge.workingColorSpace})}let ut=M.state.transmissionRenderTarget[W.id],Lt=W.viewport||it;ut.setSize(Lt.z*A.transmissionResolutionScale,Lt.w*A.transmissionResolutionScale);let bt=A.getRenderTarget(),At=A.getActiveCubeFace(),Ht=A.getActiveMipmapLevel();A.setRenderTarget(ut),A.getClearColor(B),K=A.getClearAlpha(),K<1&&A.setClearColor(16777215,.5),A.clear(),sn&&Pt.render(J);let Zt=A.toneMapping;A.toneMapping=Mi;let me=W.viewport;if(W.viewport!==void 0&&(W.viewport=void 0),M.setupLightsView(W),re===!0&&Q.setGlobalState(A.clippingPlanes,W),$(w,J,W),qt.updateMultisampleRenderTarget(ut),qt.updateRenderTargetMipmap(ut),Ue.has("WEBGL_multisampled_render_to_texture")===!1){let Ut=!1;for(let ae=0,Ve=z.length;ae<Ve;ae++){let Fe=z[ae],{object:Ne,geometry:xn,material:Nt,group:En}=Fe;if(Nt.side===Ie&&Ne.layers.test(W.layers)){let Ae=Nt.side;Nt.side=pn,Nt.needsUpdate=!0,st(Ne,J,W,xn,Nt,En),Nt.side=Ae,Nt.needsUpdate=!0,Ut=!0}}Ut===!0&&(qt.updateMultisampleRenderTarget(ut),qt.updateRenderTargetMipmap(ut))}A.setRenderTarget(bt,At,Ht),A.setClearColor(B,K),me!==void 0&&(W.viewport=me),A.toneMapping=Zt}function $(w,z,J){let W=z.isScene===!0?z.overrideMaterial:null;for(let q=0,ut=w.length;q<ut;q++){let Lt=w[q],{object:bt,geometry:At,group:Ht}=Lt,Zt=Lt.material;Zt.allowOverride===!0&&W!==null&&(Zt=W),bt.layers.test(J.layers)&&st(bt,z,J,At,Zt,Ht)}}function st(w,z,J,W,q,ut){F!==null&&q.isNodeMaterial&&F.setObject(w,q),w.onBeforeRender(A,z,J,W,q,ut),w.modelViewMatrix.multiplyMatrices(J.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),q.onBeforeRender(A,z,J,W,w,ut),q.transparent===!0&&q.side===Ie&&q.forceSinglePass===!1?(q.side=pn,q.needsUpdate=!0,A.renderBufferDirect(J,z,W,q,w,ut),q.side=vi,q.needsUpdate=!0,A.renderBufferDirect(J,z,W,q,w,ut),q.side=Ie):A.renderBufferDirect(J,z,W,q,w,ut),w.onAfterRender(A,z,J,W,q,ut)}function ct(w){let z=0;for(let J of w)J.texture!==null&&z++;return z}function Mt(w,z,J){z.isScene!==!0&&(z=Me);let W=kt.get(w),q=M.state.lights,ut=M.state.shadowsArray,Lt=q.state.version,bt=nt.getParameters(w,q.state,ut,z,J,M.state.lightProbeGridArray),At=nt.getProgramCacheKey(bt),Ht=W.programs;W.environment=w.isMeshStandardMaterial||w.isMeshLambertMaterial||w.isMeshPhongMaterial?z.environment:null,W.fog=z.fog;let Zt=w.isMeshStandardMaterial||w.isMeshLambertMaterial&&!w.envMap||w.isMeshPhongMaterial&&!w.envMap;W.envMap=I.get(w.envMap||W.environment,Zt),W.envMapRotation=W.environment!==null&&w.envMap===null?z.environmentRotation:w.envMapRotation,Ht===void 0&&(w.addEventListener("dispose",Qt),Ht=new Map,W.programs=Ht,W.programVariants=new Map);let me=Ht.get(At);if(me!==void 0){if(W.currentProgram===me&&W.lightsStateVersion===Lt)return Ye(w,bt),me}else bt.uniforms=nt.getUniforms(w),F!==null&&w.isNodeMaterial&&F.build(w,J,bt),w.onBeforeCompile(bt,A),me=nt.acquireProgram(bt,At),Ht.set(At,me),W.uniforms=bt.uniforms;let Ut=W.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(Ut.clippingPlanes=Q.uniform),Ye(w,bt),W.needsLights=Ze(w),W.lightsStateVersion=Lt,W.needsLights&&(Ut.ambientLightColor.value=q.state.ambient,Ut.sunLights.value=q.state.sun,Ut.sunLightShadows.value=q.state.sunShadow,Ut.directionalLights.value=q.state.directional,Ut.directionalLightShadows.value=q.state.directionalShadow,Ut.spotLights.value=q.state.spot,Ut.spotLightShadows.value=q.state.spotShadow,Ut.rectAreaLights.value=q.state.rectArea,Ut.ltc_1.value=q.state.rectAreaLTC1,Ut.ltc_2.value=q.state.rectAreaLTC2,Ut.pointLights.value=q.state.point,Ut.pointLightShadows.value=q.state.pointShadow,Ut.hemisphereLights.value=q.state.hemi,Ut.sunShadowMatrix.value=q.state.sunShadowMatrix,Ut.sunShadowCascade.value=q.state.sunShadowCascade,Ut.directionalShadowMatrix.value=q.state.directionalShadowMatrix,Ut.spotLightMatrix.value=q.state.spotLightMatrix,Ut.spotLightMap.value=q.state.spotLightMap,Ut.pointShadowMatrix.value=q.state.pointShadowMatrix),W.numLightProbeGrids=ct(M.state.lightProbeGridArray),W.currentProgram=me,W.uniformsList=null,me}function It(w,z,J,W,q){let ut=kt.get(w),Lt=ut.currentProgram.id+","+W+","+q,bt=ut.programVariants.get(Lt);return bt===void 0?(bt=Mt(w,z,J),ut.programVariants.set(Lt,bt)):(ut.currentProgram=bt,ut.uniformsList=null,ut.outputColorSpace=W,ut.toneMapping=q),bt}function pe(w){if(w.uniformsList===null){let z=w.currentProgram.getUniforms();w.uniformsList=Nr.seqWithValue(z.seq,w.uniforms)}return w.uniformsList}function Ye(w,z){let J=kt.get(w);J.outputColorSpace=z.outputColorSpace,J.batching=z.batching,J.batchingColor=z.batchingColor,J.instancing=z.instancing,J.instancingColor=z.instancingColor,J.instancingMorph=z.instancingMorph,J.skinning=z.skinning,J.morphTargets=z.morphTargets,J.morphNormals=z.morphNormals,J.morphColors=z.morphColors,J.morphTargetsCount=z.morphTargetsCount,J.numClippingPlanes=z.numClippingPlanes,J.numIntersection=z.numClipIntersection,J.vertexAlphas=z.vertexAlphas,J.vertexTangents=z.vertexTangents,J.toneMapping=z.toneMapping}function Yt(w,z,J,W,q){z.isScene!==!0&&(z=Me),qt.resetTextureUnits();let ut=z.fog,Lt=W.isMeshStandardMaterial||W.isMeshLambertMaterial||W.isMeshPhongMaterial?z.environment:null,bt=D===null?A.outputColorSpace:D.isXRRenderTarget===!0?D.texture.colorSpace:ge.workingColorSpace,At=W.isMeshStandardMaterial||W.isMeshLambertMaterial&&!W.envMap||W.isMeshPhongMaterial&&!W.envMap,Ht=I.get(W.envMap||Lt,At),Zt=W.vertexColors===!0&&!!J.attributes.color&&J.attributes.color.itemSize===4,me=!!J.attributes.tangent&&(!!W.normalMap||W.anisotropy>0),Ut=!!J.morphAttributes.position,ae=!!J.morphAttributes.normal,Ve=!!J.morphAttributes.color,Fe=Mi;W.toneMapped&&(D===null||D.isXRRenderTarget===!0)&&(Fe=A.toneMapping);let Ne=J.morphAttributes.position||J.morphAttributes.normal||J.morphAttributes.color,xn=Ne!==void 0?Ne.length:0,Nt=kt.get(W),En=M.state.lights;if(re===!0&&(Ee===!0||w!==Y)){let Oe=w===Y&&W.id===k;Q.setState(W,w,Oe)}let Ae=!1,xs=!1;W.version===Nt.__version?Nt.needsLights&&Nt.lightsStateVersion!==En.state.version||q.isBatchedMesh&&Nt.batching===!1||!q.isBatchedMesh&&Nt.batching===!0||q.isBatchedMesh&&Nt.batchingColor===!0&&q._colorsTexture===null||q.isBatchedMesh&&Nt.batchingColor===!1&&q._colorsTexture!==null||q.isInstancedMesh&&Nt.instancing===!1||!q.isInstancedMesh&&Nt.instancing===!0||q.isSkinnedMesh&&Nt.skinning===!1||!q.isSkinnedMesh&&Nt.skinning===!0||q.isInstancedMesh&&Nt.instancingColor===!0&&q.instanceColor===null||q.isInstancedMesh&&Nt.instancingColor===!1&&q.instanceColor!==null||q.isInstancedMesh&&Nt.instancingMorph===!0&&q.morphTexture===null||q.isInstancedMesh&&Nt.instancingMorph===!1&&q.morphTexture!==null||Nt.envMap!==Ht||W.fog===!0&&Nt.fog!==ut||Nt.numClippingPlanes!==void 0&&(Nt.numClippingPlanes!==Q.numPlanes||Nt.numIntersection!==Q.numIntersection)||Nt.vertexAlphas!==Zt||Nt.vertexTangents!==me||Nt.morphTargets!==Ut||Nt.morphNormals!==ae||Nt.morphColors!==Ve||Nt.morphTargetsCount!==xn||Nt.numLightProbeGrids!==ct(M.state.lightProbeGridArray)?Ae=!0:(Nt.outputColorSpace!==bt||Nt.toneMapping!==Fe)&&(xs=!0):(Ae=!0,Nt.__version=W.version);let _n=Nt.currentProgram;(Ae===!0||xs===!0)&&(_n=xs===!0?It(W,z,q,bt,Fe):Mt(W,z,q),F&&W.isNodeMaterial&&F.onUpdateProgram(W,_n,Nt));let _o=!1,Vi=!1,_s=!1,ye=_n.getUniforms(),on=Nt.uniforms;if(xt.useProgram(_n.program)&&(_o=!0,Vi=!0,_s=!0),W.id!==k&&(k=W.id,Vi=!0),_o||Y!==w){xt.buffers.depth.getReversed()&&w.reversedDepth!==!0&&(w._reversedDepth=!0,w.updateProjectionMatrix()),ye.setValue(X,"projectionMatrix",w.projectionMatrix),ye.setValue(X,"viewMatrix",w.matrixWorldInverse);let Ke=ye.map.cameraPosition;Ke!==void 0&&Ke.setValue(X,fe.setFromMatrixPosition(w.matrixWorld)),Le.logarithmicDepthBuffer&&ye.setValue(X,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(W.isMeshPhongMaterial||W.isMeshToonMaterial||W.isMeshLambertMaterial||W.isMeshBasicMaterial||W.isMeshStandardMaterial||W.isShaderMaterial)&&ye.setValue(X,"isOrthographic",w.isOrthographicCamera===!0),Y!==w&&(Y=w,Vi=!0,_s=!0)}if(Nt.needsLights&&(En.state.sunShadowMap.length>0&&ye.setValue(X,"sunShadowMap",En.state.sunShadowMap,qt),En.state.directionalShadowMap.length>0&&ye.setValue(X,"directionalShadowMap",En.state.directionalShadowMap,qt),En.state.spotShadowMap.length>0&&ye.setValue(X,"spotShadowMap",En.state.spotShadowMap,qt),En.state.pointShadowMap.length>0&&ye.setValue(X,"pointShadowMap",En.state.pointShadowMap,qt)),q.isSkinnedMesh){ye.setOptional(X,q,"bindMatrix"),ye.setOptional(X,q,"bindMatrixInverse");let Oe=q.skeleton;Oe&&(Oe.boneTexture===null&&Oe.computeBoneTexture(),ye.setValue(X,"boneTexture",Oe.boneTexture,qt))}q.isBatchedMesh&&(ye.setOptional(X,q,"batchingTexture"),ye.setValue(X,"batchingTexture",q._matricesTexture,qt),ye.setOptional(X,q,"batchingIdTexture"),ye.setValue(X,"batchingIdTexture",q._indirectTexture,qt),ye.setOptional(X,q,"batchingColorTexture"),q._colorsTexture!==null&&ye.setValue(X,"batchingColorTexture",q._colorsTexture,qt));let Zn=J.morphAttributes;if((Zn.position!==void 0||Zn.normal!==void 0||Zn.color!==void 0)&&O.update(q,J,_n),(Vi||Nt.receiveShadow!==q.receiveShadow)&&(Nt.receiveShadow=q.receiveShadow,ye.setValue(X,"receiveShadow",q.receiveShadow)),(W.isMeshStandardMaterial||W.isMeshLambertMaterial||W.isMeshPhongMaterial)&&W.envMap===null&&z.environment!==null&&(on.envMapIntensity.value=z.environmentIntensity),on.dfgLUT!==void 0&&(on.dfgLUT.value=Oy()),Vi){if(ye.setValue(X,"toneMappingExposure",A.toneMappingExposure),Nt.needsLights&&xe(on,_s),ut&&W.fog===!0&&mt.refreshFogUniforms(on,ut),mt.refreshMaterialUniforms(on,W,lt,pt,M.state.transmissionRenderTarget[w.id]),Nt.needsLights&&Nt.numLightProbeGrids>0){let Oe=b,Ke=0;for(let li of M.state.lightProbeGridArray)li.texture!==null&&(Oe.textures[Ke]=li.texture,Oe.min[Ke]=li.boundingBox.min,Oe.max[Ke]=li.boundingBox.max,Oe.resolution[Ke]=li.resolution,Oe.intensity[Ke]=li.intensity,Ke++);for(let li in Oe)Oe[li].length=Ke;on.probesSH.value=Oe.textures,on.probesMin.value=Oe.min,on.probesMax.value=Oe.max,on.probesResolution.value=Oe.resolution,on.probesIntensity.value=Oe.intensity}Nr.upload(X,pe(Nt),on,qt)}if(W.isShaderMaterial&&W.uniformsNeedUpdate===!0&&(Nr.upload(X,pe(Nt),on,qt),W.uniformsNeedUpdate=!1),W.isSpriteMaterial&&ye.setValue(X,"center",q.center),ye.setValue(X,"modelViewMatrix",q.modelViewMatrix),ye.setValue(X,"normalMatrix",q.normalMatrix),ye.setValue(X,"modelMatrix",q.matrixWorld),W.uniformsGroups!==void 0){let Oe=W.uniformsGroups;for(let Ke=0,li=Oe.length;Ke<li;Ke++){let o0=Oe[Ke];vt.update(o0,_n),vt.bind(o0,_n)}}return _n}function xe(w,z){w.ambientLightColor.needsUpdate=z,w.sunLights.needsUpdate=z,w.sunLightShadows.needsUpdate=z,w.directionalLights.needsUpdate=z,w.directionalLightShadows.needsUpdate=z,w.pointLights.needsUpdate=z,w.pointLightShadows.needsUpdate=z,w.spotLights.needsUpdate=z,w.spotLightShadows.needsUpdate=z,w.rectAreaLights.needsUpdate=z,w.hemisphereLights.needsUpdate=z}function Ze(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return U},this.getActiveMipmapLevel=function(){return N},this.getRenderTarget=function(){return D},this.setRenderTargetTextures=function(w,z,J){let W=kt.get(w);W.__autoAllocateDepthBuffer=w.resolveDepthBuffer===!1,W.__autoAllocateDepthBuffer===!1&&(W.__useRenderToTexture=!1),kt.get(w.texture).__webglTexture=z,kt.get(w.depthTexture).__webglTexture=W.__autoAllocateDepthBuffer?void 0:J,W.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(w,z){let J=kt.get(w);J.__webglFramebuffer=z,J.__useDefaultFramebuffer=z===void 0},this.setRenderTarget=function(w,z=0,J=0){D=w,U=z,N=J;let W=null,q=!1,ut=!1;if(w){let bt=kt.get(w);if(bt.__useDefaultFramebuffer!==void 0){xt.bindFramebuffer(X.FRAMEBUFFER,bt.__webglFramebuffer),it.copy(w.viewport),ht.copy(w.scissor),H=w.scissorTest,xt.viewport(it),xt.scissor(ht),xt.setScissorTest(H),k=-1;return}else if(bt.__webglFramebuffer===void 0)qt.setupRenderTarget(w);else if(bt.__hasExternalTextures)qt.rebindTextures(w,kt.get(w.texture).__webglTexture,kt.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){let Zt=w.depthTexture;if(bt.__boundDepthTexture!==Zt){if(Zt!==null&&kt.has(Zt)&&(w.width!==Zt.image.width||w.height!==Zt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");qt.setupDepthRenderbuffer(w)}}let At=w.texture;(At.isData3DTexture||At.isDataArrayTexture||At.isCompressedArrayTexture)&&(ut=!0);let Ht=kt.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(Ht[z])?W=Ht[z][J]:W=Ht[z],q=!0):w.samples>0&&qt.useMultisampledRTT(w)===!1?W=kt.get(w).__webglMultisampledFramebuffer:Array.isArray(Ht)?W=Ht[J]:W=Ht,it.copy(w.viewport),ht.copy(w.scissor),H=w.scissorTest}else it.copy(Et).multiplyScalar(lt).round(),ht.copy(se).multiplyScalar(lt).round(),H=ue;if(J!==0&&(W=C),xt.bindFramebuffer(X.FRAMEBUFFER,W)&&xt.drawBuffers(w,W),xt.viewport(it),xt.scissor(ht),xt.setScissorTest(H),q){let bt=kt.get(w.texture);X.framebufferTexture2D(X.FRAMEBUFFER,X.COLOR_ATTACHMENT0,X.TEXTURE_CUBE_MAP_POSITIVE_X+z,bt.__webglTexture,J)}else if(ut){let bt=z;for(let At=0;At<w.textures.length;At++){let Ht=kt.get(w.textures[At]);X.framebufferTextureLayer(X.FRAMEBUFFER,X.COLOR_ATTACHMENT0+At,Ht.__webglTexture,J,bt)}}else if(w!==null&&J!==0){let bt=kt.get(w.texture);X.framebufferTexture2D(X.FRAMEBUFFER,X.COLOR_ATTACHMENT0,X.TEXTURE_2D,bt.__webglTexture,J)}k=-1};function Te(w){let z=kt.get(w);return(z.__readFormat!==w.format||z.__readType!==w.type)&&(z.__readFormat=w.format,z.__readType=w.type,z.__formatReadable=Le.textureFormatReadable(w.format),z.__typeReadable=Le.textureTypeReadable(w.type)),z}this.readRenderTargetPixels=function(w,z,J,W,q,ut,Lt,bt=0){if(!(w&&w.isWebGLRenderTarget)){Wt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let At=kt.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&Lt!==void 0&&(At=At[Lt]),Array.isArray(At)&&(At=At[0]),At){let Ht=xt.getBoundFramebuffer(X.READ_FRAMEBUFFER);xt.bindFramebuffer(X.READ_FRAMEBUFFER,At);try{let Zt=w.textures[bt],me=Zt.format,Ut=Zt.type;w.textures.length>1&&X.readBuffer(X.COLOR_ATTACHMENT0+bt);let ae=Te(Zt);if(ae.__formatReadable===!1){Wt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(ae.__typeReadable===!1){Wt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}z>=0&&z<=w.width-W&&J>=0&&J<=w.height-q&&X.readPixels(z,J,W,q,dt.convert(me),dt.convert(Ut),ut)}finally{xt.bindFramebuffer(X.READ_FRAMEBUFFER,Ht)}}},this.readRenderTargetPixelsAsync=async function(w,z,J,W,q,ut,Lt,bt=0){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let At=kt.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&Lt!==void 0&&(At=At[Lt]),Array.isArray(At)&&(At=At[0]),At)if(z>=0&&z<=w.width-W&&J>=0&&J<=w.height-q){let Ht=xt.getBoundFramebuffer(X.READ_FRAMEBUFFER);xt.bindFramebuffer(X.READ_FRAMEBUFFER,At);let Zt=w.textures[bt],me=Zt.format,Ut=Zt.type;w.textures.length>1&&X.readBuffer(X.COLOR_ATTACHMENT0+bt);let ae=Te(Zt);if(ae.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(ae.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Ve=X.createBuffer();X.bindBuffer(X.PIXEL_PACK_BUFFER,Ve),X.bufferData(X.PIXEL_PACK_BUFFER,ut.byteLength,X.STREAM_READ),X.readPixels(z,J,W,q,dt.convert(me),dt.convert(Ut),0),X.bindBuffer(X.PIXEL_PACK_BUFFER,null),xt.bindFramebuffer(X.READ_FRAMEBUFFER,Ht);let Fe=X.fenceSync(X.SYNC_GPU_COMMANDS_COMPLETE,0);return X.flush(),await Nd(X,Fe,4),X.bindBuffer(X.PIXEL_PACK_BUFFER,Ve),X.getBufferSubData(X.PIXEL_PACK_BUFFER,0,ut),X.bindBuffer(X.PIXEL_PACK_BUFFER,null),X.deleteBuffer(Ve),X.deleteSync(Fe),ut}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(w,z=null,J=0){let W=Math.pow(2,-J),q=Math.floor(w.image.width*W),ut=Math.floor(w.image.height*W),Lt=z!==null?z.x:0,bt=z!==null?z.y:0;qt.setTexture2D(w,0),xt.activeTexture(X.TEXTURE0),X.copyTexSubImage2D(X.TEXTURE_2D,J,0,0,Lt,bt,q,ut),xt.unbindTexture()},this.copyTextureToTexture=function(w,z,J=null,W=null,q=0,ut=0){let Lt,bt,At,Ht,Zt,me,Ut,ae,Ve,Fe=w.isCompressedTexture?w.mipmaps[ut]:w.image;if(J!==null)Lt=J.max.x-J.min.x,bt=J.max.y-J.min.y,At=J.isBox3?J.max.z-J.min.z:1,Ht=J.min.x,Zt=J.min.y,me=J.isBox3?J.min.z:0;else{let ye=Math.pow(2,-q);Lt=Math.floor(w.width*ye),bt=Math.floor(w.height*ye),w.isDataArrayTexture?At=Fe.depth:w.isData3DTexture?At=Math.floor(Fe.depth*ye):At=1,Ht=0,Zt=0,me=0}W!==null?(Ut=W.x,ae=W.y,Ve=W.z):(Ut=0,ae=0,Ve=0);let Ne=dt.convert(z.format),xn=dt.convert(z.type),Nt;z.isData3DTexture?(qt.setTexture3D(z,0),Nt=X.TEXTURE_3D):z.isDataArrayTexture||z.isCompressedArrayTexture?(qt.setTexture2DArray(z,0),Nt=X.TEXTURE_2D_ARRAY):(qt.setTexture2D(z,0),Nt=X.TEXTURE_2D),xt.activeTexture(X.TEXTURE0),xt.pixelStorei(X.UNPACK_FLIP_Y_WEBGL,z.flipY),xt.pixelStorei(X.UNPACK_PREMULTIPLY_ALPHA_WEBGL,z.premultiplyAlpha),xt.pixelStorei(X.UNPACK_ALIGNMENT,z.unpackAlignment);let En=xt.getParameter(X.UNPACK_ROW_LENGTH),Ae=xt.getParameter(X.UNPACK_IMAGE_HEIGHT),xs=xt.getParameter(X.UNPACK_SKIP_PIXELS),_n=xt.getParameter(X.UNPACK_SKIP_ROWS),_o=xt.getParameter(X.UNPACK_SKIP_IMAGES);xt.pixelStorei(X.UNPACK_ROW_LENGTH,Fe.width),xt.pixelStorei(X.UNPACK_IMAGE_HEIGHT,Fe.height),xt.pixelStorei(X.UNPACK_SKIP_PIXELS,Ht),xt.pixelStorei(X.UNPACK_SKIP_ROWS,Zt),xt.pixelStorei(X.UNPACK_SKIP_IMAGES,me);let Vi=w.isDataArrayTexture||w.isData3DTexture,_s=z.isDataArrayTexture||z.isData3DTexture;if(w.isDepthTexture){let ye=kt.get(w),on=kt.get(z),Zn=kt.get(ye.__renderTarget),Oe=kt.get(on.__renderTarget);xt.bindFramebuffer(X.READ_FRAMEBUFFER,Zn.__webglFramebuffer),xt.bindFramebuffer(X.DRAW_FRAMEBUFFER,Oe.__webglFramebuffer);for(let Ke=0;Ke<At;Ke++)Vi&&(X.framebufferTextureLayer(X.READ_FRAMEBUFFER,X.COLOR_ATTACHMENT0,kt.get(w).__webglTexture,q,me+Ke),X.framebufferTextureLayer(X.DRAW_FRAMEBUFFER,X.COLOR_ATTACHMENT0,kt.get(z).__webglTexture,ut,Ve+Ke)),X.blitFramebuffer(Ht,Zt,Ht+Lt,Zt+bt,Ut,ae,Ut+Lt,ae+bt,X.DEPTH_BUFFER_BIT,X.NEAREST);xt.bindFramebuffer(X.READ_FRAMEBUFFER,null),xt.bindFramebuffer(X.DRAW_FRAMEBUFFER,null)}else if(q!==0||w.isRenderTargetTexture||kt.has(w)){let ye=kt.get(w),on=kt.get(z);xt.bindFramebuffer(X.READ_FRAMEBUFFER,V),xt.bindFramebuffer(X.DRAW_FRAMEBUFFER,G);for(let Zn=0;Zn<At;Zn++)Vi?X.framebufferTextureLayer(X.READ_FRAMEBUFFER,X.COLOR_ATTACHMENT0,ye.__webglTexture,q,me+Zn):X.framebufferTexture2D(X.READ_FRAMEBUFFER,X.COLOR_ATTACHMENT0,X.TEXTURE_2D,ye.__webglTexture,q),_s?X.framebufferTextureLayer(X.DRAW_FRAMEBUFFER,X.COLOR_ATTACHMENT0,on.__webglTexture,ut,Ve+Zn):X.framebufferTexture2D(X.DRAW_FRAMEBUFFER,X.COLOR_ATTACHMENT0,X.TEXTURE_2D,on.__webglTexture,ut),q!==0?X.blitFramebuffer(Ht,Zt,Ht+Lt,Zt+bt,Ut,ae,Ut+Lt,ae+bt,X.COLOR_BUFFER_BIT,X.NEAREST):_s?X.copyTexSubImage3D(Nt,ut,Ut,ae,Ve+Zn,Ht,Zt,Lt,bt):X.copyTexSubImage2D(Nt,ut,Ut,ae,Ht,Zt,Lt,bt);xt.bindFramebuffer(X.READ_FRAMEBUFFER,null),xt.bindFramebuffer(X.DRAW_FRAMEBUFFER,null)}else _s?w.isDataTexture||w.isData3DTexture?X.texSubImage3D(Nt,ut,Ut,ae,Ve,Lt,bt,At,Ne,xn,Fe.data):z.isCompressedArrayTexture?X.compressedTexSubImage3D(Nt,ut,Ut,ae,Ve,Fe.width,Fe.height,At,Ne,Fe.data):X.texSubImage3D(Nt,ut,Ut,ae,Ve,Lt,bt,At,Ne,xn,Fe):w.isDataTexture?X.texSubImage2D(X.TEXTURE_2D,ut,Ut,ae,Lt,bt,Ne,xn,Fe.data):w.isCompressedTexture?X.compressedTexSubImage2D(X.TEXTURE_2D,ut,Ut,ae,Fe.width,Fe.height,Ne,Fe.data):X.texSubImage2D(X.TEXTURE_2D,ut,Ut,ae,Lt,bt,Ne,xn,Fe);xt.pixelStorei(X.UNPACK_ROW_LENGTH,En),xt.pixelStorei(X.UNPACK_IMAGE_HEIGHT,Ae),xt.pixelStorei(X.UNPACK_SKIP_PIXELS,xs),xt.pixelStorei(X.UNPACK_SKIP_ROWS,_n),xt.pixelStorei(X.UNPACK_SKIP_IMAGES,_o),ut===0&&z.generateMipmaps===!0&&z.mipmapsAutoUpdate===!0&&X.generateMipmap(Nt),xt.unbindTexture()},this.initRenderTarget=function(w){kt.get(w).__webglFramebuffer===void 0&&qt.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?qt.setTextureCube(w,0):w.isData3DTexture?qt.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?qt.setTexture2DArray(w,0):qt.setTexture2D(w,0),xt.unbindTexture()},this.resetState=function(){U=0,N=0,D=null,xt.reset(),yt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Wn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=ge._getDrawingBufferColorSpace(t),e.unpackColorSpace=ge._getUnpackColorSpace()}};var Ec=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},By=new Cs(-1,1,1,-1,0,1),ku=class extends le{constructor(){super(),this.setAttribute("position",new Kt([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Kt([0,2,0,0,2,0],2))}},zy=new ku,Tc=class{constructor(t){this._mesh=new Vt(zy,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,By)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}};var Ac=class extends Ec{constructor(t,e="tDiffuse"){super(),this.textureID=e,this.uniforms=null,this.material=null,t instanceof fn?(this.uniforms=t.uniforms,this.material=t):t&&(this.uniforms=xc.clone(t.uniforms),this.material=new fn({name:t.name!==void 0?t.name:"unspecified",defines:Object.assign({},t.defines),uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader})),this._fsQuad=new Tc(this.material)}render(t,e,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this._fsQuad.render(t))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};async function yf(s){let t=new Uint8Array(await new Response(new Blob([s]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer()),e=new DataView(t.buffer).getUint32(0,!0);return{about:JSON.parse(new TextDecoder().decode(t.subarray(4,4+e))),data:t.subarray(4+e)}}function Hu(s,t,e,n){let i=new Int32Array(e);for(let r=0;r<e;r+=1){let a=s[t+r]|(n?s[t+e+r]<<8:0);i[r]=a>>>1^-(a&1)}return i}function ky(s,t){let e=new Uint32Array(t.t*3),n=new Int32Array(t.v*3).fill(-1),i=new Set,r=[],a=t.ops,o=t.far,l=0,c=0,h=()=>{let d=s[a];return a+=1,d<255?d:(o+=2,s[o-2]|s[o-1]<<8)},u=(d,f,p)=>{e[c]=d,e[c+1]=f,e[c+2]=p,c+=3,i.add(d*65536+f),i.add(f*65536+p),i.add(p*65536+d)};for(;c<e.length;){if(!r.length){let m=[0,0,0];for(let E=0;E<3;E+=1){let M=h();M?m[E]=l-M:(m[E]=l,n[l*3]=E?m[E-1]:l-1,l+=1)}let[y,S,b]=m;u(y,S,b),r.push([S,y,b],[b,S,y],[y,b,S]);continue}let[d,f,p]=r.pop();if(i.has(d*65536+f))continue;let x=h();if(!x)continue;let g=l-x+1;x===1&&(g=l,n[g*3]=d,n[g*3+1]=f,n[g*3+2]=p,l+=1),u(d,f,g),r.push([g,f,d],[d,g,f])}return{index:t.v>65535?e:new Uint16Array(e),guess:n}}function Hy(s,t){let e=Hu(s,t.shadeAt,t.shade*3,!0),n=new Uint16Array(e.length);for(let i=0;i<n.length;i+=3){let r=(i?n[i-3]:0)+e[i];n[i]=r,n[i+1]=r+e[i+1],n[i+2]=r+e[i+2]}return n}function vf(s,t){let{index:e,guess:n}=ky(s,t),i={index:e};t.shade&&(i.shade=Hy(s,t));for(let r of t.a){let{n:a,bits:o}=r,l=t.v*a,c=Hu(s,r.at,l,o>8),h=new Int32Array(l),u=2**o,d=u/2;for(let f=0;f<t.v;f+=1){let p=n[f*3],x=n[f*3+1],g=n[f*3+2];for(let m=0;m<a;m+=1){let y=p<0?0:h[p*a+m];x>=0&&(y=r.flat?y:y+h[x*a+m]-h[g*a+m]),y+=c[f*a+m],h[f*a+m]=r.signed?y:y&u-1}}if(r.oct){let f=new Float32Array(t.v*3),p=u-1;for(let x=0;x<t.v;x+=1){let g=h[x*2]/p*2-1,m=h[x*2+1]/p*2-1,y=1-Math.abs(g)-Math.abs(m);if(y<0){let b=g;g=(1-Math.abs(m))*(b<0?-1:1),m=(1-Math.abs(b))*(m<0?-1:1)}let S=Math.hypot(g,m,y);f[x*3]=g/S,f[x*3+1]=m/S,f[x*3+2]=y/S}i[r.name]=f}else if(r.step){let f=new Float32Array(l);for(let p=0;p<l;p+=1)f[p]=h[p]*r.step[p%a]+(r.from?r.from[p%a]:0);i[r.name]=f}else i[r.name]=Uint8Array.from(h)}return i}function Mf(s,t){let{count:e,points:n,rows:i,step:r}=t,a={count:e,points:n};for(let o of i){let l=e*n*o.n,c=Hu(s,o.at,l,o.wide),h=new Float32Array(l),u=new Int32Array(l);for(let d=0;d<e;d+=1)for(let f=0;f<n;f+=1)for(let p=0;p<o.n;p+=1){let x=(d*n+f)*o.n+p,g=c[(p*n+f)*e+d],m=f===0?d?u[x-n*o.n]:0:f===1||!o.bend?u[x-o.n]:2*u[x-o.n]-u[x-2*o.n];u[x]=m+g,h[x]=u[x]*(o.name==="place"?r:1/o.top)}a[o.name]=h}return a.wide=s.subarray(t.wide,t.wide+e),a.tone=s.subarray(t.tone,t.tone+e),a.level=s.subarray(t.level,t.level+e),a}async function rs(s,t){let e=ys(s);t?.itemStart(e);try{let n=await fetch(e);if(!n.ok)throw new Error("Not loaded: "+e);return await yf(await n.arrayBuffer())}catch(n){throw t?.itemError(e),n}finally{t?.itemEnd(e)}}var Vy={position:3,normal:3,color:3,uv:2,uv1:2,skinIndex:4,skinWeight:4,cover:1};function zi(s,t,e=[]){let n=new le,i=vf(s,t),r=[],{index:a,shade:o}=i;n.setIndex(new oe(o?new a.constructor(a.length+o.length):a,1)),o&&(n.index.array.set(a),n.index.array.set(o,a.length),n.setDrawRange(0,a.length),n.userData.shade=[a.length,o.length]);for(let[l,c]of Object.entries(i))if(!(l==="index"||l==="shade")){if(l.startsWith("morph")){let h=new oe(c,3);h.name=e[+l.slice(5)],r.push(h);continue}if(l==="skinWeight")for(let h=0;h<c.length;h+=4){for(let u=1;u<4;u+=1)c[h+u]=Math.round(c[h+u]*255/31);c[h]=255-c[h+1]-c[h+2]-c[h+3]}n.setAttribute(l,new oe(c,Vy[l],l==="skinWeight"))}return r.length&&(n.morphAttributes.position=r,n.morphTargetsRelative=!0),n}function Or(s){let t=s.geometry,e=t.userData.shade;return s.castShadow=!0,e&&(s.onBeforeShadow=()=>t.setDrawRange(...e),s.onAfterShadow=()=>t.setDrawRange(0,e[0])),s}function Rc(s){let t=s.map(r=>{let a=r.bone===void 0?new Ge:new br;return a.name=r.name,a.position.fromArray(r.at),a.quaternion.fromArray(r.turn),r.size&&a.scale.fromArray(r.size),r.rest&&(a.userData.rest=r.rest),r.moved&&(a.userData.moved=r.moved),a}),e=new ce,n=[],i=[];return s.forEach((r,a)=>{(t[r.up]||e).add(t[a]),r.bone!==void 0&&(n[r.bone]=t[a],i[r.bone]=new Ot().fromArray(r.inverse))}),{root:e,skeleton:new Ia(n,i)}}function as(s,t,e,n){let i=new Ca(s,t);return i.name=n,i.bind(e,new Ot),i}async function bf(s,{colour:t=!1,repeat:e=!1,manager:n}={}){let i=new Wa(n);i.setOptions({premultiplyAlpha:"none",colorSpaceConversion:"none"});let r=new cn(await i.loadAsync(ys(s)));return r.colorSpace=t?ln:zn,r.flipY=!1,e&&(r.wrapS=r.wrapT=di),r.needsUpdate=!0,r}var Br=async(s,t,e=["","_n","_r"])=>{let[n,i,r=null]=await Promise.all(e.map((a,o)=>bf(s+a+".webp",{colour:o===0,manager:t})));return{map:n,normalMap:i,roughnessMap:r,normalScale:new gt(1,-1)}};async function wf(s,t){let{image:e}=await bf(s,{manager:t}),n=document.createElement("canvas"),i=n.width=e.width,r=n.height=e.height,a=n.getContext("2d",{willReadFrequently:!0});a.drawImage(e,0,0),e.close();let o=a.getImageData(0,0,i,r).data,l=new Uint16Array(o.length),c=Uint16Array.from({length:256},(d,f)=>Ir.toHalfFloat(f?2**(f/255*16-10):0)),h=Ir.toHalfFloat(1);for(let d=0;d<o.length;d+=1)l[d]=d%4===3?h:c[o[d]];let u=new Ji(l,i,r,Ln,mn);return u.mapping=Ds,u.minFilter=u.magFilter=je,u.generateMipmaps=!1,u.flipY=!0,u.needsUpdate=!0,u}var Bt=.7404,Gy=.063,Wy=.088,os=6,Fs=18,Xy="A23456789TJQK",qy="SHDC";function Sf(s){return s.onBeforeCompile=t=>{t.vertexShader=`attribute vec2 cuv; varying vec2 vCuv;
`+t.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vCuv = cuv;`),t.fragmentShader=`varying vec2 vCuv;
`+t.fragmentShader.replace("#include <clipping_planes_fragment>",`#include <clipping_planes_fragment>
vec2 cp = abs(vCuv) - vec2(.0315, .044) + .0034; if (length(max(cp, 0.)) > .0034) discard;`)},s}var Ic=class extends ce{constructor(t){super();let e=(os+1)*(Fs+1);this.pos=new Float32Array(e*3);let n=new Float32Array(e*3),i=new Float32Array(e*2),r=new Float32Array(e*2),a=new Float32Array(e*2),o=[],l=[];for(let h=0,u=0;h<=Fs;h+=1)for(let d=0;d<=os;d+=1,u+=1){let f=(d/os-.5)*Gy,p=(h/Fs-.5)*Wy;if(this.pos.set([f,0,p],u*3),n.set([0,1,0],u*3),a.set([f,p],u*2),r.set([d/os,h/Fs],u*2),d<os&&h<Fs){let x=u,g=u+1,m=u+os+1,y=m+1;o.push(x,m,g,g,m,y),l.push(x,g,m,g,y,m)}}let c=(h,u,d)=>{let f=new le;return f.setAttribute("position",new oe(new Float32Array(this.pos),3)),f.setAttribute("normal",new oe(n.map(p=>p*d),3)),f.setAttribute("uv",new oe(u,2)),f.setAttribute("cuv",new oe(a,2)),f.setIndex(h),f};this.face=new Vt(c(o,i,1),t.face),this.back=new Vt(c(l,r,-1),t.back);for(let h of[this.face,this.back])h.castShadow=h===this.back,h.receiveShadow=!0,h.frustumCulled=!1,this.add(h);this.curl=0,this.set("AS")}set(t){this.code=t;let e=Xy.indexOf(t[0]),n=qy.indexOf(t[1]),i=this.face.geometry.attributes.uv;for(let r=0,a=0;r<=Fs;r+=1)for(let o=0;o<=os;o+=1,a+=1)i.setXY(a,(e+.004+o/os*.992)/13,(n+.004+r/Fs*.992)/4);i.needsUpdate=!0}bend(t,e=1.42,n=-.02){if(t===this.curl)return;this.curl=t;let i=.022;for(let r of[this.face,this.back]){let a=r.geometry.attributes.position,o=r.geometry.attributes.normal,l=r===this.face?1:-1;for(let c=0;c<a.count;c+=1){let h=this.pos[c*3],u=this.pos[c*3+2],d=u-n;if(d<=0){a.setXYZ(c,h,0,u),o.setXYZ(c,0,l,0);continue}let f=e*t,p=Math.min(1,d/i)*f,x=i/Math.max(f,1e-4),g=Math.max(0,d-i),m=-(x*(1-Math.cos(p))+g*Math.sin(f)),y=n+x*Math.sin(p)+g*Math.cos(f);a.setXYZ(c,h,m,y),o.setXYZ(c,0,Math.cos(p)*l,Math.sin(p)*l)}a.needsUpdate=!0,o.needsUpdate=!0}}};function Af(s){let t={roughness:.4};return{face:Sf(new he({...t,map:s("deck.webp",!0)})),back:Sf(new he({...t,map:s("back.webp",!0)}))}}var Ef=[500,100,25,5,1],Os=.0195,zr=.0033,ki=28,Tf=150;function Yy(s){let t=[],e=[],n=[],i=[],r=[[Os-9e-4,0,-.5],[Os,7e-4,0],[Os,zr-7e-4,0],[Os-9e-4,zr,.5]];for(let c=0;c<=ki;c+=1){let h=c/ki*Math.PI*2,u=Math.cos(h),d=Math.sin(h);r.forEach(([f,p,x],g)=>{let m=Math.hypot(1,x);t.push(f*u,p,f*d),e.push(u/m,x/m,d/m),n.push((s+.004+c/ki*.992)/5,.99-.18*(g/3))})}for(let c=0;c<ki;c+=1)for(let h=0;h<3;h+=1){let u=c*4+h,d=u+4;i.push(u,u+1,d,d,u+1,d+1)}for(let[c,h]of[[zr,1],[0,-1]]){let u=t.length/3;t.push(0,c,0),e.push(0,h,0),n.push((s+.5)/5,.4);for(let d=0;d<=ki;d+=1){let f=d/ki*Math.PI*2,p=Math.cos(f),x=Math.sin(f);t.push((Os-9e-4)*p,c,(Os-9e-4)*x),e.push(0,h,0),n.push((s+.5+.487*p)/5,.4+.39*x)}for(let d=1;d<=ki;d+=1)h>0?i.push(u,u+d+1,u+d):i.push(u,u+d,u+d+1)}let a=new le,o=i.length,l=(ki+1)*4;for(let c=0;c<ki;c+=2){let h=c*4,u=h+8;i.push(h,h+3,u,u,h+3,u+3,l,l+c+3,l+c+1)}return a.setAttribute("position",new Kt(t,3)),a.setAttribute("normal",new Kt(e,3)),a.setAttribute("uv",new Kt(n,2)),a.setIndex(i),a.setDrawRange(0,o),a.userData.shade=[o,i.length-o],a}function Zy(s){let t=Math.max(0,Math.round(s)),e={};return e[1]=t%5+(t>=20?5:0),t-=e[1],e[5]=t/5%5+(t>=60?5:0),t-=e[5]*5,e[25]=t/25%4+(t>=250?4:0),t-=e[25]*25,e[500]=Math.floor(t/500)>1?Math.floor(t/500)-1:0,t-=e[500]*500,e[100]=t/100,e}var Cc=s=>{let t=Math.sin(s*127.1)*43758.5453;return t-Math.floor(t)},Pc=class extends ce{constructor(t){super();let e=new he({map:t("chips5.webp",!0),roughness:.52});this.meshes=Ef.map((n,i)=>{let r=new mi(Yy(i),e,Tf);return Or(r).receiveShadow=!0,r.frustumCulled=!1,r.count=0,this.add(r),r}),this.piles=new Map,this.dirty=!0,this.unit=1,this.tray(e)}tray(t){let e=[1,1,2,2,3,3],n=23,i=new Ot,r=new ve().setFromAxisAngle(new L(1,0,0),Math.PI/2),a=new ve,o=new L(0,1,0),l=new L(1,1,1);for(let c of[1,2,3]){let h=e.map((f,p)=>f===c?p:-1).filter(f=>f>=0),u=new mi(this.meshes[c].geometry,t,h.length*n),d=0;for(let f of h)for(let p=0;p<n;p+=1)u.setMatrixAt(d++,i.compose(new L(.315+(f-2.5)*.0415,Bt+.0165,-.585+p*(zr+5e-5)),r.clone().multiply(a.setFromAxisAngle(o,Cc(f*31+p)*6.283)),l));Or(u).receiveShadow=!0,u.frustumCulled=!1,this.add(u)}}pile(t,e,n,i=1){return this.piles.has(t)||this.piles.set(t,{amount:0,at:new L(e,Bt,n),flip:i,seed:this.piles.size*17+3}),this.piles.get(t)}set(t,e){this.piles.get(t).amount=Math.max(0,e),this.dirty=!0}drop(t){this.piles.delete(t),this.dirty=!0}layout(t){let e=Zy(Math.ceil(t.amount/this.unit)),n=[];Ef.forEach((l,c)=>{for(let h=e[l];h>0;h-=12)n.push([c,Math.min(12,h)])});let i=Math.max(1,Math.ceil(n.length/2)),r=n.map(([l,c],h)=>{let u=h%2,d=Math.floor(h/2);return{kind:l,n:c,x:(d-(i-1)/2)*.0415+u*.0205,z:u*.0362}}),a=r.reduce((l,c)=>l+c.x,0)/(r.length||1),o=r.reduce((l,c)=>l+c.z,0)/(r.length||1);for(let l of r)l.x=t.flip*(l.x-a),l.z=t.flip*(l.z-o);return r}feel(t){let e=this.piles.get(t);return{at:e.at,columns:this.layout(e).map(n=>({x:n.x,z:n.z,r:Os+6e-4,h:n.n*zr}))}}draw(){if(!this.dirty)return;this.dirty=!1;let t=[0,0,0,0,0],e=new Ot,n=new ve,i=new L(0,1,0),r=new L,a=new L(1,1,1);for(let o of this.piles.values())this.layout(o).forEach(({kind:l,n:c,x:h,z:u},d)=>{for(let f=0;f<c&&t[l]<Tf;f+=1){let p=o.seed*31+d*13+f;r.set(o.at.x+h+(Cc(p)-.5)*.0016,o.at.y+f*zr,o.at.z+u+(Cc(p+.5)-.5)*.0016),this.meshes[l].setMatrixAt(t[l]++,e.compose(r,n.setFromAxisAngle(i,Cc(p+.25)*6.283),a))}});this.meshes.forEach((o,l)=>{o.count=t[l],o.instanceMatrix.needsUpdate=!0})}};var ie={io:s=>s*s*(3-2*s),out:s=>1-(1-s)**3,in:s=>s*s,line:s=>s},kr=new Set;function be(s,t,e=ie.io){return new Promise(n=>{if(s<=0){t(1),n();return}kr.add({t:0,seconds:s,step:t,curve:e,done:n})})}var Rf=()=>{},Rt=s=>be(s,Rf,ie.line);function Cf(s){for(let t of[...kr])t.t=Math.min(1,t.t+s/t.seconds),t.step(t.curve(t.t)),t.t>=1&&(kr.delete(t),t.done())}var If=()=>kr.clear(),Pf=()=>kr.size,Lf=()=>{for(let s of kr)if(s.step!==Rf)return!0;return!1};var ls=(s,t,e)=>new L(s,t,e),$y={curl:[70,74,77,78],spread:0},Jy={curl:[8,9,11,14],thumb:4,spread:.7},Vu={curl:[14,17,21,26],thumb:6,spread:.35},Lc=null;function Ky(){if(!Lc){let s=(t,e)=>new Vt(new _i(t.map(([n,i])=>new gt(n,i)),32),new he(e));Lc=new ce,Lc.add(s([[0,.002],[.029,.002],[.031,.008],[.0325,.033],[0,.033]],{color:new Ct().setRGB(.55,.2,.03),roughness:.1,transparent:!0,opacity:.86}),s([[0,0],[.031,0],[.033,.004],[.0365,.08],[.0345,.08],[.0325,.01]],{color:16777215,roughness:.04,metalness:.1,envMapIntensity:2.2,transparent:!0,opacity:.24,side:Ie,depthWrite:!1}))}return Lc.clone()}var Rn=class{constructor(t,e){this.p=t,this.sides=e,this.tokens={};for(let n of e)this.tokens[n]=t.hands[n].token}mine(t){return this.p.hands[t].token===this.tokens[t]}get on(){return this.sides.every(t=>this.mine(t))}async to(t,e,n=0,i=ie.io){if(!this.on)return!1;let r=Object.keys(t).filter(o=>this.p.resting(o)&&t[o].at.z>-.75);if(r.length&&!await this.to(Object.fromEntries(r.map(o=>[o,{...this.p.edge(o),pace:24}])),.3,0,ie.in))return!1;let a=Object.entries(t).map(([o,l])=>{let c=this.p.hand(o,l,e,n,i);return this.tokens[o]=this.p.hands[o].token,c});return(await Promise.all(a)).every(Boolean)}async hold(t){return await Rt(t),this.on}home(t=.6){for(let e of this.sides)this.mine(e)&&this.p.goHome(e,t)}},Dc=s=>s==="L"?1:-1,ro=(s,t)=>s.rootPos(s.bones["upper"+t],ls(0,0,0)),Bs=(s,t,[e,n,i],r,a)=>{let o=ro(s,t).add(ls(e*Dc(t),n,i));return{at:o,aim:o.clone().add(ls(r[0]*Dc(t),r[1],r[2]).normalize().multiplyScalar(.14)),tip:0,pace:17,...a,roll:(a.roll||0)*Dc(t)}},Nc={async wave(s,t){let e=new Rn(s,["R"]),n=t?[-.07,-.01,.42]:[.09,.03,.27],i=r=>({R:Bs(s,"R",[n[0]+r*.035,n[1],n[2]],[r*.42,1,.16],{...Jy,tip:82})});if(await e.to(i(0),.5,.02)){for(let r of[.9,-.7,.9,-.7,0])if(!await e.to(i(r),.19))break}e.home()},async thumb(s,t){let e=new Rn(s,["R"]),n=t?[-.05,-.13,.44]:[0,-.08,.33],i=r=>({R:Bs(s,"R",[n[0],n[1]+r,n[2]],[-.3,.5,1],{...$y,spread:2.3,thumb:-34,roll:84})});await e.to(i(0),.5,.02)&&await e.to(i(.025),.14)&&await e.to(i(0),.18)&&await e.hold(.9),e.home()},async clap(s,t,{clap:e}){let n=new Rn(s,["L","R"]),i=ro(s,"L").x+ro(s,"R").x,r=t?-.16:-.11,a=t?.4:.29,o=l=>Object.fromEntries(["L","R"].map(c=>{let h=Bs(s,c,[0,r+(c==="L"?-.012:.012),a],[-.1,.62,.8],{curl:[4,5,6,8],thumb:4,spread:.1,roll:90,pace:60}),u=i/2+Dc(c)*l-h.at.x;return h.at.x+=u,h.aim.x+=u,[c,h]}));if(await n.to(o(.085),.5,.02))for(let l=0;l<6&&!(!await n.to(o(.019),.11,0,ie.in)||(e(),!await n.to(o(.07),.15,0,ie.out)));l+=1);n.home()},async chin(s,t,e){if(t)return Nc.drum(s,t,e);let n=new Rn(s,["R"]),i=s.rootPos(s.bones.head,ls(0,0,0)),r=ls(i.x-.035,i.y+s.chin,i.z+.135);await n.to({R:{at:r,aim:r.clone().add(ls(.05,.13,-.02)),tip:-78,roll:-14,curl:[44,62,68,72],thumb:14,spread:0,pace:13}},.65,.01)&&await n.hold(1.8),n.home(.7)},async point(s,t){let e=new Rn(s,["R"]),n=t?[-.05,-.12,.44]:[0,-.06,.32],i=r=>({R:Bs(s,"R",[n[0],n[1]+r*.02,n[2]+r*.03],[-.12,.16+r*.1,1],{curl:[5,70,75,78],thumb:20,spread:0,roll:40})});if(await e.to(i(0),.5,.02)){for(let r of[1,0,1,0])if(!await e.to(i(r),.17))break}e.on&&await e.hold(.4),e.home()},async shrug(s,t){let e=new Rn(s,["L","R"]),n=t?[-.03,-.15,.4]:[.1,-.13,.26],i=r=>Object.fromEntries(["L","R"].map(a=>[a,Bs(s,a,[n[0],n[1]+r*.03,n[2]],[.45,.3,1],{...Vu,spread:.6,roll:150})]));await e.to(i(0),.5,.01)&&(be(.25,r=>{s.shoulders=r}),await e.to(i(1),.25)&&await e.hold(.7),be(.35,r=>{s.shoulders=1-r})),e.home()},async heart(s,t){if(t)return Nc.thumb(s,t);let e=new Rn(s,["R"]),n=ro(s,"R");n.set((n.x+ro(s,"L").x)/2-.035,n.y-.14,n.z+.2),await e.to({R:{at:n,aim:n.clone().add(ls(.13,.05,-.015)),tip:-88,roll:0,...Vu,spread:.15,pace:14}},.55,0)&&await e.hold(1.1),e.home()},async offer(s,t){let e=new Rn(s,["R"]),n=t?[-.06,-.15,.43]:[.03,-.12,.31];await e.to({R:Bs(s,"R",n,[-.05,.14,1],{...Vu,roll:150})},.55,.02)&&await e.hold(.9),e.home()},async toast(s,t){let e=new Rn(s,["R"]),n=s.palms.R,i=Ky(),r=t?[-.05,-.15,.42]:[.02,-.12,.28],a=new ve;i.userData.gone=!1,s.root.add(i),s.keep=()=>{if(!e.on){o();return}i.position.copy(ls(.004,.088,-.043)).applyQuaternion(n.group.quaternion).add(n.group.position),i.quaternion.copy(a),i.position.y-=.022};let o=()=>{i.removeFromParent(),s.keep=null},l=c=>({R:Bs(s,"R",[r[0],r[1]+c*.13,r[2]+c*.03],[-.42,.12,1],{curl:[44,46,48,52],thumb:30,spread:.1,roll:84})});await e.to(l(0),.55,.02)&&await e.to(l(1),.4)&&await e.hold(.9),e.on&&await e.to(l(0),.35),e.on&&(s.goHome("R",.6),e.tokens.R=s.hands.R.token,await Rt(.55)),o()},async drum(s,t,{tap:e}){let n=new Rn(s,["R"]),i=s.desk.R,r=a=>({R:{...s.copy(i),tip:0,curl:i.curl.map((o,l)=>o-(l===a?26:0)),pace:34}});if(await n.to(r(-1),.4,.02))t:for(let a=0;a<3;a+=1){for(let o of[3,2,1,0]){if(!await n.to(r(o),.055))break t;e()}if(!await n.to(r(-1),.2))break}n.home()}},Df={hello:["wave",{smile:1,browUp:.4},"nod"],nice_hand:["thumb",{smile:.9,browUp:.3},"nod"],well_played:["clap",{smile:.9,browUp:.2}],thinking:["chin",{frown:.4,browUp:.3}],haha:[null,{smile:1,browUp:.5},"laugh"],wow:["shrug",{smile:.3,browUp:1}],bad_beat:[null,{frown:.9},"shake"],nice_bluff:["point",{smile:.9,browUp:.5},"nod"],good_luck:["offer",{smile:.8,browUp:.2},"nod"],thanks:["heart",{smile:1,browUp:.2},"nod"],cheers:["toast",{smile:1,browUp:.3},"nod"],gg:["clap",{smile:1,browUp:.3},"nod"],hurry_up:["drum",{frown:.6}],you_are_bluffing:["point",{smile:.4,browUp:.8}],i_was_bluffing:[null,{smile:1,browUp:.7},"nod"],lucky:["shrug",{smile:.5,browUp:.8}],congrats:["clap",{smile:.9,browUp:.3}],not_this_time:[null,{smile:.3,frown:.3},"shake"],all_in_oh_no:[null,{frown:1},"shake"],all_in_that_hurts:["heart",{frown:1},"shake"],all_in_no_way:["shrug",{frown:.8,browUp:.6},"shake"],all_in_come_on:["shrug",{frown:1}],all_in_censored:["point",{frown:1.2},"shake"],ambient_hmm:[null,{frown:.3,browUp:.3}],ambient_interesting:[null,{smile:.2,browUp:.8},"nod"],ambient_lets_see:["chin",{frown:.2,browUp:.4}],ambient_well_see:[null,{smile:.3,browUp:.3},"nod"],ambient_watching:["point",{smile:.2,browUp:.6}],ambient_good_move:[null,{smile:.7,browUp:.2},"nod"],ambient_bold:[null,{smile:.2,browUp:.9},"nod"],ambient_nice:["thumb",{smile:.8,browUp:.2}],ambient_tough_one:[null,{frown:.6},"shake"],ambient_here_we_go:[null,{smile:.8,browUp:.5},"nod"],ambient_your_move:["offer",{smile:.3,browUp:.4}],ambient_lets_play:[null,{smile:.8,browUp:.4},"nod"],ambient_thinking:["chin",{frown:.4,browUp:.3}]},jy={nod:s=>be(1.1,t=>{s.gesture.pitch=Math.sin(t*Math.PI*4)*.075*Math.sin(t*Math.PI)},ie.line),shake:s=>be(1.7,t=>{s.gesture.yaw=Math.sin(t*Math.PI*5)*.17*Math.sin(t*Math.PI),s.gesture.pitch=.1*Math.sin(t*Math.PI)},ie.line),laugh:s=>be(1.9,t=>{let e=Math.sin(t*Math.PI);s.gesture.pitch=-.12*e,s.gesture.heave=Math.abs(Math.sin(t*Math.PI*8))*e,s.shoulders=s.gesture.heave*.55},ie.line)};async function Gu(s,t,e,n){let[i,r,a]=Df[t]||[];if(!r)return;let o=s.mood,l=s.mood={smile:(r.smile||0)*2.4,frown:(r.frown||0)*2.4,browUp:(r.browUp||0)*1.5},c=["L","R"].every(u=>!s.films[u]&&s.resting(u))&&!s.carrying;a&&!e&&jy[a](s);let h=c&&Nc[i||""]?Nc[i](s,e,n):null;if(e&&h){let u=s.upright={},d=()=>{s.upright===u&&(s.upright=!1)};h.then(d,d)}await Promise.all([h,Rt(2.2)]),s.mood===l&&(s.mood=o)}var Aw=Object.keys(Df);var Ei=(s,t,e)=>new Ct().setRGB(s,t,e),kn=s=>new he(s),Dn=(s,t,e=48)=>{let n=new Vt(new _i(s.map(([i,r])=>new gt(i,r)),e),t);return n.castShadow=n.receiveShadow=!0,n},cs=s=>{let t=Math.sin(s*127.1)*43758.5453;return t-Math.floor(t)};function Uc(s=[.12,.13,.14],t=.03,e=.5){let n=kn({color:Ei(...s),roughness:.03,metalness:0,envMapIntensity:2.4,transparent:!0,depthWrite:!1,side:Ie});return n.onBeforeCompile=i=>{i.fragmentShader=i.fragmentShader.replace("#include <opaque_fragment>",`float rim = pow( 1. - abs( dot( normal, normalize( vViewPosition ) ) ), 2.2 ); diffuseColor.a = clamp( mix( ${t.toFixed(2)}, ${e.toFixed(2)}, rim ) + min( .6, dot( outgoingLight, vec3( .3 ) ) * smoothstep( .5, 1.6, outgoingLight.g ) ), 0., 1. );
#include <opaque_fragment>`)},n}function Nf(s,t){let e=kn({color:Ei(...s),roughness:.08,envMapIntensity:1.2});return e.onBeforeCompile=n=>{n.fragmentShader=n.fragmentShader.replace("#include <opaque_fragment>",`outgoingLight = outgoingLight * .3 + mix( vec3( ${s.map(i=>i.toFixed(3))} ), vec3( ${t.map(i=>i.toFixed(3))} ), pow( 1. - abs( dot( normal, normalize( vViewPosition ) ) ), 1.3 ) ) * .8;
#include <opaque_fragment>`)},e}var Uf=(s,t)=>{let e=document.createElement("canvas");e.width=e.height=s,t(e.getContext("2d"),s);let n=new qn(e);return n.wrapS=n.wrapT=di,n};function Wu(s,t,e){let n=s.geometry.attributes.position,i=s.geometry.attributes.uv;for(let r=0;r<n.count;r+=1)i.setXY(r,.5+n.getX(r)/t*.5*e,.5+n.getZ(r)/t*.5*e);return s}var Ff=(s,t,e)=>{let n=new Vt(new Ts(new ni(s.map(([i,r])=>new L(i,r,0))),28,t,10),e);return n.castShadow=!0,n},Qy={coffee({tex:s}){let t=kn({color:Ei(.86,.84,.8),roughness:.16}),e=new ce,n=Dn([[0,.003],[.024,.003],[.026,0],[.03,.001],[.048,.006],[.0625,.0115],[.0632,.0128],[.062,.0135],[.046,.0085],[.029,.0052],[0,.0052]],t),i=Dn([[0,.006],[.02,.006],[.0215,.009],[.027,.014],[.0345,.026],[.0385,.042],[.0402,.0565],[.0398,.0575],[.0388,.0568],[.037,.043],[.033,.028],[.02,.016],[0,.015]],t),r=Wu(Dn([[.0381,.0512],[.037,.0508],[0,.0508]],kn({map:s("gifts/gift_coffee.webp",!0),roughness:.32})),.0381,.98);e.add(n,i,r,Ff([[.0365,.047],[.05,.0495],[.0585,.041],[.053,.028],[.034,.0225]],.0036,t));let a=new Vt(new yi(.009,20,12),kn({color:Ei(.75,.74,.72),metalness:1,roughness:.18}));a.scale.set(1.5,.3,1),a.position.set(-.022,.0125,.046);let o=new Vt(new Ua(.0016,.055,4,8),a.material);return o.rotation.set(0,0,Math.PI/2+.05),o.position.set(.016,.0145,.046),a.castShadow=o.castShadow=!0,e.add(a,o),e},beer(){let s=new ce,t=Uf(256,(o,l)=>{o.fillStyle="#000",o.fillRect(0,0,l,l);for(let c=0;c<420;c+=1)o.fillStyle=`rgba(255,255,255,${.25+cs(c)*.6})`,o.beginPath(),o.arc(cs(c+.3)*l,cs(c+.6)*l,.5+cs(c+.9)*1.3,0,7),o.fill()}),e=Nf([.46,.13,.002],[.95,.36,.012]);e.emissive=Ei(1.6,.8,.2),e.emissiveMap=t;let n=Uf(256,(o,l)=>{o.fillStyle="#999",o.fillRect(0,0,l,l);for(let c=0;c<1500;c+=1){let h=Math.round(100+cs(c)*155);o.fillStyle=`rgb(${h},${h},${h})`,o.beginPath(),o.arc(cs(c+.3)*l,cs(c+.6)*l,1+cs(c+.9)*4,0,7),o.fill()}}),i=Uc();s.add(Dn([[0,.011],[.0325,.011],[.034,.02],[.034,.098],[0,.098]],e)),s.add(Dn([[.0343,.0965],[.0345,.112],[.0365,.12],[.036,.127],[.029,.1335],[.015,.136],[0,.1355]],kn({color:Ei(.93,.86,.7),roughness:.95,bumpMap:n,bumpScale:.6,emissive:Ei(.24,.2,.13)})));let r=Dn([[0,0],[.037,0],[.0395,.004],[.0385,.016],[.0382,.11],[.0388,.122],[.0375,.1235],[.0358,.121],[.0352,.014],[0,.011]],i,12);r.geometry=r.geometry.toNonIndexed(),r.geometry.computeVertexNormals(),r.castShadow=!1,r.renderOrder=3;let a=Ff([[.037,.1],[.062,.102],[.07,.085],[.069,.045],[.06,.027],[.037,.028]],.0056,Uc([.2,.21,.22],.12,.75));return a.castShadow=!1,a.renderOrder=2,s.add(r,a),s},whisky(){let s=new ce,t=Nf([.24,.045,.001],[.7,.19,.006]);s.add(Dn([[0,.012],[.03,.012],[.032,.016],[.0336,.042],[0,.042]],t));let e=new Vt(new Ki(.03,.03,.03,4,4,4),Uc([.5,.5,.5],.16,.7)),n=e.geometry.attributes.position;for(let h=0;h<n.count;h+=1){let u=new L().fromBufferAttribute(n,h),d=.0205/Math.max(.0205,u.length());n.setXYZ(h,u.x*d,u.y*d,u.z*d)}e.geometry.computeVertexNormals(),e.position.set(.003,.0405,-.002),e.rotation.set(.35,.6,.2),e.renderOrder=1;let i=Dn([[0,0],[.034,0],[.036,.003],[.0372,.045],[.0385,.084],[.0375,.0852],[.0362,.084],[.0345,.045],[.0325,.013],[0,.011]],Uc());i.castShadow=!1,i.renderOrder=3;let r=kn({color:16777215,roughness:.05,transparent:!0,opacity:.16,depthWrite:!1,envMapIntensity:2.5}),a=new ji(6e-4,6e-4,.036,5),o=new mi(a,r,48),l=new Ot,c=new ve;for(let h=0;h<48;h+=1){let u=h/24*Math.PI*2,d=h<24?.5:-.5,f=new L(Math.cos(u),0,Math.sin(u));o.setMatrixAt(h,l.compose(f.clone().multiplyScalar(.0372).setY(.024),c.setFromAxisAngle(f,d),new L(1,1,1)))}return o.renderOrder=4,s.add(e,i,o),s},pizza({tex:s}){let t=new ce,e=s("gifts/gift_pizza.webp",!0),n=s("gifts/gift_board.webp",!0),i=.079;t.add(Wu(Dn([[0,0],[.084,0],[.0865,.002],[.0865,.0075],[.085,.009],[0,.009]],kn({map:n,roughness:.5})),.0865,.97));let r=Wu(Dn([[i-.004,.0092],[i,.0125],[i-.001,.0175],[i-.006,.0205],[i-.012,.0188],[i-.016,.0152],[i-.022,.0142],[i*.4,.0146],[0,.0146]],kn({map:e,bumpMap:e,bumpScale:2.2,roughness:.42}),72),i,.965),a=r.geometry.attributes.position;for(let o=0;o<a.count;o+=1){let l=Math.atan2(a.getZ(o),a.getX(o)),c=Math.hypot(a.getX(o),a.getZ(o))/i,h=Math.sin(l*5+1)*.4+Math.sin(l*9)*.35+Math.sin(l*14+2)*.25;a.setY(o,a.getY(o)+(c>.7?h*.0013:Math.sin(a.getX(o)*190)*Math.cos(a.getZ(o)*170)*6e-4))}return r.geometry.computeVertexNormals(),t.add(r),t},cake({cake:s}){let t=new ce,e=Dn([[0,.004],[.05,.004],[.052,0],[.056,.001],[.0855,.008],[.0865,.0092],[.085,.0102],[.057,.0058],[0,.0058]],kn({color:Ei(.84,.82,.78),roughness:.18}),64),n=s.clone();return n.scale.setScalar(.6),n.position.y=.0056,n.traverse(i=>{i.isMesh&&(i.castShadow=i.receiveShadow=!0)}),t.add(e,n),t},diamond(){let s=new ce,t=16,e=.026,n=(g,m,y,S=t)=>{let b=y/S*Math.PI*2;return[g*Math.cos(b),m,g*Math.sin(b)]},i=[],r=g=>n(.55*e,.0125,g,8),a=g=>n(.79*e,.0078,g+.5,8),o=g=>n(e,.001,g),l=g=>n(e,-5e-4,g),c=[0,-.0235,0],h=g=>n(.36*e,-.0155,g,8);for(let g=0;g<8;g+=1){i.push([0,.0125,0],r(g+1),r(g),r(g),r(g+1),a(g),r(g),a(g),a(g-1));for(let[m,y]of[[2*g,2*g+1],[2*g+1,2*g+2]])i.push(a(g),o(y),o(m),o(m),o(y),l(m),l(m),o(y),l(y));i.push(a(g-1),a(g),o(2*g)),i.push(h(g),l(2*g),l(2*g+1),h(g),l(2*g+1),h(g+1),h(g+1),l(2*g+1),l(2*g+2),c,h(g),h(g+1))}let u=new le().setAttribute("position",new Kt(i.flat(),3));u.computeVertexNormals();let d=kn({color:1119256,roughness:.02,envMapIntensity:1.6,flatShading:!0,side:Ie});d.onBeforeCompile=g=>{g.vertexShader=g.vertexShader.replace("#include <common>",`#include <common>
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
        #include <opaque_fragment>`)};let f=new Vt(u,d);f.position.y=.0405,f.castShadow=!0;let p=kn({color:Ei(.045,.012,.075),roughness:1}),x=kn({color:Ei(.83,.58,.24),metalness:1,roughness:.22});return s.add(f,Dn([[0,0],[.036,0],[.038,.002],[.038,.0045],[.0365,.006],[.034,.006]],x),Dn([[.0352,.0055],[.034,.013],[.028,.019],[.018,.0205],[.012,.0185],[0,.016]],p),Dn([[.0125,.0185],[.0155,.0265],[.0168,.0268],[.0142,.0185]],x)),s.userData.shine=f,s}},tv={coffee:.064,beer:.046,whisky:.04,pizza:.087,cake:.087,diamond:.039},Of={coffee:[.052,.03],beer:[.03,.065],whisky:[.04,.04],pizza:[.078,.022],cake:[.078,.02],diamond:[.03,.02]},ev={p1:[[.2,-.45],[.43,-.29],[.23,-.17]],p2:[[.24,-.44],[.32,-.29],[.21,-.17]],p3:[[.25,-.42],[.4,-.34],[.28,-.22]],p4:[[.22,-.45],[.42,-.31],[.51,-.17]],p5:[[.24,-.44],[.36,-.32],[.25,-.18]],you:[[.19,-.36],[.31,-.24],[.34,-.44]]},Fc=class{constructor(t,e){this.scene=t,this.sources=e,this.made={},this.all=[]}make(t){var i;let e=(i=this.made)[t]||(i[t]=Qy[t](this.sources)),n=e.clone();return n.userData={key:t,round:tv[t],shine:e.userData.shine&&n.children[0]},n}place(t){let e=this.all.filter(n=>n.userData.who===t);if(e.length>=3){let n=e[0];return this.remove(n),n.userData.spot}return[0,1,2].find(n=>!e.some(i=>i.userData.spot===n))}add(t,e){let n=this.place(e),i=this.make(t);return Object.assign(i.userData,{who:e,spot:n,to:ev[e][n]}),this.all.push(i),this.scene.add(i),i}remove(t){this.all=this.all.filter(e=>e!==t),t.userData.gone=!0,be(.35,e=>{t.scale.setScalar(1-e*.999)},ie.in).then(()=>t.removeFromParent())}clear(t){for(let e of this.all.filter(n=>n.userData.who===t))this.remove(e)}tick(t){for(let e of this.all)e.userData.shine&&(e.userData.shine.rotation.y=t*.5)}way(t,e,n,i){let h=new Float32Array(3071),u=new Float32Array(3071).fill(1e9),d=new Int32Array(3071).fill(-1),f=new Uint8Array(3071);for(let S=0;S<37;S+=1)for(let b=0;b<83;b+=1){let E=-1.23+b*.03,M=-.54+S*.03,_=1+(Math.hypot(Math.max(0,Math.abs(E)-.6),M)>.49?6:0);for(let[v,R,A]of i){let P=Math.hypot(E-v,M-R)-A-n;P<.03&&(_+=P<0?14:2.5*(1-P/.03))}h[S*83+b]=_}let p=S=>Math.min(36,Math.max(0,Math.round((S.z- -.54)/.03)))*83+Math.min(82,Math.max(0,Math.round((S.x- -1.23)/.03))),x=p(t),g=p(e),m=[[0,x]];for(u[x]=0;m.length;){let S=0;for(let _=1;_<m.length;_+=1)m[_][0]<m[S][0]&&(S=_);let[,b]=m[S];if(m[S]=m[m.length-1],m.pop(),f[b])continue;if(f[b]=1,b===g)break;let E=b%83,M=(b-E)/83;for(let _=-1;_<=1;_+=1)for(let v=-1;v<=1;v+=1){let R=(M+_)*83+E+v;if(!v&&!_||E+v<0||E+v>=83||M+_<0||M+_>=37||f[R])continue;let A=u[b]+Math.hypot(v,_)*(h[b]+h[R])*.5;A<u[R]&&(u[R]=A,d[R]=b,m.push([A,R]))}}let y=[];for(let S=g;S>=0&&y.length<400;S=d[S])y.unshift(new L(-1.23+S%83*.03,Bt,-.54+Math.floor(S/83)*.03));y[0]=t.clone().setY(Bt),y.length<2&&y.push(e.clone()),y[y.length-1]=e.clone().setY(Bt);for(let S=0;S<12;S+=1)for(let b=1;b<y.length-1;b+=1)y[b].x=y[b].x*.5+(y[b-1].x+y[b+1].x)*.25,y[b].z=y[b].z*.5+(y[b-1].z+y[b+1].z)*.25;return new ni(y)}};var zt=(s,t,e)=>new L(s,t,e),Bf={you:{stack:[-.2,-.43],bet:[-.14,-.28],cards:[[.067,-.385],[.02,-.388]],show:[.02,-.27]},other:{stack:[-.195,-.44],bet:[-.135,-.28],cards:[[.09,-.39],[.043,-.393]],show:[.14,-.3]}},Vr=["p1","p2","p3","p4","p5"],gn=["you",...Vr],we=s=>Bf[s]||Bf.other,Xe=[0,-.458],si={x:-.142,step:.071,z:.045},Nn=[.17,-.165],ao={curl:[24,24,27,32],thumb:6,spread:.6,pace:22},Oc={curl:[38,40,45,52],thumb:34,spread:.25,pace:22},zf={curl:[40,46,54,60],thumb:34,spread:0},Hr={curl:[10,12,14,18],thumb:0,spread:.12},Gr=class{constructor({scene:t,chips:e,materials:n,people:i,camera:r,sound:a,gifts:o,seats:l={},chairs:c={}}){Object.assign(this,{scene:t,chips:e,materials:n,people:i,cam:r,sound:a,gifts:o,seats:l,chairs:c}),this.hole=Object.fromEntries(gn.map(h=>[h,[]])),this.frames=Object.fromEntries([...gn,"dealer"].map(h=>{let u=new Ge,d=l[h];return d?(u.position.set(d.x+Math.sin(d.yaw),0,d.z+Math.cos(d.yaw)),u.rotation.y=d.yaw):(i[h].root.updateWorldMatrix(!0,!1),u.applyMatrix4(i[h].root.matrixWorld)),u.updateMatrixWorld(!0),[h,u]})),this.cast=Object.fromEntries(Vr.filter(h=>i[h]).map(h=>[i[h].guest,i[h]])),this.board=[],this.shown=new Set,this.shine=null,this.actor=null,this.pool=[],this.moves=0,this.recorded=!0,this.time=0,this.quick=1,this.until=Object.fromEntries([...Vr,"dealer"].map(h=>[h,0]));for(let h of gn){let u=this.at(h,...we(h).stack),d=this.at(h,...we(h).bet),f=h==="you"?-1:1;e.pile("stack-"+h,u.x,u.z,f),e.pile("bet-"+h,d.x,d.z,f),e.set("stack-"+h,500)}e.pile("pot",...Nn),this.deckAt=this.at("dealer",...Xe),this.deckYaw=i.dealer.yawOfSeat()+.1,i.dealer.floor=(h,u)=>Bt+.0185*Math.min(1,Math.max(0,Math.min((.041-Math.abs(h-this.deckAt.x))/.013,(.054-Math.abs(u-this.deckAt.z))/.013)));for(let h=0;h<11;h+=1){let u=this.card();u.position.copy(this.deckAt).setY(Bt+h*.0015),u.rotation.set(0,this.deckYaw,Math.PI)}}at(t,e,n,i=Bt){return this.frames[t].localToWorld(zt(e,i,n)).setY(i)}seat(t,e){return this.frames[t].worldToLocal(e.clone())}get live(){return this.quick>1}get others(){return Vr.filter(t=>this.people[t])}card(t){let e=this.pool.pop()||new Ic(this.materials);return t&&e.set(t),e.bend(0),e.visible=!0,this.scene.add(e),e}recycle(t){t.visible=!1,this.scene.remove(t),this.pool.push(t)}watch(t,e,n=1.6){this.people[t]&&(this.people[t].look.copy(this.seat(t,e)),this.until[t]=this.time+n)}eyes(t){if(t==="you")return this.cam.position().clone();let e=this.people[t],n=zt(0,0,0);return e?(e.bones.head.getWorldPosition(n),n.add(zt(0,.1,.05))):this.at(t,0,-.95,1.2)}tick(t){this.time=t;let{dealer:e}=this.people;Vr.forEach((n,i)=>{if(!this.people[n]||t<this.until[n])return;let r=Math.sin(t*(.23+i*.031)+i*2.1),a=this.actor&&this.actor!==n&&r>-.35?this.actor:null;this.people[n].look.copy(this.seat(n,a?this.eyes(a):r<-.7?zt(0,Bt,0):this.cam.position()))}),t>this.until.dealer&&e.look.copy(this.seat("dealer",this.actor&&this.actor!=="you"&&Math.sin(t*.31)>-.3?this.eyes(this.actor):this.cam.position())),this.chips.draw(),this.sound.moving("you",this.people.you.speed),this.sound.moving("bot",Math.max(e.speed,...this.others.map(n=>this.people[n].speed)))}say(t){let e=this.sound.voice("dealer_"+t,.12,-.5);e&&(this.people.dealer.talkUntil=this.time+e)}async slide(t,e,n,{flip:i=null,lift:r=.012,yaw:a=null,curve:o=ie.io}={}){let l=t.position.clone(),c=t.rotation.y,h=t.rotation.z,u=a===null?c:a,d=i===null?h:i;await be(n,f=>{t.position.lerpVectors(l,e,f),t.position.y+=Math.sin(f*Math.PI)*(h===d?r:Math.max(r,.045)),t.rotation.y=c+(u-c)*f,t.rotation.z=h+(d-h)*f},o)}take(t,e,n,i){let r=this.chips.piles.get(t),a="move-"+(this.moves+=1),o=this.chips.pile(a,n,i,r.flip);return this.chips.set(t,r.amount-e),this.chips.set(a,e),o.at.y=Bt,{id:a,m:o}}join(t,e,n){this.chips.drop(t),this.chips.set(e,this.chips.piles.get(e).amount+n)}async glide({id:t,m:e},n,i,r){let a=e.at.clone(),o=this.chips.piles.get(n).at;await be(r,l=>{e.at.lerpVectors(a,o,l),this.chips.dirty=!0},l=>1-(1-l)**2.2),this.join(t,n,i)}async chipsTo(t,e,n,i){if(n<=0)return;let r=this.chips.piles.get(t).at;await this.glide(this.take(t,n,r.x,r.z),e,n,i)}async carry(t,e,n,i,r,{side:a="R",seconds:o=.6,into:l=null,slide:c=0,haste:h=1}={}){let u=this.people[t],d=this.at(t,...i),f=a==="L"?-1:1;await u.hand(a,this.over(u,a,i[0],i[1],.858,ao),.42*h,.045),await u.settle(a,.012);let p=this.take(e,n,d.x,d.z);u.hold(a,this.chips.feel(p.id)),await u.hand(a,this.over(u,a,i[0],i[1],.824,Oc),.17,0),await u.settle(a),this.sound.play(["chips_bet_1","chips_bet_2"],d.x,d.z,.3);let x=u.inHand(a,p.m.at),g=!0,m=()=>{if(!g)return;let S=u.fromHand(a,x);p.m.at.set(S.x,Bt,S.z),this.chips.dirty=!0};m.side=a,u.carrying=m,await u.hand(a,this.over(u,a,r[0],r[1],.824,Oc),o,0),c||await Rt(.1),g=!1,u.carrying=null,u.letGo(a);let y=c?[r[0],r[1]]:[r[0]-.012*f,r[1]-.02];if(u.hand(a,this.over(u,a,y[0],y[1],.862,ao),.2,.012).then(S=>S&&u.goHome(a,.55)),c)await this.glide(p,l,n,c);else{let S=this.chips.piles.get(l).at,b=p.m.at.clone();await be(.12,E=>{p.m.at.lerpVectors(b,S,E),this.chips.dirty=!0}),this.join(p.id,l,n)}}over(t,e,n,i,r,a){let o=e==="L"?-1:1;return{at:zt(n-.021*o,r,i-t.grip),aim:zt(n-.013*o,r-.024,i),roll:-4*o,...a}}async push(t,e,n){let{stack:i,bet:r}=we(t),a=this.at(t,...r),o=this.chips.piles.get("stack-"+t).amount;if(await this.people[t].ready(...e>=o?["R","L"]:["R"]),Rt((n?1.1:.95)/this.quick).then(()=>this.sound.play(n?"chips_allin":["chips_bet_1","chips_bet_2"],a.x,a.z,n?.95:.7)),this.recorded){let l=e>=o;await this.pushFilm(t,"stack-"+t,e,l?i:[i[0],i[1]+.055],r,{both:l,into:"bet-"+t}),await Rt(.12);return}await this.carry(t,"stack-"+t,e,e>=o?i:[i[0],i[1]+.055],r,{seconds:n?.72:.55,into:"bet-"+t}),await Rt(.12)}async pushFilm(t,e,n,i,r,{both:a=!1,into:o,slide:l=0,rate:c=(.94+Math.random()*.14)*this.quick}={}){let h=this.people[t],u=a?.05:0,d=[];await h.ready(...a?["R","L"]:["R"]);for(let[E,M]of a?[["R",-1],["L",1]]:[["R",-1]])d.push(h.film(E,"push",[{f:13,to:[i[0]+u*M,i[1]]},{f:26,to:[r[0]+u*M,r[1]]}],{from:1,till:34,rate:c,blend:.4}));this.ground(h,[e]);let f=d[0];f.done.then(E=>E&&this.ground(h,[]));for(let[E,M]of(a?["R","L"]:["R"]).entries())d[E].done.then(_=>_&&h.goHome(M,.6));await Rt(f.until(12.5));let p=this.at(t,...i),x=this.chips.piles.get(e).amount,g=this.take(e,n,p.x,p.z),m=f.now().grip;this.ground(h,n<x?[e,g.id]:[g.id]),this.sound.play(["chips_bet_1","chips_bet_2"],p.x,p.z,.3);let y=()=>{let E=f.now().grip;g.m.at.copy(this.at(t,i[0]+E.x-m.x,i[1]+E.z-m.z)),this.chips.dirty=!0};if(y.side="R",h.carrying=y,await Rt(f.until(l?23:26)),h.carrying===y&&(h.carrying=null),l){await this.glide(g,o,n,l);return}let S=this.chips.piles.get(o).at,b=g.m.at.clone();await be(.14,E=>{g.m.at.lerpVectors(b,S,E),this.chips.dirty=!0},ie.out),this.join(g.id,o,n)}ground(t,e){let n=t.flat||(t.flat=t.floor),i=e.map(r=>this.chips.feel(r));t.floor=i.length?(r,a)=>{let o=n(r,a);for(let l of i)for(let c of l.columns)o=Math.max(o,Bt+c.h*Math.min(1,Math.max(0,(c.r+.007-Math.hypot(r-l.at.x-c.x,a-l.at.z-c.z))/.013)));return o}:n}async rakeFilm(t,e,n,i,r,a,o=["R","L"]){let l=this.people[t];await l.ready(...o);let c=o.map(y=>l.film(y,"rake",[{f:7,to:i},{f:26,to:r},{f:47,to:[r[0]+(y==="R"?-.05:.05),r[1]-.03]}],{from:1,till:27,rate:(y==="R"?.95:.93)*this.quick,blend:.45})),h=c[0];if(c.forEach((y,S)=>{y.run(38,3.2),y.run(45,1.1),y.done.then(b=>b&&l.goHome(o[S],.6))}),await Rt(h.until(7.5)),!e)return;let u=this.take(e,n,0,0),d=h.now().grip,f=this.chips.piles.get(e).at.clone(),p=this.seat(t,f),x=()=>{let y=h.now().grip;u.m.at.copy(this.at(t,p.x+y.x-d.x,p.z+y.z-d.z)),this.chips.dirty=!0};x(),x.side="R",l.carrying=x,await Rt(h.until(26)),l.carrying===x&&(l.carrying=null);let g=this.chips.piles.get(a).at,m=u.m.at.clone();await be(.2,y=>{u.m.at.lerpVectors(m,g,y),this.chips.dirty=!0},ie.out),this.join(u.id,a,n),this.live||await h.done}async gather(){let t=gn.filter(r=>this.chips.piles.get("bet-"+r).amount>0);if(!t.length)return;let e=zt(Nn[0],Bt,Nn[1]),n=this.people.dealer;this.watch("dealer",e,2),await Promise.all(t.map((r,a)=>Rt(a*.09).then(()=>this.people[r].ready("R")).then(()=>{let o=we(r).bet,l=this.seat(r,e),c=l.x-o[0],h=l.z-o[1],u=Math.hypot(c,h)||1,d=Math.min(.075,u*.4);return Rt(.75).then(()=>this.sound.play(["chips_pot_1","chips_pot_2"],Nn[0],Nn[1],.4,.2)),this.recorded?this.pushFilm(r,"bet-"+r,this.chips.piles.get("bet-"+r).amount,o,[o[0]+c/u*d,o[1]+h/u*d],{into:"pot",slide:.5,rate:1.15}):this.carry(r,"bet-"+r,this.chips.piles.get("bet-"+r).amount,o,[o[0]+c/u*d,o[1]+h/u*d],{seconds:.3,into:"pot",slide:.5,haste:.9})})));let i=this.seat("dealer",e);if(this.recorded){this.ground(n,["pot"]);let r=n.film("R","push",[{f:13,to:[i.x,i.z-.012]},{f:26,to:[i.x,i.z+.004]}],{from:1,till:32,rate:1.2,blend:.4});r.done.then(a=>{a&&(this.ground(n,[]),n.goHome("R",.55))}),await r.done;return}await n.hand("R",this.over(n,"R",i.x,i.z,.858,ao),.4,.045),n.hold("R",this.chips.feel("pot")),await n.hand("R",this.over(n,"R",i.x,i.z,.838,Oc),.2,0),await Rt(.12),n.letGo("R"),n.hand("R",this.over(n,"R",i.x,i.z-.02,.87,ao),.2,.01).then(r=>r&&n.goHome("R",.5))}async lift(t,{rate:e=1,top:n=72,till:i=40,unless:r=null}={}){let a=this.people[t],o=this.hole[t],l=we(t).cards,c=[l[1][0]-.026,l[1][1]-.012];if(await a.ready("R"),r?.())return null;let h=a.film("R","peek",[{f:14,to:c},{f:40,to:[c[0]-.012,c[1]+.012]}],{from:1,till:i,rate:e,blend:.4,stay:!0});if(await Rt(h.until(17)),r&&(h.over||this.hole[t]!==o))return h.stay=!1,h.done.then(m=>m&&a.goHome("R",.5)),null;let u=h.now().grip,d=zt(1,0,0).applyQuaternion(a.root.getWorldQuaternion(new ve)),f=new ve,p=o.map(m=>({at:m.position.clone(),turn:m.quaternion.clone(),off:m.position.clone().sub(this.at(t,u.x,u.z)).setY(0)})),x={film:h,angle:null},g=()=>{if(this.hole[t]!==o)return;let m=a.films.R;m&&(x.film=m);let y=x.film.now().grip,S=Math.min(1,Math.max(0,(x.film.frame-17)/19)),b=x.angle===null?n*S*S*(3-2*S):x.angle,E=this.at(t,y.x,y.z);f.setFromAxisAngle(d,b*Math.PI/180);let M=.0445*Math.sin(b*Math.PI/180);p.forEach((_,v)=>{let R=_.off.clone().applyQuaternion(f);o[v].position.set(E.x+R.x,Math.max(_.at.y+M,_.at.y+(y.y-u.y)*.85+R.y),E.z+R.z),o[v].quaternion.copy(f).multiply(_.turn)})};return g.side="R",a.carrying=g,x.drop=m=>{a.carrying===g&&(a.carrying=null),m&&this.hole[t]===o&&p.forEach((y,S)=>{o[S].position.copy(y.at),o[S].quaternion.copy(y.turn)})},x}async peekFilm(t,e){let n=t==="you",i=this.people[t],r=we(t).cards,a=this.at(t,...r[0]);n||(this.watch(t,a,e+2.4),i.leanTo(.05,.5));let o=await this.lift(t,{rate:(n?1.25:1+Math.random()*.2)*this.quick,top:n?112:80,unless:()=>this.moving?.has(t)});if(!o){n||i.leanTo(0,.5);return}let l=o.film;this.sound.flex(a.x,a.z),l.run(37.5,.12+2.5/24/Math.max(.6,e));let c=l.run(14,1.5*this.quick);l.run(4,1.2),await c,o.drop(!0),this.sound.snap(a.x,a.z),l.stay=!1,n||i.leanTo(0,.5),l.done.then(h=>h&&i.goHome("R",.55)),await Rt(.2)}async peek(t,e=1.5){if(this.recorded){await this.peekFilm(t,e);return}let n=this.people[t],i=this.hole[t],r=we(t).cards[0][0]-.0235,a=this.at(t,r,-.4),o={curl:[26,32,44,52],thumb:8,spread:.1},l=n.root,c=[n.hand("L",{at:zt(r+.116,.797,-.527),aim:zt(r+.08,.774,-.4),roll:4,...o},.45),n.hand("R",{at:zt(r-.116,.797,-.527),aim:zt(r-.08,.774,-.4),roll:-4,...o},.45)],h=0,u=f=>({tips:(p,x,g,m)=>p>2?null:l.localToWorld(p?zt(r+f*(p===1?.044:.058),Bt+.0016+m,-.372-(p===1?0:.012)):zt(r+f*.05,Bt+.002+m*.4+h*.011,-.4345+h*.012))});Rt(.28).then(()=>{n.hold("L",u(1)),n.hold("R",u(-1))}),t!=="you"&&(this.watch(t,a,e+1),n.leanTo(.07,.4)),await Promise.all(c),await Rt(.08),this.sound.flex(a.x,a.z);let d=t==="you"?1:.62;await be(.42,f=>{h=f*d,i.forEach((p,x)=>p.bend(d*f*(x?.95:1)))}),await Rt(e),await be(.22,f=>{h=d*(1-f),i.forEach(p=>p.bend(d*(1-f)))},ie.in),n.letGo("L"),n.letGo("R"),this.sound.snap(a.x,a.z),t!=="you"&&n.leanTo(0,.5),n.goHome("L",.5),n.goHome("R",.5)}onCard(t,e=0){return{tips:(n,i,r,a)=>{if(n===4)return null;let[o,l,c]=n?[(n-2)*.0165+e,.014-(n===3?.006:0),8e-4]:[-.037,-.016,0];return t.position.clone().addScaledVector(r,o).addScaledVector(i,l).setY(t.position.y+c+a)}}}async send(t,e,{step:n=.1,seconds:i=.14,slide:r=.34,yaw:a=null,flip:o=null,lift:l=.003,pace:c=34}={}){let h=this.people.dealer,u=zt(Xe[0],0,Xe[1]),d=this.seat("dealer",e).sub(u).setY(0),f=d.length()||1,p=Math.min(n,f*.7),x=zt(0,0,0),g=t.position.y;d.normalize(),h.hold("R",this.onCard(t));let m=h.held("R",zt(0,0,0)).setY(0),y=t.position.clone().setY(0).sub(m),S=!0,b=()=>{if(!S)return;h.held("R",x),t.position.x=x.x+y.x,t.position.z=x.z+y.z;let E=Math.hypot(t.position.x-this.deckAt.x,t.position.z-this.deckAt.z);t.position.y=Math.max(Bt+.0012,g-Math.max(0,E-.05)*.5)};return b.side="R",h.carrying=b,this.sound.play(["card_deal_1","card_deal_2"],this.deckAt.x,this.deckAt.z,.5),await h.hand("R",{...this.over(h,"R",u.x+d.x*p,u.z+d.z*p,.826,Hr),pace:c},i,n>.15?.02:0),S=!1,h.carrying=null,h.letGo("R"),h.hand("R",{...this.over(h,"R",Xe[0],Xe[1],.838,zf),pace:26},.15,.012),this.slide(t,e,r,{yaw:a,flip:o,lift:l})}async dealFilm(t,e,{go:n=.2,rate:i=1.6,slide:r=.4,yaw:a=null,flip:o=null,lift:l=.003,first:c=!1,from:h=c?20:22,more:u=[],lay:d=null,early:f=!1,till:p=40}={}){let x=this.people.dealer,g=this.seat("dealer",e),m=g.x-Xe[0],y=g.z-Xe[1],S=Math.hypot(m,y)||1,b=Math.min(n,S),E=Math.atan2(m,y)*.45,M=[Xe[0]-.016,Xe[1]+.012],_=[M[0]+m/S*b,M[1]+y/S*b],v=x.film("R","deal",[{f:24,to:M,high:.006},{f:32,to:_,yaw:E},{f:40,to:M,high:.006}],{from:h,till:p,rate:i,blend:c?.3:.12});await Rt(v.until(24.5)),this.sound.play(["card_deal_1","card_deal_2"],this.deckAt.x,this.deckAt.z,.5);let R=v.now().grip,A=t.position.clone(),P=t.rotation.y,F=zt(0,0,0),C=()=>{let G=v.now().grip,U=Math.min(1,Math.max(0,(v.frame-24.5)/7)),N=this.at("dealer",Xe[0]+G.x-R.x,Xe[1]+G.z-R.z),D=x.palms.R.digits[1];F.copy(D.pts[2]).applyMatrix4(x.palms.R.root.matrixWorld),t.position.set(N.x,A.y+(Math.max(Bt+.0012,F.y-D.r-.001)-A.y)*Math.min(1,U*3),N.z),t.rotation.y=P+E*U,u.forEach((k,Y)=>{k.position.copy(t.position).setY(t.position.y+(Y+1)*8e-4),k.rotation.copy(t.rotation)})};C.side="R",x.carrying=C,await Rt(v.until(31.6)),x.carrying===C&&(x.carrying=null);let V=d?d():this.slide(t,e,r,{yaw:a,flip:o,lift:l,curve:ie.out});await(f?V:v.done)}holdDeck(){let t=this.people.dealer;return Promise.all([t.hand("L",{at:zt(Xe[0]+.108,.794,Xe[1]-.105),aim:zt(Xe[0]+.03,.772,Xe[1]+.015),roll:14,curl:[24,28,34,40],thumb:16,spread:.1},.42),this.recorded?null:t.hand("R",this.over(t,"R",Xe[0],Xe[1],.838,zf),.42)])}rest(){let t=this.people.dealer;t.goHome("L",.55),t.goHome("R",.55)}fromDeck(t){let e=this.card(t);return e.position.copy(this.deckAt).setY(Bt+.017),e.rotation.set(0,this.deckYaw,Math.PI),e}async deal(t,e){await this.holdDeck();for(let n=0;n<2;n+=1)for(let i of e){let r=we(i).cards[n],a=this.at(i,r[0],r[1],Bt+n*7e-4),o=this.fromDeck(i==="you"?t[n]:"AS");this.hole[i].push(o),this.watch("dealer",a,.5);let l=i==="you"?0:Math.PI+this.people[i].yawOfSeat(),c={yaw:Math.atan2(Math.sin(l-this.deckYaw),Math.cos(l-this.deckYaw))+this.deckYaw+(n?-.07:.06)};this.recorded?await this.dealFilm(o,a,{...c,go:.17,first:!n&&i===e[0]}):(this.send(o,a,c),await Rt(.29))}await Rt(.3),this.rest()}async street(t,e){let n=this.people.dealer;await this.gather(),this.say(e.toLowerCase()),await this.holdDeck();for(let i of t){let r=zt(si.x+this.board.length*si.step,Bt,si.z),a=this.fromDeck(i);this.board.push(a),this.watch("dealer",r,.9);for(let o of this.others)this.watch(o,r,1+Math.random()*.8);Rt(.62).then(()=>this.sound.play(["card_board_1","card_board_2"],r.x,r.z,.7)),this.recorded?await this.dealFilm(a,r,{go:.3,rate:1.05,slide:.4,flip:0,lift:.03,yaw:(Math.random()-.5)*.03,first:i===t[0]}):await this.send(a,r,{step:.24,seconds:.36,slide:.36,flip:0,lift:.03,yaw:(Math.random()-.5)*.03,pace:22}),await Rt(.2)}this.rest(),await Rt(.2)}async clear({lead:t=.35,gap:e=.025,seconds:n=.45}={}){let i=[...this.board,...gn.flatMap(o=>this.hole[o])];if(this.hole=Object.fromEntries(gn.map(o=>[o,[]])),this.board=[],!i.length)return;let r=this.people.dealer,a=this.seat("dealer",zt(-.02,Bt,0));this.recorded?this.rakeFilm("dealer",null,0,[a.x*.85,-.3],[Xe[0]-.03,Xe[1]+.02],null,["R"]):r.hand("R",{at:zt(a.x-.1,.81,-.36),aim:zt(a.x-.16,.772,-.2),roll:-8,...Hr},.5,.04).then(()=>r.hand("R",this.over(r,"R",Xe[0]-.02,Xe[1],.806,Oc),.55,.01)).then(o=>o&&r.goHome("R",.5)),this.sound.play("card_shuffle",this.deckAt.x,this.deckAt.z,.5,.75),await Rt(t),await Promise.all(i.map((o,l)=>Rt(l*e).then(()=>this.slide(o,this.deckAt.clone().setY(Bt+.017),n,{flip:Math.PI,yaw:this.deckYaw})).then(()=>this.recycle(o))))}async show(t,e){let n=this.people[t],i=this.hole[t],r=we(t).cards[0][0]-.0235,a=this.at(t,...we(t).show);if(this.recorded){i.forEach((p,x)=>p.set(e[x]));let o=await this.lift(t,{rate:1.5*this.quick,top:80,till:34});await Rt(o.film.until(33.5));let l=o.film.now().grip,c=we(t).show,h=o.angle=80*.97,u=n.film("R","deal",[{f:28,to:[l.x,l.z],high:.05},{f:33,to:[c[0]-.05,c[1]-.02]},{f:40,to:[c[0]-.09,c[1]-.08]}],{from:28,till:38,rate:.62,blend:.2}),d=u.until(32.5);this.sound.play(["card_board_1","card_board_2"],a.x,a.z,.8,d),await be(d,p=>{o.angle=h+(180-h)*p},ie.line),o.drop(),u.done.then(p=>p&&n.goHome("R",.55));let f=new ve;await Promise.all(i.map((p,x)=>{let g=p.position.clone(),m=zt(a.x+(x?.036:-.036),Bt,a.z),y=p.quaternion.clone();return be(.3,S=>{p.position.lerpVectors(g,m,S),p.quaternion.copy(y).slerp(f,S)},ie.out).then(()=>p.rotation.set(0,0,0))}));return}await n.hand("R",{at:zt(r-.045,.8,-.535),aim:zt(r,.765,-.385),roll:-6,...Hr},.32),i.forEach((o,l)=>o.set(e[l])),this.sound.play(["card_board_1","card_board_2"],a.x,a.z,.8,.28),n.hand("R",{at:zt(-.045,.804,-.44),aim:zt(0,.768,-.29),...Hr},.42,.035).then(o=>o&&n.goHome("R",.55)),await Promise.all(i.map((o,l)=>this.slide(o,zt(a.x+(l?.036:-.036),Bt,a.z),.46,{flip:0,yaw:0})))}open(){return[...this.board,...gn.flatMap(t=>this.shown.has(t)?this.hole[t]:[])]}goodbye(){this.actor=null,this.left=!0,this.shine?.best([]),this.people.you.place.visible=!1,this.cam.shot("odejscie");let{dealer:t}=this.people;t.mood={smile:1,frown:0,browUp:.2},this.others.forEach((e,n)=>{this.watch(e,zt(0,1.7,1.75),9),Rt(.7+n*.45).then(()=>{let i=this.people[e];i&&Gu(i,n%2?"thanks":"hello",!1,{clap:()=>{},tap:()=>{}}).catch(()=>{})})}),this.watch("dealer",zt(0,1.7,1.75),9)}celebrate(t){if(!this.shine||!t)return;let e=this.at(t.who,...we(t.who).bet);t.who==="you"&&e.set(0,e.y,e.z*.6),this.shine.burst(e,t.who==="you"?1:.4)}sync(t){if(t.stacks)for(let e of gn)this.chips.set("stack-"+e,t.stacks[e])}async play(t){switch(t.type){case"seats":this.seated(t.seated),this.sync(t);break;case"leave":await this.leave(t);break;case"join":await this.arrive(t);break;case"hand":{this.actor=null,this.folded=new Set,this.shown.clear(),this.shine?.winning(null);for(let e of this.others)this.people[e].mood={smile:0,frown:0,browUp:0};this.cam.shot("gracz"),this.say(t.handNo===1?"welcome":"next_hand"),await this.clear();for(let e of[...gn.map(n=>"bet-"+n),"pot"])this.chips.set(e,0);this.sync(t);break}case"rebuy":this.chips.set("stack-"+t.who,t.stacks[t.who]);break;case"blind":{let e=this.at(t.who,...we(t.who).bet);this.sound.play(["chips_bet_1","chips_bet_2"],e.x,e.z,.45,.9),await this.push(t.who,t.amount,!1);break}case"deal":this.cam.shot("caly"),await this.deal(t.you,t.order),this.others.forEach(e=>{Rt(.2+Math.random()*2.4).then(()=>this.peek(e,.7+Math.random()*.8))}),await this.look();break;case"turn":this.actor=t.who,this.cam.shot(this.shotOf(t.who));break;case"think":{let e=Math.random(),n=this.people[t.who];n.mood={smile:0,frown:e<.5?.45:0,browUp:e>=.5?.4:0},this.watch(t.who,e<.4&&this.board.length?zt(0,Bt,si.z):e<.75?this.at(t.who,...we(t.who).stack):this.cam.position(),t.ms/1e3),this.watch("dealer",this.eyes(t.who),t.ms/1e3+.6),await Rt(t.ms/1e3);break}case"action":await this.action(t);break;case"refund":await this.chipsTo(this.chips.piles.get("bet-"+t.who).amount>=t.amount?"bet-"+t.who:"pot","stack-"+t.who,t.amount,.45);break;case"street":this.actor=null,this.cam.shot("stol"),await this.street(t.cards,t.street||"FLOP");break;case"showdown":this.actor=null,this.cam.shot("caly"),await this.gather(),await Promise.all(Object.keys(t.hands).map((e,n)=>Rt(n*.3).then(()=>this.show(e,t.hands[e])).then(()=>{this.shown.add(e),t.shown?.(e)}))),this.best=t.best||null,await Rt(1.4);break;case"award":this.shown.size&&this.best&&this.shine?.winning([...new Set(t.winners.flatMap(e=>this.best[e]?.cards||[]))]),await this.award(t);break;default:break}}react(t,e){let n=this.people[t];if(!n)return Promise.resolve();let i=this.at(t,0,-.45),r=this.eyes(t);t!=="you"&&this.watch(t,this.actor&&this.actor!==t&&Math.random()<.4?this.eyes(this.actor):this.cam.position(),2.2);for(let a of this.others)a!==t&&this.time>=this.until[a]&&Math.random()<.7&&this.watch(a,r,1.2+Math.random());return Gu(n,e,t==="you",{clap:()=>this.sound.clap(i.x,i.z),tap:()=>this.sound.burst(900,1.4,.035,.1,i.x,i.z,.001)})}things(t){let e=[...this.board,...gn.flatMap(i=>this.hole[i])].map(i=>[i.position.x,i.position.z,.05]),n=[...this.chips.piles.values()].filter(i=>i.amount>0).map(i=>[i.at.x,i.at.z,.05]);return[...e,...n,...this.gifts.all.filter(i=>i!==t).map(i=>[i.position.x,i.position.z,i.userData.round]),[this.deckAt.x,this.deckAt.z,.06],[.315,-.53,.13]]}async purse(t,e,n,i){let r="stack-"+e,[a,o]=we(e).stack,l="move-"+(this.moves+=1),c=.072,h=.034,u=(y,S,b)=>{let E=zt(a-c,Bt+h+S,y-.085);return{R:{at:E,aim:E.clone().add(zt(.05,-.006,.125)),roll:-66,tip:0,curl:b?[20,22,26,31]:[35,38,42,47],thumb:b?8:24,spread:.15,pace:20}}},d=new Rn(t,["R"]),f=t.palms.R.group.position,p=this.at(e,a,o),x=null,g=()=>{if(!x)return;let y=this.at(e,f.x+c,f.z+.085);x.at.set(y.x,Math.max(f.z>-.85&&f.z<-.6?.812:f.z>=-.6?Bt:0,f.y-h),y.z),this.chips.dirty=!0};i&&(x=this.chips.pile(l,p.x,p.z),this.chips.set(l,n),g(),t.keep=g);let m=await d.to(u(o,.05,!i),i?.6:.45,.04)&&await d.to(u(o,0,!i),.2,0);if(m&&await t.settle("R",.008),this.sound.play(["chips_bet_1","chips_bet_2"],p.x,p.z,.6),i){t.keep=null;let y=x.at.clone();await be(.12,S=>{x.at.lerpVectors(y,p,S),this.chips.dirty=!0}),this.join(l,r,n),m&&d.on&&await d.to(u(o,.03,!0),.16,0),d.home(.6);return}m&&(m=await d.to(u(o,0,!1),.16,0)),x=this.chips.pile(l,p.x,p.z),this.chips.set(l,n),this.chips.set(r,0),x.at.y=Bt,m&&(t.keep=g,await d.to(u(o-.1,.05,!1),.35,.02),d.home(.7),await Rt(1)),t.keep=null,this.chips.drop(l)}seated(t){for(let e of Object.values(this.cast))e.walker.place.visible=!1;for(let e of Vr){let n=this.people[e]=t[e]?this.cast[t[e]]:null;this.chairs[e]?.put(n?0:.14,n?0:.22),n&&n.walker.sit(this.seats[e]),this.chips.set("stack-"+e,n?500:0)}}async leave({who:t,amount:e,up:n}){let i=this.people[t],r=i.walker,a=this.seats[t],o=this.chairs[t];this.live||(this.actor=null,this.cam.shot(t)),await Rt(.4);for(let c=0;c<4&&(i.films.R||i.films.L||i.carrying||!i.resting("R")||!i.resting("L"));c+=.2)await Rt(.2);this.watch("dealer",this.eyes(t),3);for(let c of this.others)c!==t&&this.watch(c,this.eyes(t),2+Math.random()*1.5);this.until[t]=this.time+9,i.look.set(0,1.1,.9),i.mood={smile:e>500?1.4:e?.5:0,frown:e?0:.6,browUp:0},e>0&&(i.look.set(-.2,.75,-.4),await this.purse(i,t,e,!1)),this.gifts.clear(t),this.people[t]=null,n&&n(),this.chips.set("stack-"+t,0),this.sound.chair?.(a.x,a.z),await r.rise(a,o);let l=r.way(t,a).getLength();i.away=r.walk(t,a,0,l,{step:(c,h)=>this.sound.step?.(c,h)}).then(()=>{r.free(!1),r.place.visible=!1,i.away=null,this.gone?.(i.guest)}),Rt(1.7).then(()=>{this.people[t]||o.move(.14,.22,.9)}),await Rt(1.3)}async arrive({who:t,guest:e,amount:n}){let i=this.cast[e],r=i.walker,a=this.seats[t],o=this.chairs[t];this.live||(this.actor=null),i.away&&await i.away,this.live||this.cam.shot(t);for(let h of["L","R"])i.hands[h].token={};i.keep=null,i.carrying=null,i.mood={smile:1,frown:0,browUp:.3};let l=Math.min(2.7,r.way(t,a).getLength());Rt(1).then(()=>o.move(.36,0,.8));let c=r.walk(t,a,l,0,{speed:1.12*this.quick,eyes:this.eyes("dealer"),step:(h,u)=>this.sound.step?.(h,u)});r.place.visible=!0,this.watch("dealer",this.at(t,0,-.95,1.5),3);for(let h of this.others)this.watch(h,this.at(t,0,-.95,1.5),2.2+Math.random());await c,this.sound.chair?.(a.x,a.z),await r.rise(a,o,!0),this.people[t]=i,this.until[t]=0,n>0&&await this.purse(i,t,n,!0)}async give(t,e,n){let i=this.people[t],r=this.people[e],a=()=>this.people[t]===i&&this.people[e]===r&&!this.going?.[t]&&!this.going?.[e],o=()=>a()&&!i.keep&&!i.films.R&&!i.carrying&&i.resting("R");if(!i||!r)return;for(let v=0;v<6&&a()&&!o();v+=.25)await Rt(.25);if(!a())return;let l=t==="you"||e==="you",c=this.cam.name(),h=this.gifts.add(n,e),u=this.at(e,...h.userData.to),[d,f]=Of[n],p=this.people[e].yawOfSeat()+Math.PI;l&&c!=="karty"&&!(this.live&&this.actor==="you")&&this.cam.shot("caly"),h.rotation.y=i.yawOfSeat(),h.visible=!1;let x=f<.03,g=(v,R)=>{let A=zt(-.06-d-(x?.012:.02),Bt+f+R,v-.085);return{R:{at:A,aim:A.clone().add(zt(.035,x?-.012:-.004,.13)),roll:x?-28:-78,tip:0,curl:x?[16,18,22,26]:[34,37,41,46],thumb:x?30:24,spread:.15,pace:20}}};if(o()){let v=new Rn(i,["R"]),R=i.palms.R.group.position,A=zt(0,0,0);t==="you"&&(i.upright=!1);let P=i.keep=()=>{A.set(R.x+d+(x?.012:.02)+.008,0,R.z+.085),h.position.copy(this.at(t,A.x,A.z,Math.max(A.z>-.76&&A.z<-.56?.815:A.z>=-.56?Bt:0,R.y-f))),h.visible=!0};await v.to(g(-.42,.05),.5,.05)&&await v.to(g(-.42,0),.22,0)&&await i.settle("R",.008).then(()=>v.on)&&(this.sound.touch(n,h.position.x,h.position.z,.7),await v.hold(.1),v.on&&await v.to(g(-.33,0),.24,0,ie.in)),i.keep===P&&(i.keep=null),v.home(.6)}let m=this.seat(t,h.position);if(!h.visible||m.z<-.52){let v=h.visible?h.position.clone():this.at(t,-.06,-.66,.82),R=this.at(t,-.06,-.45);h.visible=!0,await be(.35,A=>{h.position.lerpVectors(v,R,A),h.position.y=Math.max(h.position.y,A<.6?.815:Bt)})}let y=h.position.clone(),S=this.gifts.way(y,u,h.userData.round,this.things(h)),b=S.getLength(),E=.5+b*1.05,M=h.rotation.y,_=Math.atan2(Math.sin(p-M),Math.cos(p-M));this.watch(e,y,E*.6);for(let v of[...this.others,"dealer"])v!==e&&v!==t&&this.time>=this.until[v]&&Math.random()<.7&&this.watch(v,u,E+.6);t!=="you"&&this.watch(t,this.eyes(e),E+1.2),this.sound.slide(E,y.x,y.z),await be(E,v=>{h.userData.gone||(S.getPointAt(Math.min(1,v),h.position),h.position.y=Bt+Math.max(0,y.y-Bt)*Math.max(0,1-v*8),h.rotation.y=M+_*v)},v=>1-(1-v)**2.1),this.sound.touch(n,u.x,u.z,.35),e!=="you"&&(this.watch(e,this.eyes(t),2),this.people[e]&&(this.people[e].mood={smile:2,frown:0,browUp:n==="diamond"||n==="cake"?1.5:.5})),await Rt(l?.9:.2),l&&this.cam.name()==="caly"&&c!=="caly"&&c!=="karty"&&this.cam.shot(this.actor&&this.actor!=="you"?this.actor:"gracz")}shotOf(t){return t==="you"?"gracz":t}async look(t=1.9){this.peeking||!this.hole.you.length||(this.peeking=!0,this.cam.shot("karty"),await Rt(.25),await this.peek("you",t),this.peeking=!1,!(this.live&&this.cam.name()!=="karty")&&this.cam.shot(this.live&&this.actor&&this.people[this.actor]?this.shotOf(this.actor):"gracz"))}async action(t){let e=this.people[t.who],n=t.who==="you";if(n||(e.mood={smile:0,frown:0,browUp:0}),t.action==="CHECK"){await e.ready("R");let i={fist:1,curl:[68,72,75,76],thumb:36,roll:-10,spread:0},r=-.075,a=n?-.05:.005,o=this.at(t.who,r+.02,-.36),l={at:zt(r-.03,.832,-.485),aim:zt(r+a,.812,-.345),...i},c={at:zt(r-.03,.806,-.475),aim:zt(r+a,.748,-.345),...i};await e.hand("R",{...l,pace:20*this.quick},.36/this.quick,.03),await e.settle("R",.012);for(let h=0;h<2;h+=1)await e.hand("R",{...c,pace:40},.09,0,ie.in),await Rt(.03),this.sound.knock(o.x,o.z,h?.36:.46),await e.hand("R",{...l,pace:28},.15,0,ie.out);e.goHome("R",.45),await Rt(.15)}else if(t.action==="FOLD"&&this.recorded){this.folded.add(t.who);let i=this.hole[t.who],r=we(t.who).cards[1],a=[r[0]-.02,r[1]+.01],o=this.at(t.who,0,-.25);await e.ready("R");let l=e.film("R","deal",[{f:24,to:a,high:-.012},{f:32,to:[a[0]+.02,a[1]+.13]},{f:40,to:[a[0]-.05,a[1]-.03]}],{from:20,till:38,rate:1.05*this.quick,blend:.35});l.done.then(d=>d&&e.goHome("R",.5)),await Rt(l.until(24.5));let c=l.now().grip,h=i.map(d=>d.position.clone()),u=()=>{let d=l.now().grip,f=this.at(t.who,d.x,d.z).sub(this.at(t.who,c.x,c.z)),p=Math.sin(Math.min(1,Math.max(0,(l.frame-24.5)/6.5))*Math.PI)*.018;i.forEach((x,g)=>x.position.set(h[g].x+f.x,h[g].y+p,h[g].z+f.z))};u.side="R",e.carrying=u,this.sound.play("card_fold",o.x,o.z,.7,.2),await Rt(l.until(31)),e.carrying===u&&(e.carrying=null),await Promise.all(i.map((d,f)=>this.slide(d,zt(.4+f*.012+Math.random()*.03,Bt+f*6e-4+this.folded.size*.001,-.25+Math.random()*.03),.5/this.quick,{yaw:d.rotation.y+.5+f*.4,lift:.002,curve:ie.out}))),n||(e.mood={smile:0,frown:.5,browUp:0})}else if(t.action==="FOLD"){this.folded.add(t.who);let i=we(t.who).cards[0][0]-.0235,r=this.at(t.who,0,-.25),a=this.hole[t.who],o=we(t.who).cards[0],l=zt(0,0,0),c=e.desk.L;e.hand("L",{at:c.at.clone().add(zt(.035,0,0)),aim:c.aim.clone().add(zt(.045,0,0))},.35,.01).then(p=>p&&Rt(.7)).then(()=>e.goHome("L",.6)),await e.hand("R",this.over(e,"R",i,o[1],.83,Hr),.36),e.hold("R",this.onCard(a[1])),await Rt(.08);let h=e.held("R",zt(0,0,0)),u=a.map(p=>p.position.clone().sub(h).setY(0)),d=!0,f=()=>{d&&(e.held("R",l),a.forEach((p,x)=>{p.position.x=l.x+u[x].x,p.position.z=l.z+u[x].z}))};f.side="R",e.carrying=f,this.sound.play("card_fold",r.x,r.z,.7,.08),await e.hand("R",this.over(e,"R",i+.02,o[1]+.1,.83,Hr),.3,0),d=!1,e.carrying=null,e.letGo("R"),e.hand("R",this.over(e,"R",i+.02,o[1]+.09,.865,ao),.2,.01).then(p=>p&&e.goHome("R",.55)),await Promise.all(a.map((p,x)=>this.slide(p,zt(.4+x*.012+Math.random()*.03,Bt+x*6e-4+this.folded.size*.001,-.25+Math.random()*.03),.42,{yaw:p.rotation.y+.5+x*.4,lift:.002}))),n||(e.mood={smile:0,frown:.5,browUp:0})}else{!n&&t.allIn&&(e.mood={smile:0,frown:.35,browUp:.3});let i=this.at(t.who,...we(t.who).bet);for(let r of this.others)r!==t.who&&Math.random()<.6&&this.watch(r,i,1.2);this.watch("dealer",i,1.6),t.allIn&&Rt(.9).then(()=>this.say("all_in")),await this.push(t.who,t.amount,t.allIn)}}async award(t){let{dealer:e}=this.people;this.actor=null,await this.gather();let n=this.chips.piles.get("pot").amount;for(let r of this.others)this.people[r].mood=t.winners.includes(r)?{smile:2,frown:0,browUp:.4}:this.folded.has(r)?{smile:0,frown:0,browUp:.2}:{smile:0,frown:1.5,browUp:0};e.mood={smile:.6,frown:0,browUp:.2},n>150&&this.say("winner");for(let r of t.pots){let a=r.winners[0],o=this.seat("dealer",zt(Nn[0],Bt,Nn[1]));this.watch("dealer",this.eyes(a),2.4);for(let l of this.others)this.watch(l,l===a?this.at(l,...we(l).bet):this.eyes(a),2);for(let l of r.winners){let c=this.seat("dealer",this.at(l,...we(l).bet)),h=c.x-o.x,u=c.z-o.z,d=Math.hypot(h,u)||1,f=Math.min(.1,d*.4);this.recorded?await this.pushFilm("dealer","pot",r.shares[l],[o.x,o.z],[o.x+h/d*f,o.z+u/d*f],{into:"bet-"+l,slide:.55,rate:1.1}):await this.carry("dealer","pot",r.shares[l],[o.x,o.z],[o.x+h/d*f,o.z+u/d*f],{seconds:.36,into:"bet-"+l,slide:.55})}this.sound.play(r.amount>150?"chips_win":"chips_payout",0,a==="you"?.25:-.25,.85,.45),await Promise.all(r.winners.map(l=>this.rake(l,r.shares[l])))}this.sync(t);let i=t.winners.find(r=>r!=="you");i&&!t.winners.includes("you")&&(this.cam.shot(i),await Rt(1.6)),this.cam.shot("gracz"),await Rt(.4),e.mood={smile:.25,frown:0,browUp:0}}async rake(t,e){let{stack:n,bet:i}=we(t);if(this.recorded){await this.rakeFilm(t,"bet-"+t,e,i,n,"stack-"+t);return}await this.carry(t,"bet-"+t,e,i,n,{seconds:.75,into:"stack-"+t})}};var Xu=.07,Bc=class extends Gr{constructor(t){super(t),this.quick=1.22,this.owed={},this.coming={},this.walking={},this.going={},this.acted=new Set,this.moving=new Set,this.stay=0,this.trouble=null,this.lag=0}sync(t){if(t.stacks)for(let e of gn)!this.coming[e]&&!this.going[e]&&this.chips.set("stack-"+e,t.stacks[e])}async play(t){switch(t.type){case"leave":{t.up?.();let e=Promise.resolve(this.owed[t.who]).then(()=>{let i=this.chips.piles.get("bet-"+t.who).amount;return i>0?this.chipsTo("bet-"+t.who,"pot",i,.6):null}),n=Promise.all([this.coming[t.who],this.walking[t.who]]).then(()=>this.people[t.who]?this.leave({...t,up:null}):this.chips.set("stack-"+t.who,0)).finally(()=>{this.going[t.who]===n&&delete this.going[t.who]});n.catch(i=>this.trouble?.(i)),this.going[t.who]=n,await e;return}case"join":{let e=Promise.resolve(this.going[t.who]).then(()=>t.guest?this.arrive(t):this.chips.set("stack-"+t.who,t.amount)).finally(()=>{this.coming[t.who]===e&&delete this.coming[t.who]});e.catch(n=>this.trouble?.(n)),this.coming[t.who]=e;return}case"hand":{this.actor=null,this.folded=new Set,this.acted.clear(),this.shown.clear(),this.shine?.winning(null);for(let n of this.others)this.people[n].mood={smile:0,frown:0,browUp:0};this.cam.shot("caly"),this.say(t.handNo===1?"welcome":"next_hand");let e=this.board.length+this.hole.you.length>0;this.clear({lead:.3,gap:.012,seconds:.32});for(let n of[...gn.map(i=>"bet-"+i),"pot"])this.chips.set(n,0);this.sync(t),e&&await Rt(.72);return}case"blind":{let e=this.at(t.who,...we(t.who).bet);this.owed[t.who]=Promise.resolve(this.coming[t.who]).then(()=>(this.sound.play(["chips_bet_1","chips_bet_2"],e.x,e.z,.45,.9),this.push(t.who,t.amount,!1)));return}case"deal":await this.dealAll(t);return;case"turn":this.actor=t.who,this.follow(t.who);return;case"think":this.people[t.who]?await super.play(t):await Rt(t.ms/1e3);return;case"refund":await Promise.all([this.coming[t.who],this.owed[t.who]]),await super.play(t);return;case"action":await Promise.all([this.coming[t.who],this.owed[t.who]]),this.acted.add(t.who),this.moving.add(t.who);try{await this.action(t)}finally{this.moving.delete(t.who)}return;case"street":this.actor=null,this.cam.shot("stol"),await this.streetLive(t.cards,t.street||"FLOP");return;case"showdown":{this.actor=null,this.cam.shot("caly");let e=await this.bets();await Promise.all(Object.keys(t.hands).map((n,i)=>Rt(i*Xu).then(()=>Promise.all([e[n]&&Promise.race([e[n],Rt(1.15-i*Xu)]),this.coming[n]])).then(()=>this.show(n,t.hands[n])).then(()=>{this.shown.add(n),t.shown?.(n)}))),await Promise.all(Object.values(e)),this.best=t.best||null,await Rt(.35);return}default:await super.play(t)}}empty(t){let e=this.people[t];this.people[t]=null,e.walker.free(!1),e.walker.place.visible=!1,this.gifts.clear(t),this.chairs[t].put(.14,.22)}async give(t,e,n){let i=r=>!this.people[r]||this.going[r]||this.coming[r]||this.walking[r];!i(t)&&!i(e)&&await super.give(t,e,n)}keepGifts(t,e){let n=e.slice(),i=this.at(t,0,0),r=this.at(t,0,1);for(let a of this.gifts.all.filter(o=>o.userData.who===t).reverse()){let o=n.indexOf(a.userData.key);o>=0?n.splice(o,1):this.gifts.remove(a)}for(let a of n.reverse()){let o=this.gifts.add(a,t);o.position.copy(this.at(t,...o.userData.to)),o.rotation.y=Math.atan2(r.x-i.x,r.z-i.z)+Math.PI}}late(t,e){let n=Promise.resolve(this.going[t]).then(()=>this.arrive({who:t,guest:e,amount:0})).finally(()=>{this.walking[t]===n&&delete this.walking[t]});return this.walking[t]=n,n}async push(t,e,n){if(this.people[t]){await super.push(t,e,n);return}let i=this.at(t,...we(t).bet);this.sound.play(n?"chips_allin":["chips_bet_1","chips_bet_2"],i.x,i.z,.7),await this.chipsTo("stack-"+t,"bet-"+t,e,.5)}async rake(t,e){this.people[t]?await super.rake(t,e):await this.chipsTo("bet-"+t,"stack-"+t,e,.6)}async show(t,e){if(this.people[t]){await super.show(t,e);return}let n=this.at(t,...we(t).show);this.hole[t].forEach((i,r)=>i.set(e[r])),this.sound.play(["card_board_1","card_board_2"],n.x,n.z,.8,.2),await Promise.all(this.hole[t].map((i,r)=>this.slide(i,zt(n.x+(r?.036:-.036),Bt,n.z),.46,{flip:0,yaw:0})))}async action(t){if(this.people[t.who]){await super.action(t);return}if(t.action==="FOLD")this.folded.add(t.who),await Promise.all(this.hole[t.who].map((e,n)=>this.slide(e,zt(.4+n*.012,Bt+n*6e-4+this.folded.size*.001,-.24),.5,{yaw:e.rotation.y+.5+n*.4,lift:.002})));else if(t.action!=="CHECK")await this.push(t.who,t.amount,t.allIn);else{let e=this.at(t.who,-.055,-.36);this.sound.knock(e.x,e.z,.46),await Rt(.3)}}follow(t){if(!this.peeking){if(t==="you"||this.time>=this.stay){this.cam.shot(this.shotOf(t));return}Rt(this.stay-this.time).then(()=>{this.actor===t&&!this.peeking&&this.cam.shot(this.shotOf(t))})}}async dealAll({you:t,order:e}){this.holdDeck();let n=e[2]||e[1],i=this.lag<1.5;for(let r of[0,1])for(let a of e){let o=this.fromDeck(a==="you"?t[r]:"AS"),l=we(a).cards[r],c=this.at(a,l[0],l[1],Bt+r*7e-4),h=a==="you"?0:Math.PI+this.frames[a].rotation.y;this.hole[a].push(o),this.watch("dealer",c,.4);let u=!r&&a===e[0];await this.dealFilm(o,c,{go:.15,rate:i?2.6:3,first:u,from:u?20:22.5,till:38,lay:()=>this.slide(o,c,.34,{yaw:Math.atan2(Math.sin(h-this.deckYaw),Math.cos(h-this.deckYaw))+this.deckYaw+(r?-.07:.06),lift:.003,curve:ie.out}).then(()=>{r&&a!=="you"&&i&&this.glance(a,a===n)})})}this.rest(),await Rt(.15),this.hole.you.length&&this.look(.8)}async glance(t,e){await Rt(e?.05:.2+Math.random()*1.4),await this.owed[t];let n=this.people[t];!n||this.coming[t]||this.acted.has(t)||this.hole[t].length<2||n.films.R||n.carrying||n.keep||await this.peek(t,e?.3:.4+Math.random()*.5)}async bets(){await Promise.all(Object.values(this.owed)),this.owed={};let t=zt(Nn[0],Bt,Nn[1]),e={};return gn.filter(n=>this.chips.piles.get("bet-"+n).amount>0).forEach((n,i)=>{let r=we(n).bet,a=this.seat(n,t),o=a.x-r[0],l=a.z-r[1],c=Math.hypot(o,l)||1,h=Math.min(.075,c*.4);e[n]=Rt(i*Xu*.6).then(()=>this.people[n]?(Rt(.75).then(()=>this.sound.play(["chips_pot_1","chips_pot_2"],Nn[0],Nn[1],.4,.2)),this.pushFilm(n,"bet-"+n,this.chips.piles.get("bet-"+n).amount,r,[r[0]+o/c*h,r[1]+l/c*h],{into:"pot",slide:.4,rate:1.3})):this.chipsTo("bet-"+n,"pot",this.chips.piles.get("bet-"+n).amount,.5))}),e}async streetLive(t,e){let n=this.bets();this.say(e.toLowerCase()),this.holdDeck();let i=t.map(o=>this.fromDeck(o)),r=this.board.length,a=i.map((o,l)=>zt(si.x+(r+l)*si.step,Bt,si.z));this.board.push(...i),this.stay=this.time+2.1,this.watch("dealer",a[0],1.2);for(let o of this.others)this.watch(o,a[0],1.2+Math.random()*.8);Object.keys(await n).length&&await Rt(.3),await this.dealFilm(i[0],a[0],{go:.3,rate:1.25,first:!0,more:i.slice(1),early:!0,lay:async()=>{this.sound.play(["card_board_1","card_board_2"],a[0].x,a[0].z,.7,.2);let o=()=>(Math.random()-.5)*.03;await Promise.all(i.map((l,c)=>this.slide(l,a[0].clone().setY(Bt+(i.length-1-c)*8e-4),.34,{flip:0,lift:.03,yaw:o(),curve:ie.out}))),i.length>1&&await Promise.all(i.map((l,c)=>this.slide(l,a[c],.16+c*.07,{lift:0,curve:ie.out})))}}),this.rest(),await Promise.all(Object.values(await n))}async award(t){let{dealer:e}=this.people;this.actor=null,await Promise.all(Object.values(await this.bets()));let n=this.chips.piles.get("pot").amount,i={};for(let l of t.pots)for(let c of l.winners)i[c]=(i[c]||0)+l.shares[c];let r=Object.keys(i),a=r[0];for(let l of this.others)this.people[l].mood=t.winners.includes(l)?{smile:2,frown:0,browUp:.4}:this.folded.has(l)?{smile:0,frown:0,browUp:.2}:{smile:0,frown:1.5,browUp:0};if(e.mood={smile:.6,frown:0,browUp:.2},n>150&&this.say("winner"),a){let l=this.seat("dealer",zt(Nn[0],Bt,Nn[1]));this.watch("dealer",this.eyes(a),2.4);for(let c of this.others)this.watch(c,c===a?this.at(c,...we(c).bet):this.eyes(a),2);this.sound.play(n>150?"chips_win":"chips_payout",0,a==="you"?.25:-.25,.85,.8),await Promise.all(r.map(async(c,h)=>{let u=this.seat("dealer",this.at(c,...we(c).bet)),d=u.x-l.x,f=u.z-l.z,p=Math.hypot(d,f)||1,x=Math.min(.1,p*.4);h?(await Rt(.8+h*.1),await this.chipsTo("pot","bet-"+c,i[c],.6)):await this.pushFilm("dealer","pot",i[c],[l.x,l.z],[l.x+d/p*x,l.z+f/p*x],{into:"bet-"+c,slide:.45,rate:1.25}),await this.coming[c],await this.rake(c,i[c])}))}this.sync(t);let o=r.find(l=>l!=="you"&&this.people[l]);this.cam.shot(o&&!r.includes("you")?o:"gracz"),Rt(1.8).then(()=>{e.mood={smile:.25,frown:0,browUp:0}})}jump({stacks:t,bets:e={},pot:n=0,board:i=[],hole:r={},shown:a={},folded:o=[],actor:l=null}){for(let c of[...this.board,...gn.flatMap(h=>this.hole[h])])this.recycle(c);this.owed={},this.coming={},this.going={},this.walking={},this.acted.clear(),this.moving.clear(),this.best=null,this.peeking=!1,this.shine?.winning(null),this.board=i.map((c,h)=>{let u=this.card(c);return u.position.set(si.x+h*si.step,Bt,si.z),u.rotation.set(0,0,0),u}),this.folded=new Set(o),this.shown=new Set(Object.keys(a)),this.hole=Object.fromEntries(gn.map(c=>[c,!r[c]&&!a[c]?[]:[0,1].map(h=>{let u=a[c],d=this.card(u?u[h]:c==="you"?r.you[h]:"AS"),f=we(c).cards[h],p=this.at(c,...we(c).show);return u?(d.position.set(p.x+(h?.036:-.036),Bt,p.z),d.rotation.set(0,0,0)):(d.position.copy(this.at(c,f[0],f[1],Bt+h*7e-4)),d.rotation.set(0,(c==="you"?0:Math.PI+this.frames[c].rotation.y)+(h?-.07:.06),Math.PI)),d})])),this.sync({stacks:t});for(let c of gn)this.chips.set("bet-"+c,e[c]||0);this.chips.set("pot",n),this.actor=l,this.cam.shot(l?this.shotOf(l):"gracz")}};var nv=[7,8,9,10,11,12,13,14,16,17,19,21,23,25,28,31,34,37,41,45,50,55,60,66,73,80,88,97,107,118,130,143,157,173,190,209,230,253,279,307,337,371,408,449,494,544,598,658,724,796,876,963,1060,1166,1282,1411,1552,1707,1878,2066,2272,2499,2749,3024,3327,3660,4026,4428,4871,5358,5894,6484,7132,7845,8630,9493,10442,11487,12635,13899,15289,16818,18500,20350,22385,24623,27086,29794,32767],iv=s=>s[Math.floor(Math.random()*s.length)],zc=class{constructor(){this.buffers={},this.on=!0,this.ctx=null}async start(){let t=window.AudioContext||window.webkitAudioContext;if(!t||this.ctx)return;let e=this.ctx=new t;this.master=e.createGain(),this.master.gain.value=this.on?1:0;let n=e.createDynamicsCompressor();n.threshold.value=-14,n.ratio.value=4,this.master.connect(n).connect(e.destination);let i=Math.floor(e.sampleRate*.42),r=e.createBuffer(2,i,e.sampleRate);for(let l=0;l<2;l+=1){let c=r.getChannelData(l),h=0;for(let u=0;u<i;u+=1)h+=(Math.random()*2-1-h)*.35,c[u]=h*Math.exp(-u/i*6.5)*(u<200?u/200:1)}this.room=e.createConvolver(),this.room.buffer=r;let a=e.createGain();a.gain.value=.32,this.room.connect(a).connect(this.master),this.noise=e.createBuffer(1,e.sampleRate*2,e.sampleRate);let o=this.noise.getChannelData(0);for(let l=0;l<o.length;l+=1)o[l]=Math.random()*2-1;this.air=this.bed("lowpass",170,.02),this.sleeve={bot:this.bed("bandpass",1500,0),you:this.bed("bandpass",1150,0)},this.away=()=>e.suspend(),this.back=()=>e.resume(),window.addEventListener("blur",this.away),window.addEventListener("focus",this.back),await e.resume();try{await this.unpack(await rs("snd/sounds.p3d"))}catch{}}async unpack({about:t,data:e}){for(let[n,[i,r,a]]of Object.entries(t)){if(!this.ctx)return;let o=this.ctx.createBuffer(1,r,i),l=o.getChannelData(0),c=0,h=0;for(let u=0;u<r;u+=1){let d=e[a+(u>>1)]>>(u&1?4:0)&15,f=nv[h],p=f>>3;d&4&&(p+=f),d&2&&(p+=f>>1),d&1&&(p+=f>>2),c=Math.min(32767,Math.max(-32768,c+(d&8?-p:p))),h=Math.min(88,Math.max(0,h+(d&4?((d&3)+1)*2:-1))),l[u]=c/32768}this.buffers[n]=o,await null}}close(){this.ctx&&(window.removeEventListener("blur",this.away),window.removeEventListener("focus",this.back),this.ctx.close(),this.ctx=null)}bed(t,e,n){let i=this.ctx,r=i.createBufferSource(),a=i.createBiquadFilter(),o=i.createGain();return r.buffer=this.noise,r.loop=!0,a.type=t,a.frequency.value=e,a.Q.value=.7,o.gain.value=n,r.connect(a).connect(o).connect(this.master),r.start(0,Math.random()),o.gain}toggle(){return this.on=!this.on,this.ctx&&this.master.gain.setTargetAtTime(this.on?1:0,this.ctx.currentTime,.03),this.on}out(t,e,n){let i=this.ctx,r=i.createGain(),a=i.createStereoPanner?i.createStereoPanner():i.createGain();return r.gain.value=n*1.35*(.62+.75*Math.max(0,e+.45)),a.pan&&(a.pan.value=Math.max(-.8,Math.min(.8,t*2.1))),r.connect(a),a.connect(this.master),a.connect(this.room),r}play(t,e=0,n=0,i=.6,r=0){let a=this.ctx&&this.buffers[Array.isArray(t)?iv(t):t];if(!a)return;let o=this.ctx.createBufferSource();o.buffer=a,o.playbackRate.value=.94+Math.random()*.12,o.connect(this.out(e,n,i)),o.start(this.ctx.currentTime+r)}voice(t,e,n){let i=this.ctx&&this.buffers[t];if(!i)return 0;let r=this.ctx.createBufferSource();return r.buffer=i,r.connect(this.out(e,n,.62)),r.start(),i.duration}burst(t,e,n,i,r,a,o=.004){if(!this.ctx)return;let l=this.ctx,c=l.currentTime,h=l.createBufferSource(),u=l.createBiquadFilter(),d=l.createGain();h.buffer=this.noise,u.type="bandpass",u.frequency.value=t,u.Q.value=e,d.gain.setValueAtTime(0,c),d.gain.linearRampToValueAtTime(i,c+o),d.gain.exponentialRampToValueAtTime(1e-4,c+n),h.connect(u).connect(d).connect(this.out(r,a,1)),h.start(c,Math.random()),h.stop(c+n+.02)}knock(t,e,n=.8){if(!this.ctx)return;let i=this.ctx,r=i.currentTime,a=i.createOscillator(),o=i.createGain();a.frequency.setValueAtTime(165,r),a.frequency.exponentialRampToValueAtTime(72,r+.07),o.gain.setValueAtTime(n,r),o.gain.exponentialRampToValueAtTime(1e-4,r+.13),a.connect(o).connect(this.out(t,e,1)),a.start(r),a.stop(r+.15),this.burst(620,1.2,.05,n*.5,t,e,.001)}touch(t,e,n,i){if(!this.ctx)return;let r=this.ctx,a=r.currentTime;({coffee:[2350,3870,5200],beer:[1240,2710,4100],whisky:[1900,3300,5100],cake:[1700,2950],pizza:[],diamond:[3136,4186,6272]}[t]||[]).forEach((l,c)=>{let h=r.createOscillator(),u=r.createGain(),d=t==="diamond"?c*.07:0;h.frequency.value=l*(.99+Math.random()*.02),u.gain.setValueAtTime(1e-4,a),u.gain.setValueAtTime(i*.055/(c+1),a+d),u.gain.exponentialRampToValueAtTime(1e-4,a+d+(t==="diamond"?.7:.2)),h.connect(u).connect(this.out(e,n,1)),h.start(a),h.stop(a+d+.75)}),this.burst(t==="pizza"?380:260,.9,.09,i*.4,e,n,.001)}slide(t,e,n){this.burst(720,.6,t,.1,e,n,.06)}chair(t,e){this.burst(210,1.6,.75,.2,t,e,.12),this.burst(520,3,.5,.05,t,e,.2)}step(t,e){this.burst(150+Math.random()*40,1.2,.1,.24,t,e,.002),this.burst(1400,.8,.03,.03,t,e,.001)}clap(t,e){let n=1050+Math.random()*350;this.burst(n,1.1,.07,.34,t,e,.001),this.burst(n*2.4,.8,.035,.16,t,e,.001)}tick(t){if(!this.ctx)return;let e=this.ctx,n=e.currentTime,i=e.createOscillator(),r=e.createGain();i.type="triangle",i.frequency.value=t?1180:880,r.gain.setValueAtTime(.09,n),r.gain.exponentialRampToValueAtTime(1e-4,n+.07),i.connect(r).connect(this.out(0,.3,1)),i.start(n),i.stop(n+.09)}flex(t,e){this.burst(2600,.9,.22,.05,t,e,.09),this.burst(5200,1.4,.03,.05,t,e)}snap(t,e){this.burst(3100,.8,.05,.16,t,e,.001)}moving(t,e){let n=this.sleeve&&this.sleeve[t];n&&n.setTargetAtTime(Math.min(.03,e*.028)*(t==="you"?1.15:.8),this.ctx.currentTime,.05)}};function kf(s){let t=new Map,e=new Map,n=s.clone();return Hf(s,n,function(i,r){t.set(r,i),e.set(i,r)}),n.traverse(function(i){if(!i.isSkinnedMesh)return;let r=i,a=t.get(i),o=a.skeleton.bones;r.skeleton=a.skeleton.clone(),r.bindMatrix.copy(a.bindMatrix),r.skeleton.bones=o.map(function(l){return e.get(l)}),r.bind(r.skeleton,r.bindMatrix)}),n}function Hf(s,t,e){e(s,t);for(let n=0;n<s.children.length;n++)Hf(s.children[n],t.children[n],e)}var un=(s,t,e)=>new L(s,t,e),ri=s=>{let t=Math.min(1,Math.max(0,s));return t*t*(3-2*t)},qu=.355,Yu=.4,kc=.085,Vf=.62,Hn=14,Wr=17,sv={grandma:724236,student:1053466,marek:987419,red:789519,young:789776,bruno:1118741,nadia:789520,wiera:855312,omar:1052687},rv={grandma:1511437,student:12170410,marek:2759186,red:854795,young:11052965,bruno:2299150,nadia:854795,wiera:854795,omar:2759186},zs=null;function av(){if(zs)return zs;let s=[[-.075,.012,.035],[-.07,.03,.075],[-.045,.037,.1],[0,.039,.1],[.04,.042,.078],[.09,.047,.058],[.135,.046,.048],[.165,.036,.04],[.182,.014,.026]],t=[],e=[],n=16;s.forEach(([i,r,a])=>{for(let o=0;o<n;o+=1){let l=o/n*Math.PI*2,c=Math.cos(l),h=Math.sin(l);t.push(Math.sign(c)*Math.abs(c)**.7*r,(h>0?h**.8*(a-.02)+.02:.02-Math.abs(h)**.35*.02)-kc,i)}});for(let i=0;i+1<s.length;i+=1)for(let r=0;r<n;r+=1){let a=i*n+r,o=i*n+(r+1)%n;e.push(a,o,a+n,o,o+n,a+n)}for(let[i,r]of[[0,1],[s.length-1,0]])for(let a=1;a+1<n;a+=1){let o=i*n;e.push(o,...r?[o+a+1,o+a]:[o+a,o+a+1])}return zs=new le,zs.setAttribute("position",new Kt(t,3)),zs.setIndex(e),zs.computeVertexNormals(),zs}var Zu=class{constructor(t,e){this.person=t;let n=this.geometry=new le,i=[];this.pos=new Float32Array(2*Wr*Hn*3),n.setAttribute("position",new oe(this.pos,3)),n.setAttribute("normal",new oe(new Float32Array(this.pos.length),3));for(let r=0;r<2;r+=1)for(let a=0;a+1<Wr;a+=1)for(let o=0;o<Hn;o+=1){let l=r*Wr*Hn,c=l+a*Hn+o,h=l+a*Hn+(o+1)%Hn;i.push(c,h,c+Hn,h,h+Hn,c+Hn)}n.setIndex(i),this.mesh=new Vt(n,new he({color:sv[e]||1052948,roughness:.92,envMapIntensity:1.2,side:Ie})),this.shoes=[1,-1].map(()=>{let r=new Vt(av(),new he({color:rv[e]||1511437,roughness:.55}));return r.userData.shared=!0,r}),this.group=new ce,this.group.add(this.mesh,...this.shoes),this.group.traverse(r=>{r.isMesh&&(r.castShadow=r.receiveShadow=!0)}),n.boundingSphere=new An(un(0,.4,-.95),.85),t.root.add(this.group),this.feet=[1,-1].map(r=>({at:un(r*.1,kc,-.8),pitch:0,turn:0})),this.rest()}rest(){this.feet.forEach((t,e)=>{let n=e?-1:1;t.at.set(n*.085,kc,-.86),t.turn=n*.12,t.pitch=0}),this.draw()}draw(){this.feet.forEach((t,e)=>{let n=e?-1:1,i=un(n*.084,.53,-1.04),r=t.at,a=r.clone().sub(i),o=Math.min(a.length(),Yu*2*.999);a.normalize();let l=un(Math.sin(t.turn)*.5,0,1);l.addScaledVector(a,-l.dot(a)).normalize();let c=i.clone().addScaledVector(a,o/2).addScaledVector(l,Math.sqrt(Math.max(0,Yu*Yu-o*o/4))),h=r.clone().add(un(0,-.012,0)),u=f=>f<.5?i.clone().lerp(c,f*2):c.clone().lerp(h,f*2-1),d=f=>{let x=Math.max(0,f-.13),g=Math.min(1,f+.13);return f<.02||f>.98?u(f):u(x).add(u(g)).add(u(f)).divideScalar(3).lerp(u(f),Math.abs(f-.5)>.3?1:ri((Math.abs(f-.5)-.1)/.2))};for(let f=0;f<Wr;f+=1){let p=f/(Wr-1),x=d(p),g=d(Math.min(1,p+.04)).sub(d(Math.max(0,p-.04))).normalize(),m=un(1,0,0).applyAxisAngle(un(0,1,0),t.turn*p),y=g.clone().cross(m).normalize();m.crossVectors(y,g).normalize();let S=.079-.022*ri(p/.5)+.004*Math.sin(Math.max(0,p-.5)*6),b=.09-.03*ri(p/.5)+.006*Math.sin(Math.max(0,p-.5)*6);for(let E=0;E<Hn;E+=1){let M=E/Hn*Math.PI*2,_=1+.03*Math.sin(p*34+M*2+e)*ri((p-.35)*4)+.018*Math.sin(p*61+M*3),v=(e*Wr*Hn+f*Hn+E)*3;this.pos[v]=x.x+m.x*Math.cos(M)*S*_+y.x*Math.sin(M)*b*_,this.pos[v+1]=x.y+m.y*Math.cos(M)*S*_+y.y*Math.sin(M)*b*_,this.pos[v+2]=x.z+m.z*Math.cos(M)*S*_+y.z*Math.sin(M)*b*_}}this.shoes[e].position.copy(r),this.shoes[e].rotation.set(t.pitch,t.turn,0,"YXZ")}),this.geometry.attributes.position.needsUpdate=!0,this.geometry.computeVertexNormals()}};function Gf(s,t){let e={},n=un(0,0,0),i=un(0,0,0),r=[];s.updateMatrixWorld(!0),s.traverse(a=>{a.isMesh&&/leather|wood/.test(a.userData.kind)&&a.geometry.index&&r.push(a)});for(let[a,,o,l,c]of t){if(a==="dealer")continue;let h=e[a]=new ce,u=Math.sin(c),d=Math.cos(c);h.userData={x:o,z:l,s:u,c:d};for(let f of r){let p=f.geometry,x=p.attributes.position,g=p.index.array,m=[],y=[];for(let E=0;E<g.length;E+=3){i.set(0,0,0);for(let A=0;A<3;A+=1)i.add(n.fromBufferAttribute(x,g[E+A]).applyMatrix4(f.matrixWorld));i.divideScalar(3);let M=i.x-o,_=i.z-l,v=M*d-_*u,R=-(M*u+_*d);(Math.abs(v)<.32&&R>-.33&&R<.45&&i.y>.004&&(i.y<.55||R>-.12)?m:y).push(g[E],g[E+1],g[E+2])}if(!m.length)continue;p.setIndex(y);let S=new le;for(let[E,M]of Object.entries(p.attributes))S.setAttribute(E,M);S.setIndex(m);let b=new Vt(S,f.material);b.castShadow=b.receiveShadow=!0,b.applyMatrix4(f.matrixWorld),b.frustumCulled=!1,h.add(b)}s.add(h),h.put=(f,p=0)=>{h.userData.back=f,h.userData.turn=p;let x=Math.sin(p),g=Math.cos(p);h.rotation.y=p,h.position.set(o-(o*g+l*x)-u*f,0,l-(-o*x+l*g)-d*f)},h.move=(f,p,x)=>{let g=h.userData.back,m=h.userData.turn;return be(x,y=>h.put(g+(f-g)*y,m+(p-m)*y))},h.put(0)}return e}var oo={p1:[[-1,1.02],[-1.2,1.42],[-1.55,1.85],[-1.75,2.35]],p2:[[-1.83,-.1],[-2.12,.28],[-2.14,1.1],[-1.95,1.8],[-1.8,2.35]],p3:[[-.93,-1],[-1.03,-1.42],[-1.55,-1.68],[-2.06,-1.3],[-2.15,-.5],[-2.14,1],[-1.95,1.8],[-1.8,2.35]]};oo.p5=oo.p1.map(([s,t])=>[-s,t]);oo.p4=oo.p2.map(([s,t])=>[-s,t]);var Hc=class{constructor(t,e,n){Object.assign(this,{person:t,place:e}),this.legs=new Zu(t,n),this.on=!1}put(t,e,n,i){Object.assign(this,{x:t,z:e,yaw:n,up:i}),this.place.position.set(t+Math.sin(n),i,e+Math.cos(n)),this.place.rotation.y=n,this.place.updateMatrixWorld(!0)}own(t,e,n){return this.person.root.worldToLocal(un(t,e,n))}foot(t,e,n,i,r=0,a=0){let o=this.legs.feet[t];o.at.copy(this.own(e,kc+r,n)),o.turn=Math.atan2(Math.sin(i-this.yaw),Math.cos(i-this.yaw)),o.pitch=a}arms(t,e=14){for(let[n,i]of[["L",1],["R",-1]]){let r=this.person.hands[n],a=t*i;r.token={},r.fist=0,r.pace=e,r.at.set(i*.235,.515+.03*Math.abs(a),-1+.15*a),r.aim.set(i*.225,.38+.03*Math.abs(a),-.965+.2*a),r.roll=i*80,r.tip=0,r.curl=[28,31,35,40],r.thumb=16,r.spread=.1}}free(t){this.on=t,this.person.afoot=t,t||this.legs.rest()}sit(t){this.free(!1),this.put(t.x,t.z,t.yaw,0),this.place.visible=!0;let e=this.person;for(let n of["L","R"]){let i=e.copy(e.home[n]);Object.assign(e.hands[n],i,{token:{}})}e.lean=0,e.look.set(0,1.15,1)}async rise(t,e,n=!1){let i=this.person,r=Math.sin(t.yaw),a=Math.cos(t.yaw),o=[a,-r];if(this.free(!0),!n)for(let u of["L","R"])i.hands[u].token={};let l=Object.fromEntries(["L","R"].map(u=>[u,i.copy(i.hands[u])])),c=u=>{let d=ri((u-.22)/.72),f=Math.sin(Math.min(1,u/.92)*Math.PI)**1.2,p=.05*ri(u),x=.14-.05*d;this.put(t.x+r*p,t.z+a*p,t.yaw,qu*d),i.lean=.42*f;for(let[y,S]of[[0,1],[1,-1]])this.foot(y,t.x+r*x+o[0]*S*.085,t.z+a*x+o[1]*S*.085,t.yaw+S*.12*(1-d));let g=ri(u/.2)*(1-ri((u-.55)/.35)),m=ri((u-.55)/.4);for(let[y,S]of[["L",1],["R",-1]]){let b=i.hands[y],E=n?i.home[y]:l[y],M=qu*d,_=un(S*.2,.845-M,-.7-p),v=un(S*.16,.825-M,-.57-p),R=un(S*.235,.515,-1),A=un(S*.225,.38,-.965);b.pace=20,b.fist=0,b.tip=0,b.at.copy(E.at).lerp(_,g).lerp(R,m),b.aim.copy(E.aim).lerp(v,g).lerp(A,m),g>.02&&g<.98&&m<.02&&(b.at.y+=Math.sin(g*Math.PI)*.05),b.roll=E.roll*(1-g)*(1-m)+S*80*m,b.curl=[22,24,28,33],b.thumb=12}i.look.set(0,1.1-.35*f,.4)},h=1.35;if(n){e.move(0,0,h*.95),await be(h,u=>c(1-u),ie.line),this.sit(t);return}Rt(.18).then(()=>e.move(.36,0,.75)),await be(h,c,ie.line)}way(t,e){let n=Math.sin(e.yaw),i=Math.cos(e.yaw);return new ni([[e.x+n*.05,e.z+i*.05],...oo[t]].map(([r,a])=>un(r,0,a)),!1,"centripetal")}async walk(t,e,n,i,{speed:r=1.12,eyes:a=null,step:o=()=>{}}={}){let l=this.way(t,e),c=i<n,h=Math.abs(i-n),u=this.person,d=un(0,0,0),f=un(0,0,0);l.arcLengthDivisions=300;let p=l.getLength(),x=M=>l.getPointAt(Math.min(1,Math.max(0,M/p)),un(0,0,0)),g=M=>{l.getTangentAt(Math.min(1,Math.max(0,M/p)),f),c&&f.negate();let _=Math.atan2(f.x,f.z),v=ri(M/.55);return e.yaw+Math.atan2(Math.sin(_-e.yaw),Math.cos(_-e.yaw))*v},m=M=>n+(c?-M:M),y=M=>Math.min(h,Math.max(0,M)),S=(M,_)=>{let v=y(_*Vf),R=x(m(v)),A=g(m(v)),P=M?-1:1;return{x:R.x+Math.cos(A)*P*.085+Math.sin(A)*.04,z:R.z-Math.sin(A)*P*.085+Math.cos(A)*.04,yaw:A}};this.free(!0);let b=h/r+.35,E=0;await be(b,M=>{let _=.35/b,v=h*(M<_?M*M/(2*_):M>1-_?1-_-(1-M)**2/(2*_):M-_/2)/(1-_),R=v/Vf,A=x(m(v)),P=g(m(v)),F=Math.min(1,v/.3,(h-v)/.3);this.put(A.x,A.z,P,qu-.022*F+.016*F*Math.cos(R*Math.PI*2)),Math.floor(R+.55)>E&&(E=Math.floor(R+.55),o(A.x,A.z)),u.lean=.05*F;for(let C of[0,1]){let V=C+2*Math.floor((R-C+1.4)/2),G=R-V,U=S(C,G<-.6?V-2:V),N=S(C,V),D=G<-.6?(G+1.4)/.8:0,k=ri(D),Y=Math.hypot(N.x-U.x,N.z-U.z),it=Math.min(1,Y/.5);this.foot(C,U.x+(N.x-U.x)*k,U.z+(N.z-U.z)*k,U.yaw+Math.atan2(Math.sin(N.yaw-U.yaw),Math.cos(N.yaw-U.yaw))*k,(.075*Math.sin(D*Math.PI)+(D>0&&D<.4?.03*Math.sin(D/.4*Math.PI):0))*it,D>0?(D<.5?.55*Math.sin(D/.5*Math.PI):-.28*Math.sin((D-.5)/.5*Math.PI))*it:0)}this.arms(-Math.cos(R*Math.PI)*F),a&&v>h*.35?u.look.copy(u.root.worldToLocal(d.copy(a))):u.look.set(0,1.08,1.4)},ie.line)}draw(){this.on&&this.legs.draw()}};function Vc(s,t=!1){let e=s[0].index!==null,n=new Set(Object.keys(s[0].attributes)),i=new Set(Object.keys(s[0].morphAttributes)),r={},a={},o=s[0].morphTargetsRelative,l=new le;l.morphTargetsRelative=o;let c=0;for(let h=0;h<s.length;++h){let u=s[h],d=0,f=0;if(e!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let p in u.attributes){if(!n.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+p+'" attribute exists among all geometries, or in none of them.'),null;r[p]===void 0&&(r[p]=[]),r[p].push(u.attributes[p]),d++}if(d!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(o!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let p in u.morphAttributes){if(!i.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;if(u.morphAttributes[p].length!==s[0].morphAttributes[p].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have the same number of morph targets for the "'+p+'" morph attribute.'),null;a[p]===void 0&&(a[p]=[]),a[p].push(u.morphAttributes[p]),f++}if(f!==i.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of morph attributes."),null;if(t){let p;if(e)p=u.index.count;else if(u.attributes.position!==void 0)p=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,p,h),c+=p}}if(e){let h=0,u=[];for(let d=0;d<s.length;++d){let f=s[d].index;for(let p=0;p<f.count;++p)u.push(f.getX(p)+h);h+=s[d].attributes.position.count}l.setIndex(u)}for(let h in r){let u=Wf(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,u)}for(let h in a){let u=a[h][0].length;if(u!==0){l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let d=0;d<u;++d){let f=[];for(let x=0;x<a[h].length;++x)f.push(a[h][x][d]);let p=Wf(f);if(!p)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(p)}}}return l}function Wf(s){let t,e,n,i=-1,r=0;for(let c=0;c<s.length;++c){let h=s[c];if(t===void 0&&(t=h.array.constructor),t!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(e===void 0&&(e=h.itemSize),e!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;let u=h.isInterleavedBufferAttribute?bn:h.gpuType;if(i===-1&&(i=u),i!==u)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*e}let a=new t(r),o=new oe(a,e,n),l=0;for(let c=0;c<s.length;++c){let h=s[c];if(h.isInterleavedBufferAttribute){let u=l/e;for(let d=0,f=h.count;d<f;d++)for(let p=0;p<e;p++){let x=h.getComponent(d,p);o.setComponent(d+u,p,x)}}else a.set(h.array,l);l+=h.count*e}return i!==void 0&&(o.gpuType=i),o}var ov=new Float64Array(1),Yw=new Int32Array(ov.buffer);var lo={grandma:["#77757a","#bdbcc0"],student:["#0b0908","#2a201b"],marek:["#231a14","#6f5a48"],red:["#4a2312","#98532c"],young:["#060607","#25201f"],vegas:["#100a0a","#3d2723"],bruno:["#51473f","#b9b0a8"],nadia:["#070607","#241d1b"],wiera:["#8d8476","#e6dfd0"],omar:["#0a0909","#2a2422"],fur:["#d6d1c9","#f4f1ec",.12],santa:["#b9b3a9","#ebe6de",.16]},lv=[0,1,2],Xr=null;function cv(){if(Xr)return Xr;let s=1024,t=512,e=s/4,n=document.createElement("canvas");n.width=s,n.height=t;let i=n.getContext("2d");i.fillStyle="rgb(110,0,0)",i.fillRect(0,0,s,t);let r=5,a=()=>(r=r*16807%2147483647,r/2147483647);for(let[o,l,c,h]of[[0,9,15,2.6],[1,7,10,2.4],[2,6,2,2.2],[3,12,4,3.4]]){i.save(),i.beginPath(),i.rect(o*e,0,e,t),i.clip();for(let u=0;u<l;u+=1){let d=.09+.82*((u+.5+(a()-.5)*.7)/l),f=40+150*a(),p=.5+.5*Math.sqrt(a()),x=(a()-.5)*50,g=a()*.14,m=a()*6.28;for(let y=0;y<c;y+=1){let S=(a()-.5)*(.95/l)*e,b=t*(o===3?.55+.45*a():p*(.8+.2*a())),E=t*(o===3?0:g+.06*a()),M=Math.round(Math.min(255,Math.max(0,f+90*(a()-.5)))),_=o===3?14+10*a():4,v=a()*6.28,R=o===3?10:24,A=null;for(let P=E;P<=b;P+=R){let F=P/t,C=P/b,V=[o*e+d*e+S*(1-.75*C*C)+x*F*F+Math.sin((o===3?v:m)+F*(o===3?26:5))*_,P];A&&(i.strokeStyle=`rgb(${M},255,0)`,i.lineWidth=h*Math.max(.35,1-Math.max(0,C-.6)*1.6),i.lineCap="round",i.beginPath(),i.moveTo(...A),i.lineTo(...V),i.stroke()),A=V}}}i.restore()}return Xr=new qn(n),Xr.flipY=!1,Xr.anisotropy=8,Xr}function hv(s){let t=new he({map:cv(),roughness:.75,metalness:0,side:Ie,alphaTest:.42,envMapIntensity:1.2});return t.alphaToCoverage=!0,t.userData.keep=!0,t.onBeforeCompile=e=>{e.uniforms.rootTint={value:new Ct(lo[s][0])},e.uniforms.endTint={value:new Ct(lo[s][1])},e.uniforms.sheen={value:lo[s][2]??.75},e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
attribute vec3 strand; attribute vec3 kind; varying vec3 vStrand; varying vec3 vKind;`).replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
 vStrand = normalMatrix * strand; vKind = kind;`),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
uniform vec3 rootTint, endTint; uniform float sheen; varying vec3 vStrand; varying vec3 vKind; vec3 hairs = vec3( .45 );`).replace("#include <map_fragment>",`hairs = texture2D( map, vMapUv ).rgb;
        { float away = smoothstep( .3, 2., log2( max( length( dFdx( vMapUv * vec2( 1024., 512. ) ) ), length( dFdy( vMapUv * vec2( 1024., 512. ) ) ) ) + .001 ) ); hairs.r = mix( hairs.r, .45, away * .75 ); }
        float along = vKind.x, one = vKind.y, top = vKind.z, far_ = max( 0., log2( max( length( dFdx( vMapUv * vec2( 1024., 512. ) ) ), length( dFdy( vMapUv * vec2( 1024., 512. ) ) ) ) + .001 ) );
        diffuseColor.rgb = mix( rootTint, endTint, clamp( .25 + .35 * along + .75 * ( hairs.r - .45 ) + .14 * ( one - .5 ), 0., 1. ) ) * mix( .72, 1., smoothstep( 0., .35, along ) ) * mix( .72, 1.04, top );
        diffuseColor.a = hairs.g * ( 1. + .1 * far_ );`).replace("#include <normal_fragment_begin>",`#include <normal_fragment_begin>
 normal = normalize( vNormal ); nonPerturbedNormal = normal;`).replace("#include <lights_physical_pars_fragment>",Xt.lights_physical_pars_fragment.replace("vec3 irradiance = dotNL * directLight.color;","vec3 irradiance = saturate( ( dot( geometryNormal, directLight.direction ) + .35 ) / 1.35 ) * directLight.color;").replace("vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );",`vec3 T_ = normalize( vStrand ), H_ = normalize( directLight.direction + geometryViewDir );
          float a_ = dot( normalize( T_ + geometryNormal * ( .10 + .04 * ( vKind.y - .5 ) + .16 * ( hairs.r - .45 ) ) ), H_ ), b_ = dot( normalize( T_ - geometryNormal * ( .16 - .04 * ( vKind.y - .5 ) - .2 * ( hairs.r - .45 ) ) ), H_ );
          float open_ = smoothstep( -.1, .5, dotNL ) * mix( .25, 1., vKind.z ) * smoothstep( .0, .35, vKind.x ) * ( .6 + .8 * hairs.r );
          vec3 specularBRDF = open_ * ( vec3( .0033 ) * pow( max( 0., 1. - a_ * a_ ), 60. ) + material.diffuseColor * sheen * .7 * pow( max( 0., 1. - b_ * b_ ), 14. ) );`).replace("reflectedLight.directSpecular += irradiance *","reflectedLight.directSpecular += directLight.color *"))},t.customProgramCacheKey=()=>"hair",t}function Xf(s,t,e){return s.map(([n,i,r,a])=>{let o=Object.assign(e({map:null,normalMap:null,normalScale:new gt(1,1),roughnessMap:null},i),{vertexColors:!0,side:Ie,roughness:r,customProgramCacheKey:()=>a}),l=as(n,o,t,"lining");return l.receiveShadow=!0,l})}function qf(s,t,e=null){let{count:n,points:i}=s,r=n*i,a=new Float32Array(r*6),o=new Float32Array(r*6),l=new Float32Array(r*6),c=new Float32Array(r*6),h=new Float32Array(r*4),u=r*2>65535?new Uint32Array(n*(i-1)*6):new Uint16Array(n*(i-1)*6),{place:d,normal:f,side:p}=s,x=0;for(let y=0;y<n;y+=1){let S=s.wide[y]/1e4,b=s.tone[y]/255,E=s.level[y],M=y*i,_=e??lv[E],v=b*97%1<.5;for(let R=0;R<i;R+=1){let A=R/(i-1),P=(M+R)*3,F=(M+Math.max(0,R-1))*3,C=(M+Math.min(i-1,R+1))*3,V=S*.5*(1-.25*A*A);for(let G of[-1,1]){let U=(M+R)*2+(G>0?1:0);for(let N=0;N<3;N+=1)a[U*3+N]=d[P+N]+p[P+N]*V*G-f[P+N]*6e-4,o[U*3+N]=f[P+N]+p[P+N]*.18*G,l[U*3+N]=d[C+N]-d[F+N];c[U*3]=A,c[U*3+1]=b,c[U*3+2]=[.1,.75,1][E],h[U*2]=(_+(G>0!==v?.98:.02))/4,h[U*2+1]=A}if(R){let G=(M+R)*2;u.set([G-2,G-1,G,G-1,G+1,G],x),x+=6}}}let g=new le;g.setAttribute("position",new oe(a,3)),g.setAttribute("normal",new oe(o,3)),g.setAttribute("strand",new oe(l,3)),g.setAttribute("kind",new oe(c,3)),g.setAttribute("uv",new oe(h,2)),g.setIndex(new oe(u,1));let m=new Vt(g,hv(t));return m.name="hair",m.receiveShadow=!0,m}function $u(s,t){let e=s.length,n=s[0].points.length,i={count:e,points:n,place:new Float32Array(e*n*3),normal:new Float32Array(e*n*3),side:new Float32Array(e*n*3),wide:new Float32Array(e),tone:new Float32Array(e),level:new Uint8Array(e)};return s.forEach((r,a)=>{i.wide[a]=r.wide*1e4,i.tone[a]=r.tone*255,i.level[a]=r.level,r.points.forEach((o,l)=>{let c=(a*n+l)*3;o.toArray(i.place,c),r.normal.toArray(i.normal,c),r.side.toArray(i.side,c)})}),qf(i,t)}function Yf(s,t,e){let n=s.material,i=n.onBeforeCompile;n.onBeforeCompile=a=>{i(a),a.uniforms.cushion={value:new Ct(lo[e][0]).lerp(new Ct(lo[e][1]),.3).multiplyScalar(.85)},a.vertexShader=a.vertexShader.replace("#include <common>",`#include <common>
attribute float cover; varying float vCover;`).replace("#include <begin_vertex>",`#include <begin_vertex>
 vCover = cover;`),a.fragmentShader=a.fragmentShader.replace("#include <common>",`#include <common>
uniform vec3 cushion; varying float vCover;`).replace("#include <color_fragment>",`#include <color_fragment>
 diffuseColor.rgb = mix( diffuseColor.rgb, cushion, smoothstep( .35, .9, vCover ) );`).replace("#include <lights_physical_fragment>",`#include <lights_physical_fragment>
 { float dull = 1. - .95 * smoothstep( .2, .7, vCover ); material.specularColor *= dull; material.specularColorBlended *= dull; material.specularF90 *= dull; }`)};let r=n.customProgramCacheKey();n.customProgramCacheKey=()=>r+" dressed",s.skeleton.bones.find(a=>a.name==="head").add(qf(t,e,e==="student"?3:null))}var We=(s=0,t=0,e=0)=>new L(s,t,e),qr=De.clamp,Yr=De.lerp,hs=s=>{let t=qr(s,0,1);return t*t*(3-2*t)},Ju=s=>(s=s*7919+104729,()=>(s=s*16807%2147483647,s/2147483647)),ks=Math.PI*2,Gc=40,uv=We(0,.124,.004),dv=.3;function Jf(s){let t=s.skeleton,e=t.boneInverses[t.bones.findIndex(r=>r.name==="head")],n=s.geometry.attributes.position,i=[];for(let r=0;r<n.count;r+=1)i.push(We().fromBufferAttribute(n,r).applyMatrix4(e));return i}function Kf(s,t,e=2){let n=new Float32Array(t);for(let[i,r]of s){let a=Math.round((i/ks+1)*t)%t;n[a]=Math.max(n[a],r)}for(let i=0;i<t&&n.some(r=>!r);i+=1)n=n.map((r,a)=>r||Math.max(n[(a+1)%t],n[(a+t-1)%t]));for(let i=0;i<e;i+=1)n=n.map((r,a)=>Math.max(r*.6+.2*(n[(a+1)%t]+n[(a+t-1)%t]),(r+n[(a+1)%t]+n[(a+t-1)%t])/3));return i=>{let r=(i/ks+1)*t%t,a=Math.floor(r),o=r-a;return n[a%t]*(1-o)+n[(a+1)%t]*o}}function Zf(s,t){let e=new le,n=[];e.setAttribute("position",new Kt(s.flat().flatMap(i=>i.toArray()),3));for(let i=1;i<s.length;i+=1)for(let r=0;r<t;r+=1){let a=(i-1)*t+r,o=(i-1)*t+(r+1)%t;n.push(a,o,a+t,o,o+t,a+t)}return e.setIndex(n),e.computeVertexNormals(),e}function $f(s,t,e,n=.013,i=.0078){let r=Ju(e),a=[];for(let o=0;o<s;o+=1){let{at:l,out:c}=t(r),h=We(r()-.5,r()-.6,r()-.5).normalize().addScaledVector(c,.35).normalize(),u=h.clone().cross(c).normalize(),d=n*(.7+.6*r());u.lengthSq()<.5||a.push({points:[0,1,2].map(f=>l.clone().addScaledVector(h,d*(f/2-.3)).addScaledVector(c,.0015+.004*Math.sin(f*1.5))),normal:c,side:u,wide:i,tone:r(),level:o%3?1:0})}return a}var fv={color:10226963,roughness:.92},pv={color:15328476,roughness:1};function mv(s,t,e){let n=new ce,i=Ju(e),r=e%2?-1:1,a=new Ot;n.position.copy(uv),n.rotation.x=-dv,n.updateMatrix(),a.copy(n.matrix).invert();let o=Jf(s).map(U=>U.applyMatrix4(a)),l=o.filter(U=>Math.abs(U.y)<.016),c=(Math.max(...l.map(U=>U.z))+Math.min(...l.map(U=>U.z)))/2,h=U=>[Math.atan2(U.x,U.z-c),Math.hypot(U.x,U.z-c)],u=Kf(l.map(h).map(([U,N])=>[U,Math.min(N,.118)]),36),d=Math.max(...o.filter(U=>Math.hypot(U.x,U.z-c)<.05).map(U=>U.y))+.008,f=U=>(1-qr(U/d,0,1)**2.5)**.4,p=1;for(let U of o)if(U.y>.01&&U.y<d*.7){let[N,D]=h(U);p=Math.max(p,D/(u(N)*f(U.y)))}p=Math.min(1.12,p);let x=U=>u(U)+.004,g=(U,N,D)=>We(Math.sin(U)*N,D,c+Math.cos(U)*N),m=[],y=d*.6,S=Array.from({length:Gc},(U,N)=>N/Gc*ks);for(let U=0;U<=5;U+=1){let N=Yr(-.012,y,U/5),D=Yr(1,p,hs(N/.03));m.push(S.map(k=>g(k,x(k)*D*f(N),N)))}let b=new Er(We(0,y,c),We(r*.01,y+.1,c-.01),We(r*.12,y+.135,c-.045),We(r*.146,y-.035-.02*i(),c-.04)),E=16,M=i()*6,_=We(1,0,0);for(let U=1;U<=E;U+=1){let N=U/E,D=b.getPoint(N),k=b.getTangent(N*hs(N/.65)),Y=_.clone().cross(k).normalize();_=k.clone().cross(Y).normalize();let it=hs(N/.2)*(1-hs((N-.65)/.35));m.push(S.map(ht=>{let H=x(ht)*p*f(y),B=Yr(H,.046,hs(N*2.4))*(1-N)**.75+.009,K=1+it*(.07*Math.sin(ht*3+M+N*7)+.085*Math.sin(N*30+M+1.4*Math.sin(ht*2+M)));return D.clone().addScaledVector(_,Math.sin(ht)*B*K).addScaledVector(Y,Math.cos(ht)*B*K)}))}let v=new Vt(Zf(m,Gc),new he({...fv,side:Ie})),R=new he(pv),A=(U,N)=>{let D=1+.09*Math.sin(U*13+2*Math.sin(N*2))+.07*Math.sin(U*21+N*3);return g(U,x(U)+.004+.011*D*Math.cos(N),.0175*D*Math.sin(N))},P=10,F=Zf(Array.from({length:P+1},(U,N)=>S.map(D=>A(D,N/P*ks))),Gc),C=b.getPoint(1),V=new yi(.021,14,10).deleteAttribute("uv").translate(...C),G=new Vt(Vc([F,V]),R);n.add(v,G,$u([...$f(1050,U=>{let N=U()*ks,D=(U()-.5)*3.6;return{at:A(N,D),out:We(Math.sin(N)*Math.cos(D),Math.sin(D),Math.cos(N)*Math.cos(D))}},11),...$f(200,U=>{let N=U()*2-1,D=U()*ks,k=Math.sqrt(1-N*N),Y=We(k*Math.cos(D),N,k*Math.sin(D));return{at:C.clone().addScaledVector(Y,.02),out:Y}},23,.012)],"fur"));for(let U of[v,G])U.castShadow=U.receiveShadow=!0;if(t){let U=t.geometry.attributes.position,N=We(),D=n.matrix;for(let k=0;k<U.count;k+=1){if(N.fromBufferAttribute(U,k).applyMatrix4(a),N.y<-.006)continue;let[Y,it]=h(N),ht=Math.min(N.y,d-.012),H=(x(Y)-.004)*f(ht);it<H&&ht===N.y||U.setXYZ(k,...g(Y,Math.min(it,H),ht).applyMatrix4(D).toArray())}}return n}function gv(s){let t=new ce,e=Jf(s),n=Ju(77),i=26,r=-.03,a=.006,o=.012,l=Array.from({length:i},(P,F)=>Kf(e.filter(C=>Math.abs(C.y-r-F*a)<.005).map(C=>[Math.atan2(C.x,C.z-o),Math.hypot(C.x,C.z-o)]),48,1)),c=(P,F,C=0)=>{let V=qr((F-r)/a,0,i-1.001),G=Math.floor(V),U=Yr(l[G](P),l[G+1](P),V-G)+C;return We(Math.sin(P)*U,F,o+Math.cos(P)*U)},h=P=>{let F=Math.abs(P);return F<.3?Yr(.031,.044,hs(F/.3)):Yr(.044,.098,hs((F-.3)/.7))},u=(P,F,C=0)=>{let V=P*1.42,G=c(V,h(P),.001),U=c(V*.98,.004+.02*P*P,.016-.006*Math.abs(P)-C),N=We(.052*Math.sin(P*1.5),-.128+.06*P*P,.088+.022*Math.cos(P*1.5)-C*1.5),D=F*F,k=1-F,Y=U.clone().multiplyScalar(2).addScaledVector(G,-.42).addScaledVector(N,-.58);return G.multiplyScalar(k*k).addScaledVector(Y,2*F*k).addScaledVector(N,D)},d=(P,F)=>u(P+.02,F).sub(u(P-.02,F)).cross(u(P,F+.02).sub(u(P,F-.02))).normalize().negate(),f=[];for(let P=0;P<1200;P+=1){let F=(n()*2-1)*.98,C=n()**1.35*.72,V=.24+.2*n(),G=n()*ks,U=.006*n(),N=[];for(let k=0;k<8;k+=1){let Y=k/7,it=Math.min(1.05,C+V*Y);N.push(u(F*(1-.1*Y)+.028*Math.sin(G+Y*4.2+C*9)*Y,it,U-.005*Math.sin(Y*2.6)))}let D=d(qr(F,-.95,.95),qr(C+V*.5,.03,.97));f.push({points:N,normal:D,side:N[7].clone().sub(N[0]).cross(D).normalize(),wide:.0068*(.7+.6*n()),tone:n(),level:P%7?1:0})}for(let P of[-1,1])for(let F=0;F<260;F+=1){let C=.34*n()**1.5,V=.36+.24*n(),G=(n()-.42)*2.8,U=(n()-.6)*.016,N=[],D=it=>{let ht=C+V*it,H=qr(ht/.85,0,1),B=.0075*Math.sin(.5+H*2.6)+.001;return c(P*ht,.056-.012*H-.034*H*H+B*Math.sin(G)+U*it,.002+B*(.35+Math.cos(G))+Math.abs(U)*it)};for(let it=0;it<8;it+=1)N.push(D(it/7));let k=C+V/2,Y=We(P*Math.sin(k)*Math.cos(G),Math.sin(G),Math.cos(k)*Math.cos(G)).normalize();f.push({points:N,normal:Y,side:N[7].clone().sub(N[0]).cross(Y).normalize(),wide:.0038,tone:n(),level:F%4?1:0})}let p=26,x=12,g=new On(1,1,p,x),m=g.attributes.position;for(let P=0;P<=x;P+=1)for(let F=0;F<=p;F+=1)m.setXYZ(P*(p+1)+F,...u((F/p*2-1)*.97,P/x*.94,.007*hs(P/3)).toArray());g.computeVertexNormals();let y=new Vt(g,new he({color:13222841,roughness:1,side:Ie}));y.castShadow=y.receiveShadow=!0;let S=new he({color:14263361,metalness:1,roughness:.25}),b=new he({color:16777215,roughness:.05,transparent:!0,opacity:.1,depthWrite:!1}),E=.034,M=.1,_=Math.max(c(.33,M).z,c(-.33,M).z)+.013,v=[],R=[],A=P=>v.push(new Ts(new ni(P),12,.0011,6));for(let P of[-1,1]){let F=C=>C.scale(1,.86,1).rotateY(P*.12).translate(P*E,M-.004,_);v.push(F(new Ba(.0205,.0012,8,36))),R.push(F(new xi(.0205,28))),A([We(P*(E+.02),M,_-.002),We(P*.068,M+.001,_-.02),We(P*.084,M+.003,.02),We(P*.085,M-.004,-.005)])}return A([We(-E+.0195,M,_),We(0,M+.006,_+.004),We(E-.0195,M,_)]),t.add(y,$u(f,"santa"),new Vt(Vc(v),S),new Vt(Vc(R),b)),t}var xv="bruno";function Wc(s){let t=s.bones.head,e=t.children.find(a=>a.name==="hair"),n=e?.geometry.attributes.position,i=n?.array.slice(),r=[mv(s.head,e,[...s.guest].reduce((a,o)=>a+o.charCodeAt(0),0))];s.guest===xv&&r.push(gv(s.head)),t.add(...r),s.undress=()=>{s.undress=null;for(let a of r)a.removeFromParent(),a.traverse(o=>{o.isMesh&&(o.geometry.dispose(),o.material.dispose())});n&&(n.array.set(i),n.needsUpdate=!0)}}var jf={push:{fps:24,first:0,R:{at:[[-.1427,.1051,-.8145],[-.1438,.1015,-.8166],[-.146,.0959,-.8196],[-.1497,.0895,-.8228],[-.1549,.0824,-.826],[-.1611,.0749,-.829],[-.1674,.0671,-.8317],[-.1731,.0597,-.834],[-.1776,.0534,-.8358],[-.1806,.0489,-.8366],[-.1817,.0465,-.8359],[-.1801,.0455,-.8324],[-.175,.0444,-.8246],[-.1663,.0417,-.8113],[-.155,.037,-.7925],[-.1448,.0323,-.7692],[-.1396,.0307,-.7443],[-.138,.0324,-.7203],[-.1359,.036,-.6983],[-.1325,.0406,-.6779],[-.1301,.0461,-.6599],[-.1299,.0519,-.6469],[-.1311,.0572,-.64],[-.1329,.0603,-.6378],[-.134,.0603,-.6368],[-.1328,.0582,-.6318],[-.1306,.0573,-.6198],[-.1288,.0622,-.6043],[-.1249,.0735,-.5908],[-.1199,.0865,-.5795],[-.1174,.0968,-.5719],[-.1181,.1031,-.5708],[-.1216,.1056,-.5783],[-.128,.1028,-.5952],[-.135,.0938,-.6189],[-.1397,.0815,-.6463],[-.1395,.0703,-.6739],[-.1364,.0634,-.6934]],turn:[[.065,-.7424,-.6434,.175],[.057,-.7337,-.6466,.2008],[.046,-.72,-.6511,.2357],[.0358,-.7046,-.6564,.2672],[.0271,-.6893,-.6625,.292],[.0181,-.6751,-.669,.3105],[.0066,-.6628,-.6748,.3245],[-.0082,-.6525,-.6792,.3359],[-.0239,-.6429,-.6829,.3461],[-.0365,-.6329,-.6865,.3562],[-.0434,-.6247,-.6881,.3667],[-.0447,-.6243,-.6835,.3755],[-.0417,-.6369,-.6708,.3777],[-.0355,-.6628,-.6518,.3669],[-.0274,-.6947,-.6326,.3412],[-.022,-.7195,-.6184,.3152],[-.0237,-.7304,-.6085,.3092],[-.0302,-.7305,-.6055,.3143],[-.0368,-.7265,-.6096,.315],[-.0385,-.7214,-.6178,.3106],[-.0335,-.7124,-.631,.3052],[-.0263,-.6976,-.6489,.3026],[-.0219,-.6805,-.6675,.3014],[-.0207,-.6676,-.68,.3024],[-.0249,-.6655,-.6797,.3073],[-.0349,-.6765,-.6662,.3119],[-.0528,-.6916,-.6465,.3177],[-.0793,-.6999,-.6333,.3206],[-.0954,-.7036,-.6362,.3017],[-.0858,-.7045,-.6478,.2771],[-.0563,-.7012,-.6574,.2701],[-.0277,-.6983,-.6615,.2722],[-.0151,-.7026,-.6578,.271],[-.0156,-.7147,-.6457,.2682],[-.0189,-.7329,-.626,.2657],[-.0038,-.7485,-.6065,.2682],[.0208,-.7585,-.5937,.2679],[.0305,-.7639,-.5901,.2594]],digits:[[.768,.696,.001,-.039,-.149,.075,.065,-.022,.135,.238,.116,.243,.361,.214,.279],[.777,.72,.002,-.038,-.161,.065,.075,-.047,.12,.266,.091,.219,.339,.157,.241],[.785,.748,.005,-.041,-.178,.051,.083,-.08,.101,.306,.056,.187,.318,.082,.191],[.778,.755,.014,-.056,-.19,.041,.078,-.107,.085,.342,.025,.161,.327,.025,.152],[.751,.733,.037,-.084,-.19,.039,.058,-.121,.079,.369,.007,.149,.374,-.002,.133],[.707,.687,.075,-.124,-.174,.048,.028,-.123,.081,.389,.002,.151,.444,-.008,.127],[.659,.628,.121,-.168,-.143,.067,-0,-.117,.088,.406,.01,.165,.511,-.009,.123],[.616,.569,.165,-.209,-.102,.091,-.001,-.108,.098,.422,.03,.185,.552,-.014,.114],[.585,.519,.2,-.238,-.059,.115,-.001,-.096,.106,.425,.057,.203,.552,-.013,.105],[.566,.484,.222,-.238,-.026,.135,-.001,-.082,.111,.425,.088,.212,.552,.01,.109],[.557,.468,.231,-.238,-.005,.145,-.001,-.061,.113,.425,.123,.208,.524,.068,.133],[.553,.473,.23,-.238,.012,.143,-.001,-.026,.113,.425,.171,.195,.476,.157,.177],[.545,.497,.223,-.238,.045,.13,.003,.032,.115,.425,.242,.184,.431,.271,.238],[.525,.538,.216,-.227,.119,.115,.031,.123,.128,.409,.336,.183,.394,.397,.311],[.483,.591,.216,-.191,.259,.108,.094,.244,.164,.343,.438,.199,.355,.525,.393],[.418,.646,.226,-.169,.45,.113,.157,.37,.224,.267,.526,.241,.316,.635,.475],[.349,.689,.247,-.187,.633,.115,.164,.458,.287,.221,.577,.316,.307,.712,.536],[.306,.711,.272,-.224,.757,.104,.131,.488,.33,.21,.58,.418,.307,.764,.56],[.304,.726,.291,-.238,.819,.087,.125,.479,.345,.207,.555,.532,.307,.824,.543],[.327,.745,.295,-.238,.833,.077,.157,.458,.331,.199,.537,.645,.307,.906,.509],[.336,.757,.286,-.238,.808,.078,.182,.447,.286,.192,.542,.74,.307,.996,.497],[.315,.759,.267,-.238,.745,.083,.186,.458,.211,.194,.567,.809,.307,1.081,.533],[.286,.767,.236,-.237,.666,.087,.196,.488,.124,.206,.601,.853,.307,1.156,.599],[.258,.789,.211,-.218,.613,.095,.215,.523,.056,.218,.636,.882,.307,1.212,.644],[.233,.812,.22,-.176,.588,.107,.233,.542,.025,.213,.675,.903,.307,1.234,.632],[.243,.796,.235,-.139,.545,.119,.234,.53,.029,.208,.71,.9,.334,1.206,.565],[.293,.714,.227,-.149,.453,.129,.196,.475,.057,.238,.714,.831,.414,1.128,.457],[.341,.616,.205,-.194,.339,.135,.135,.384,.089,.288,.66,.666,.504,1.02,.327],[.376,.565,.182,-.221,.238,.134,.091,.289,.105,.324,.566,.438,.552,.914,.199],[.421,.55,.148,-.209,.158,.133,.069,.229,.103,.335,.482,.229,.552,.829,.097],[.463,.531,.103,-.176,.106,.141,.062,.204,.1,.321,.436,.103,.552,.775,.036],[.479,.509,.063,-.142,.084,.157,.067,.189,.109,.305,.416,.06,.552,.755,.01],[.458,.483,.044,-.12,.076,.174,.077,.172,.135,.318,.415,.06,.552,.76,.004],[.407,.443,.06,-.112,.073,.185,.093,.157,.164,.356,.427,.071,.552,.765,.007],[.363,.41,.1,-.096,.065,.192,.113,.156,.172,.394,.44,.071,.552,.748,.013],[.364,.387,.141,-.053,.056,.199,.132,.18,.15,.414,.449,.055,.552,.704,.017],[.425,.366,.165,-.002,.054,.208,.146,.217,.111,.411,.457,.031,.552,.641,.02],[.501,.36,.171,.006,.055,.211,.153,.244,.082,.403,.465,.015,.552,.589,.023]],grip:[[-.1002,.104,-.6645],[-.0959,.1008,-.6693],[-.0906,.0958,-.6761],[-.0869,.0894,-.6829],[-.0855,.0817,-.6886],[-.0856,.0726,-.6932],[-.0862,.0628,-.6973],[-.0862,.0531,-.7015],[-.0854,.0443,-.7058],[-.0837,.0372,-.7095],[-.081,.033,-.7115],[-.0771,.0323,-.7098],[-.0719,.0335,-.7021],[-.0663,.0332,-.6868],[-.0622,.028,-.664],[-.0594,.0192,-.638],[-.0557,.014,-.6147],[-.0521,.0137,-.5941],[-.0494,.0146,-.5746],[-.0473,.0154,-.5561],[-.0468,.0163,-.5397],[-.0479,.0166,-.5286],[-.0498,.0156,-.5245],[-.0518,.0137,-.5255],[-.0533,.0124,-.5268],[-.0514,.0148,-.5224],[-.0438,.024,-.5093],[-.0349,.039,-.49],[-.0315,.0547,-.4676],[-.032,.0692,-.4475],[-.0339,.0818,-.435],[-.0375,.0905,-.4314],[-.0443,.0954,-.437],[-.0543,.0973,-.4511],[-.0657,.0952,-.4722],[-.0759,.0906,-.4974],[-.0807,.0856,-.5237],[-.0792,.0807,-.5436]]},L:{at:[[.1679,.0805,-.8792],[.1623,.0729,-.8717],[.1541,.0651,-.859],[.1454,.0617,-.8433],[.1377,.061,-.8277],[.1324,.0598,-.8159],[.1284,.0569,-.8091],[.1237,.0534,-.8054],[.1183,.051,-.8015],[.1139,.05,-.7957],[.112,.0493,-.7885],[.1123,.0484,-.7818],[.1147,.0475,-.7763],[.119,.0464,-.7717],[.125,.0456,-.7668],[.1329,.0474,-.7607],[.143,.0534,-.7526],[.154,.0624,-.742],[.1636,.0708,-.7298],[.1705,.0762,-.7171],[.1745,.0784,-.7048],[.1767,.0785,-.6938],[.1777,.0775,-.6848],[.1778,.076,-.6783],[.1768,.074,-.6743],[.1742,.0715,-.6717],[.1702,.0686,-.6675],[.1651,.0666,-.6583],[.1594,.0684,-.6425],[.1535,.0763,-.6213],[.1475,.0888,-.5975],[.1419,.1018,-.5757],[.1369,.112,-.5632],[.1332,.1177,-.5688],[.1311,.1175,-.5967],[.1311,.1101,-.6436],[.1325,.0981,-.6968],[.134,.0886,-.7341]],turn:[[-.0273,.7868,.5523,.274],[-.0448,.7918,.5547,.2518],[-.0621,.7888,.5656,.2326],[-.0565,.77,.5887,.2395],[-.0282,.742,.6152,.2651],[.0019,.7171,.6339,.2896],[.0167,.7028,.6434,.303],[.0104,.701,.6471,.2997],[-.0174,.7085,.6459,.2838],[-.0602,.7188,.639,.2672],[-.0987,.7285,.629,.253],[-.1177,.7365,.6206,.2421],[-.1129,.7404,.6183,.2383],[-.0817,.7372,.6251,.2431],[-.0304,.7244,.6406,.2528],[.0156,.7018,.6623,.2617],[.0295,.675,.6874,.2663],[.007,.6506,.7115,.2652],[-.0374,.6325,.7296,.2575],[-.0865,.6226,.7386,.2436],[-.1301,.6209,.7392,.2261],[-.1638,.6239,.7349,.2093],[-.1851,.6279,.7299,.1969],[-.1919,.633,.725,.1918],[-.1823,.6404,.72,.1953],[-.1551,.6512,.7143,.2041],[-.1119,.6671,.7064,.2087],[-.0594,.6862,.6964,.2016],[-.0111,.7008,.6878,.189],[.0211,.7042,.6846,.187],[.0338,.6985,.6861,.2006],[.0286,.6922,.6865,.2208],[.0163,.6918,.6815,.2382],[.0126,.6956,.6743,.2476],[.0211,.6999,.6681,.2515],[.0315,.7043,.6618,.2551],[.0319,.7092,.6548,.2595],[.0248,.7128,.6499,.2627]],digits:[[.603,.572,.101,.006,-.179,.412,.226,.044,.353,.382,.444,.115,.514,.782,.014],[.49,.543,.154,-.009,-.153,.374,.225,.032,.341,.336,.379,.116,.474,.705,.017],[.364,.506,.2,-.045,-.116,.312,.208,.015,.307,.285,.291,.105,.441,.589,.018],[.322,.477,.185,-.098,-.085,.243,.163,.001,.252,.268,.228,.077,.455,.482,.015],[.358,.459,.12,-.135,-.059,.182,.102,-.003,.19,.279,.205,.045,.505,.409,.011],[.388,.437,.06,-.127,-.019,.142,.051,.013,.143,.29,.215,.02,.547,.376,.006],[.375,.393,.038,-.089,.037,.125,.036,.048,.123,.297,.245,.01,.552,.385,.003],[.347,.335,.052,-.074,.086,.128,.06,.081,.132,.321,.289,.015,.552,.44,.002],[.343,.29,.084,-.111,.11,.148,.094,.09,.167,.364,.344,.037,.552,.541,.002],[.374,.273,.118,-.178,.109,.183,.104,.071,.218,.406,.403,.072,.552,.665,.006],[.432,.279,.135,-.235,.089,.223,.095,.049,.268,.425,.454,.109,.552,.779,.015],[.511,.304,.128,-.238,.065,.254,.089,.046,.297,.425,.491,.131,.552,.852,.027],[.601,.348,.099,-.238,.045,.271,.086,.066,.298,.425,.509,.131,.552,.861,.038],[.685,.405,.068,-.223,.029,.27,.075,.093,.27,.4,.501,.11,.552,.807,.042],[.743,.462,.056,-.155,.012,.26,.049,.11,.224,.357,.47,.083,.529,.714,.038],[.764,.506,.071,-.077,-.008,.243,.016,.108,.173,.324,.43,.066,.497,.622,.032],[.749,.526,.104,-.032,-.031,.221,-.001,.091,.132,.329,.402,.064,.488,.565,.033],[.71,.528,.143,-.038,-.054,.191,-.001,.066,.11,.369,.394,.075,.511,.56,.043],[.657,.516,.179,-.085,-.077,.155,-.001,.041,.108,.414,.403,.089,.546,.598,.059],[.598,.497,.207,-.146,-.097,.116,.032,.021,.122,.425,.423,.103,.552,.66,.072],[.539,.472,.225,-.203,-.112,.082,.078,.008,.144,.425,.447,.116,.552,.727,.078],[.482,.446,.231,-.238,-.117,.058,.119,-0,.168,.425,.469,.129,.552,.785,.08],[.431,.421,.226,-.238,-.11,.047,.139,-.003,.187,.425,.486,.142,.552,.826,.08],[.387,.398,.209,-.238,-.089,.052,.129,.002,.198,.425,.495,.158,.552,.842,.081],[.352,.38,.184,-.238,-.054,.07,.095,.017,.2,.425,.493,.177,.552,.831,.085],[.328,.37,.155,-.217,-.007,.096,.057,.045,.192,.425,.476,.193,.552,.79,.091],[.314,.369,.126,-.183,.053,.121,.048,.088,.176,.425,.439,.196,.552,.716,.094],[.311,.378,.103,-.156,.123,.134,.083,.144,.15,.425,.383,.176,.552,.616,.088],[.318,.394,.084,-.145,.194,.13,.141,.197,.116,.388,.321,.135,.552,.508,.07],[.335,.412,.068,-.143,.251,.109,.179,.228,.079,.343,.267,.085,.534,.418,.045],[.367,.428,.052,-.143,.272,.081,.176,.225,.045,.307,.229,.041,.511,.363,.022],[.425,.444,.039,-.142,.249,.054,.146,.202,.025,.299,.213,.015,.513,.338,.008],[.516,.459,.03,-.127,.202,.036,.121,.179,.019,.326,.216,.004,.539,.328,.002],[.615,.461,.02,-.089,.158,.031,.124,.163,.022,.371,.222,.001,.552,.318,.001],[.663,.443,.012,-.049,.128,.036,.144,.154,.024,.409,.219,0,.552,.3,.002],[.632,.415,.01,-.03,.11,.047,.161,.155,.022,.424,.212,0,.552,.279,.005],[.559,.395,.011,-.033,.107,.064,.168,.161,.022,.419,.21,0,.552,.265,.012],[.506,.387,.011,-.04,.113,.079,.168,.168,.024,.411,.212,0,.552,.261,.018]],grip:[[.0967,.1031,-.7434],[.0962,.0973,-.7309],[.092,.0894,-.7129],[.0817,.0828,-.6955],[.0691,.0773,-.6811],[.0598,.0718,-.6705],[.0542,.0656,-.6634],[.0506,.0589,-.6585],[.0456,.0532,-.655],[.0374,.0501,-.6523],[.0302,.0487,-.6493],[.0276,.0473,-.646],[.0295,.0456,-.6429],[.0357,.0435,-.6388],[.0454,.0407,-.6321],[.0569,.0376,-.6238],[.0676,.035,-.6156],[.0763,.033,-.6079],[.0832,.0309,-.5994],[.0887,.0282,-.5893],[.0934,.0256,-.5777],[.0971,.0236,-.5659],[.0994,.0222,-.5557],[.0998,.022,-.5481],[.0981,.0234,-.5429],[.0959,.0262,-.5381],[.0968,.0305,-.5293],[.103,.0362,-.513],[.1102,.044,-.4904],[.1106,.0556,-.4655],[.1021,.0707,-.4418],[.0886,.0863,-.4229],[.0755,.0997,-.415],[.0684,.109,-.4241],[.0683,.1124,-.4524],[.0716,.1086,-.4968],[.074,.0994,-.5476],[.0741,.0914,-.5841]]}},deal:{fps:24,first:20,R:{at:[[-.1702,.0945,-.6435],[-.1548,.0912,-.6617],[-.1392,.0879,-.68],[-.1287,.0862,-.6862],[-.1223,.0861,-.6798],[-.1173,.0854,-.6632],[-.1128,.083,-.6368],[-.1093,.0839,-.599],[-.1067,.0886,-.5499],[-.1022,.0908,-.4974],[-.0971,.0901,-.4525],[-.094,.0883,-.424],[-.0936,.086,-.4141],[-.096,.0849,-.42],[-.1005,.0853,-.4377],[-.105,.0885,-.4627],[-.1071,.0949,-.4917],[-.105,.1,-.5255],[-.098,.1,-.5651],[-.0876,.0988,-.6078],[-.0786,.0986,-.6453],[-.0738,.0992,-.6702],[-.0693,.0999,-.6827],[-.0602,.1016,-.6868],[-.0462,.102,-.686],[-.0347,.102,-.6841]],turn:[[.3383,-.274,-.7783,.4524],[.344,-.2555,-.7819,.4528],[.346,-.262,-.7842,.4435],[.3426,-.2759,-.7869,.4328],[.3447,-.2762,-.7892,.4268],[.3572,-.2814,-.7829,.4246],[.3625,-.3251,-.7662,.4193],[.3397,-.4143,-.7481,.3914],[.2769,-.5146,-.7397,.3338],[.2149,-.5888,-.7364,.2545],[.1692,-.6314,-.7341,.1839],[.1373,-.6488,-.7342,.1452],[.1204,-.6475,-.7408,.1326],[.1177,-.6426,-.7442,.1394],[.1264,-.6385,-.7428,.1571],[.145,-.6271,-.7389,.1994],[.1688,-.5992,-.7326,.2752],[.1842,-.553,-.7316,.3536],[.1912,-.4936,-.7481,.4001],[.2105,-.4293,-.777,.4095],[.2148,-.3839,-.8013,.4054],[.2132,-.3599,-.8124,.4063],[.2139,-.3548,-.8141,.4069],[.204,-.371,-.8148,.396],[.1701,-.4026,-.8119,.387],[.1322,-.4256,-.8031,.3954]],digits:[[.07,1.08,.108,.006,.597,.299,.1,.629,.782,.181,.813,.68,.307,1.27,.242],[.071,1.058,.257,.006,.582,.426,.152,.708,.803,.181,.848,.715,.307,1.296,.284],[.07,1.001,.396,.006,.57,.552,.212,.811,.865,.181,.914,.791,.307,1.332,.357],[.07,.935,.441,.006,.565,.612,.243,.882,.93,.181,.974,.858,.307,1.348,.432],[.07,.879,.423,.006,.571,.634,.243,.926,.951,.181,1.014,.861,.307,1.335,.467],[.072,.809,.359,.006,.606,.655,.221,.963,.903,.181,1.052,.792,.307,1.314,.445],[.075,.704,.239,.006,.669,.645,.139,1.004,.802,.181,1.107,.675,.307,1.327,.397],[.076,.578,.112,.006,.756,.577,.044,1.035,.696,.181,1.17,.55,.307,1.35,.342],[.083,.465,.046,.006,.898,.506,-.001,1.038,.675,.181,1.226,.474,.307,1.353,.292],[.095,.381,.045,.006,1.087,.488,-.001,1.002,.777,.181,1.27,.461,.307,1.338,.251],[.106,.329,.083,.006,1.252,.507,.007,.913,.938,.199,1.302,.492,.329,1.317,.219],[.108,.311,.137,.006,1.337,.517,.016,.751,1.082,.216,1.322,.544,.357,1.297,.196],[.102,.332,.189,.006,1.355,.49,.032,.522,1.201,.228,1.327,.596,.386,1.283,.183],[.091,.396,.225,.006,1.343,.431,.038,.293,1.318,.233,1.311,.629,.415,1.276,.179],[.083,.501,.237,.006,1.312,.348,.011,.143,1.409,.229,1.271,.635,.443,1.277,.187],[.09,.634,.223,.006,1.264,.255,-.001,.11,1.39,.218,1.211,.622,.465,1.286,.211],[.12,.774,.189,.006,1.194,.175,-.001,.196,1.221,.202,1.144,.612,.476,1.3,.258],[.184,.903,.137,.006,1.089,.147,-.001,.378,1.001,.186,1.085,.632,.468,1.32,.34],[.287,1.001,.074,.006,.944,.212,.003,.598,.867,.181,1.049,.709,.437,1.34,.467],[.392,1.057,.028,.006,.786,.388,.081,.787,.875,.181,1.053,.86,.384,1.355,.647],[.412,1.075,.07,.006,.686,.668,.154,.935,.989,.181,1.092,1.054,.325,1.36,.86],[.321,1.075,.244,.006,.683,.975,.2,1.044,1.139,.181,1.122,1.206,.307,1.357,1.032],[.229,1.065,.46,.006,.735,1.154,.211,1.087,1.237,.181,1.123,1.279,.307,1.348,1.115],[.242,1.019,.598,.006,.767,1.07,.193,1.101,1.275,.181,1.121,1.313,.307,1.346,1.153],[.342,.945,.673,.006,.818,.831,.159,1.04,1.214,.181,1.108,1.335,.314,1.355,1.177],[.426,.893,.739,.006,.943,.701,.123,.893,1.067,.194,1.071,1.339,.369,1.361,1.179]],grip:[[-.0424,.0525,-.5954],[-.0293,.0458,-.6202],[-.0189,.0371,-.6384],[-.0118,.0315,-.6416],[-.0058,.03,-.6332],[-.0016,.0316,-.6117],[-9e-4,.0346,-.5707],[-.0076,.0395,-.5117],[-.0188,.0446,-.4487],[-.0309,.0437,-.3914],[-.0405,.0399,-.3465],[-.0456,.0353,-.3194],[-.0478,.0277,-.3111],[-.0487,.0218,-.3182],[-.0487,.0189,-.3363],[-.0419,.0223,-.3632],[-.0243,.0356,-.3989],[-.0017,.0501,-.4453],[.0192,.055,-.5012],[.0351,.0539,-.558],[.0421,.0505,-.6089],[.0376,.0476,-.6439],[.0305,.0458,-.6595],[.0361,.042,-.6591],[.0539,.0366,-.6513],[.0661,.0381,-.651]]}},rake:{fps:24,first:0,R:{at:[[-.1137,.0719,-.3596],[-.1152,.0694,-.3619],[-.1169,.0657,-.3653],[-.1173,.0621,-.37],[-.1163,.0593,-.3764],[-.1161,.0577,-.383],[-.1177,.0571,-.3884],[-.1201,.0571,-.3927],[-.1218,.0574,-.3993],[-.1223,.0576,-.4104],[-.1212,.057,-.4245],[-.1191,.0558,-.4396],[-.1174,.0549,-.4547],[-.1167,.055,-.4696],[-.116,.0546,-.4846],[-.1149,.053,-.501],[-.1134,.0501,-.5196],[-.1118,.0464,-.5393],[-.1105,.0433,-.5582],[-.1098,.0414,-.5754],[-.1088,.04,-.5908],[-.1071,.0381,-.6047],[-.1054,.0359,-.6171],[-.1039,.0339,-.6278],[-.1026,.0323,-.6367],[-.1018,.0309,-.6437],[-.1016,.0301,-.6485],[-.1025,.03,-.6509],[-.1038,.0306,-.6507],[-.1056,.0317,-.6489],[-.1078,.0334,-.6462],[-.1102,.0354,-.6432],[-.1123,.0374,-.6401],[-.1141,.0391,-.6373],[-.1151,.0395,-.6352],[-.115,.038,-.6348],[-.114,.0361,-.636],[-.1128,.035,-.6385],[-.1116,.0351,-.6422],[-.111,.0355,-.6473],[-.1116,.0362,-.6533],[-.1147,.0377,-.6599],[-.1212,.0411,-.6667],[-.1303,.0463,-.6748],[-.1404,.0521,-.6865],[-.1519,.0575,-.7026],[-.1657,.0625,-.7226],[-.1811,.0671,-.7458],[-.1966,.0709,-.7734],[-.2114,.0724,-.8064],[-.2246,.0712,-.844],[-.2371,.0687,-.8831],[-.2514,.067,-.9199]],turn:[[.2587,-.6192,-.5649,.4801],[.2273,-.603,-.575,.5041],[.183,-.5791,-.5878,.5344],[.1485,-.5591,-.5978,.5549],[.1353,-.5484,-.6039,.5625],[.1336,-.5397,-.608,.5668],[.1315,-.5281,-.6134,.5724],[.1262,-.5155,-.6212,.5765],[.1207,-.5054,-.6298,.5774],[.1167,-.5008,-.6359,.5755],[.1177,-.5048,-.6375,.5701],[.1248,-.5124,-.6356,.5638],[.1333,-.5164,-.6348,.5591],[.1378,-.5153,-.6385,.5548],[.1402,-.5131,-.6428,.5513],[.1422,-.5152,-.643,.5485],[.1452,-.524,-.6364,.5471],[.1496,-.5351,-.6259,.5473],[.1565,-.54,-.6198,.5475],[.1677,-.5369,-.6189,.5482],[.1798,-.534,-.6178,.5485],[.1891,-.5368,-.6127,.5483],[.1932,-.5426,-.6056,.549],[.1935,-.5479,-.6003,.5495],[.1935,-.5517,-.5968,.5495],[.1937,-.5551,-.5935,.5496],[.1919,-.5586,-.5914,.549],[.1852,-.5605,-.5917,.549],[.1736,-.5594,-.5942,.5512],[.163,-.5542,-.5987,.5548],[.1572,-.5449,-.6048,.5591],[.1579,-.5325,-.6112,.5638],[.165,-.5187,-.6172,.5682],[.174,-.5069,-.6219,.571],[.1805,-.5028,-.6215,.573],[.1812,-.5098,-.615,.5736],[.1746,-.5242,-.6069,.5713],[.1638,-.5397,-.6016,.5656],[.1555,-.5551,-.5981,.5568],[.1546,-.5692,-.5936,.5475],[.1614,-.5795,-.5884,.5402],[.1718,-.5876,-.5851,.5318],[.1795,-.5933,-.5865,.5213],[.1851,-.5956,-.5907,.512],[.1918,-.5986,-.5938,.5023],[.1982,-.6055,-.5947,.4903],[.1998,-.6117,-.5982,.4776],[.1983,-.6117,-.607,.467],[.194,-.6096,-.6186,.4561],[.1821,-.614,-.6286,.4412],[.1657,-.6275,-.6344,.4199],[.1518,-.6409,-.6398,.396],[.1399,-.6466,-.6512,.3718]],digits:[[.364,.033,.334,.004,1.191,.547,.052,1.001,.067,.278,1.25,.04,.321,1.268,.033],[.417,.038,.412,.006,1.212,.52,.081,1.039,.147,.321,1.232,.087,.309,1.265,.03],[.495,.042,.525,.006,1.24,.484,.123,1.088,.287,.379,1.197,.173,.307,1.252,.031],[.564,.038,.627,.006,1.264,.46,.157,1.118,.447,.421,1.155,.282,.307,1.228,.045],[.604,.019,.697,.006,1.284,.446,.17,1.11,.582,.425,1.119,.38,.307,1.205,.074],[.618,.003,.739,.006,1.294,.429,.168,1.064,.672,.416,1.095,.445,.307,1.194,.108],[.622,.008,.761,.006,1.286,.408,.154,.995,.733,.384,1.075,.471,.307,1.183,.125],[.628,.025,.766,.006,1.259,.388,.125,.907,.775,.341,1.054,.463,.307,1.155,.113],[.628,.043,.759,.006,1.23,.367,.09,.817,.809,.287,1.035,.439,.307,1.117,.085],[.619,.057,.747,.006,1.22,.35,.067,.746,.846,.236,1.029,.425,.307,1.09,.065],[.604,.067,.734,.006,1.24,.34,.059,.706,.884,.207,1.035,.426,.307,1.082,.058],[.59,.072,.722,.006,1.27,.334,.059,.693,.905,.197,1.043,.429,.307,1.09,.057],[.578,.074,.71,.006,1.285,.326,.063,.698,.898,.192,1.046,.428,.307,1.112,.061],[.572,.074,.704,.006,1.283,.324,.066,.716,.872,.191,1.044,.433,.307,1.141,.065],[.574,.07,.704,.006,1.275,.335,.068,.747,.851,.197,1.042,.451,.307,1.167,.068],[.578,.068,.71,.006,1.28,.355,.073,.784,.846,.209,1.043,.476,.307,1.187,.066],[.575,.07,.715,.006,1.297,.374,.084,.82,.848,.217,1.053,.495,.307,1.204,.063],[.566,.076,.716,.006,1.311,.394,.098,.856,.844,.213,1.071,.501,.307,1.221,.062],[.559,.083,.71,.006,1.313,.425,.102,.893,.825,.201,1.089,.49,.307,1.232,.06],[.555,.098,.695,.006,1.301,.467,.091,.932,.794,.19,1.102,.468,.307,1.235,.055],[.552,.122,.677,.006,1.284,.508,.079,.968,.761,.183,1.115,.446,.307,1.236,.047],[.545,.149,.661,.006,1.272,.539,.078,.997,.74,.182,1.127,.431,.307,1.244,.04],[.535,.168,.652,.006,1.272,.553,.087,1.014,.736,.185,1.139,.429,.307,1.262,.036],[.527,.172,.65,.006,1.281,.55,.1,1.021,.749,.19,1.149,.442,.307,1.284,.037],[.525,.165,.654,.006,1.29,.545,.116,1.018,.768,.193,1.156,.461,.307,1.301,.041],[.526,.156,.663,.006,1.297,.543,.136,1.006,.784,.194,1.156,.476,.307,1.311,.049],[.525,.15,.673,.006,1.301,.538,.159,.987,.796,.198,1.149,.487,.307,1.314,.057],[.517,.149,.679,.006,1.309,.516,.183,.965,.809,.206,1.14,.501,.307,1.309,.064],[.499,.153,.678,.006,1.322,.476,.203,.942,.824,.212,1.128,.517,.307,1.298,.07],[.477,.164,.666,.006,1.336,.432,.211,.913,.837,.211,1.113,.525,.307,1.28,.072],[.457,.178,.647,.006,1.341,.392,.201,.872,.842,.204,1.097,.518,.307,1.26,.069],[.44,.188,.626,.006,1.331,.355,.174,.824,.841,.194,1.082,.502,.307,1.244,.064],[.427,.193,.613,.006,1.307,.323,.137,.783,.839,.188,1.07,.48,.307,1.231,.059],[.419,.204,.609,.006,1.287,.302,.105,.755,.836,.195,1.063,.456,.307,1.223,.055],[.413,.227,.61,.006,1.286,.296,.091,.746,.837,.212,1.064,.435,.307,1.218,.054],[.399,.27,.606,.006,1.309,.304,.098,.748,.849,.231,1.075,.421,.307,1.217,.057],[.374,.328,.59,.006,1.336,.32,.118,.755,.871,.244,1.096,.413,.307,1.217,.061],[.344,.384,.563,.006,1.35,.345,.135,.765,.889,.252,1.123,.403,.307,1.218,.063],[.32,.418,.529,.006,1.347,.378,.137,.784,.883,.258,1.154,.385,.307,1.219,.059],[.297,.423,.488,.006,1.335,.408,.118,.817,.833,.264,1.184,.352,.307,1.22,.052],[.27,.416,.441,.006,1.319,.414,.08,.861,.723,.271,1.209,.31,.345,1.217,.045],[.254,.413,.399,.006,1.304,.393,.037,.911,.562,.276,1.23,.276,.401,1.211,.043],[.273,.417,.371,.006,1.294,.367,.004,.962,.392,.276,1.253,.261,.446,1.211,.05],[.308,.424,.359,.006,1.293,.358,-.001,1.01,.262,.272,1.275,.26,.465,1.231,.063],[.323,.434,.354,.006,1.295,.378,-.001,1.044,.192,.266,1.29,.265,.465,1.264,.076],[.31,.46,.345,.006,1.295,.418,-.001,1.059,.173,.259,1.296,.276,.464,1.29,.086],[.295,.506,.34,.006,1.284,.461,-.001,1.057,.187,.251,1.29,.297,.472,1.301,.095],[.294,.555,.344,.006,1.257,.495,-.001,1.042,.219,.247,1.271,.319,.493,1.302,.103],[.305,.587,.349,.006,1.216,.531,-.001,1.02,.258,.248,1.245,.341,.518,1.299,.111],[.309,.593,.347,.006,1.16,.574,-.001,.996,.295,.25,1.22,.366,.537,1.298,.119],[.301,.585,.344,.006,1.085,.611,-.001,.965,.32,.246,1.198,.388,.542,1.302,.132],[.292,.582,.353,.006,.984,.61,.003,.923,.326,.233,1.17,.385,.538,1.306,.148],[.297,.59,.372,.006,.875,.552,.016,.88,.314,.214,1.123,.343,.535,1.29,.158]],grip:[[-.0174,.1304,-.2708],[-.0087,.1267,-.2901],[-5e-4,.1208,-.319],[.0023,.1151,-.346],[.0021,.1111,-.3631],[.0019,.108,-.3725],[.0015,.1048,-.3786],[.0019,.1021,-.3822],[.0032,.0999,-.3867],[.0038,.0974,-.396],[.0033,.0951,-.408],[.0029,.0935,-.4203],[.0036,.0923,-.433],[.0048,.0909,-.4469],[.0052,.0895,-.4629],[.0048,.088,-.4809],[.004,.0859,-.4997],[.0036,.0839,-.5187],[.0037,.082,-.5375],[.0043,.0804,-.5551],[.0053,.0789,-.5705],[.0062,.0772,-.5835],[.0067,.0755,-.5953],[.007,.0744,-.606],[.007,.0738,-.6149],[.0072,.0734,-.6211],[.0072,.0729,-.6245],[.0068,.0719,-.6264],[.0064,.0704,-.6275],[.0063,.0691,-.6269],[.0066,.0685,-.6244],[.0072,.0687,-.6205],[.0074,.0691,-.6165],[.0072,.069,-.6128],[.0065,.068,-.6102],[.0052,.0653,-.6091],[.0038,.0608,-.61],[.0029,.0565,-.612],[.0022,.0551,-.6145],[.0019,.0568,-.6169],[.0021,.0597,-.6175],[.0011,.0629,-.6156],[-.0038,.0679,-.6138],[-.0125,.0744,-.6163],[-.0242,.0793,-.6244],[-.0387,.0812,-.6377],[-.0552,.08,-.6561],[-.0721,.0773,-.6794],[-.0887,.075,-.7077],[-.1054,.0724,-.7408],[-.1223,.0676,-.7756],[-.1396,.0602,-.8088],[-.1584,.0507,-.8395]]}},peek:{fps:24,first:0,R:{at:[[-.1354,.0824,.5317],[-.1327,.0688,.5445],[-.1287,.049,.5634],[-.1246,.0305,.5813],[-.1212,.018,.5935],[-.1193,.013,.5993],[-.1184,.0142,.6003],[-.1169,.0197,.597],[-.1136,.0268,.5908],[-.1088,.0324,.5836],[-.1044,.0345,.5767],[-.1013,.0339,.5716],[-.0988,.0317,.5695],[-.097,.0284,.57],[-.0959,.0236,.5726],[-.0952,.0178,.5769],[-.0941,.0123,.5824],[-.0924,.0088,.5881],[-.0899,.0084,.5935],[-.0875,.0112,.5976],[-.0862,.0162,.5988],[-.0864,.0217,.5981],[-.0875,.0256,.5983],[-.0888,.027,.6016],[-.0894,.0259,.6073],[-.0885,.0235,.6131],[-.0863,.0216,.6165],[-.0843,.0215,.6163],[-.0841,.0234,.6116],[-.0853,.0272,.6044],[-.0867,.0328,.5981],[-.0876,.0384,.5941],[-.088,.0428,.593],[-.0874,.045,.5942],[-.0864,.0447,.596],[-.0864,.0435,.5976],[-.0873,.0425,.5985],[-.0884,.0417,.599],[-.0896,.0409,.5994],[-.0904,.0402,.6004],[-.0906,.0397,.6015]],turn:[[-.0507,-.8339,-.5198,.1783],[-.0593,-.8297,-.5227,.1868],[-.0753,-.8223,-.5263,.203],[-.095,-.8143,-.5281,.2214],[-.1128,-.809,-.5264,.2358],[-.1262,-.8039,-.5246,.2502],[-.1381,-.7953,-.5263,.2672],[-.1487,-.7847,-.5361,.2735],[-.159,-.7752,-.5514,.264],[-.1679,-.7709,-.5623,.2477],[-.1742,-.7729,-.5635,.234],[-.1804,-.778,-.5574,.2269],[-.1852,-.7835,-.5496,.2229],[-.1878,-.79,-.5395,.2226],[-.1903,-.7996,-.5229,.2256],[-.1948,-.8122,-.5003,.2283],[-.2055,-.8235,-.4772,.2279],[-.2223,-.8303,-.4606,.2215],[-.2327,-.8337,-.4525,.2144],[-.221,-.8338,-.4573,.2165],[-.1857,-.8278,-.4771,.2293],[-.1447,-.8173,-.5007,.2456],[-.1138,-.8086,-.5176,.2555],[-.0947,-.8072,-.5219,.259],[-.0802,-.8143,-.5108,.2638],[-.0642,-.8264,-.4874,.2744],[-.0452,-.8382,-.4639,.2832],[-.0317,-.8488,-.446,.2821],[-.0301,-.86,-.4275,.277],[-.0347,-.8698,-.4026,.2832],[-.0356,-.8739,-.3771,.3047],[-.0214,-.8721,-.3646,.3256],[.0122,-.8641,-.3676,.3435],[.0589,-.8487,-.3769,.3662],[.1034,-.832,-.3837,.3872],[.1265,-.8204,-.3833,.405],[.128,-.8117,-.3781,.4263],[.1261,-.8009,-.37,.4536],[.1296,-.7903,-.3634,.476],[.1348,-.7854,-.3584,.4863],[.1377,-.7854,-.3547,.4882]],digits:[[.648,.751,.222,-.176,.391,.756,.06,.551,.753,.343,.552,.733,.389,.709,.637],[.683,.749,.193,-.187,.353,.728,.039,.518,.732,.347,.505,.725,.426,.674,.637],[.725,.741,.155,-.193,.31,.674,.017,.484,.69,.343,.453,.697,.464,.613,.623],[.752,.718,.128,-.184,.292,.611,.009,.471,.632,.324,.43,.642,.482,.546,.589],[.757,.687,.119,-.161,.31,.566,.018,.483,.58,.303,.444,.572,.475,.502,.541],[.744,.668,.123,-.116,.356,.564,.048,.513,.559,.287,.49,.515,.438,.503,.493],[.722,.668,.134,-.064,.417,.611,.087,.551,.578,.276,.548,.489,.38,.542,.455],[.701,.67,.149,-.034,.477,.685,.111,.586,.617,.269,.598,.492,.339,.589,.436],[.681,.662,.17,-.038,.521,.75,.109,.612,.651,.261,.63,.508,.334,.613,.437],[.658,.647,.196,-.062,.538,.783,.092,.626,.667,.249,.641,.52,.349,.604,.449],[.63,.627,.224,-.084,.539,.787,.075,.63,.668,.237,.64,.525,.362,.577,.466],[.603,.608,.25,-.096,.542,.789,.065,.634,.664,.231,.641,.531,.363,.561,.485],[.586,.594,.272,-.102,.562,.804,.064,.644,.665,.237,.651,.544,.353,.58,.507],[.583,.588,.291,-.111,.595,.828,.065,.655,.67,.249,.668,.563,.339,.625,.528],[.594,.587,.313,-.124,.629,.846,.062,.657,.671,.262,.687,.581,.326,.682,.547],[.609,.578,.343,-.139,.653,.847,.051,.645,.669,.272,.708,.598,.319,.748,.572],[.608,.541,.381,-.152,.668,.84,.035,.643,.682,.275,.74,.618,.321,.822,.611],[.58,.479,.421,-.166,.677,.836,.023,.675,.724,.274,.788,.645,.329,.89,.654],[.537,.415,.44,-.185,.666,.834,.019,.733,.779,.273,.847,.677,.34,.944,.692],[.5,.369,.423,-.207,.622,.821,.014,.791,.823,.273,.914,.707,.35,.996,.731],[.476,.334,.377,-.225,.551,.79,.004,.838,.841,.271,.979,.726,.353,1.045,.77],[.454,.301,.331,-.238,.472,.746,-.001,.866,.838,.271,1.02,.728,.354,1.068,.799],[.423,.274,.309,-.238,.402,.696,-.001,.87,.824,.275,1.023,.719,.352,1.053,.81],[.371,.26,.326,-.238,.341,.648,-.001,.842,.805,.28,.997,.717,.343,1.015,.805],[.293,.269,.383,-.237,.287,.606,-.001,.78,.782,.279,.956,.736,.324,.981,.796],[.222,.3,.453,-.206,.251,.584,.001,.688,.754,.272,.92,.775,.307,.967,.792],[.205,.343,.504,-.174,.24,.591,.001,.593,.733,.263,.892,.816,.307,.972,.793],[.254,.397,.534,-.147,.248,.624,.004,.527,.733,.258,.863,.839,.307,.98,.788],[.338,.469,.57,-.12,.263,.672,.014,.494,.75,.256,.82,.832,.307,.976,.768],[.408,.546,.623,-.096,.283,.725,.026,.484,.771,.252,.764,.803,.315,.957,.73],[.437,.604,.676,-.088,.306,.773,.038,.494,.791,.252,.71,.768,.325,.928,.681],[.439,.63,.705,-.103,.311,.797,.053,.515,.8,.274,.681,.743,.329,.903,.628],[.442,.628,.699,-.133,.28,.782,.08,.539,.791,.32,.682,.723,.328,.888,.577],[.463,.616,.663,-.159,.23,.736,.118,.562,.764,.373,.693,.696,.323,.88,.531],[.497,.61,.605,-.174,.212,.689,.147,.582,.731,.407,.7,.667,.318,.87,.497],[.521,.618,.538,-.186,.269,.665,.147,.604,.707,.407,.704,.657,.313,.851,.481],[.519,.634,.479,-.2,.377,.659,.123,.631,.702,.377,.709,.671,.308,.822,.482],[.502,.653,.436,-.211,.472,.651,.093,.649,.706,.34,.714,.694,.307,.794,.495],[.487,.671,.409,-.217,.524,.639,.07,.651,.709,.312,.714,.71,.307,.771,.513],[.486,.682,.389,-.22,.541,.631,.056,.644,.712,.299,.706,.719,.307,.753,.527],[.49,.685,.378,-.221,.544,.627,.051,.637,.714,.296,.697,.723,.307,.742,.535]],grip:[[-.0477,.081,.6453],[-.0395,.0678,.6549],[-.0272,.0487,.6687],[-.015,.0311,.6809],[-.0062,.0195,.6885],[-.0017,.0134,.6904],[0,.0101,.6865],[2e-4,.008,.6792],[6e-4,.0068,.6719],[.0022,.0069,.6667],[.0044,.008,.6633],[.0063,.0088,.6609],[.0073,.008,.6596],[.008,.0064,.6594],[.0089,.0048,.6606],[.0102,.0039,.6639],[.0122,.0039,.6688],[.0139,.0049,.6747],[.0158,.0084,.6814],[.0186,.0155,.6875],[.0214,.0256,.6918],[.0224,.0362,.6945],[.0208,.0447,.6988],[.0167,.051,.7066],[.01,.0566,.7168],[.0034,.0623,.7253],[0,.067,.7295],[-6e-4,.0698,.7288],[-5e-4,.0721,.7219],[-.0011,.0767,.7101],[-.0019,.0843,.6976],[-.0038,.0929,.6905],[-.0064,.1018,.6904],[-.0083,.1105,.6938],[-.009,.116,.6972],[-.0074,.1168,.697],[-.0034,.1151,.6925],[1e-4,.1148,.6866],[.0011,.1157,.6828],[6e-4,.1169,.6818],[2e-4,.118,.6822]]}}};var Hs=(s=0,t=0,e=0)=>new L(s,t,e),Ku=Hs(0,1,0),yv=s=>{let t=Math.min(1,Math.max(0,s));return t*t*(3-2*t)},vv=s=>s.other||(s.other={at:s.at.map(([t,e,n])=>[-t,e,n]),grip:s.grip.map(([t,e,n])=>[-t,e,n]),turn:s.turn.map(([t,e,n,i])=>[t,-e,-n,i]),digits:s.digits}),Xc=class{constructor(t,e,n,{from:i,till:r,rate:a=1,blend:o=.22,stay:l=!1}={}){let c=jf[t];this.first=c.first,this.fps=c.fps,this.data=c[e]||vv(c.R),this.stay=l,this.next=[],this.speed=0,this.frame=i,this.till=r,this.rate=a,this.blend=o,this.age=0,this.keys=n.map(h=>{let u=this.read("at",h.f,Hs()),d=this.read("grip",h.f,Hs()).sub(u).applyAxisAngle(Ku,h.yaw||0);return{f:h.f,yaw:h.yaw||0,off:Hs(h.to[0]-u.x-d.x,h.high||0,h.to[1]-u.z-d.z)}}),this.done=new Promise(h=>{this.finish=u=>{this.over=!0,h(u);for(let d of[this,...this.next])d.there&&d.there();this.there=null,this.next=[]}})}row(t,e){let n=this.data[t],i=Math.min(n.length-1,Math.max(0,e-this.first)),r=Math.min(n.length-2,Math.floor(i));return[n[r],n[r+1],i-r]}read(t,e,n){let[i,r,a]=this.row(t,e);return n.set(i[0]+(r[0]-i[0])*a,i[1]+(r[1]-i[1])*a,i[2]+(r[2]-i[2])*a)}now(){let t=this.frame,e=this.keys,n=0;for(;n<e.length-2&&t>e[n+1].f;)n+=1;let i=e[n],r=e[n+1]||i,a=i===r?0:yv((t-i.f)/(r.f-i.f)),o=i.yaw+(r.yaw-i.yaw)*a,l=this.read("at",t,Hs()).add(i.off.clone().lerp(r.off,a)),c=this.read("grip",t,Hs()).sub(this.read("at",t,Hs())).applyAxisAngle(Ku,o).add(l),[h,u,d]=this.row("turn",t),f=new ve(...h).slerp(new ve(...u),d).premultiply(new ve().setFromAxisAngle(Ku,o)),[p,x,g]=this.row("digits",t),m=[0,1,2,3,4].map(y=>[0,1,2].map(S=>p[y*3+S]+(x[y*3+S]-p[y*3+S])*g));return{at:l,turn:f,digits:m,grip:c}}until(t){return Math.max(0,(t-this.frame)/this.fps/this.rate)}run(t,e=1){return new Promise(n=>{this.over?n():this.next.push({till:t,rate:e,there:n})})}step(t){this.age+=t;let e=Math.sign(this.till-this.frame)||1;if(this.speed+=(e*this.rate-this.speed)*(this.age<.03?1:1-Math.exp(-t*22)),this.frame+=t*this.fps*this.speed,(this.till-this.frame)*e>0)return!1;this.there&&(this.there(),this.there=null);let n=this.next.shift();return n?(this.till=n.till,this.rate=n.rate,this.there=n.there,!1):(this.frame=this.till,this.stay?(this.speed=0,!1):!0)}};var qc={edge:{value:new Ct().setRGB(1,.62,.36)}},Mv={vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }",depthTest:!1,depthWrite:!1},ju=s=>{let t=new Vt(new On(2,2),new fn({...Mv,...s}));return t.frustumCulled=!1,t};function Qf(s,t,e){let n=`varying vec2 vUv; uniform sampler2D wall; uniform float boost; const vec2 px = vec2(1. / 1600., 1. / 350.);
    vec3 at(vec2 p, float l){ p.y = clamp(1. - abs(1. - abs(p.y)), .006, .994); vec3 c = textureLod(wall, p, l).rgb; float m = dot(c, vec3(.3, .55, .15)); return c * (1. + boost * m * m * m); }`,i=(p,x,g)=>new dn(p,x,{type:mn,generateMipmaps:g,minFilter:g?Oi:je,depthBuffer:!1,wrapS:Zi}),r={value:t},a={value:e.boost},o=i(320,70,!1),l=i(1600,350,!0),c=ju({uniforms:{wall:r,boost:a},fragmentShader:`${n}
    void main(){ vec3 g = vec3(0.); float k = 0.;
      for (int i = 0; i < 160; i++) { float f = sqrt((float(i) + .5) / 160.), a = float(i) * 2.39996, w = (1. - f) * (1. - f); g += max(vec3(0.), at(vUv + vec2(cos(a), sin(a)) * f * 150. * px, 5.) - .3) * w; k += w; }
      gl_FragColor = vec4(g / k, 1.); }`}),h=ju({uniforms:{wall:r,boost:a,glow:{value:o.texture},power:{value:e.glow},blur:{value:e.blur},tint:{value:new Ct().setRGB(...e.tint)},haze:{value:new ne(...e.haze)},vivid:{value:e.vivid}},fragmentShader:`${n} uniform sampler2D glow; uniform float power, blur, vivid; uniform vec3 tint; uniform vec4 haze;
      void main(){ vec3 c = vec3(0.); float n = 0.;
        for (int i = 0; i < 24; i++) { float f = sqrt((float(i) + .5) / 24.), a = float(i) * 2.39996; vec3 s = at(vUv + vec2(cos(a), sin(a)) * f * blur * px, 0.); float w = 1. + .4 * dot(s, vec3(.33)); c += s * w; n += w; }
        c = c / n + texture2D(glow, vUv).rgb * power; c = max(vec3(0.), mix(vec3(dot(c, vec3(.3, .55, .15))), c, vivid)) * tint;
        gl_FragColor = vec4(mix(c, haze.rgb, haze.a * exp(-vUv.y * 2.4)), 1.); }`}),u=s.getRenderTarget(),d=new Rs,f=new $i;for(let[p,x]of[[c,o],[h,l]])f.add(p),s.setRenderTarget(x),s.render(f,d),f.remove(p),p.geometry.dispose(),p.material.dispose();return s.setRenderTarget(u),o.dispose(),l.texture.anisotropy=4,l}function tp(s,t,e,n){let i=new $i,r=[],a=(f,p,x,g,m,y,S)=>{let b=new Vt(f,new hn({color:new Ct().setRGB(p,x,g),side:Ie}));b.position.set(m,y,S),i.add(b),r.push(b)},o=t.parent,[l,c,h]=e.lamp;i.add(t);for(let f of[-.8,0,.8])a(new yi(.17,12,8),l,c,h,f,2.1,0);if(e.window){let[f,p,x,g,m,y,S]=e.window;a(new yi(S/2,16,12),f,p,x,g,m,y)}a(new xi(1,32).rotateX(-Math.PI/2).scale(1.35,1,.75),...n,0,.74,0);let u=new ss(s),d=u.fromScene(i,0,.05,20,{size:128,position:new L(0,1.25,0)});u.dispose();for(let f of r)f.geometry.dispose(),f.material.dispose();return o.add(t),d}function ep(s){let t=ju({uniforms:{power:{value:0},low:{value:0}},transparent:!0,toneMapped:!1,fragmentShader:`varying vec2 vUv; uniform float power, low;
    void main(){ vec2 v = (vUv - vec2(.5, .6)) * vec2(1.05, 1.1); float a = power * smoothstep(.12, .95, dot(v, v) * 2.2) + low * (1. - smoothstep(0., .42, vUv.y));
      a += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) * .012; gl_FragColor = vec4(.004, .005, .008, clamp(a, 0., 1.)); }`});return t.renderOrder=999,t.castShadow=t.receiveShadow=!1,t.userData.set=(e,n)=>{t.material.uniforms.power.value=e,t.material.uniforms.low.value=n},s.add(t),t}function uo(s,t,e=null,n=null){let i=new he({map:s.map,normalMap:s.normalMap,normalScale:s.normalScale.clone().multiplyScalar(t[0]>.2?.55:.8),roughnessMap:s.roughnessMap,roughness:1,metalness:0,envMapIntensity:1.7});return i.onBeforeCompile=r=>{r.uniforms.wrap={value:new L(...t)},r.uniforms.airEdge=qc.edge;let a=Xt.lights_physical_pars_fragment.replace("reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );",`vec3 softIrradiance = clamp( ( vec3( dot( geometryNormal, directLight.direction ) ) + wrap ) / ( 1. + wrap ), 0., 1. ) * directLight.color;
	reflectedLight.directDiffuse += softIrradiance * diffuseBRDF * ( 1.0 - F );`);r.fragmentShader=r.fragmentShader.replace("#include <lights_physical_fragment>",`#include <lights_physical_fragment>
 float shine = `+(t[0]>.2?"mix(.2, .55, smoothstep(.03, .10, dot(diffuseColor.rgb, vec3(.3333))))":".55")+"; material.roughness = max( material.roughness, .34 ); material.specularColor *= shine; material.specularColorBlended *= shine;"),r.fragmentShader=r.fragmentShader.replace("#include <opaque_fragment>",`{
      vec3 V = normalize( vViewPosition ), up = normalize( ( viewMatrix * vec4( 0., 1., 0., 0. ) ).xyz );
      float edge = pow( 1. - saturate( dot( normal, V ) ), 3. ), high = dot( normal, up );
      outgoingLight += diffuseColor.rgb * ( airEdge * edge * ( .55 + .45 * high ) * 1.5 + vec3( ${t[0]>.2?".26, .17, .13":".10, .20, .13"} ) * saturate( -high ) * .8 );
      float level = cameraPosition.y + dot( viewMatrix[1].xyz, - vViewPosition ); // the lamps do not reach the lap
      outgoingLight *= mix( 1., mix( .32, 1., smoothstep( .74, 1.16, level ) ), smoothstep( .45, .7, viewMatrix[1].y ) );
    }
    #include <opaque_fragment>`),r.fragmentShader=r.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
    #ifdef USE_MAP
    { vec3 calm = texture2D( map, vMapUv, 4.5 ).rgb; float l = dot( diffuseColor.rgb, vec3( .3333 ) ), m = dot( calm, vec3( .3333 ) );
      diffuseColor.rgb = mix( diffuseColor.rgb, calm, ${t[0]>.2?".22":".6"} * smoothstep( .35, .85, 1. - l / max( m, .001 ) ) * smoothstep( .02, .08, m ) * ( 1. - smoothstep( .06, .16, distance( diffuseColor.rgb / max( l, .004 ), calm / max( m, .004 ) ) * .33 ) ) ); } // only from the same cloth: further away in the picture lies something else
    #endif`),e!==null&&(r.vertexShader=`varying float high0;
`+r.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 high0 = position.y;`),r.fragmentShader=`varying float high0;
`+r.fragmentShader.replace("#include <lights_physical_fragment>",`diffuseColor.rgb = mix( diffuseColor.rgb, min( diffuseColor.rgb, vec3( .013, .0135, .016 ) ), 1. - smoothstep( ${(e-.006).toFixed(4)}, ${(e+.002).toFixed(4)}, high0 ) );
      #include <lights_physical_fragment>`)),r.fragmentShader=`uniform vec3 airEdge;
`+r.fragmentShader,n&&bv(r,n),a.includes("softIrradiance")&&(r.fragmentShader=r.fragmentShader.replace("#include <lights_physical_pars_fragment>",`uniform vec3 wrap;
`+a))},i.customProgramCacheKey=()=>`skin ${t[0]>.2} ${e} ${!!n}`,i}function bv(s,t){s.uniforms.eyeAt={value:t.map(e=>e.at)},s.uniforms.eyeSize={value:t.map(e=>e.size)},s.vertexShader=`varying vec3 bound0;
`+s.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 bound0 = position;`),s.fragmentShader=`varying vec3 bound0; uniform vec3 eyeAt[2]; uniform vec3 eyeSize[2];
`+s.fragmentShader.replace("#include <opaque_fragment>",`for ( int i = 0; i < 2; i ++ ) {
      vec2 e = ( bound0.xy - eyeAt[i].xy ) / eyeSize[i].xy; float in_ = ( 1. - smoothstep( .55, 1., length( e ) ) ) * step( abs( bound0.z - eyeAt[i].z ), .03 );
      if ( in_ <= 0. ) continue;
      float l = dot( diffuseColor.rgb, vec3( .3333 ) ), pale = smoothstep( .12, .4, l );
      outgoingLight *= mix( 1., mix( .62, .36, smoothstep( -.3, .6, e.y ) ), in_ * mix( .55, 1., pale ) );
      // the pale rim that the scan painted under the eye belongs to the skin
      float grey = 1. - smoothstep( .25, .5, ( max( diffuseColor.r, max( diffuseColor.g, diffuseColor.b ) ) - min( diffuseColor.r, min( diffuseColor.g, diffuseColor.b ) ) ) / max( .001, max( diffuseColor.r, max( diffuseColor.g, diffuseColor.b ) ) ) );
      outgoingLight *= mix( vec3( 1. ), vec3( .72, .48, .38 ), in_ * pale * grey * ( 1. - smoothstep( -.4, -.08, e.y ) ) );
      vec2 g = ( e - vec2( -.16, .2 ) ) * eyeSize[i].xy / eyeSize[i].y; outgoingLight += vec3( 1., .95, .88 ) * in_ * ( 1.5 * ( 1. - smoothstep( .10, .2, length( g ) ) ) );
    }
    #include <opaque_fragment>`)}function ap(s,t=[]){let e=Math.max(0,t.indexOf("blink")),n=s.morphAttributes.position?.[e],i=s.attributes.position;if(!n)return null;let r=0;for(let h=0;h<n.count;h+=1)r=Math.max(r,Math.hypot(n.getX(h),n.getY(h),n.getZ(h)));let a=[new In,new In],o=new L,l=[];for(let h=0;h<n.count;h+=1)Math.hypot(n.getX(h),n.getY(h),n.getZ(h))>r*.3&&l.push(o.fromBufferAttribute(i,h).clone());let c=l.reduce((h,u)=>h+u.x,0)/Math.max(1,l.length);for(let h of l)a[h.x<c?0:1].expandByPoint(h);return a.some(h=>h.isEmpty()||h.max.x-h.min.x<1e-4||h.max.y-h.min.y<1e-4)?null:a.map(h=>{let u=h.getCenter(new L),d=h.getSize(new L).multiplyScalar(.5);return u.y-=d.y*.85,d.x*=1.7,d.y*=1.4,{at:u,size:d}})}var np=s=>Math.min(1,Math.max(0,s)),co=s=>{let t=Math.min(1,Math.max(0,s));return t*t*(3-2*t)},Ti=(s,t)=>Math.sin(s*.61+t)*.5+Math.sin(s*1.13+t*2.3)*.3+Math.sin(s*2.17+t*4.1)*.2;function us(s,t,e,n,i){let r=n*i,a=1/(1+r+.48*r*r+.235*r*r*r),o=s-e,l=(t+n*o)*i;return[e+(o+l)*a,(t-n*l)*a]}var ip=.22,ho=.7415,Ai={near:-.735,far:-.59,top:.806},Re=(s,t,e)=>new L(s,t,e),Cn=()=>new ve,sp=(s,t)=>{let e=s.clone().normalize(),n=e.clone().cross(t).normalize(),i=n.clone().cross(e).normalize();return new Ot().makeBasis(n,e,i)},rp=/^(hips|spine|chest|head|clav|root|rig)/,wv=Re(),Sv=Re(),Yc=class{constructor(t,{home:e,lap:n=!1}={}){this.lap=n,this.root=t,this.bones={},this.bind={},t.updateMatrixWorld(!0),t.traverse(r=>{r.isBone&&(this.bones[r.name]=r),r.morphTargetInfluences&&(this.head=r)});for(let[r,a]of Object.entries(this.bones))this.bind[r]={q:a.getWorldQuaternion(Cn()),p:a.getWorldPosition(Re()),local:a.quaternion.clone()};t.traverse(r=>{r.userData.rest&&r.quaternion.fromArray(r.userData.rest),r.userData.moved&&(r.position.fromArray(r.userData.moved[0]),r.scale.fromArray(r.userData.moved[1]))}),this.rest={};for(let[r,a]of Object.entries(this.bones))this.rest[r]=a.quaternion.clone();this.arms={};for(let r of["L","R"]){let a=u=>this.bind[u+r].p,o=u=>a(u+"c").clone().lerp(a(u+"b"),-.85),l=a("hand"),c=o("f2").add(o("f3")).multiplyScalar(.5).sub(l),h=o("f1").sub(l).cross(o("f4").sub(l)).normalize();h.z<0&&h.negate(),this.arms[r]={upper:a("upper").distanceTo(a("lower")),lower:a("lower").distanceTo(l),dUpper:a("lower").clone().sub(a("upper")).normalize(),dLower:l.clone().sub(a("lower")).normalize(),back:h,frame:sp(c,h)}}this.grip=.105,this.floor=()=>ho,this.touch={L:null,R:null},this.firm={L:0,R:0};let i=(r,a,o,l,c,h)=>({at:Re(r,.806,a),aim:Re(o,.752,l),roll:c,tip:0,curl:h,thumb:8,spread:.25,pace:15,elbow:Re(Math.sign(r)*.3,.5,-.9)});this.home=e?e(i):{L:i(.215,-.55,.17,-.385,6,[20,23,27,32]),R:i(-.1,-.56,-.078,-.41,-5,[17,21,26,32])},this.desk=this.home,n&&(this.home=Object.fromEntries([["L",1],["R",-1]].map(([r,a])=>[r,{...this.copy(this.desk[r]),at:Re(a*.13,.63,-.83),aim:Re(a*.1,.5,-.78),roll:0,elbow:Re(a*.28,.72,-1.15)}]))),this.hands={L:this.copy(this.home.L),R:this.copy(this.home.R)},this.live={};for(let r of["L","R"])this.live[r]={...this.copy(this.home[r]),v:{at:Re(0,0,0),aim:Re(0,0,0),elbow:Re(0,0,0),roll:0,tip:0,thumb:0,spread:0,curl:[0,0,0,0]}};this.films={L:null,R:null},this.speed=0,this.reach=0,this.extra=0,this.lack=0,this.sway=0,this.body={bend:2.6,turn:.45,most:.14,back:0,wrist:46},this.drum=0,this.face={smile:0,frown:0,browUp:0},this.mood={smile:0,frown:0,browUp:0},this.talkUntil=0,this.lean=0,this.gesture={yaw:0,pitch:0,heave:0},this.shoulders=0,this.upright=!1,this.look=Re(0,1.2,.8),this.yaw=this.pitch=0,this.seed=Math.random()*20,this.afoot=!1;for(let[r,a]of Object.entries(this.bones))rp.test(r)||a.quaternion.copy(this.bind[r].local);this.chain()}chain(){this.links=new Map;let t=e=>{e===this.root||this.links.has(e)||(t(e.parent),this.links.set(e,{below:[],old:!0,start:null}))};for(let[e,n]of Object.entries(this.bones))/^(spine|chest|clav[LR]|head|(upper|lower|hand)[LR])$/.test(e)&&(t(n),this.links.get(n).start=rp.test(e)?this.rest[e]:this.bind[e].local);for(let[e,n]of this.links)for(let i=e.parent;i!==this.root;i=i.parent)this.links.get(i).below.push(n)}world(t){let e=this.links.get(t);return e?(e.old&&(t.updateMatrix(),t.matrixWorld.multiplyMatrices(this.world(t.parent),t.matrix),e.old=!1),t.matrixWorld):this.root.matrixWorld}copy(t){return{at:t.at.clone(),aim:t.aim.clone(),roll:t.roll,tip:t.tip,curl:[...t.curl],thumb:t.thumb,spread:t.spread,pace:t.pace,elbow:t.elbow.clone()}}hand(t,e,n,i=.03,r=ie.io){let a=this.hands[t],o=this.copy(a),l={...this.copy(a),tip:0,...e};a.token={},a.pace=e.pace||15,a.fist=e.fist||0;let c=a.token;return be(n,h=>{a.token===c&&(a.at.lerpVectors(o.at,l.at,h),a.at.y+=Math.sin(h*Math.PI)*i,a.aim.lerpVectors(o.aim,l.aim,h),a.aim.y+=Math.sin(h*Math.PI)*i*.8,a.elbow.lerpVectors(o.elbow,l.elbow,h),a.roll=o.roll+(l.roll-o.roll)*h,a.tip=o.tip+(l.tip-o.tip)*h,a.thumb=o.thumb+(l.thumb-o.thumb)*h,a.spread=o.spread+(l.spread-o.spread)*h,a.curl=o.curl.map((u,d)=>u+(l.curl[d]-u)*h))},r).then(()=>a.token===c)}yawOfSeat(){return this.root.updateWorldMatrix(!0,!1),new Xn().setFromQuaternion(this.root.getWorldQuaternion(Cn()),"YXZ").y}held(t,e=Re()){let n=this.rootPos(this.bones["hand"+t],Re()),i=this.live[t].aim.clone().sub(n).setY(0).normalize();return this.root.localToWorld(e.copy(n).addScaledVector(i,this.grip))}inHand(t,e){let n=this.held(t),i=this.root.localToWorld(this.rootPos(this.bones["hand"+t],Re())),r=n.clone().sub(i).setY(0).normalize(),a=e.clone().sub(n);return[a.x*r.x+a.z*r.z,a.x*r.z-a.z*r.x]}fromHand(t,[e,n]){let i=this.held(t),r=this.root.localToWorld(this.rootPos(this.bones["hand"+t],Re())),a=i.clone().sub(r).setY(0).normalize();return i.set(i.x+a.x*e+a.z*n,i.y,i.z+a.z*e-a.x*n)}async settle(t,e=.006,n=.3){let i=this.hands[t],r=i.token;for(let a=0;a<n&&i.token===r&&this.live[t].at.distanceTo(i.at)>e;a+=.03)await Rt(.03)}film(t,e,n,i){let r=this.hands[t],a=this.live[t],o=new Xc(e,t,n,i),l=o.now(),c=this.palms[t].digits;return r.token={},o.token=r.token,o.offAt=a.at.clone().sub(Re(l.at.x,l.at.y+ho,l.at.z)),o.offTurn=(a.drawn||l.turn).clone().multiply(l.turn.clone().invert()),o.offDigits=l.digits.map((h,u)=>h.map((d,f)=>c[u].q[f]-d)),this.films[t]&&this.films[t].finish(!1),this.films[t]=o,o}project(t,e){let n=this.films[t],i=this.hands[t],r=this.live[t];if(!n)return r.taken=Math.max(0,(r.taken||0)-e/.3),!1;if(i.token!==n.token)return this.films[t]=null,n.finish(!1),!1;let a=n.step(e),o=n.now(),l=1-co(n.age/n.blend),c=r.at.clone(),h=r.aim.clone();this.clock=(this.clock||this.seed)+e*.5,r.at.set(o.at.x+Ti(this.clock,5)*.0012,o.at.y+ho+Ti(this.clock,8)*8e-4,o.at.z+Ti(this.clock,2)*.0012).addScaledVector(n.offAt,l),r.turn=Cn().slerp(n.offTurn,l).multiply(o.turn),r.digits=o.digits.map((p,x)=>p.map((g,m)=>g+n.offDigits[x][m]*l)),r.taken=1;let u=Re(0,1,0).applyQuaternion(r.turn),d=Re(0,0,1).applyQuaternion(r.turn),f=d.multiplyScalar(u.z).addScaledVector(u,-d.z/(u.z||1));return r.aim.copy(r.at).addScaledVector(u,.14),r.roll=De.radToDeg(Math.atan2(f.x,f.y)),e>0&&(r.v.at.copy(r.at).sub(c).divideScalar(e),r.v.aim.copy(r.aim).sub(h).divideScalar(e),r.v.roll=0),r.curl=r.digits.slice(1).map(p=>De.clamp(De.radToDeg(p[1]+p[2])/1.75,0,70)),r.tip=i.tip=r.v.tip=0,i.at.copy(r.at),i.aim.copy(r.aim),i.roll=r.roll,i.curl=[...r.curl],a&&(this.films[t]=null,n.finish(!0)),!0}goHome(t,e=.5){let n=this.copy(this.home[t]),i=r=>(Math.random()-.5)*r;return n.at.x+=i(.03),n.at.z+=i(.024),n.aim.x+=i(.04),n.aim.z+=i(.02),n.roll+=i(8),n.curl=n.curl.map(r=>r+i(9)),this.lap?this.resting(t)?this.hand(t,n,.4,0):this.hand(t,this.edge(t),e*.8,.03,ie.in).then(r=>r&&this.hand(t,n,.4,0,ie.out)):this.hand(t,n,e,.045)}edge(t){let e=t==="L"?1:-1,n=this.desk[t];return{...this.copy(n),at:Re(e*.15,.89,-.785),aim:Re(e*.12,.85,-.65),roll:0}}resting(t){let e=this.live[t].at;return e.y<.83&&e.z<Ai.near}async ready(...t){this.lap&&await Promise.all(t.filter(e=>this.resting(e)).map(e=>this.hand(e,{...this.edge(e),pace:24},.3,0,ie.in)))}ease(t,e){let n=0;for(let a of["L","R"]){let o=this.hands[a],l=this.live[a],c=l.v,h=o.pace,u=a==="L"?3:9;if(this.project(a,e)){this.squeeze(a,e);for(let d of["x","y","z"])[l.elbow[d],c.elbow[d]]=us(l.elbow[d],c.elbow[d],o.elbow[d],h*.6,e);n=Math.max(n,c.at.length());continue}for(let[d,f,p]of[["at",h,.0016],["aim",h*.8,.003],["elbow",h*.6,.012]])for(let[x,g]of["x","y","z"].entries()){let m=o[d][g]+Ti(t*1.3,u+x*5+this.seed)*p*(g==="y"&&d!=="elbow"?.3:1);[l[d][g],c[d][g]]=us(l[d][g],c[d][g],m,f,e)}[l.roll,c.roll]=us(l.roll,c.roll,o.roll+Ti(t,u+2)*1.5,h*.8,e),[l.tip,c.tip]=us(l.tip,c.tip,o.tip,h*.8,e),[l.thumb,c.thumb]=us(l.thumb,c.thumb,o.thumb,h,e),[l.spread,c.spread]=us(l.spread,c.spread,o.spread,h,e),l.fist=(l.fist||0)+((o.fist||0)-(l.fist||0))*(1-Math.exp(-e*40));for(let d=0;d<4;d+=1){let f=o.curl[d]+Ti(t*.9,u*2+d*3+this.seed)*2.2;if(a==="L"&&this.drum>t){let p=(t*1.55-(3-d)*.13)%1;p>0&&p<.34&&(f-=Math.sin(p/.34*Math.PI)*15)}[l.curl[d],c.curl[d]]=us(l.curl[d],c.curl[d],f,h*(1.25-d*.1),e)}this.squeeze(a,e),n=Math.max(n,c.at.length())}this.speed=n;let i=Math.max(this.live.L.at.z,this.live.R.at.z),r=1-Math.exp(-e*6);this.extra=this.afoot?0:De.clamp(this.extra+(this.upright?-1.2*e:this.lack>.003?this.lack*28*e:i<-.47?-1.2*e:-this.body.back*e),0,.42),this.lack=0,this.reach+=((this.upright||this.afoot?0:De.clamp((i+.52)*this.body.bend,0,.5))+this.extra-this.reach)*(1-Math.exp(-e*9)),this.sway+=(De.clamp((this.live.L.at.z-this.live.R.at.z)*this.body.turn,-this.body.most,this.body.most)-this.sway)*r}squeeze(t,e){let n=this.closing&&this.closing[t];this.firm[t]+=((n?1:0)-this.firm[t])*(1-Math.exp(-e*16)),this.firm[t]<.01&&!n&&(this.touch[t]=null)}leaning(t){let e=this.bones.head.getWorldPosition(new L);return(this.reach<.004||!this.restAt)&&(this.restAt=e.clone()),t.lerp(e.sub(this.restAt),.5)}leanTo(t,e=.5){let n=this.lean;return be(e,i=>{this.lean=n+(t-n)*i})}rootQuat(t,e){return this.world(t).decompose(wv,e,Sv),e.premultiply(this.inv)}rootPos(t,e){return t.getWorldPosition(e),this.root.worldToLocal(e)}setQuat(t,e){t.quaternion.copy(this.rootQuat(t.parent,Cn()).invert().multiply(e));let n=this.links.get(t);n.old=!0;for(let i of n.below)i.old=!0}turn(t,e,n){let i=this.bones[t];if(!i||!n)return;let r=Cn().setFromAxisAngle(e,n).multiply(this.rootQuat(i,Cn()));this.setQuat(i,r)}arm(t){let e=this.live[t],n=this.arms[t],i=this.bones["upper"+t],r=this.bones["lower"+t],a=this.bones["hand"+t],o=Re().setFromMatrixPosition(this.world(i)).applyMatrix4(this.back),l=e.at.clone();this.afoot||(l.y=Math.max(l.y,ho+.034,l.z<Ai.far?Ai.top+.034:0)),!this.afoot&&l.z<Ai.near&&(l.y=Math.max(e.at.y,Ai.top+.034-(Ai.near-l.z)*6)),l.y+=e.rise||0;let c=n.upper+n.lower,h=t==="L"?1:-1,u=(U,N)=>{let D=U.clone().sub(o),k=D.length()-c*.99,Y=Math.min(D.length(),c*.995);D.normalize();let it=o.clone().addScaledVector(D,Y),ht=(n.upper**2+Y**2-n.lower**2)/(2*n.upper*Y),H=Re(0,-.6,-.8);H.addScaledVector(D,-H.dot(D)).normalize();let B=H.clone().cross(D).multiplyScalar(h).normalize();B.x*h<0&&B.negate();let K=o.clone().addScaledVector(D,n.upper*ht).addScaledVector(H.multiplyScalar(Math.cos(N)).addScaledVector(B,Math.sin(N)),n.upper*Math.sqrt(Math.max(0,1-ht*ht)));return{T:it,E:K,need:k}},d=({T:U,E:N})=>{if(this.afoot||U.z<=Ai.near)return .02;let D=np((-.665-U.z)/Math.min(-.001,N.z-U.z)),k=np((N.z+.64)/.14);return U.y+(N.y-U.y)*D-Ai.top-.046+k*k*(3-2*k)*(Ai.top-ho)},f=ip,p=d(u(l,ip));for(;p<0&&f<1.7;){let U=d(u(l,f+.15));if(U>=0){f+=.15*p/(p-U);break}f+=.15,p=U}[e.wing,e.wingV]=e.wing===void 0?[f,0]:us(e.wing,e.wingV,f,f>e.wing?12:7,this.dt);let{T:x,E:g,need:m}=u(l,e.wing);this.lack=Math.max(this.lack,m);let y=De.degToRad(e.roll),S=De.degToRad(e.tip),b=Cn().setFromRotationMatrix(sp(e.aim.clone().sub(x),Re(Math.sin(y),Math.cos(y)*Math.cos(S),-Math.cos(y)*Math.sin(S))));e.taken>0&&e.turn&&b.slerp(e.turn,co(e.taken)),e.drawn=b.clone();for(let U=0;U<2;U+=1){let N=x.clone().sub(g).normalize(),D=Re(0,1,0).applyQuaternion(b),k=N.angleTo(D),Y=this.body.wrist*Math.PI/180,it=Y*.7,ht=Y-it;if(k<=it)break;let H=k-it,B=Cn().setFromAxisAngle(D.clone().cross(N).normalize(),H-ht*(1-Math.exp(-H/ht))),K=x.clone().addScaledVector(D,.13);b.premultiply(B),{T:x,E:g}=u(K.addScaledVector(D.applyQuaternion(B),-.13),e.wing)}let E=(U,N,D,k,Y)=>{let it=this.rootQuat(U.parent,Cn()).multiply(Cn().copy(this.bindParent(N)).invert()).multiply(this.bind[N].q),ht=D.clone().applyQuaternion(it.clone().multiply(this.bind[N].q.clone().invert())),H=Cn().setFromUnitVectors(ht,Y.clone().sub(k).normalize()).multiply(it);return this.setQuat(U,H),H};E(i,"upper"+t,n.dUpper,o,g);let M=E(r,"lower"+t,n.dLower,g,x),_=b.clone().multiply(Cn().setFromRotationMatrix(n.frame).invert()),v=x.clone().sub(g).normalize(),R=U=>U.addScaledVector(v,-U.dot(v)).normalize(),A=R(n.back.clone().applyQuaternion(M.clone().multiply(this.bind["lower"+t].q.clone().invert()))),P=R(n.back.clone().applyQuaternion(_)),F=Math.atan2(v.dot(A.clone().cross(P)),A.dot(P));if(M=Cn().setFromAxisAngle(v,F*.55).multiply(M),this.setQuat(r,M),this.setQuat(a,_.multiply(this.bind["hand"+t].q)),!this.palms)return;this.carrying&&this.carrying.side===t&&this.carrying();let C=this.palms[t],V=this.touch[t];if(C.group.position.copy(x),C.group.quaternion.copy(b),!V&&!this.afoot&&!(e.taken>0)&&this.resting(t)&&e.v.at.lengthSq()<.0025&&(e.nap=(e.nap||0)+1)%5){C.placed();return}C.update({curl:e.curl,thumb:e.thumb,spread:e.spread,fist:e.fist,film:e.taken>0?{q:e.digits,w:co(e.taken)}:null},C.ground=this.afoot||x.z<Ai.near?()=>-9:this.floor,V,this.firm[t],g.clone().applyMatrix4(this.root.matrixWorld).sub(x.clone().applyMatrix4(this.root.matrixWorld)));let G=C.group.position.y-x.y;e.rise=De.clamp((e.rise||0)+(G>4e-4?G*.8:-.0012),0,.04)}giveHands(t,e){this.palms={L:t,R:e},this.root.add(t.group,e.group)}hold(t,e){this.touch[t]=e,this.closing={...this.closing,[t]:!0}}letGo(t){this.closing={...this.closing,[t]:!1}}bindParent(t){let e=this.bones[t].parent;return this.bind[e.name]?this.bind[e.name].q:Cn()}blink(t){let e=(t+this.seed)%9.7,n=0;for(let i of[1.3,4.9,5.25,8.4]){let r=e-i;r>0&&r<.24&&(n=Math.max(n,r<.08?co(r/.08):1-co((r-.08)/.16)))}return n}update(t,e){this.inv=this.root.getWorldQuaternion(Cn()).invert(),this.back=this.root.matrixWorld.clone().invert();for(let[c,h]of this.links)h.start&&c.quaternion.copy(h.start),h.old=!0;this.dt=e,this.ease(t,e);let n=this.lean+this.reach,i=Re(1,0,0),r=Re(0,1,0),a=Re(0,0,1),o=Math.sin(t*1.45+this.seed);this.turn("spine",i,o*.006+Ti(t*.5,1+this.seed)*.006+n*.5),this.turn("chest",i,-o*.009+n*.5+this.gesture.heave*.03),this.turn("chest",r,-this.sway),this.turn("clavL",a,o*.012+this.shoulders*.16),this.turn("clavR",a,-o*.012-this.shoulders*.16);let l=this.bones.head;if(l){let c=this.look.clone().sub(Re().setFromMatrixPosition(this.world(l)).applyMatrix4(this.back)),h=1-Math.exp(-e*5);this.yaw+=(De.clamp(Math.atan2(c.x,c.z),-.8,.8)*.85-this.yaw)*h,this.pitch+=(De.clamp(-Math.atan2(c.y-.1,Math.hypot(c.x,c.z)),-.3,.52)*.8-n-this.pitch)*h,this.turn("chest",r,this.yaw*.12),this.turn("head",r,this.yaw*.88+this.sway*.8+this.gesture.yaw+Ti(t,3+this.seed)*.018),this.turn("head",Re(Math.cos(this.yaw),0,-Math.sin(this.yaw)),this.pitch+this.gesture.pitch+Ti(t,7+this.seed)*.014),this.turn("head",a,Ti(t*.8,11+this.seed)*.02)}if(this.arm("L"),this.arm("R"),this.walker&&this.walker.draw(),this.keep&&this.keep(),this.head){let c=1-Math.exp(-e*4),h=this.head.morphTargetInfluences,u=this.head.morphTargetDictionary||{};for(let d of Object.keys(this.face))this.face[d]+=(this.mood[d]-this.face[d])*c,u[d]!==void 0&&(h[u[d]]=this.face[d]);u.talk!==void 0&&(h[u.talk]=t<this.talkUntil?.35+.65*Math.abs(Math.sin(t*13)*Math.sin(t*7.3+1)):h[u.talk]*.7),h[u.blink===void 0?0:u.blink]=Math.max(this.blink(t),De.clamp((this.pitch+n-.12)*1.1,0,.42))}}};var qe=(s=0,t=0,e=0)=>new L(s,t,e),Ev=["t","f1","f2","f3","f4"],Tv=qe(.62,0,-.78).normalize(),Av=[-86,0,24,54,88].map(s=>s*Math.PI/180),Qu=(s,t)=>{let e=s.clone().normalize(),n=t.clone().addScaledVector(e,-t.dot(e)).normalize();return new Ot().makeBasis(n,e,n.clone().cross(e))},Vs=De.clamp,op=s=>{let t=Vs(s,0,1);return t*t*(3-2*t)},ds=Math.PI/180,Zr=[[4,46,-4,62,0,48],...[1,2,3,4].map(()=>[-7,7,-10,78,4,96])].map(s=>s.map(t=>t*ds)),Rv=[0,.05,-.02,-.12,-.22],Cv=s=>[Vs(s*.75*ds,Zr[1][2],Zr[1][3]),Vs(s*(.82+.0062*Math.max(0,s))*ds,Zr[1][4],Zr[1][5])],Zc=class{constructor(t,e,n,i=1){let{joints:r,thick:a,thumb:o}=t.data;this.group=new ce,this.root=t.copy(),this.root.scale.multiplyScalar(i),e==="L"&&(this.root.scale.x*=-1),this.group.add(this.root),this.mirror=e==="L"?-1:1,this.bones={},this.root.traverse(c=>{c.isBone&&(this.bones[c.name]=c),c.isMesh&&(this.mesh=c,c.material=c.material.clone(),c.material.color.setRGB(...n))}),this.root.updateMatrixWorld(!0),this.rest={};for(let[c,h]of Object.entries(this.bones)){let u=h.quaternion.clone();for(let d=h.parent;d&&d!==this.root;d=d.parent)u.premultiply(d.quaternion);this.rest[c]=u}let l=r.map(c=>qe(...c));this.digits=Ev.map((c,h)=>{let u=1+4*h,d=[l[u],l[u+1],l[u+2],l[u+3]],f=[0,1,2].map(m=>d[m+1].clone().sub(d[m])),p=d[3].clone().sub(d[0]).normalize(),x=h?qe(Rv[h],0,-1).normalize():qe(...o).lerp(Tv,.3).normalize(),g=p.clone().cross(x).normalize();return{name:c,i:h,at:d[0],l:f.map(m=>m.length()),palm:x,tilt:Math.atan2(p.x,p.y),inverse:f.map(m=>Qu(m,g).invert()),r:Math.min(.0085,Math.max(.0055,a[u+3]/2)),q:[0,0,0],d:qe(),p:qe(),pts:[qe(),qe(),qe()],turn:[0,0,0]}}),this.foreInverse=Qu(qe(0,-1,0),qe(1,0,0)).invert(),this.wrist=a[0],this.palmSpots=[0,1,2,5,9,13,17].map(c=>({at:qe(...r[c]),r:a[c]/2+.002})),this.palmSpots.push({at:qe(...r[0]).lerp(qe(...r[17]),.4),r:a[17]/2+.006}),this.tmp=qe(),this.bones.fore.scale.set(.8,.6,.8)}wear(t){this.worn=t,this.bones.fore.scale.set(.88,.6,.88),this.root.add(t)}placed(){this.group.updateMatrix(),this.group.matrixWorld.multiplyMatrices(this.group.parent.matrixWorld,this.group.matrix),this.root.matrixWorld.multiplyMatrices(this.group.matrixWorld,this.root.matrix)}aim(t,e,n,i){let r=new ve().setFromRotationMatrix(Qu(n,i).multiply(e)).multiply(this.rest[t]),a=this.bones[t];a.userData.abs=r;let o=a.parent.userData.abs||this.rest[a.parent.name]||new ve;a.quaternion.copy(o.clone().invert().multiply(r))}bendTo(t,[e,n,i]){t.i?(t.d.set(Math.sin(e),Math.cos(e),0),t.turn[0]=n,t.turn[1]=n+i,t.turn[2]=n+i*1.55):(t.d.set(-Math.sin(e)*Math.cos(n),Math.cos(e)*Math.cos(n),-Math.sin(n)),t.turn[0]=0,t.turn[1]=i*.6,t.turn[2]=i*1.5),t.p.copy(t.palm).addScaledVector(t.d,-t.palm.dot(t.d)).normalize();for(let r=0;r<3;r+=1)t.pts[r].copy(r?t.pts[r-1]:t.at).addScaledVector(t.d,Math.cos(t.turn[r])*t.l[r]).addScaledVector(t.p,Math.sin(t.turn[r])*t.l[r]);return t.pts[2]}room(t,e,n){this.bendTo(t,e);let i=1;for(let r=0;r<3;r+=1){let a=this.tmp.copy(t.pts[r]).applyMatrix4(this.root.matrixWorld);i=Math.min(i,a.y-n(a.x,a.z)-t.r-(r<2?.0015:0))}return i}lay(t,e,n,i=0){let r=this.room(t,e,n),a=Zr[t.i],o=r<0?1:(1-op((r-.022)/.02))*(1-i);if(o<=0)return e;let l=i>.5?Math.max(a[2],e[1]-14*ds):a[2],c=Math.min(a[3],e[1]+(t.i?38:45)*ds);r<0?c=e[1]:l=e[1];let h=p=>this.room(t,[e[0],p,e[2]],n),u=r<0?h(l):r,d=r<0?r:h(c);if(d>0)l=c;else for(let p=0;p<5&&u>4e-4;p+=1){let x=l+(c-l)*Vs(u/(u-d),.05,.95),g=h(x);g>0?(l=x,u=g):(c=x,d=g)}let f=[e[0],e[1]+(l-e[1])*o,e[2]];for(let p=0;p<6&&i<=.5&&this.room(t,f,n)<-8e-4;p+=1)f[2]=Math.max(a[4],f[2]*.75);return f}touch(t,e,n){let i=Zr[t.i],r=[...e],a=[t.i?.02:.008,.005,.005],o=.004;for(let l=0;l<9;l+=1){let c=this.bendTo(t,r).clone().sub(n),h=[0,1,2].map(p=>{let x=[...r];return x[p]+=o,this.bendTo(t,x).clone().sub(n).sub(c).divideScalar(o)}),u=new $t,d=qe(),f=[];for(let p=0;p<3;p+=1){for(let x=0;x<3;x+=1)f.push(h[p].dot(h[x])+(p===x?a[p]**2+2e-6:0));d.setComponent(p,-(h[p].dot(c)+a[p]**2*(r[p]-e[p])))}d.applyMatrix3(u.set(...f).invert());for(let p=0;p<3;p+=1)r[p]=Vs(r[p]+Vs(d.getComponent(p),-.5,.5),i[2*p]+(p?0:t.i?t.tilt:0),i[2*p+1]+(p?0:t.i?t.tilt:0))}return t.miss=this.bendTo(t,r).distanceTo(n),r}update(t,e,n,i,r){this.placed();let a=0;for(let x of this.palmSpots){let g=this.tmp.copy(x.at).applyMatrix4(this.root.matrixWorld);a=Math.max(a,e(g.x,g.z)+x.r-g.y)}a>0&&(this.group.position.y+=a,this.placed());let o=x=>{let[g,m]=Cv(t.curl[x-1]);return[this.digits[x].tilt*(.25+.75*t.spread),g,m]},l=(t.fist||0)*(1-(t.film?t.film.w:0));if(l>0){let x=0;for(let g=1;g<5;g+=1)x=Math.max(x,-this.room(this.digits[g],o(g),e));x>0&&(this.group.position.y+=(x+5e-4)*l,this.placed())}let c=this.root.matrixWorld,h=c.clone().invert(),u=qe(0,1,0).transformDirection(c).setY(0).normalize(),d=qe(1,0,0).transformDirection(c).setY(0).normalize(),f=(x,g)=>{let m=e(x,g);for(let y of n.columns)Math.hypot(x-n.at.x-y.x,g-n.at.z-y.z)<y.r&&(m=Math.max(m,n.at.y+y.h));return m};this.digits.forEach((x,g)=>{let m=t.thumb,y=g?o(g):[(24+t.spread*14-Math.max(0,m)*.3)*ds,(16+m*.75)*ds,(12+Math.max(0,m)*.4)*ds],S=t.film;S&&(y=y.map((_,v)=>_+(S.q[g][v]-_)*S.w));let b=this.lay(x,y,i>.3&&n&&n.columns?f:e,Math.max(l,S?S.w:0)),E=null;if(i>.001&&n)if(n.tips)E=n.tips(g,u,d,x.r);else{let _=this.bendTo(x,y).clone().applyMatrix4(c),v=9;for(let R=-2;R<=2;R+=1){let A=Av[g]+R*(g?.07:.3),P=u.clone().multiplyScalar(Math.cos(A)).addScaledVector(d,Math.sin(A)),F=.012,C=.004;for(let U of n.columns){let N=U.x*P.x+U.z*P.z,D=Math.abs(U.x*P.z-U.z*P.x),k=U.r+x.r;if(D<k){let Y=N+Math.sqrt(k*k-D*D);Y>F&&(F=Y,C=U.h)}}let V=qe(n.at.x+P.x*F,n.at.y+Vs(C*.55,x.r,.022),n.at.z+P.z*F),G=V.distanceTo(_);G<v&&(v=G,E=V)}}if(x.miss=0,E){let _=this.touch(x,y,E.applyMatrix4(h)),v=i*(1-op((x.miss-.012)/.02));y=b.map((R,A)=>R+(_[A]-R)*v),this.room(x,y,e)<0&&(y=this.lay(x,y,e))}else y=b;x.q=y,this.bendTo(x,y);let M=x.d.clone().cross(x.p).normalize();x.turn.forEach((_,v)=>this.aim(x.name+"abc"[v],x.inverse[v],x.d.clone().multiplyScalar(Math.cos(_)).addScaledVector(x.p,Math.sin(_)),M))});let p=0;for(let x of this.digits)p=Math.max(p,-this.room(x,x.q,e));if(p>0&&(this.group.position.y+=Math.min(p,.03),this.placed()),r){let x=r.clone().normalize().transformDirection(h);this.aim("fore",this.foreInverse,x,qe(1,0,0)),this.worn&&this.worn.quaternion.setFromUnitVectors(qe(0,-1,0),x)}}};var fs=[["p1","grandma",-1.375,.53,2.18],["p2","student",-1.44,-.57,.96],["p3","marek",-.37,-1,.16],["p4","red",1.44,-.57,-.96],["p5","young",1.375,.53,-2.18],["dealer","vegas",.33,-.905,-.1]],lp=.045,t0={vegas:[1.1,.8,1.235,.09],red:[1.17,.84,1.15,-.06],grandma:[1.13,.87,1.12,-.06],young:[1.06,.92,1.12,-.03],wiera:[1.09,.92,1.13,-.04],bruno:[1.07,.87,1.135,-.03]},Iv={young:-.4},Pv={grandma:["h_old",[1,.96,.93],[1196074,.8,!1]],student:["h_dark",[1,1,1],[11895599,.85,!0,1.08,1.12]],marek:["h_man",[1,.95,.92],[2829366,.95,!0]],red:["h_lady",[1,.97,.96],[1907224,.5,!1]],young:["h_man",[1.06,.98,.92],[9348024,.9,!1]],vegas:["h_lady",[1,.93,.86],[5973104,.42,!1,.98]],bruno:["h_man",[1,.94,.9],[5904930,.95,!0,1.04],1.13],nadia:["h_lady",[.86,.72,.6],[1003351,.45,!1]],wiera:["h_lady",[1,.94,.92],[2043781,.85,!1]],omar:["h_man",[.95,.85,.77],[3555112,.88,!1]]},hp=["h_man","h_lady","h_old","h_dark"];function Lv([s,t,e,n=1,i=1]){let r=new _i([[.024,-.058],[.0305,-.06],[.0318,-.056],[.0308,-.03],[.0298,-.012],[.0288,-.0085],[.0265,-.009],[.0255,-.016]].map(([l,c])=>new gt(l,c)),60),a=r.attributes.position;if(e)for(let l=0;l<a.count;l+=1){let c=Math.round(l/8),h=1+(c%2?.014:-.014);a.setX(l,a.getX(l)*h),a.setZ(l,a.getZ(l)*h)}r.computeVertexNormals();let o=new Vt(r,new he({color:s,roughness:t}));return o.castShadow=o.receiveShadow=!0,o.scale.set(1.07*n,i,1.02*n),o}function Dv(s){let t=new _i([[.0195,-.036],[.021,-.0365],[.0218,-.035],[.0221,-.025],[.0218,-.015],[.021,-.0135],[.0195,-.014]].map(([n,i])=>new gt(n,i)),60),e=new Vt(t,new he({color:s,roughness:.42}));return e.castShadow=e.receiveShadow=!0,e.scale.set(1.17,1,1.15),e}function Nv(s,t){let e=t0[t],n=new ce;if(n.add(s),!e)return s.position.y+=lp,n;let[i,,r,a=0]=e,o=s.getObjectByName("head"),l=new L;return s.updateMatrixWorld(!0),o.getWorldPosition(l),s.scale.multiplyScalar(i),s.position.set(0,r+(t==="vegas"?0:lp)-l.y*i,l.z-l.z*i+a),n}var Uv=s=>{let t={L:s(.138,-.53,.066,-.395,8,[16,18,22,28]),R:s(-.15,-.555,-.085,-.415,-8,[24,27,32,38])};return t.L.elbow.set(.2,.45,-.95),t.R.elbow.set(-.21,.45,-.95),t};async function fo(s,t){let e=s==="own"?"marek":s,[n,i,r]=await Promise.all([rs("crew/"+s+".p3d",t),Br("crew/"+e+"_body",t),s==="own"?null:Br("crew/"+s+"_head",t)]);return Object.assign(n,{name:s,body:i,head:r})}function*$c(s,t,e,n,i,r,a,o=!1){let l=e.name==="own",c=l?"marek":e.name,{about:h,data:u}=e,{root:d,skeleton:f}=Rc(h.bones),p=new ce,x=new Set([e.body,e.head].filter(Boolean).flatMap(M=>[M.map,M.normalMap,M.roughnessMap]));for(let M of[e.body,e.head])if(M)for(let _ of[M.map,M.normalMap])_.anisotropy=l?1:4;if(yield,l)d.add(as(zi(u,h.meshes.body),new he({...e.body,side:Ie,metalness:0}),f,"body"));else{d.add(as(zi(u,h.meshes.body),uo(e.body,[.07,.06,.06],Iv[c]??null),f,"body")),yield;let M=zi(u,h.meshes.head,h.faces),_=as(M,uo(e.head,[.3,.22,.18],null,ap(M,h.faces)),f,"head");d.add(_);for(let v of d.children)v.isMesh&&(Or(v).receiveShadow=!0);yield,h.hair&&(Yf(_,Mf(u,h.hair),c),yield),h.lining&&d.add(...Xf(h.lining.map((v,R)=>[zi(u,v),...[[[.07,.06,.06],.9,"lining"],[[.3,.22,.18],.6,"neck"]][R]]).filter(([v])=>v.index.count),f,uo))}let g=l?d:Nv(d,c);yield;let m=new Yc(g,t==="dealer"?{home:Uv}:{lap:!0});yield,!l&&t0[c]&&m.bones.head.scale.setScalar(t0[c][1]);let[y,S,b,E]=Pv[c];return m.giveHands(...["L","R"].map(M=>{let _=new Zc(n[y],M,S,E);return Or(_.mesh).receiveShadow=!0,_.mesh.material=Object.assign(uo(_.mesh.material,[.3,.22,.18]),{roughness:.55}),_.mesh.material.color.setRGB(...S),_.wear(c==="vegas"?Dv(b[0]):Lv(b)),_})),p.rotation.y=a,p.position.set(i+Math.sin(a),0,r+Math.cos(a)),p.add(g),s.add(p),p.updateMatrixWorld(!0),m.chin=c==="marek"||c==="red"?-.075:-.113,m.guest=c,m.pictures=x,m.place=p,o&&!l&&(yield,Wc(m)),!l&&t!=="dealer"&&(m.walker=new Hc(m,p,c)),g.traverse(M=>{M.isSkinnedMesh&&M.name!=="hand_mesh"&&(M.boundingSphere=new An(M.worldToLocal(new L(i+Math.sin(a)*.2,.95,r+Math.cos(a)*.2)),.85/M.getWorldScale(new L).x))}),m}var cp=async(s,t)=>{for(;;){let e=s.next();if(e.done)return e.value;t&&await t()}};function up(s,t=new Set){s.place.removeFromParent(),s.place.traverse(e=>{if(e.isSkinnedMesh&&e.skeleton.dispose(),!!e.isMesh){e.name!=="hand_mesh"&&!e.userData.shared&&e.geometry.dispose();for(let n of[e.material].flat())n.dispose()}});for(let e of s.pictures)t.has(e)||(e.dispose(),e.source.data?.close?.())}var Fv=s=>{s.lean=.03,Object.assign(s.body,{bend:.7,turn:1.3,most:.42,back:.5}),s.mood={smile:.25,frown:0,browUp:0}};async function e0(s,t,e,n,i=null,r=!1,a={}){let o={you:a.you||await cp($c(s,"you",t.own,e,0,1,Math.PI),i)};for(let[l,,c,h,u]of fs)n[l]&&(o[l]=a[l]||await cp($c(s,l,t[n[l]],e,c,h,u,r),i));return a.dealer||Fv(o.dealer),o}function dp(s,t,e){s.forEach((n,i)=>{let r=Math.floor(t/1.3+i*.37);if(n.beat===r)return;n.beat=r;let a=o=>{let l=Math.sin((r*7+i*13+o)*12.9898)*43758.5;return l-Math.floor(l)};if(a(1)<.55){let o=a(2)<.5?"L":"R",l=o==="L"?1:-1;n.hand(o,{at:new L(l*(.05+a(3)*.16),.8,-.38-a(4)*.14),aim:new L(l*a(3)*.1,.768,-.2-a(4)*.14),curl:[30,34,38,44],thumb:20},.6,.06).then(()=>n.goHome(o,.6))}n.look.copy(n.root.worldToLocal(a(5)<.5?e.position.clone():new L((a(6)-.5)*1.6,.8,(a(7)-.5)*.6))),n.mood={smile:a(8)<.3?1:0,frown:a(8)>.8?.8:0,browUp:a(9)*.5}})}var Jc=class{constructor({load:t,free:e,next:n,most:i=5}={}){this._load=typeof t=="function"?t:()=>Promise.resolve(),this._free=typeof e=="function"?e:()=>{},this._next=typeof n=="function"?n:()=>null,this._most=Math.max(0,Math.floor(i)),this._seated=new Set,this._leaving=new Set,this._waiting=null,this._loading=null,this._failed=new Set,this._failuresInRow=0,this._gen=0,this._loadToken=0}_count(){return this._seated.size+this._leaving.size+(this._waiting!==null?1:0)+(this._loading!==null?1:0)}_has(t){return this._seated.has(t)||this._leaving.has(t)||this._waiting===t||this._loading===t}_safeFree(t){try{this._free(t)}catch{}}_pump(){if(this._loading!==null||this._waiting!==null||this._count()>=this._most||this._failuresInRow>=3)return;let t=this.loaded;for(let a of this._failed)t.add(a);let e=this._next(t);if(e==null&&this._failed.size>0&&(e=this._next(this.loaded)),e==null||this._has(e))return;let n=this._gen,i=++this._loadToken;this._loading=e;let r;try{r=Promise.resolve(this._load(e))}catch(a){r=Promise.reject(a)}r.then(()=>{n!==this._gen||i!==this._loadToken||this._loading!==e||(this._loading=null,this._waiting=e,this._failed.delete(e),this._failuresInRow=0)},()=>{n!==this._gen||i!==this._loadToken||this._loading!==e||(this._loading=null,this._safeFree(e),this._failed.add(e),this._failuresInRow+=1,this._failuresInRow<3&&this._pump())})}begin(t=[]){this._gen+=1,this._seated.clear(),this._leaving.clear(),this._waiting=null,this._loading=null,this._failed.clear(),this._failuresInRow=0;for(let e of t)e!=null&&this._seated.add(e);this._pump()}again(){this._failuresInRow=0,this._pump()}ready(t){return t==null?!1:this._seated.has(t)||this._waiting===t}sat(t){t!=null&&(this._waiting===t&&(this._waiting=null),this._loading===t&&(this._loading=null),this._leaving.delete(t),this._failed.delete(t),this._seated.add(t),this._failuresInRow=0,this._pump())}leaving(t){t==null||!this._has(t)||(this._seated.delete(t),this._waiting===t&&(this._waiting=null),this._loading===t&&(this._loading=null),this._leaving.add(t))}out(t){t==null||!this._has(t)||(this._seated.delete(t),this._leaving.delete(t),this._waiting===t&&(this._waiting=null),this._loading===t&&(this._loading=null),this._safeFree(t),this._failuresInRow=0,this._pump())}other(){let t=this._waiting;t!==null&&(this._waiting=null,this._safeFree(t),this._pump())}get waiting(){return this._waiting}get loaded(){let t=new Set(this._seated);for(let e of this._leaving)t.add(e);return this._waiting!==null&&t.add(this._waiting),this._loading!==null&&t.add(this._loading),t}};var fp=s=>{let t=document.createElement("canvas"),e=t.getContext("2d"),n=e.createRadialGradient(64,64,0,64,64,64);t.width=t.height=128;for(let[i,r]of s)n.addColorStop(i,`rgba(255,255,255,${r})`);return e.fillStyle=n,e.fillRect(0,0,128,128),new qn(t)};function pp(s,t){let e=[],n=[],i=new L;t.updateMatrixWorld(!0),t.traverse(a=>{if(!a.isMesh||!a.userData.shade)return;let o=a.geometry.attributes.position;for(let l=0;l<o.count;l+=1){i.fromBufferAttribute(o,l).applyMatrix4(a.matrixWorld);let c=e.find(h=>h.sum.clone().divideScalar(h.n).distanceTo(i)<.4);c?(c.sum.add(i),c.n+=1):e.push({sum:i.clone(),n:1})}});let r=fp([[0,.5],[.18,.26],[.45,.07],[1,0]]);for(let a of e){let o=new Ra(new vr({map:r,color:new Ct().setRGB(1,.62,.32),blending:Xa,depthWrite:!1,transparent:!0}));o.position.copy(a.sum.divideScalar(a.n)),o.position.multiplyScalar(.9).setY(a.sum.y),o.scale.setScalar(1.15),s.add(o),n.push(o)}return n}var Ov=new Ot,Bv=new ve,zv=new L,kv=new L,po=new L,Hv=new L(0,1,0),Kc=class{constructor(t,e,n,i){this.gifts=i,this.crowd=e,this.chips=n;let r=new On(1,1).rotateX(-Math.PI/2);this.mesh=new mi(r,new hn({map:fp([[0,.85],[.35,.62],[.7,.18],[1,0]]),color:0,transparent:!0,depthWrite:!1,toneMapped:!1,polygonOffset:!0,polygonOffsetFactor:-2}),72),this.mesh.frustumCulled=!1,this.mesh.renderOrder=1,t.add(this.mesh)}put(t,e,n,i,r){this.n<72&&this.mesh.setMatrixAt(this.n++,Ov.compose(zv.set(t,Bt+4e-4,e),Bv.setFromAxisAngle(Hv,r),kv.set(n,1,i)))}update(){this.n=0;for(let t of this.crowd.flatMap(e=>[e.palms.L,e.palms.R])){let e=t.digits[2].pts[2];if(po.copy(e).applyMatrix4(t.root.matrixWorld),po.y<Bt-.03)continue;let n=t.group.getWorldPosition(new L),i=Math.max(0,(n.y+po.y)/2-Bt-.02),r=Math.max(0,1-i/.11),a=po.x-n.x,o=po.z-n.z;r>.05&&this.put(n.x+a*.6,n.z+o*.6,.15*(.5+.5*r),(Math.hypot(a,o)+.08)*(.5+.5*r),Math.atan2(a,o))}for(let t of this.chips.piles.values())t.amount>0&&this.put(t.at.x,t.at.z,.17,.17,0);for(let t of this.gifts?this.gifts.all:[]){let e=t.position.y-Bt,n=1-e/.08,i=t.userData.round*2.7;n>.05&&this.put(t.position.x,t.position.z,i*n,i*n,0)}this.mesh.count=this.n,this.mesh.instanceMatrix.needsUpdate=!0}};var Gs=Math.PI/180,gp=[-.01,1.34,.96],mp=74*Gs,Vv=7*Gs,Gv=-50*Gs,Wv=-76*Gs,Xv=2.2,$r=De.clamp,qv=s=>{let t=$r(s,0,1);return t*t*(3-2*t)},jc=class{constructor(t,e,n){this.camera=t,this.canvas=e,this.begin=n,this.place=new L,this.target=new L(0,.8,0),this.lean=new L,this.shut=!1,this.free=!1,this.yaw=this.pitch=0,this.goal={yaw:0,pitch:0,zoom:1},this.fingers=new Map,this.touched=0,e.addEventListener("pointerdown",i=>{this.fingers.set(i.pointerId,[i.clientX,i.clientY]),e.setPointerCapture?.(i.pointerId)}),e.addEventListener("pointermove",i=>{let r=this.fingers.get(i.pointerId);if(!r||this.shut)return;let a=this.apart(),o=this.fingers.size;this.fingers.set(i.pointerId,[i.clientX,i.clientY]),o>1&&a>0&&this.closer(this.apart()/a);let l=t.fov*Gs/t.zoom/Math.max(1,e.clientHeight)/o;this.turn((i.clientX-r[0])*l,(i.clientY-r[1])*l)});for(let i of["pointerup","pointercancel"])e.addEventListener(i,r=>{this.fingers.delete(r.pointerId)});e.addEventListener("wheel",i=>{i.preventDefault(),this.closer(Math.exp(-$r(i.deltaY,-120,120)*.0016))},{passive:!1})}apart(){let[t,e]=[...this.fingers.values()];return e?Math.hypot(t[0]-e[0],t[1]-e[1]):0}get active(){return this.fingers.size>0||performance.now()-this.touched<700}take(){if(this.touched=performance.now(),this.free)return;let t=this.camera.getWorldDirection(new L);this.yaw=this.goal.yaw=Math.atan2(-t.x,-t.z),this.pitch=this.goal.pitch=Math.asin($r(t.y,-1,1)),this.free=!0,this.begin()}turn(t,e){this.take();let n=Math.max(Gv,Wv+this.camera.fov/2*Gs);this.goal.yaw=$r(this.goal.yaw+t,-mp,mp),this.goal.pitch=$r(this.goal.pitch+e,n,Vv)}closer(t){this.shut||(this.take(),this.goal.zoom=$r(this.goal.zoom*t,1,Xv))}release(){this.free=!1,this.goal.zoom=1}update(t){let e=this.camera,n=1-Math.exp(-t*16);if(Math.abs(e.zoom-this.goal.zoom)>1e-4&&(e.zoom+=(this.goal.zoom-e.zoom)*n,e.updateProjectionMatrix()),e.position.copy(this.place).add(this.lean),!this.free){e.lookAt(this.target);return}this.yaw+=(this.goal.yaw-this.yaw)*n,this.pitch+=(this.goal.pitch-this.pitch)*n,e.position.z-=.18*qv((-this.pitch/Gs-17)/20);let i=Math.cos(this.pitch);this.target.set(-Math.sin(this.yaw)*i,Math.sin(this.pitch),-Math.cos(this.yaw)*i).add(e.position),e.lookAt(this.target)}};var xp=[{id:"classic",pl:"Klasyczna ziele\u0144",en:"Classic green",dot:"#1f6b45"},{id:"royal-gold",pl:"Kr\xF3lewskie z\u0142oto",en:"Royal Gold",dot:"#c8ad71",felt:["#2f2d2a",.0085],leather:["#8a6326",.022],wood:["#9b7434",.14],line:"#c8ad71",ink:"#e6cf98"},{id:"neon-vegas",pl:"Neonowe Vegas",en:"Neon Vegas",dot:"#8f4fe0",felt:["#35195a",.017],leather:["#4a2f66",.013],wood:["#514061",.1],line:"#42dbe9",ink:"#9feaf2"},{id:"midnight-sapphire",pl:"Nocny szafir",en:"Midnight Sapphire",dot:"#2b62ab",felt:["#143a68",.02],leather:["#273a58",.013],wood:["#394d68",.1],line:"#83aed9",ink:"#c4dcf5"},{id:"crimson-velvet",pl:"Karmazynowy aksamit",en:"Crimson Velvet",dot:"#a32a41",felt:["#641a2b",.019],leather:["#4d2018",.012],wood:["#693524",.1],line:"#c19b55",ink:"#ecd3a0"},{id:"emerald-palace",pl:"Szmaragdowy pa\u0142ac",en:"Emerald Palace",dot:"#1d8a68",felt:["#0a4f50",.016],leather:["#6b4f22",.013],wood:["#34684b",.1],line:"#c6b06b",ink:"#e8dca8"}],Qc=[.3,.6,.1],Yv={felt:.0191,leather:.0129,wood:.1133},th=[1,1,1,0];function Zv(s,t){if(!s[t])return th;let[e,n]=s[t],i=new Ct(e),r=n/(i.r*Qc[0]+i.g*Qc[1]+i.b*Qc[2])/Yv[t];return[i.r*r,i.g*r,i.b*r,1]}var Jr={felt:{value:new ne(...th)},leather:{value:new ne(...th)},wood:{value:new ne(...th)},ink:{value:new Ct(.86,.9,.78)}},_p=`
{ float bright = dot( diffuseColor.rgb, vec3( ${Qc.join(", ")} ) ); diffuseColor.rgb = mix( diffuseColor.rgb, dye.rgb * bright, dye.a ); }`,eh=class{constructor(t){this.lines=t.filter(e=>e.userData.kind==="line").map(e=>({material:e.material,own:e.material.color.clone()})),this.id="classic"}use(t){let e=xp.find(n=>n.id===t)||xp[0];this.id=e.id;for(let n of["felt","leather","wood"])Jr[n].value.set(...Zv(e,n));e.ink?Jr.ink.value.set(e.ink):Jr.ink.value.setRGB(.86,.9,.78);for(let n of this.lines)e.line?n.material.color.set(e.line):n.material.color.copy(n.own)}};var $v=.0635,Jv=.0889,yp=1.6,vp=1.43,Kv=new Ct(1.7,.6,.05),n0=new Ct(2.6,.95,.08);function jv(){let s=document.createElement("canvas"),t=s.getContext("2d"),e=192,n=256;s.width=e,s.height=n;let i=e/yp,r=n/vp,a=(e-i)/2,o=(n-r)/2,l=i*.07;t.strokeStyle="#fff";for(let[h,u]of[[40,.08],[30,.1],[21,.16]])t.globalAlpha=u,t.lineWidth=h,t.beginPath(),t.roundRect(a,o,i,r,l),t.stroke();t.globalAlpha=1,t.globalCompositeOperation="destination-out",t.beginPath(),t.roundRect(a+2,o+2,i-4,r-4,l),t.fill(),t.globalCompositeOperation="source-over",t.lineWidth=9,t.beginPath(),t.roundRect(a,o,i,r,l),t.stroke();let c=new qn(s);return c.anisotropy=8,c}var i0=84,nh=class{constructor(t){let e=new On($v*yp,Jv*vp).rotateX(-Math.PI/2),n=jv();this.marks=Array.from({length:7},()=>{let l=new Vt(e,new hn({map:n,color:Kv,transparent:!0,opacity:0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));return l.renderOrder=2,l.visible=!1,t.add(l),l}),this.own=[],this.won=null,this.level=new Map;let i=new le;i.setAttribute("position",new oe(new Float32Array(i0*3),3)),i.setAttribute("color",new oe(new Float32Array(i0*4),4));let r=document.createElement("canvas"),a=r.getContext("2d");r.width=r.height=32;let o=a.createRadialGradient(16,16,0,16,16,16);o.addColorStop(0,"#fff"),o.addColorStop(.35,"rgba(255,255,255,.7)"),o.addColorStop(1,"rgba(255,255,255,0)"),a.fillStyle=o,a.fillRect(0,0,32,32),this.sparks=new Pa(i,new Sr({map:new qn(r),size:.02,vertexColors:!0,transparent:!0,depthWrite:!1})),this.sparks.frustumCulled=!1,this.sparks.visible=!1,this.sparks.renderOrder=3,t.add(this.sparks),this.flight=0}best(t){this.own=t||[]}winning(t){this.won=t}tick(t,e){let n=new Set(this.won||this.own),i=e.filter(a=>n.has(a.code));for(let a of i)this.level.has(a)||this.level.set(a,0);let r=0;for(let[a,o]of this.level){let l=i.includes(a)?1:0,c=o+Math.sign(l-o)*Math.min(Math.abs(l-o),t/.3),h=this.marks[r];if(!l&&c<=0||!e.includes(a)||!h){this.level.delete(a);continue}this.level.set(a,c),h.visible=!0,h.material.opacity=c,h.position.copy(a.position).y+=8e-4,h.rotation.y=a.rotation.y,r+=1}for(;r<this.marks.length;r+=1)this.marks[r].visible=!1}burst(t,e=1){let n=this.flight+=1,i=Math.round(i0*(.45+.55*e)),r=this.sparks.geometry.attributes.position,a=this.sparks.geometry.attributes.color,o=Array.from({length:i},()=>{let l=Math.random()*Math.PI*2,c=.12+Math.random()*.34;return{x:Math.cos(l)*c,z:Math.sin(l)*c,y:.55+Math.random()*.75,late:Math.random()*.35,glow:.5+Math.random()*1.6,beat:9+Math.random()*14}});return this.sparks.geometry.setDrawRange(0,i),this.sparks.visible=!0,be(1.9,l=>{n===this.flight&&(o.forEach((c,h)=>{let u=Math.max(0,l*1.9-c.late),d=Math.max(.004,c.y*u-1.05*u*u),f=u>0?c.glow*Math.max(0,1-l)*(.65+.35*Math.sin(u*c.beat)):0;r.setXYZ(h,t.x+c.x*u,Bt+d,t.z+c.z*u),a.setXYZW(h,n0.r,n0.g,n0.b,Math.min(1,f))}),r.needsUpdate=!0,a.needsUpdate=!0,l>=1&&(this.sparks.visible=!1))},ie.line)}};var Kr=s=>({blur:1.8,boost:5,glow:.4,tint:[1,1,1],haze:[.02,.016,.012,.25],vivid:1.05,lamp:[22,15,9],window:[1.2,.9,.6,-3.2,2.6,2.6,2.6],env:.5,key:[1,.81,.6,13,2.3,.35],rim:[1,.75,.48,7,1.4,2.1,-2.1],front:[1,.87,.72,2.2,-2.2,1.7,1.1],edge:[1,.68,.42],vignette:[.5,.18],exposure:1.36,seat:{from:[-.01,1.31,.86],to:[.015,1.03,-.42],wide:.33},...s}),Mp=[{id:"classic",pl:"Gabinet",en:"Study",dot:"#5a3420",mood:Kr({env:.8,rim:[1,.66,.38,6,1.4,2.1,-2.1]})},{id:"royal-gold",pl:"Z\u0142ota sala",en:"Golden hall",dot:"#c8ad71",floor:"#1d1812",ceiling:"#1c140b",mood:Kr({glow:.55,haze:[.05,.034,.016,.25],window:[2,1.35,.7,-3.2,2.6,2.6,2.4]})},{id:"neon-vegas",pl:"Vegas noc\u0105",en:"Vegas by night",dot:"#8f4fe0",floor:"#17111d",ceiling:"#120b18",mood:Kr({glow:.6,haze:[.035,.016,.06,.25],window:[1.5,.6,2.6,-3.2,2.4,2.4,2.4],rim:[.72,.36,1,9,1.4,2.1,-2.1],front:[1,.82,.8,2.1,-2.2,1.7,1.1],edge:[.8,.45,1]})},{id:"midnight-sapphire",pl:"Nad miastem",en:"Above the city",dot:"#2b62ab",floor:"#141a26",ceiling:"#0e131c",mood:Kr({boost:4,tint:[1.12,1.12,1.12],haze:[.012,.022,.05,.25],window:[.7,1.1,2,-3.2,2.6,2.6,2.6],rim:[.45,.66,1,9,1.4,2.1,-2.1],front:[1,.9,.8,2.1,-2.2,1.7,1.1],edge:[.5,.7,1]})},{id:"crimson-velvet",pl:"Salon karmazynowy",en:"Crimson salon",dot:"#a32a41",floor:"#1e120c",ceiling:"#1c0d07",mood:Kr({tint:[1.1,1.1,1.1],haze:[.05,.018,.01,.25],window:[1.8,.8,.4,-3.2,2.2,2.4,2.2],rim:[1,.55,.34,8,1.4,2.1,-2.1],edge:[1,.52,.32]})},{id:"emerald-palace",pl:"Pa\u0142acowy ogr\xF3d",en:"Palace garden",dot:"#1d8a68",floor:"#141c16",ceiling:"#1b1f14",mood:Kr({tint:[.62,.62,.58],haze:[.1,.12,.09,.25],vivid:1.1,window:[2.6,2.8,3,-3.2,2.6,2.6,2.6],env:.42,rim:[.78,.91,1,7,1.4,2.1,-2.1],edge:[.72,.84,.8]})}],jr=6.5,ps=3.97,Qv=De.degToRad(160),s0=-.6,bp=`uniform sampler2D wall;
vec3 wallAt(vec3 p, float soft) { float a = atan(p.x, -p.z); vec2 q = vec2(a / ${Qv.toFixed(5)} + .5, clamp(p.y / ${ps.toFixed(3)}, .004, .996)); return texture2D(wall, q, soft).rgb; }`,wp=`
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,tM={vertexShader:"varying vec3 at; void main(){ at = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:`#include <common>
varying vec3 at; ${bp}
void main(){ vec3 c = wallAt(at, 0.); c *= mix(.35, 1., smoothstep(0., .9, at.y)); gl_FragColor = vec4(clamp(c, 0., 60.), 1.);${wp}`},eM={vertexShader:"varying vec3 at, eye; void main(){ at = position; eye = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:`#include <common>
varying vec3 at, eye; uniform vec3 stone; ${bp}
float noise2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(rand(i), rand(i + vec2(1., 0.)), f.x), mix(rand(i + vec2(0., 1.)), rand(i + 1.), f.x), f.y); }
void main(){
  vec3 r = normalize(at - eye); float flat_ = 1. - abs(r.y); r.y = -r.y;
  float a = dot(r.xz, r.xz), b = dot(at.xz, r.xz), c = dot(at.xz, at.xz) - ${(jr*jr).toFixed(3)}, t = (-b + sqrt(max(0., b * b - a * c))) / max(a, 1e-4);
  vec3 hit = at + r * t; float cloud = noise2(at.xz * 1.7) * .6 + noise2(at.xz * 5.3) * .4, vein = (1. - smoothstep(0., .02, abs(noise2(at.xz * 1.3 + 7.) - .5))) * .22;
  vec3 mirror = wallAt(hit, 3.) * (1. - smoothstep(${(ps*.8).toFixed(2)}, ${(ps*1.25).toFixed(2)}, hit.y));
  vec3 col = stone * (.75 + .4 * cloud + vein) + mirror * (.10 + .385 * pow(max(flat_, 0.), 3.)) * (.88 + .24 * cloud);
  // the table keeps the light away from the floor under it
  col *= mix(.12, 1., smoothstep(.9, 2.1, length((at.xz - vec2(0., ${(-s0).toFixed(2)})) * vec2(.8, 1.15))));
  gl_FragColor = vec4(clamp(col, 0., 60.), 1.);${wp}`},ih=class{constructor(t,e,n,i,r,a){Object.assign(this,{scene:t,own:e,brass:n,tex:i,renderer:r,lit:a,id:"classic",turn:0})}build(){let t=this.hall=new ce,e=this.uniforms={wall:{value:null},stone:{value:new Ct}},n=(i,r,a)=>{let o=new Vt(i,new fn({...r,uniforms:e,side:a}));return o.matrixAutoUpdate=!1,t.add(o),o};n(new ji(jr,jr,ps,72,1,!0).translate(0,ps/2,0),tM,pn),n(new xi(jr*1.01,72).rotateX(-Math.PI/2),eM,vi),this.ceiling=new Vt(new xi(jr,48).rotateX(Math.PI/2).translate(0,ps,0),new hn),t.add(this.ceiling),this.lamps(),t.position.z=s0,t.traverse(i=>{i.castShadow=!1,i.receiveShadow=!1}),this.scene.add(t)}lamps(){let{brass:t}=this,e=t.geometry,n=e.attributes.position,i=new L,r=[],a=new Map;t.updateWorldMatrix(!0,!1);let o=Array.from({length:n.count},(u,d)=>i.fromBufferAttribute(n,d).applyMatrix4(t.matrixWorld).toArray()),l=([u,,d])=>Math.abs(u)<1.35&&d>-1.1,c=e.index.array;for(let u=0;u<c.length;u+=3)l(o[c[u]])&&r.push(c[u],c[u+1],c[u+2]);this.full=e.index,this.part=new oe(new c.constructor(r),1);let h=Math.max(...o.filter(l).map(u=>u[1]));for(let u of o)if(l(u)&&u[1]>h-.02){let d=Math.round(u[0]/.4),f=a.get(d)||a.set(d,[0,0,0]).get(d);f[0]+=u[0],f[1]+=u[2],f[2]+=1}for(let[u,d,f]of a.values())this.hall.add(new Vt(new ji(.006,.006,ps-h+.02,8).translate(u/f,(ps+h)/2,d/f-s0),t.material))}async use(t){let e=Mp.find(r=>r.id===t)||Mp[0],n=this.turn+=1,i=null;if(this.id=e.id,e.floor){try{i=await this.tex("rooms/"+e.id+".webp")}catch{return n===this.turn?this.use("classic"):this.id}if(n!==this.turn)return i.dispose(),this.id;this.hall||this.build(),i.wrapS=Zi,i.wrapT=Gn,this.bare(),this.picture=i,this.uniforms.stone.value.set(e.floor),this.ceiling.material.color.set(e.ceiling)}this.hall&&(this.hall.visible=!!e.floor,this.brass.geometry.setIndex(e.floor?this.part:this.full));for(let r of this.own)r.visible=!e.floor;return this.dress(e.mood),e.id}dress(t){if(this.mood=t,this.bare(this.id==="classic"?null:this.picture),!this.picture){this.lit(t,null);return}let{uniforms:e,renderer:n}=this;this.soft=Qf(n,this.picture,t),e.wall.value=this.soft.texture,this.mirror=tp(n,this.hall,t,[.004,.03,.02]),this.lit(t,this.mirror.texture)}close(){this.turn=-1,this.bare()}bare(t=null){this.picture!==t&&(this.picture?.dispose(),this.picture=null),this.soft?.dispose(),this.mirror?.dispose(),this.soft=this.mirror=null}};var mo={gracz:{from:[-.01,1.33,.98],to:[-.02,.91,-.42],fov:38,wide:.342},karty:{from:[-.02,1.08,.76],to:[-.025,.815,.39],fov:25},stol:{from:[-.03,1.42,.6],to:[-.03,.76,-.05],fov:42,wide:.29},caly:{from:[0,1.72,.56],to:[0,.72,-.34],fov:66,wide:.72},krupierka:{from:[.16,1.2,.36],to:[.24,.79,-.28],fov:34,wide:.27},marek:{from:[-.2,1.2,.14],to:[-.42,.8,-.52],fov:34,wide:.27},odejscie:{from:[0,1.74,1.72],to:[0,.98,-.5],fov:52,wide:.56},p1:{from:[.12,1.36,.46],to:[-1.05,.98,.4],fov:40,wide:.42},p2:{from:[.3,1.3,.72],to:[-1.05,.95,-.36],fov:38,wide:.36},p3:{from:[.08,1.3,.72],to:[-.27,.96,-.75],fov:36,wide:.33},p4:{from:[-.3,1.3,.72],to:[1.05,.95,-.36],fov:38,wide:.36},p5:{from:[-.12,1.36,.46],to:[1.05,.98,.4],fov:40,wide:.42}},Ep=`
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
`;Xt.tonemapping_pars_fragment=Xt.tonemapping_pars_fragment.replace("vec3 CustomToneMapping( vec3 color ) { return color; }",Ep+"vec3 CustomToneMapping( vec3 color ) { return agx( color * toneMappingExposure ); }");var Sp=1.32;Xt.shadowmap_pars_fragment=Xt.shadowmap_pars_fragment.replace(/float phi = interleavedGradientNoise\( gl_FragCoord\.xy \) \* PI2;\s*shadow = \([\s\S]*?\) \* 0\.2;/,"shadow = 0.; for ( int i = 0; i < 5; i ++ ) shadow += texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( i, 5, .6 ) * radius, shadowCoord.z ) ); shadow *= .2;");function Tp(s){let{canvas:t,live:e=!1,still:n=!1,plain:i=!1}=s,r=1,a=1,o=s.hd?"high":"low",l=s.android?1.25:1.5,c=mo[s.shot]?s.shot:"gracz",h=new bc({canvas:t,antialias:!0,powerPreference:s.android?"low-power":"default"});h.toneMapping=qa,h.toneMappingExposure=Sp,h.shadowMap.enabled=!0,h.shadowMap.type=Is;let u=new $i,d=new Mn(40,1,.05,12),f=new jc(d,t,()=>{j=!1,s.free?.(!0),c="gracz",C.a.copy(f.place),C.b.fromArray(gp),C.ta.copy(f.target),C.tb.copy(f.target),C.fa=A.uniforms.focus.value,C.fb=1.5,C.t=0,F()}),p=new Ga(new Ct().setRGB(1,.82,.64),17,0,De.degToRad(66),.3,2);p.position.set(0,2.62,.12),p.castShadow=!0,p.shadow.mapSize.set(1024,1024),p.shadow.camera.near=.6,p.shadow.camera.far=3.6,p.shadow.radius=2.2,p.shadow.bias=-.0016,p.shadow.normalBias=.02,p.shadow.autoUpdate=!1,p.shadow.needsUpdate=!0,u.add(p,p.target);let x=new Rr(new Ct().setRGB(1,.62,.34),1.5),g=new Rr(new Ct().setRGB(.86,.92,1),.3);x.position.set(.4,1.7,-2.2),g.position.set(-.6,1.1,2.4),u.add(x,g);let m=ep(u),y=Sp;function S($,st){let ct=(Mt,It)=>{Mt.color.setRGB(It[0],It[1],It[2]),Mt.intensity=It[3]};ct(p,$.key),p.position.y=$.key[4],p.position.z=$.key[5],ct(g,$.front),g.position.fromArray($.front,4),ct(x,$.rim),x.position.fromArray($.rim,4),qc.edge.value.setRGB(...$.edge),b&&b.emissive.setRGB(2.6,1.7,.95),m.userData.set(...$.vignette),u.environment=st||_(),u.environmentIntensity=$.env,y=$.exposure,h.toneMappingExposure=A.uniforms.exposure.value=y*(c==="karty"?1.75:1),p.shadow.needsUpdate=!0,Object.assign(mo.gracz,$.seat),c==="gracz"&&!f.free&&V("gracz",!0)}let b=null,E=null,M=null;function _(){if(E)return E;let $=new ss(h);return E=$.fromEquirectangular(M).texture,$.dispose(),M.dispose(),M=null,E}let v=0,R=new dn(4,4,{type:mn,samples:4,depthTexture:new ei(4,4)}),A=new Ac({uniforms:{tDiffuse:{value:null},tDepth:{value:null},size:{value:new gt},near:{value:.05},far:{value:12},focus:{value:1.6},blur:{value:1},time:{value:0},exposure:{value:1.32}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }",fragmentShader:`
    #include <common>
    varying vec2 vUv; uniform sampler2D tDiffuse, tDepth; uniform vec2 size; uniform float near, far, focus, blur, time, exposure;
    float dist(vec2 p){ float z = texture2D(tDepth, p).x; return near * far / (far - z * (far - near)); }
    float coc(float d){ return clamp((1. / focus - 1. / d) * .62 - .14, 0., 1.); }
    ${Ep}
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
    }`,defines:{TAPS:18}});A.renderToScreen=!0,A.material.toneMapped=!1;function P(){r=t.clientWidth||innerWidth,a=t.clientHeight||innerHeight;let $=r,st=a,ct=Math.min(devicePixelRatio||1,o==="high"?2.2:l);h.setPixelRatio(ct),h.setSize($,st,!1),o==="high"&&R.setSize(Math.round($*ct),Math.round(st*ct)),A.uniforms.size.value.set($*ct,st*ct),d.aspect=$/st,F(!0)}function F($){let st=mo[c].fov,ct=mo[c].wide,Mt=d.aspect<1&&ct?De.radToDeg(2*Math.atan(ct/d.aspect)):d.aspect<1?Math.min(72,De.radToDeg(2*Math.atan(Math.tan(De.degToRad(st)/2)/Math.max(.62,d.aspect)))):st,It=r,pe=a,Ye=i?0:c==="karty"?.1:.115;d.aspect<1?d.setViewOffset(It,pe,0,pe*Ye,It,pe):d.setViewOffset(It,pe,0,pe*(i?0:.07),It,pe),$&&(d.fov=Mt),C.va=d.fov,C.vb=Mt,d.updateProjectionMatrix()}let C={t:1,va:40,vb:40,a:new L,b:new L,ta:new L,tb:new L,fa:1.6,fb:1.6};function V($,st){c=$;let ct=mo[$];f.release(),C.a.copy(d.position).sub(f.lean),C.b.fromArray(ct.from),C.ta.copy(f.target),C.tb.fromArray(ct.to),$==="odejscie"&&d.aspect>1.2&&(C.tb.x-=.7),d.aspect<1&&/^p\d$/.test($)&&(C.tb.y+=.12),C.fa=A.uniforms.focus.value,C.fb=ct.focus||C.b.distanceTo(C.tb),C.t=st?.999:0,F(st)}let G=new Tr,U=new Promise(($,st)=>{G.onLoad=$,G.onError=ct=>st(new Error("Not loaded: "+ct))});U.catch(()=>{}),G.onProgress=($,st,ct)=>{Et||s.progress?.(st/ct)};let N=new Ar(G),D=($,st,ct)=>{let Mt=N.load(ys($));return Mt.colorSpace=st?ln:zn,Mt.flipY=!1,Mt.anisotropy=8,ct&&(Mt.wrapS=Mt.wrapT=di,Mt.repeat.set(ct,ct)),Mt},k=($,st,ct)=>new Ct().setRGB($,st,ct),Y=($,st,ct,Mt)=>new he({map:D($+"_diff.webp",!0,st),normalMap:D($+"_nor.webp",!1,st),roughnessMap:Mt&&Mt.roughness?null:D($+"_rough.webp",!1,st),color:k(...ct),...Mt});function it($){return $.name="wall",$}let ht=$=>{$.fragmentShader=$.fragmentShader.replace("#include <opaque_fragment>",`outgoingLight = mix( vec3( dot( outgoingLight, vec3( .3, .55, .15 ) ) ) * vec3( 1.16, .94, .66 ), outgoingLight, .38 ) * .72 + vec3( .0030, .0023, .0017 );
#include <opaque_fragment>`)};function H($){let st=$.materials;return{felt:new za({name:"pool",map:D("scuba_suede_diff.webp",!0,st.felt.scale),normalMap:D("scuba_suede_nor.webp",!1,st.felt.scale),normalScale:new gt(1.6,1.6),color:k(.045,.25,.12)}),leather:Y("brown_leather",st.leather.scale,st.leather.tint,{normalScale:new gt(1.5,1.5)}),wood:Y("sapele_veneer",st.wood.scale,st.wood.tint,{roughness:.28}),wall:it(new hn({map:D("sapele_veneer_diff.webp",!0,st.wall.scale),color:k(...st.wall.tint)})),floor:new hn({map:D("herringbone_parquet_diff.webp",!0,st.floor.scale),color:k(...st.floor.tint)}),brass:new he({color:k(.78,.53,.24),metalness:1,roughness:.24}),lampin:new he({color:k(.9,.85,.75),roughness:.5,side:Ie}),bulb:new hn({color:k(30,21.6,12.6)}),shade:new hn({color:k(3.2,2,1)}),line:new he({color:k(.62,.52,.3),roughness:.8}),thread:new he({color:k(.55,.42,.3),roughness:.8}),dark:new he({color:k(.02,.02,.02),roughness:.5}),cards:new hn}}function B($){let st=$.clone();return st.onBeforeCompile=ct=>{ct.vertexShader=ct.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vN, vE;`).replace("#include <project_vertex>",`#include <project_vertex>
vN = normalMatrix * normal; vE = -mvPosition.xyz;`),ct.fragmentShader=ct.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vN, vE;`).replace("#include <opaque_fragment>",`float mid = pow( abs( dot( normalize( vN ), normalize( vE ) ) ), 1.6 ); outgoingLight *= mix( vec3( .30, .17, .09 ), vec3( .85, .74, .55 ), mid );
#include <opaque_fragment>`)},st}let K={x:0,z:.205,w:.44,h:.269},et=null;function pt($){$.uniforms.mark={value:et||(et=D("felt_mark.webp",!1))},$.uniforms.inkColor=Jr.ink,$.vertexShader=$.vertexShader.replace("#include <common>",`#include <common>
varying vec2 onTable;`).replace("#include <project_vertex>",`#include <project_vertex>
onTable = ( modelMatrix * vec4( transformed, 1. ) ).xz;`),$.fragmentShader=$.fragmentShader.replace("#include <common>",`#include <common>
varying vec2 onTable; uniform sampler2D mark; uniform vec3 inkColor;`).replace("#include <map_fragment>",`#include <map_fragment>
{ vec2 q = ( onTable - vec2( ${K.x.toFixed(3)}, ${K.z.toFixed(3)} ) ) / vec2( ${K.w.toFixed(3)}, ${K.h.toFixed(3)} ) + .5; vec2 in2 = step( abs( q - .5 ), vec2( .5 ) ); float ink = texture2D( mark, q ).r * in2.x * in2.y; float weave = dot( diffuseColor.rgb, vec3( .3, .6, .1 ) ); diffuseColor.rgb = mix( diffuseColor.rgb, inkColor * ( .06 + weave * 1.5 ), ink * .52 ); }
{ float d = length( onTable * vec2( .72, 1.15 ) ); diffuseColor.rgb *= mix( 1.3, .3, smoothstep( .0, 1.0, d ) ); }`)}function lt($,st,ct,Mt=null){if($.isMeshBasicMaterial&&!$.map)return $;let It=$.clone();return It.lightMap=st,It.lightMapIntensity=ct*Math.PI,It.isMeshBasicMaterial?(It.onBeforeCompile=ht,It):(It.onBeforeCompile=pe=>{$.name==="pool"&&pt(pe),Mt&&(pe.uniforms.dye=Mt,pe.fragmentShader=pe.fragmentShader.replace("#include <common>",`#include <common>
uniform vec4 dye;`).replace("#include <map_fragment>","#include <map_fragment>"+_p)),pe.fragmentShader=pe.fragmentShader.replace("#include <lights_fragment_maps>",Xt.lights_fragment_maps.replace("irradiance += getIBLIrradiance( geometryNormal );","")+`
#if defined(USE_LIGHTMAP) && defined(RE_IndirectSpecular)
 float lmL = clamp(dot(lightMapIrradiance, vec3(.33)) * 14., .06, 1.); radiance *= lmL;
 #ifdef USE_CLEARCOAT
 clearcoatRadiance *= lmL;
 #endif
#endif`)},It.customProgramCacheKey=()=>"baked-"+$.name+(Mt?"-dye":""),It)}let St=null,jt=[],Et=null,se=new zc,ue=null,Jt=null,Se=null,re=null,Ee=null,de=null,fe=null,_e=!1,Me=()=>{if(_e)throw new Error("The table was closed")};async function sn(){let{about:$,data:st}=await rs("room.p3d",G),ct=new ce;for(let Mt of $.parts){let It=new Vt(zi(st,Mt.m));It.name=Mt.group,It.userData={group:Mt.group,kind:Mt.kind},It.position.fromArray(Mt.at),It.scale.setScalar(Mt.size),ct.add(It)}return ct}async function Je(){let[{about:$,data:st},ct]=await Promise.all([rs("gifts/cake.p3d",G),Br("gifts/cake",G,["_diff","_nor","_arm"])]),Mt=new ce;return Mt.add(new Vt(zi(st,$.m),new he({...ct,side:Ie,metalnessMap:ct.roughnessMap,metalness:1}))),Mt}let X=async()=>Object.fromEntries(await Promise.all(hp.map(async $=>{let[{about:st,data:ct},Mt]=await Promise.all([rs("hands/"+$+".p3d",G),Br("hands/"+$,G,["_col","_nor"])]),{root:It,skeleton:pe}=Rc(st.bones);return It.add(as(zi(ct,st.m),new he({...Mt,metalness:0,roughness:.5}),pe,"hand_mesh")),[$,{data:st.hand,copy:()=>kf(It)}]}))),rn=()=>!1,Ue=null,Le=new Map,xt=$=>Le.get($)||Le.set($,fo($)).get($);function ke($=[]){for(let[st,ct]of Le)$.includes(st)||ct.then(Mt=>{for(let It of[Mt.body,Mt.head])for(let pe of[It.map,It.normalMap,It.roughnessMap])pe?.source.data?.close?.()},()=>{});Le.clear()}let kt=null,qt=($={})=>Ue||(Ue=I($));async function I({look:$=null,breathe:st=null,likely:ct=[]}){var J;G.itemStart("scene");for(let W of ct)xt(W).catch(()=>{});let Mt=await(await fetch(ys("scene.json"))).json();Me();let It,pe,Ye,Yt;[M,It,pe,kt,Ye,Yt]=await Promise.all([wf("env.webp",G),sn(),Je(),X(),fo("own",G),fo("vegas",G)]),Me();let xe=H(Mt),Ze=Object.assign([],{room:[]}),Te=null;for(let W of It.children){let{group:q,kind:ut}=W.userData,Lt=xe[J="lm_"+q]||(xe[J]=Object.assign(D("lm_"+q+".webp",!0),{channel:1}));W.userData.shade=ut==="shade",W.material=lt(xe[ut]||xe.dark,Lt,Mt.lightmaps[q],q==="table"?Jr[ut]:null),q==="table"&&Ze.push(W),(q==="room"||W.userData.shade)&&Ze.room.push(W),ut==="brass"&&(Te=W),ut==="lampin"&&(b=W.material),W.receiveShadow=!0,W.castShadow=q==="table"&&ut!=="felt"}for(let W of It.children)W.userData.shade&&(W.material=B(W.material));u.add(It);let w=pp(u,It);re=new eh(Ze),Ee=new ih(u,[...Ze.room,...w],Te,W=>new Ar().loadAsync(ys(W)).then(q=>(q.colorSpace=ln,q)),h,S),await Z($),de=new nh(u);let z=await e0(u,{own:Ye,vegas:Yt},kt,{dealer:"vegas"},st);return Me(),ue=new Pc(D),u.add(ue),Se=new Fc(u,{tex:D,cake:pe}),st&&await at(Object.values(z),st),{room:It,here:z}}let T=null;async function Z($){let{table:st,room:ct}=$||{table:"classic",room:"classic"},Mt=st+" "+ct;T!==Mt&&(re.use(st),await Ee.use(ct),Me(),T=Mt)}async function at($,st){await h.compileAsync(u,d);for(let ct of $.flatMap(Mt=>[...Mt.pictures]))await st(),Me(),h.initTexture(ct);await st(),Me()}async function nt($,{next:st=null,look:ct=null,breathe:Mt=null,party:It=rn}={}){rn=It;let pe=[...new Set(Object.values($))].filter(w=>w&&w!=="vegas"),Ye=Promise.all(pe.map(xt));Ye.catch(()=>{});let{room:Yt,here:xe}=await qt({look:ct,breathe:Mt});await Z(ct);let Ze=await Ye;Me(),ke(pe),It()&&Wc(xe.dealer),St=await e0(u,Object.fromEntries(Ze.map(w=>[w.name,w])),kt,$,Mt,It(),xe),Me();let Te=Object.fromEntries(fs.map(([w,,z,J,W])=>[w,{x:z,z:J,yaw:W}]));if(jt=Object.values(St),Jt=new Kc(u,jt,ue,Se),Et=new(e?Bc:Gr)({scene:u,chips:ue,materials:Af(D),people:St,sound:se,gifts:Se,seats:Te,chairs:Gf(Yt,fs),camera:{position:()=>d.position,name:()=>c,shot:w=>{if(w==="odejscie")f.shut=!0,j=!0,s.free?.(!1);else if(f.shut)return;j&&V(w)}}}),Et.shine=de,G.itemEnd("scene"),await U,Me(),Mt?await at(jt.filter(w=>w!==xe.you&&w!==xe.dealer),Mt):h.compile(u,d),Me(),!!st){for(let[w]of fs)$[w]||Et.chairs[w].put(.14,.22);fe=new Jc({load:_t,free:tt,next:st}),Et.gone=w=>fe.out(w),fe.begin(Object.entries($).filter(([w,z])=>z&&w!=="dealer").map(([,w])=>w))}}let mt=()=>new Promise($=>{setTimeout($,40)});async function _t($){Me();let st=await fo($);Me();let ct=$c(u,"guest",st,kt,0,3,0,rn()),Mt=null;for(;!Mt;){await mt(),Me();let It=ct.next();It.done&&(Mt=It.value)}Mt.place.visible=!1,Et.cast[$]=Mt,await h.compileAsync(Mt.place,d,u);for(let It of Mt.pictures)await mt(),Me(),h.initTexture(It);Me(),jt.push(Mt),rn()||Mt.undress?.()}function tt($){let st=Et.cast[$];if(!st)return;delete Et.cast[$];let ct=jt.indexOf(st);ct>=0&&jt.splice(ct,1),up(st,St.you.pictures)}let Q=new L,ft=new Map;function Pt(){let $=an.plates;if(!$||!St)return;let st=r,ct=a,Mt=c==="karty",It=st<520?134:74,pe=[],Ye=Et&&Et.shown.size>0&&["caly","stol","gracz","odejscie"].includes(c);for(let[Yt]of fs){if(Yt==="dealer")continue;if(St[Yt])St[Yt].bones.head.getWorldPosition(Q);else if($.head)Q.set(fs.find(w=>w[0]===Yt)[2],1.24,fs.find(w=>w[0]===Yt)[3]);else{$.plate(Yt,0,0,!1),ft.delete(Yt);continue}Q.y+=st>ct?-.3:St[Yt]?.undress?.42:.33,Q.project(d);let xe=(Q.x*.5+.5)*st,Ze=(.5-Q.y*.5)*ct,Te=Q.z<1;if($.head?.(Yt,Te?xe:st-xe,Ze,Te),Et&&Et.shown.has(Yt)){let w=$.size(Yt),z=w[0]||96,J=w[1]||96;if(Te&&(Ye||xe>-30&&xe<st+30&&Ze<ct*.62)){pe.push({id:Yt,x:xe,y:Ze,sw:z+6,sh:J+6});continue}ft.delete(Yt)}$.plate(Yt,Math.min(st-52,Math.max(52,xe)),Math.max(It,Ze),!Mt&&Te&&xe>-30&&xe<st+30&&Ze<ct*.62)}pe.length?O(pe,st,ct,It-22):ft.clear(),$.arrange?.(st,ct,It)}function O($,st,ct,Mt){let It=ct*(st<ct?.6:.66),pe=Yt=>{Yt.x=Math.min(st-Yt.sw/2,Math.max(Yt.sw/2,Yt.x)),Yt.y=Math.min(It-Yt.sh/2,Math.max(Mt+Yt.sh/2,Yt.y))},Ye=!1;$.forEach(pe);for(let Yt=0;Yt<24&&!Ye;Yt+=1){Ye=!0;for(let xe=0;xe<$.length;xe+=1)for(let Ze=xe+1;Ze<$.length;Ze+=1){let Te=$[xe],w=$[Ze],z=w.x-Te.x,J=w.y-Te.y,W=(Te.sw+w.sw)/2-Math.abs(z),q=(Te.sh+w.sh)/2-Math.abs(J);if(!(W<=.5||q<=.5)){if(Ye=!1,W<q||It-Mt<Te.sh+w.sh){let ut=(z<0?-1:1)*W/2;Te.x-=ut,w.x+=ut}else{let ut=(J<0?-1:1)*q/2;Te.y-=ut,w.y+=ut}pe(Te),pe(w)}}}if(!Ye){let Yt=Math.max(1,Math.floor((It-Mt)/Math.max(...$.map(Te=>Te.sh)))),xe=Math.ceil($.length/Yt),Ze=$.slice().sort((Te,w)=>Te.y-w.y);for(let Te=0;Te<Yt;Te+=1){let w=Ze.slice(Te*xe,(Te+1)*xe).sort((W,q)=>W.x-q.x),z=Math.max(0,st-w.reduce((W,q)=>W+q.sw,0))/Math.max(1,w.length-1),J=w.length>1?0:st/2-(w[0]?.sw||0)/2;for(let W of w)W.x=J+W.sw/2,W.y=Mt+W.sh*(Te+.5),J+=W.sw+z}}for(let Yt of $){let xe=ft.get(Yt.id);xe&&(Yt.x=xe.x+(Yt.x-xe.x)*.25,Yt.y=xe.y+(Yt.y-xe.y)*.25),ft.set(Yt.id,{x:Yt.x,y:Yt.y}),an.plates.plate(Yt.id,Yt.x,Yt.y,c!=="karty")}}let j=!0,rt=0,dt=0,yt={triangles:0},vt=0,Gt=0,ot=new gi,te=new Ot;function Dt($,st=!1){if(vt+=$,s.afterStep?.($,st),C.t<1){C.t=Math.min(1,C.t+$/1.1);let ct=C.t*C.t*(3-2*C.t);f.place.lerpVectors(C.a,C.b,ct),f.free||f.target.lerpVectors(C.ta,C.tb,ct),d.fov!==C.vb&&(d.fov=C.va+(C.vb-C.va)*ct,d.updateProjectionMatrix()),A.uniforms.focus.value=C.fa+(C.fb-C.fa)*ct,h.toneMappingExposure+=((c==="karty"?1.75:1)*y-h.toneMappingExposure)*ct,A.uniforms.exposure.value=h.toneMappingExposure}St&&St.you.leaning(f.lean),f.update($),Cf($),an.everyFrame?.($),Et&&!an.meter?Et.tick(vt):St&&dp(Object.values(St),vt,d),St&&(Gt+=1,d.updateMatrixWorld(),ot.setFromProjectionMatrix(te.multiplyMatrices(d.projectionMatrix,d.matrixWorldInverse)),jt.forEach((ct,Mt)=>{ct.walker&&!ct.walker.place.visible||(ct.late=(ct.late||0)+$,!(!n&&ct.head&&!ot.intersectsObject(ct.head)&&(Gt+Mt)%4)&&(ct.update(vt,ct.late),ct.late=0))})),de&&Et&&de.tick($,Et.open()),Se&&Se.tick(vt),Jt&&Jt.update(),A.uniforms.time.value=vt}function wt($){let st=performance.now();Dt($),dt=performance.now()-st,v+=1;let ct=jt.some(Mt=>Mt.speed>.12);(n||v>=(ct?2:8))&&(p.shadow.needsUpdate=!0,v=0),m.visible=o!=="high",o==="high"?(A.uniforms.tDepth.value=R.depthTexture,h.setRenderTarget(R),h.render(u,d),yt={triangles:h.info.render.triangles},h.autoClear=!1,A.render(h,null,R),h.autoClear=!0):(h.setRenderTarget(null),h.render(u,d),yt={triangles:h.info.render.triangles}),Pt()}let Qt=0;function He($,st){st||(Qt=Math.max(0,Qt+($>44?1:-.5)),Qt>45&&l>1&&(l-=.25,Qt=0,P()))}let Sn=!1,na=0,gs=.068,go=()=>s.behind?.()||0;async function ia(){Sn=!0;try{for(let $=0;$<400&&go()>1&&!an.yourTurn&&!_e&&!an.paused;$+=1)Dt(.05,!0),await new Promise(st=>{let ct=new MessageChannel;ct.port1.onmessage=st,ct.port2.postMessage(0)});s.caughtUp?.(an.yourTurn)}finally{Sn=!1}}function sa($){if(!_e){if(!s.failed)throw $;s.failed($)}}function oi($){if(_e||(requestAnimationFrame(oi),document.hidden||Sn||an.paused))return;if(go()>4&&!an.yourTurn){ia().catch(sa);return}let st=$-rt;(Lf()||C.t<1||jt.some(It=>It.speed>.12||It.films.L||It.films.R))&&(na=$);let ct=f.active||an.meter,Mt=$-na>700;if(!(st<(ct&&!s.android?13:Mt&&!ct?46:30))){try{wt(Math.min(gs,Math.max(0,st/1e3))*an.tempo)}catch(It){sa(It);return}st/1e3>gs&&st<1e3&&s.afterStep?.(st/1e3-gs,!1),o==="low"&&!an.meter&&st<500&&He(st,Mt),rt=$,an.meter&&st<1e3&&an.meter.frame(st,dt,yt)}}async function ra($,st=12,ct=!0){let Mt=Math.max(1,Math.round($*st));for(let It=0;It<Mt;It+=1)ct&&It===Mt-1?wt(1/st):Dt(1/st),await null,await null,await null,await new Promise(pe=>{let Ye=new MessageChannel;Ye.port1.onmessage=pe,Ye.port2.postMessage(0)})}function xo(){_e=!0,ke(),se.close(),If(),u.traverse($=>{if($.isMesh){$.geometry.dispose();for(let st of[$.material].flat()){for(let ct of Object.values(st))ct?.isTexture&&ct.dispose();st.dispose()}}}),Ee?.close(),E?.dispose(),M?.dispose(),R.dispose(),h.dispose(),h.forceContextLoss()}P(),V(c,!0);let an={yourTurn:!1,waiting:0,tempo:1,paused:!1,meter:null,plates:s.plates||null,everyFrame:s.everyFrame||null,prepare:qt,start:nt,close:xo,resize:P,go:V,step:Dt,frame:wt,catchUp:ia,run:ra,sound:se,renderer:h,camera:d,controls:f,scene:u,busy:()=>Pf()>0||jt.some($=>$.keep||$.carrying||$.films?.R||$.films?.L),season:()=>{if(St&&!rn())for(let $ of jt)$.undress?.()},play:()=>{rt=performance.now(),requestAnimationFrame(oi)},cut:()=>{C.t=Math.max(C.t,.999)},home:()=>{j=!0,s.free?.(!1),V("gracz")},setQuality:$=>{o=$,P()},focus:$=>{A.uniforms.focus.value=$},get quality(){return o},get shot(){return c},get still(){return n},get director(){return Et},get people(){return St},get crowd(){return jt},get chips(){return ue},get gifts(){return Se},get shine(){return de},get themes(){return re},get rooms(){return Ee},get foyer(){return fe}};return an}var Pe=(s,t,e)=>{let n=document.createElement(s);return n.className=t,e!==void 0&&(n.textContent=e),n},Ri=["you","p1","p2","p3","p4","p5"],nM={S:"\u2660",H:"\u2665",D:"\u2666",C:"\u2663"},Ap={pl:{FOLD:"Pas",CHECK:"Czeka",CALL:"Sprawdza",BET:"Stawia",RAISE:"Podbija",allIn:"All in",blind:"Blind",pot:"Pula",you:"Ty",sound:"D\u017Awi\u0119k",camera:"Wr\xF3\u0107 na swoje miejsce"},en:{FOLD:"Fold",CHECK:"Check",CALL:"Call",BET:"Bet",RAISE:"Raise",allIn:"All in",blind:"Blind",pot:"Pot",you:"You",sound:"Sound",camera:"Back to your seat"}};function Rp(s,{lang:t="en",onSound:e,onCamera:n,onTap:i}={}){let r=Ap[t]||Ap.en,a=new Intl.NumberFormat(t),o=Pe("div","table3d-plates"),l={};o.hidden=!0;let c=Pe("div","table3d-pot");o.append(c);let h=Pe("div","table3d-own"),u=Pe("div","table3d-hint"),d=Pe("span","table3d-hint__name"),f=Pe("div","table3d-hint__cards");u.append(d,f),u.hidden=!0,o.append(h);for(let H of Ri){let B=Pe("div","table3d-plate"+(H==="you"?" table3d-plate--you":"")),K=Pe("div","table3d-plate__head"),et=Pe("img","table3d-plate__photo"),pt=Pe("span","table3d-plate__name"),lt=Pe("img","table3d-plate__badge"),St=Pe("span","table3d-plate__nice","\u{1F44D}"),jt=Pe("div","table3d-plate__note"),Et=Pe("span","table3d-plate__dealer","D"),se=Pe("div","table3d-plate__line"),ue=Pe("strong","table3d-plate__stack"),Jt=Pe("span","table3d-plate__act"),Se=Pe("div","table3d-plate__open"),re=Pe("div","table3d-plate__hand"),Ee=Pe("div","table3d-plate__clock"),de=Pe("i","table3d-plate__bar");et.alt="",et.decoding=lt.decoding="async";for(let fe of[et,lt])fe.addEventListener("error",()=>{fe.hidden=!0}),fe.addEventListener("load",()=>{fe.hidden=!fe.dataset.url,b(l[H])});K.append(et,pt,lt,Et),se.append(ue,Jt),Ee.append(de),B.append(K,se,jt,Se,re,Ee,St),et.hidden=lt.hidden=St.hidden=jt.hidden=Et.hidden=Jt.hidden=Se.hidden=re.hidden=Ee.hidden=B.hidden=!0,H==="you"?h.append(u,B):(o.append(B),B.tabIndex=0,B.setAttribute("role","button"),B.addEventListener("click",()=>i?.(H)),B.addEventListener("keydown",fe=>{(fe.key==="Enter"||fe.key===" ")&&(fe.preventDefault(),i?.(H))})),l[H]={box:B,name:pt,photo:et,badge:lt,nice:St,note:jt,head:null,dealer:Et,stack:ue,act:Jt,open:Se,hand:re,track:Ee,bar:de,user:null,seen:!1,x:0,y:0,size:null}}let p=(H,B)=>{let K=Pe("button","table3d-button");return K.type="button",K.setAttribute("aria-label",B),K.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+H+'"/></svg>',K},x=Pe("div","table3d-tools"),g=p("M4 9v6h4l5 4V5L8 9H4Zm12-1a5 5 0 0 1 0 8m2.5-10.5a9 9 0 0 1 0 13",r.sound),m=p("M4 12a8 8 0 1 0 2.5-5.8M4 4v4.5h4.5",r.camera),y={sound:!0};try{y.sound=localStorage.getItem("poker:table3d:sound")!=="off"}catch{}g.setAttribute("aria-pressed",String(y.sound)),g.addEventListener("click",()=>{y.sound=!y.sound,g.setAttribute("aria-pressed",String(y.sound));try{localStorage.setItem("poker:table3d:sound",y.sound?"on":"off")}catch{}e?.(y.sound)}),m.hidden=!0,m.addEventListener("click",()=>n?.()),x.append(m,g),o.append(x),s.append(o);let S=(H,B)=>{H.textContent!==B&&(H.textContent=B)},b=H=>{H.size=null},E=(H,B)=>H.size?.[0]?H.size:H.size=[B.offsetWidth,B.offsetHeight],M=H=>{let B=!!H.user&&(H.seen||H===l.you);H.box.hidden===B&&(H.box.hidden=!B,b(H))},_=(H,B,K="")=>{S(H.act,B||""),H.act.hidden=!B,H.act.dataset.kind=K,b(H)},v=H=>{for(let B of Ri)H&&l[B].user&&(S(l[B].stack,a.format(H[B]||0)),b(l[B]))},R=H=>{c.hidden=!(H>0),H>0&&S(c,r.pot+" "+a.format(H))},A=H=>{for(let B of Ri)l[B].box.classList.toggle("is-turn",B===H),B!==H&&(l[B].track.hidden=!0)},P=H=>{for(let B of Ri)l[B].dealer.hidden=B!==H},F=H=>{let B=Pe("span","table3d-card"+("HD".includes(H[1])?" is-red":""));return B.append(Pe("b","",H[0]==="T"?"10":H[0]),Pe("i","",nM[H[1]]||"")),B},C=null,V=(H=C)=>{if(C=H,u.hidden=!H||!l.you.open.hidden,u.hidden)return;S(d,H.name||"");let B=H.cards.join();u.dataset.cards!==B&&(u.dataset.cards=B,f.replaceChildren(...H.cards.map(F)))},G=(H,B,K)=>{let et=l[H];et.open.replaceChildren(...(B||[]).map(F)),et.open.hidden=!B,S(et.hand,K?.name||""),et.hand.hidden=!K?.name,B&&_(et,""),b(et),H==="you"&&V()},U=(H,B,K="")=>{H.dataset.url!==(B||"")&&(H.dataset.url=B||"",H.hidden=!0,B?H.src=B:H.removeAttribute("src")),H.title=H.alt=K},N=new Map,D=(H,B=()=>!1)=>{for(let[K,et]of N)!B(et.chair,et.user)&&(H.some(pt=>pt.id===K)||et.to&&performance.now()-et.since<3e3)||(et.node.remove(),N.delete(K));for(let K of H){if(N.has(K.id))continue;let et=Pe("div","table3d-bubble"+(K.chair==="you"?" table3d-bubble--you":"")),pt=Pe("b","table3d-bubble__who",l[K.chair].name.textContent);et.setAttribute("role","status"),et.append(pt,Pe("span","table3d-bubble__emoji",K.emoji),Pe("span","table3d-bubble__text",K.text+(K.to?" \u2192 "+K.to:""))),pt.hidden=!0,K.chair==="you"?h.prepend(et):o.append(et),N.set(K.id,{node:et,who:pt,chair:K.chair,user:K.user,to:K.to,since:performance.now(),size:null,far:null})}},k=(H,B,K)=>{if(!N.size)return;let et=[],pt={right:h.offsetLeft+h.offsetWidth,top:h.offsetTop};for(let lt of N.values()){let St=l[lt.chair];if(lt.chair==="you")continue;if(!St.user||!St.head){lt.node.hidden=!0;continue}let jt=St.box.hidden,[Et,se,ue]=St.head,Jt=!ue||Et<0||Et>H,Se=jt&&Jt?Et<H/2?"left":"right":"";lt.node.dataset.side!==Se&&(lt.node.dataset.side=Se,lt.size=null),(lt.far!==jt||lt.node.hidden)&&(lt.far=jt,lt.node.hidden=!1,lt.who.hidden=!jt,lt.size=null);let[re,Ee]=E(lt,lt.node),de=jt?[0,0]:E(St,St.box),fe=jt?Jt?Et<H/2?0:H:Et:St.x,_e=jt?ue?se:B*.4:St.y-de[1]/2-Ee/2-5;!jt&&_e-Ee/2<K-30&&(_e=St.y+de[1]/2+Ee/2+5,fe+=(fe<H/2?1:-1)*(re/2+48)),fe=Math.min(H-re/2-8,Math.max(re/2+8,fe)),_e=Math.min(B*.56,Math.max(K-30+Ee/2,_e)),_e+Ee/2>pt.top-4&&fe-re/2<pt.right+6&&(fe=pt.right+8+re/2);for(let Me=0;Me<6;Me+=1){let sn=et.find(Je=>Math.abs(Je.x-fe)<(Je.w+re)/2+4&&Math.abs(Je.y-_e)<(Je.h+Ee)/2+4);if(!sn)break;_e=sn.y+(sn.h+Ee)/2+5}et.push({x:fe,y:_e,w:re,h:Ee}),lt.node.style.transform="translate("+Math.round(fe)+"px,"+Math.round(_e)+"px) translate(-50%,-50%)"}},Y=H=>{_(l[H],""),G(H,null,null),l[H].box.classList.remove("is-folded","is-winner")},it=()=>Ri.forEach(Y),ht=H=>l[H].box.classList.add("is-folded");return{buttons:y,free(H){m.hidden=!H},show(H){o.hidden=!H},seats(H){Ri.forEach((B,K)=>{l[B].box.dataset.seatNo=H[K]||""})},people(H,B){for(let K of Ri){let et=l[K],pt=H[K]?B(H[K]):null;et.user!==(H[K]||null)&&(Y(K),et.box.classList.remove("is-turn"),et.track.hidden=et.dealer.hidden=!0),et.user=H[K]||null;let lt=[et.name.textContent,et.photo.dataset.url,et.badge.dataset.url,et.note.textContent].join("|");S(et.name,K==="you"?r.you:pt?.name||""),U(et.photo,pt&&!pt.isBot?pt.avatar:null),U(et.badge,pt?.badge?"/img/supporter/supporter-"+pt.badge.tier+"-small.svg":null,pt?.badge?.label),S(et.note,pt?.note||""),et.note.hidden=!pt?.note,M(et),lt!==[et.name.textContent,et.photo.dataset.url,et.badge.dataset.url,et.note.textContent].join("|")&&b(et)}},away(H,B){let K=l[H];K.user===B&&(K.user=null,K.box.classList.remove("is-turn","is-folded","is-winner"),M(K))},state(H){it(),v(H.stacks),P(H.button),H.folded.forEach(B=>B&&ht(B)),A(H.actor);for(let[B,K]of Object.entries(H.shown))G(B,K,null);R(H.pot)},hand(H){it(),P(H.button),v(H.stacks),A(null),R(0)},turn:A,best:H=>V(H),bubbles:D,arrange:k,head(H,B,K,et){l[H].head=[B,K,et]},offers(H){for(let B of Ri)l[B].nice.hidden=!H.includes(B)},street(){A(null);for(let H of Ri)!l[H].box.classList.contains("is-folded")&&l[H].act.dataset.kind!=="allin"&&_(l[H],"")},stacks:v,reveal:G,event(H){if(H.stacks&&v(H.stacks),H.pot!==void 0&&R(H.pot),H.type==="blind"&&_(l[H.who],r.blind+" "+a.format(H.amount)),H.type!=="action")return;A(null);let B=H.amount>0?" "+a.format(H.amount):"";_(l[H.who],(H.allIn?r.allIn:r[H.action])+B,H.allIn?"allin":H.action.toLowerCase()),H.action==="FOLD"&&ht(H.who)},award(H,B){A(null);for(let K of B)l[K].box.classList.add("is-winner"),_(l[K],"+"+a.format(H[K]||0),"win")},clock(H,B){let K=H&&B(H.userId),et=K&&l[K];if(!et||!(H.totalMs>0)){for(let pt of Ri)l[pt].track.hidden=!0;return}et.track.hidden=!1,et.track.classList.toggle("is-short",H.leftMs<5e3),et.bar.style.transform="scaleX("+Math.max(0,Math.min(1,H.leftMs/H.totalMs)).toFixed(3)+")"},plate(H,B,K,et){let pt=l[H];if(H==="you"||(pt.seen!==et&&(pt.seen=et,M(pt)),!et||!pt.user))return;let lt=Math.round(B),St=Math.round(K);lt===pt.x&&St===pt.y||(pt.x=lt,pt.y=St,pt.box.style.transform="translate("+lt+"px,"+St+"px) translate(-50%,-50%)")},size(H){let B=l[H];return B.box.hidden?[0,0]:E(B,B.box)},close(){o.remove()}}}var iM={PREFLOP:"FLOP",FLOP:"TURN",TURN:"RIVER"},Cp=new Set(["PREFLOP","FLOP","TURN","RIVER"]);function nn(s){return!!s&&typeof s=="object"&&!Array.isArray(s)}function ta(s,t){return Object.prototype.hasOwnProperty.call(s,t)}function Qr(s,t){return s.length===t.length&&s.every((e,n)=>e===t[n])}function sh(s,t,e){return Object.keys(s).length===e.length&&e.every(n=>ta(s,n)&&s[n]===t[n])}function Hi(s){return typeof s=="number"?s:typeof s=="string"&&s.trim()?Number(s):NaN}function r0(s){return Object.fromEntries(Object.entries(s).filter(([,t])=>t===null||["string","number","boolean"].includes(typeof t)))}function rh(s){if(!nn(s))return null;let t={};return typeof s.handle=="string"&&(t.handle=s.handle),typeof s.displayName=="string"&&(t.displayName=s.displayName),nn(s.avatar)&&(t.avatar=r0(s.avatar)),typeof s.supporterBadge=="string"&&(t.supporterBadge=s.supporterBadge),t}function sM(s){return s.map(t=>({userId:t.userId,seatNo:t.seatNo,status:t.status,isBot:t.isBot,profile:rh(t.profile),botProfile:t.botProfile}))}function Ip(s){let t={};for(let[e,n]of Object.entries(s))t[e]=Array.isArray(n)?n.slice():null;return t}function Lp(s){return{handId:s.handId,phase:s.phase,button:s.button,seats:sM(s.seats),stacks:{...s.stacks},bets:{...s.bets},pot:s.pot,board:s.board.slice(),hole:Ip(s.hole),shown:Ip(s.shown),folded:s.folded.slice(),actor:s.actor}}function rM(s){return{...Lp(s),tableId:s.tableId,stateVersion:s.stateVersion,viewerId:s.viewerId,dealerSeatNo:s.dealerSeatNo,potTotal:s.potTotal,turn:{...s.turn},lastActions:{...s.lastActions},showdown:s.showdown?{...s.showdown,winners:s.showdown.winners.slice(),potsAwarded:s.showdown.potsAwarded.map(t=>({amount:t.amount,winners:t.winners.slice(),eligibleUserIds:t.eligibleUserIds.slice()})),...s.showdown.revealedShowdownParticipants?{revealedShowdownParticipants:s.showdown.revealedShowdownParticipants.map(t=>({userId:t.userId,holeCards:t.holeCards.slice()}))}:{}}:null,handSettlement:s.handSettlement?{...s.handSettlement,...s.handSettlement.uncalledReturn?{uncalledReturn:{...s.handSettlement.uncalledReturn}}:{},payouts:nn(s.handSettlement.payouts)?{...s.handSettlement.payouts}:s.handSettlement.payouts}:null}}function aM(s){if(!nn(s)||!nn(s.public)||!nn(s.public.hand))return null;let t=s.public,e=t.hand,n=typeof s.table?.tableId=="string"?s.table.tableId:"",i=Number.isInteger(s.stateVersion)?s.stateVersion:0,r=typeof s.you?.userId=="string"&&s.you.userId?s.you.userId:null,a=typeof e.handId=="string"&&e.handId?e.handId:null,o=typeof e.status=="string"&&e.status?e.status.trim().toUpperCase():null,l=Number.isInteger(e.dealerSeatNo)?e.dealerSeatNo:null,c=Array.isArray(t.board?.cards)?t.board.cards.filter(D=>typeof D=="string"):[],h=[],u=new Set,d=D=>nn(s.tournament)&&D!==r&&!(Hi(t.stacks?.[D])>0)&&!(nn(t.betThisRoundByUserId)&&ta(t.betThisRoundByUserId,D));for(let D of Array.isArray(t.seats)?t.seats:[])!nn(D)||typeof D.userId!="string"||!D.userId||!Number.isInteger(D.seatNo)||u.has(D.userId)||d(D.userId)||(u.add(D.userId),h.push({userId:D.userId,seatNo:D.seatNo,status:typeof D.status=="string"&&D.status?D.status.trim().toUpperCase():"ACTIVE",isBot:D.isBot===!0,profile:rh(D.profile),botProfile:typeof D.botProfile=="string"&&D.botProfile?D.botProfile:null}));h.sort((D,k)=>D.seatNo-k.seatNo||D.userId.localeCompare(k.userId));let f=nn(t.stacks)?t.stacks:{},p=nn(t.betThisRoundByUserId)?t.betThisRoundByUserId:{},x={},g={},m=new Set,y=[],S=0;for(let D of h){let k=D.userId,Y=Hi(f[k]);x[k]=Number.isFinite(Y)&&Y>=0?Y:0,ta(p,k)&&D.status!=="WAITING_NEXT_HAND"&&D.status!=="OUT_OF_CHIPS"&&m.add(k),D.status==="FOLDED"&&y.push(k);let it=o!=="SETTLED"&&ta(p,k)?Hi(p[k]):0;g[k]=Number.isFinite(it)&&it>=0?it:0,S+=g[k]}let b=o==="SETTLED"?0:Math.max(0,...Object.values(p).map(Hi).filter(Number.isFinite)),E=Hi(t.pot?.total),M=Number.isFinite(E)&&E>=0?E:0,_=!a||o==="SETTLED"?0:M-S,v=(l!==null?h.find(D=>D.seatNo===l)?.userId:null)??null,R=nn(t.turn)?t.turn:{},A={userId:typeof R.userId=="string"&&R.userId?R.userId:null,startedAt:Number.isFinite(R.startedAt)?R.startedAt:null,deadlineAt:Number.isFinite(R.deadlineAt)?R.deadlineAt:null},P={};if(nn(t.lastBettingRoundActionByUserId))for(let[D,k]of Object.entries(t.lastBettingRoundActionByUserId))typeof k=="string"&&k&&(P[D]=k);let F=null,C={};if(nn(t.showdown)){let D=t.showdown,k=typeof D.reason=="string"?D.reason:null;if(F={handId:typeof D.handId=="string"?D.handId:null,reason:k,potAwardedTotal:Number.isFinite(Hi(D.potAwardedTotal))?Hi(D.potAwardedTotal):0,winners:Array.isArray(D.winners)?D.winners.filter(Y=>typeof Y=="string"):[],potsAwarded:Array.isArray(D.potsAwarded)?D.potsAwarded.filter(nn).map(Y=>({amount:Number.isFinite(Hi(Y.amount))?Hi(Y.amount):0,winners:Array.isArray(Y.winners)?Y.winners.filter(it=>typeof it=="string"):[],eligibleUserIds:Array.isArray(Y.eligibleUserIds)?Y.eligibleUserIds.filter(it=>typeof it=="string"):[]})):[]},k!=="all_folded"&&Array.isArray(D.revealedShowdownParticipants)){let Y=[];for(let it of D.revealedShowdownParticipants){if(!nn(it)||typeof it.userId!="string"||!Array.isArray(it.holeCards))continue;let ht=it.holeCards.filter(H=>typeof H=="string");ht.length===2&&(Y.push({userId:it.userId,holeCards:ht}),C[it.userId]=ht.slice())}Y.length&&(F.revealedShowdownParticipants=Y)}}let V=null;if(nn(t.handSettlement)){let D=t.handSettlement;V={handId:typeof D.handId=="string"?D.handId:null,settledAt:typeof D.settledAt=="string"?D.settledAt:null,payouts:nn(D.payouts)?r0(D.payouts):null,...nn(D.uncalledReturn)?{uncalledReturn:r0(D.uncalledReturn)}:{}}}let G=Array.isArray(s.private?.holeCards)?s.private.holeCards.filter(D=>typeof D=="string"):[],U=r&&m.has(r)&&G.length===2?G.slice():[],N={};for(let D of h)m.has(D.userId)&&D.status!=="FOLDED"&&(N[D.userId]=D.userId===r&&U.length===2?U.slice():null);return{tableId:n,stateVersion:i,viewerId:r,handId:a,phase:o,dealerSeatNo:l,button:v,seats:h,stacks:x,bets:g,pot:_,potTotal:M,board:c,hole:N,shown:C,folded:y,actor:A.userId,turn:A,lastActions:P,showdown:F,handSettlement:V,_dealtIn:m,_viewerCards:U,_topBet:b}}function Pp(s,t,e,n,i,r,a){let o=t.showdown?.reason==="all_folded"?{extra:!0}:{};for(let[u,d,f]of[["FLOP",3,0],["TURN",4,3],["RIVER",5,4]])s.board.length<d&&t.board.length>=d&&a.push({type:"street",street:u,cards:t.board.slice(f,d),board:t.board.slice(0,d),pot:e,...o});if(t.showdown?.reason!=="all_folded"){let u={},d={};for(let[f,p]of Object.entries(t.shown)){u[f]=p.slice();try{d[f]=r(p.slice(),t.board.slice())}catch{d[f]=null}}a.push({type:"showdown",hands:u,best:d})}for(let u of i.pots){if(u.kind!=="return")continue;let d=u.recipients[0].userId;n[d]=(n[d]??0)+u.amount,a.push({type:"refund",who:d,amount:u.amount})}let l=[],c={};for(let u of i.pots){if(u.kind==="return")continue;let d=u.recipients.map(x=>x.userId),f={};for(let x of u.recipients)f[x.userId]=x.amount,c[x.userId]=(c[x.userId]||0)+x.amount,n[x.userId]=(n[x.userId]??0)+x.amount;let p=l[l.length-1];if(p&&Qr(p.winners,d)){p.amount+=u.amount;for(let x of d)p.shares[x]+=f[x]}else l.push({amount:u.amount,winners:d,shares:f})}let h=t.showdown?.winners?.length?t.showdown.winners.filter(u=>ta(c,u)):Object.keys(c);a.push({type:"award",pots:l,winners:h,amounts:c,stacks:{...n}}),a.push({type:"end",handId:t.handId,stacks:{...n}})}function oM(s,t){if(s.handId!==null&&s.phase!=="SETTLED"||t.phase!=="PREFLOP"||t.board.length>0||Object.keys(t.lastActions).length>0)return null;let e=t.seats.filter(m=>t._dealtIn.has(m.userId)),n=e.findIndex(m=>m.userId===t.button);if(n===-1||e.length<2)return null;let i=e.map((m,y)=>e[(n+1+y)%e.length].userId),[r,a]=i.length===2?[t.button,i[0]]:[i[0],i[1]],o=t.bets[r]??0,l=t.bets[a]??0;if(o<=0||l<=0||t.potTotal!==o+l||t.seats.some(m=>m.userId!==r&&m.userId!==a&&t.bets[m.userId]!==0))return null;let c=[],h=new Map(s.seats.map(m=>[m.userId,m])),u=new Map(t.seats.map(m=>[m.userId,m])),d={...s.stacks},f={};for(let m of s.seats)if(!u.has(m.userId)){let y=d[m.userId]??0;delete d[m.userId],c.push({type:"leave",who:m.userId,amount:y,stacks:{...d}})}let p=m=>t.stacks[m]+(m===r?o:m===a?l:0);for(let m of t.seats)if(f[m.userId]=0,!h.has(m.userId)){let y=p(m.userId);d[m.userId]=y,c.push({type:"join",who:m.userId,seatNo:m.seatNo,isBot:m.isBot,profile:rh(m.profile),amount:y,stacks:{...d}})}for(let m of t.seats){if(!h.has(m.userId))continue;let y=p(m.userId),S=d[m.userId]??0;if(y<S)return null;y>S&&(d[m.userId]=y,c.push({type:"rebuy",who:m.userId,amount:y-S,stacks:{...d}}))}c.push({type:"hand",handId:t.handId,button:t.button,order:i.slice(),stacks:{...d}});let x=0;for(let[m,y]of[[r,o],[a,l]])d[m]-=y,f[m]+=y,x+=y,c.push({type:"blind",who:m,amount:y,bets:{...f},stacks:{...d},pot:x});let g=t.viewerId&&t._dealtIn.has(t.viewerId)&&t._viewerCards.length===2?t._viewerCards.slice():null;if(c.push({type:"deal",order:i.slice(),you:g}),t.turn.userId){if(!t._dealtIn.has(t.turn.userId)||t.stacks[t.turn.userId]<=0)return null;c.push({type:"turn",who:t.turn.userId,startedAt:t.turn.startedAt,deadlineAt:t.turn.deadlineAt})}else if(i.length!==2||t.stacks[r]>0&&t.stacks[a]>0)return null;return c}function lM(s,t,e,n){if(t.dealerSeatNo!==s.dealerSeatNo)return null;let i=new Map(s.seats.map(v=>[v.userId,v])),r=new Map(t.seats.map(v=>[v.userId,v])),a={...s.stacks},o={...s.bets},l=[],c=s.turn.userId,h=!1,u=!1;for(let v of s.seats)if(!r.has(v.userId))if(!s._dealtIn.has(v.userId)||v.status==="FOLDED"){let R=a[v.userId]??0;delete a[v.userId],delete o[v.userId],l.push({type:"leave",who:v.userId,amount:R,stacks:{...a}})}else if(v.userId===c&&Cp.has(s.phase)&&!h)h=!0;else if(Cp.has(s.phase)&&c){u=!0;let R=a[v.userId]??0;l.push({type:"action",who:v.userId,action:"FOLD",allIn:!1,amount:0,bets:{...o},stacks:{...a},pot:s.potTotal}),delete a[v.userId],delete o[v.userId],l.push({type:"leave",who:v.userId,amount:R,stacks:{...a}})}else return null;for(let v of t.seats)if(!i.has(v.userId)){if(t._dealtIn.has(v.userId))return null;a[v.userId]=t.stacks[v.userId],o[v.userId]=0,l.push({type:"join",who:v.userId,seatNo:v.seatNo,isBot:v.isBot,profile:rh(v.profile),amount:t.stacks[v.userId],stacks:{...a}})}if(s.phase==="SETTLED"){if(t.phase!=="SETTLED"||t.potTotal!==s.potTotal||!Qr(s.board,t.board))return null;for(let v of t.seats)if(i.has(v.userId)){if(t.stacks[v.userId]<a[v.userId])return null;if(t.stacks[v.userId]>a[v.userId]){let R=t.stacks[v.userId]-a[v.userId];a[v.userId]=t.stacks[v.userId],l.push({type:"rebuy",who:v.userId,amount:R,stacks:{...a}})}}return l}let d={};if(t.phase==="SETTLED")for(let[v,R]of Object.entries(e.byUserId))d[v]=R.reduce((A,P)=>A+P.amount,0);let f=h||t.phase!==s.phase||!Qr(s.board,t.board)||t.potTotal!==s.potTotal;for(let v of t.seats){if(!i.has(v.userId))continue;let R=v.userId,A=v.status==="FOLDED"==(i.get(R).status==="FOLDED"),P=t.phase!==s.phase||t.bets[R]===o[R]&&t.lastActions[R]===s.lastActions[R],F=t.stacks[R]===a[R]+(d[R]||0);if(R===c){(!F||!A||!P)&&(f=!0);continue}if(!F||!A||!P)return null}if(!f)return t.turn.userId!==s.turn.userId?null:(t.turn.userId&&(u||t.turn.startedAt!==s.turn.startedAt||t.turn.deadlineAt!==s.turn.deadlineAt)&&l.push({type:"turn",who:t.turn.userId,startedAt:t.turn.startedAt,deadlineAt:t.turn.deadlineAt}),l);if(s.turn.userId===null)return s.phase!=="PREFLOP"||t.phase!=="SETTLED"||s._dealtIn.size!==2||t.board.length!==5||e.totalAmount!==s.potTotal?null:(Pp(s,t,s.potTotal,a,e,n,l),l);if(!c||!s._dealtIn.has(c))return null;let p=s._topBet,x=s.bets[c]??0,g=t.phase==="SETTLED"?e.totalAmount-s.potTotal:a[c]-(h?a[c]:t.stacks[c]);if(g<0||g>a[c]||!h&&t.stacks[c]!==a[c]-g+(d[c]||0)||h&&(g!==0||(d[c]||0)!==0))return null;let m=h||r.get(c)?.status==="FOLDED",y;if(g===0)if(m){if(i.get(c).status==="FOLDED")return null;y="FOLD"}else{if(p!==x)return null;y="CHECK"}else{if(m)return null;let v=x+g;if(p===0)y="BET";else if(v<=p){if(v<p&&a[c]-g>0)return null;y="CALL"}else y="RAISE"}let S=s.potTotal+g;if(a[c]-=g,o[c]+=g,l.push({type:"action",who:c,action:y,allIn:g>0&&a[c]===0,amount:g,bets:{...o},stacks:{...a},pot:S}),h){let v=a[c];delete a[c],delete o[c],l.push({type:"leave",who:c,amount:v,stacks:{...a}})}let b=Math.max(p,x+g),E=s.seats.map(v=>v.userId).filter(v=>s._dealtIn.has(v)&&i.get(v).status!=="FOLDED"&&!(v===c&&y==="FOLD")&&(a[v]??0)>0),M=()=>{if(E.length===0)return!0;let v=R=>R===c?x+g:s.bets[R]??0;return E.some(R=>v(R)!==b)?!1:E.length===1||b>0||E.every(R=>R===c||s.lastActions[R]!=null)};if(t.phase==="SETTLED")return S!==e.totalAmount||t.showdown?.reason!=="all_folded"&&(!M()||s.phase!=="RIVER"&&E.length>1)?null:(Pp(s,t,S,a,e,n,l),l);if(t.phase===s.phase)return!Qr(s.board,t.board)||t.potTotal!==S||!t.turn.userId||t.turn.userId===c?null:(l.push({type:"turn",who:t.turn.userId,startedAt:t.turn.startedAt,deadlineAt:t.turn.deadlineAt}),l);if(Object.keys(t.lastActions).length>0)return null;let _=s.board.length+(t.phase==="FLOP"?3:1);return t.phase!==iM[s.phase]||!M()||!t.turn.userId||t.potTotal!==S||t.board.length!==_||!Qr(s.board,t.board.slice(0,s.board.length))?null:(l.push({type:"street",street:t.phase,cards:t.board.slice(s.board.length),board:t.board.slice(),pot:S}),l.push({type:"turn",who:t.turn.userId,startedAt:t.turn.startedAt,deadlineAt:t.turn.deadlineAt}),l)}function cM(s,t,e){let{handId:n,phase:i,button:r,pot:a,actor:o}=s,l=new Map(s.seats.map(m=>[m.userId,m.seatNo])),c={...s.stacks},h={...s.bets},u=s.board.slice(),d=new Set(s.folded),f=()=>{for(let m of Object.keys(h))a+=h[m],h[m]=0},p=()=>a+Object.values(h).reduce((m,y)=>m+y,0);for(let m of e){if(m.type==="leave"){if(!l.has(m.who)||m.amount!==c[m.who])return!1;a+=h[m.who]||0,r===m.who&&(r=null),l.delete(m.who),delete c[m.who],delete h[m.who],d.delete(m.who)}else if(m.type==="join"){if(l.has(m.who))return!1;l.set(m.who,m.seatNo),c[m.who]=m.amount,h[m.who]=0}else if(m.type==="rebuy")c[m.who]+=m.amount;else if(m.type==="hand"){n=m.handId,i="PREFLOP",r=m.button,o=null,d.clear(),u=[],a=0;for(let S of Object.keys(h))h[S]=0}else if(m.type==="blind")c[m.who]-=m.amount,h[m.who]=(h[m.who]||0)+m.amount;else if(m.type==="turn")o=m.who;else if(m.type==="action")o=null,m.action==="FOLD"?d.add(m.who):m.amount>0&&(c[m.who]-=m.amount,h[m.who]=(h[m.who]||0)+m.amount);else if(m.type==="street")o=null,i=m.street,f(),u=u.concat(m.cards);else if(m.type==="showdown")o=null;else if(m.type==="refund")f(),c[m.who]+=m.amount,a-=m.amount;else if(m.type==="award"){o=null,f();for(let S of m.pots){for(let[b,E]of Object.entries(S.shares))c[b]+=E;a-=S.amount}}else if(m.type==="end"){i="SETTLED",o=null,a=0;for(let S of Object.keys(h))h[S]=0}let y=[...l.keys()];if(m.stacks&&!sh(m.stacks,c,y)||m.bets&&!sh(m.bets,h,y)||ta(m,"pot")&&m.pot!==p())return!1}let x=t.seats.map(m=>m.userId),g=new Set(t.folded);return l.size===t.seats.length&&t.seats.every(m=>l.get(m.userId)===m.seatNo)&&n===t.handId&&i===t.phase&&r===t.button&&o===t.actor&&a===t.pot&&Qr(u,t.board)&&sh(c,t.stacks,x)&&sh(h,t.bets,x)&&d.size===g.size&&[...d].every(m=>g.has(m))}function Dp({settlement:s,bestHand:t=()=>null}){let e=null,n=(r,a)=>(e=r,[{type:"sync",why:a,view:Lp(r)}]);function i(r,a={}){let o=aM(r);if(!o)return[];if(!e)return n(o,"first");if(a?.initial===!0)return n(o,"initial");if(o.tableId!==e.tableId||o.viewerId!==e.viewerId)return n(o,"table");if(o.stateVersion<e.stateVersion)return[];let l=new Map(e.seats.map(u=>[u.userId,u.seatNo]));if(o.seats.some(u=>l.has(u.userId)&&l.get(u.userId)!==u.seatNo))return n(o,"seat");let c=null;if(o.phase==="SETTLED"){try{c=s({showdown:o.showdown,handSettlement:o.handSettlement})}catch{c=null}if(!c||c.valid!==!0||c.handId!==o.handId)return n(o,"settlement")}let h=o.handId!==e.handId?oM(e,o):lM(e,o,c,t);return h?cM(e,o,h)?(e=o,h):n(o,"mismatch"):n(o,"gap")}return{push:i,view:()=>e?rM(e):null}}var ms=["you","p1","p2","p3","p4","p5"],a0=new Set(["grandma","red","nadia","wiera"]),Np=s=>[!0,!1].flatMap(t=>s.filter(e=>e!=="vegas"&&e!==ea&&a0.has(e)===t).slice(0,2)),ea="bruno",hM=new Set(["join","leave","rebuy"]),uM=12,dM=1.5,fM=20,pM=s=>String(s).toUpperCase().replace(/^10/,"T"),ai=s=>Array.isArray(s)?s.map(pM):null,ah=class{constructor(t){this.o=t,this.queue=[],this.playing=null,this.frames=0,this.at={},this.guests=new Map,this.absent=new Map,this.fetched=new Set,this.opened=!1,this.opening=!1,this.asleep=!1,this.closed=!1,this.hurry=null,this.failures=0,this.actor=null,this.presents=[],this.seen=null,this.now=t.now||(()=>performance.now()/1e3),this.rest()}rest(){this.calm=new Promise(t=>{this.calmed=t})}attach(t){this.tools=t,this.feed=Dp({settlement:t.settlement,bestHand:(e,n)=>{let i=t.bestHand?.(e,n);return i?{...i,cards:ai(i.cards)||[]}:null}})}frame({payload:t,initial:e}={}){if(this.closed||!this.feed)return;let n=this.feed.push(t,{initial:e}),i=t?.table?.maxSeats??t?.maxSeats;if(Number.isInteger(i)&&i>1&&(this.size=i),this.cup=!!t?.tournament,!this.opened){this.open();return}if(this.asleep||!n.length||this.hurry!==null)return;if(n[0].type==="sync"){this.jump();return}this.frames+=1;let r=this.now();for(let a of n)this.queue.push({e:a,at:r,frame:this.frames});this.waited()>uM?this.jump():this.run()}visible(t){this.asleep!==!t&&(this.asleep=!t,this.o.stage.paused=!t,t&&this.opened&&this.jump())}waited(){let t=this.queue.find(e=>e.frame!==this.playing?.frame);return t?this.now()-t.at:0}behind(){if(this.hurry!==null)return 99;let t=this.waited();return t>dM&&this.mine(this.feed.view()?.actor)?Math.max(t,4.5):t}mine(t){return!!t&&t===this.at.you}festive(){return this.tools?.season?.()==="christmas"}chair(t){return ms.find(e=>this.at[e]===t)||null}tick(t){if(!(this.closed||!this.opened)){if(this.hurry!==null){this.hurry+=t,this.quiet=this.o.stage.busy()?0:this.quiet+1,this.quiet>1?this.calmed():this.hurry>fM&&this.fail(new Error("The scene does not come to rest"));return}this.o.stage.director.lag=this.waited(),this.fill(),this.company(),this.o.plates.clock(this.tools.turnClock?.()||null,e=>e===this.actor?this.chair(e):null)}}chairAt(t){let e=this.size||6;return ms[((t-this.seatNo)%e+e)%e]}places(t){let e=t.seats.find(i=>i.userId===t.viewerId);if(!e)throw new Error("The player has no seat");this.seatNo=e.seatNo;let n={};for(let i of t.seats){let r=this.chairAt(i.seatNo);if(!r||n[r])throw new Error("A table of this size cannot be shown");n[r]=i.userId}return n}pick(t,e){let n=t?this.tools.seat?.(t):null,i=new Set(e);if(this.festive()){if(n?.character==="santa"&&!i.has(ea))return ea;this.o.crew.some(o=>o!==ea&&!i.has(o))&&i.add(ea)}if(n?.isBot===!1){let o=[...this.o.crew].sort(),l=7;for(let c of t)l=l*31+c.charCodeAt(0)>>>0;return o.map((c,h)=>o[(l+h)%o.length]).find(c=>!i.has(c))||null}let r=n?.gender,a=this.o.crew.filter(o=>!i.has(o));return a.find(o=>r==="female"?a0.has(o):r==="male"?!a0.has(o):!0)||a[0]||null}next(t){let e=this.absent.values().next().value;return!e&&this.cup?null:this.pick(e,t)}suits(t,e){let n=this.tools.seat?.(t),i=this.festive()&&(n?.character==="santa"||e===ea);if(n?.isBot!==!1&&!i||this.fetched.has(t))return!0;let r=this.o.stage.foyer.loaded;return r.delete(e),this.pick(t,r)===e}async open(){if(this.opening||this.closed)return;let t=this.feed.view();if(!t?.seats.some(i=>i.userId===t.viewerId))return;this.opening=!0;let{stage:e,plates:n}=this.o;try{let i=this.places(t),r={dealer:"vegas"},a=l=>{let c=this.tools.seat?.(i[l]);return c?.character==="santa"?2:+(c?.isBot===!1)};for(let l of ms.slice(1).filter(c=>i[c]).sort((c,h)=>a(h)-a(c))){let c=this.pick(i[l],new Set(this.guests.values()));this.guests.set(i[l],c),r[l]=c}this.at={...i};let o=this.size||6;if(n.seats(ms.map((l,c)=>c<o?(this.seatNo-1+c)%o+1:null)),await e.start(r,{next:l=>this.next(l),look:this.o.look?.(this.tools.theme?.())||null,breathe:this.o.breathe,party:()=>this.festive()}),this.closed)return;this.opened=!0,e.director.trouble=l=>{this.o.onTrouble?.(l),this.jump()},this.sync(),e.frame(.001),e.play(),n.show(!0),this.o.onReady?.()}catch(i){this.fail(i)}}fill(){let{foyer:t,director:e}=this.o.stage;if(!this.absent.size||!t.waiting)return;let[n,i]=this.absent.entries().next().value,r=t.waiting;if(!this.suits(i,r)){this.fetched.add(i),t.other();return}this.absent.delete(n),this.guests.set(i,r),t.sat(r),e.late(n,r).catch(()=>this.jump())}company(t=!1){let e=this.now();if(!this.tools.social||!t&&e-(this.asked??-1)<.14)return;this.asked=e;let n=this.tools.social(),{stage:i,plates:r}=this.o,{director:a}=i;if(!n)return;r.bubbles(n.bubbles.map(h=>({id:h.id,chair:this.chair(h.who),user:h.who,emoji:h.emoji,text:h.text,to:h.to&&this.tools.seat?.(h.to)?.name||""})).filter(h=>h.chair),(h,u)=>this.at[h]!==u||this.tools.seat?.(u)?.blocked===!0),r.offers(n.offers.map(h=>this.chair(h)));let o=h=>Math.max(0,...h.map(u=>u.seq)),l=this.seen,c=this.hurry===null&&this.waited()<4;if(this.seen={gesture:Math.max(l?.gesture||0,o(n.gestures)),move:Math.max(l?.move||0,o(n.moves))},l&&c){for(let h of n.gestures){let u=h.seq>l.gesture&&this.chair(h.who);u&&a.react(u,h.key).catch(d=>this.o.onTrouble?.(d))}for(let h of n.moves)h.seq>l.move&&this.presents.push(h);this.deliver()}if(!(!t&&e-(this.looked??-1)<1)){this.looked=e,r.people(this.at,h=>this.tools.seat?.(h));for(let h of ms){let u=this.at[h];u&&(this.heading===u||this.presents.some(d=>d.to===u))||a.going?.[h]||a.keepGifts(h,(u&&n.gifts[u]?n.gifts[u]:[]).map(d=>d.key))}}}async deliver(){if(!this.delivering){this.delivering=!0;try{for(;this.presents.length&&!this.closed&&this.hurry===null;){let t=this.presents.shift(),e=this.chair(t.from),n=this.chair(t.to);!e||!n||this.presents.length>2||this.tools.seat?.(t.from)?.blocked||(this.heading=t.to,await this.o.stage.director.give(e,n,t.key))}}catch(t){this.o.onTrouble?.(t),this.jump()}finally{this.delivering=!1,this.heading=null}}}tap(t){let e=this.at[t];e&&!this.closed&&this.tools.pick?.(e)}gone(t){this.fetched.delete(t);let e=this.guests.get(t);return this.guests.delete(t),e||null}async run(){if(!this.running){for(this.running=!0;this.queue.length&&!this.closed;){let t=this.playing=this.queue.shift();try{if(t.e.type==="sync"){if(await this.calm,this.closed)break;this.sync()}else await Promise.race([this.play(t.e),this.calm]);t.e.type==="end"&&(this.failures=0),this.hurry===null&&this.rest()}catch(e){if(this.failures+=1,this.o.onTrouble?.(e),this.failures>2){this.fail(e);break}this.jump()}}this.playing=null,this.running=!1,this.idle()}}idle(){let{stage:t}=this.o;t.yourTurn=!this.queue.length&&this.mine(this.actor),t.waiting=performance.now()}jump(){this.closed||!this.opened||this.hurry!==null||(this.queue.length=0,this.presents.length=0,this.queue.push({e:{type:"sync"},at:this.now(),frame:-1}),this.o.stage.yourTurn=!1,this.hurry=0,this.quiet=0,this.run())}sync(){let{stage:t,plates:e}=this.o,{director:n,foyer:i}=t,r=this.feed.view();this.hurry=null,this.rest();let a=this.places(r);for(let u of ms.slice(1)){if(a[u]===this.at[u]&&(n.people[u]||this.absent.has(u)))continue;let d=n.people[u],f=this.at[u],p=f&&(f!==a[u]||!d)?this.gone(f):null;p&&!d&&i.out(p),this.absent.delete(u);let x=d&&a[u]!==f;x&&n.empty(u),a[u]&&!n.people[u]&&this.absent.set(u,a[u]),x&&i.out(d.guest)}for(let u of ms)a[u]?this.at[u]=a[u]:delete this.at[u];let o=(u,d=f=>f)=>Object.fromEntries(Object.entries(u||{}).map(([f,p])=>[this.chair(f),d(p,f)]).filter(([f,p])=>f&&p!==void 0)),l=o(r.hole,(u,d)=>this.mine(d)?ai(u)||void 0:!0),c=this.stacks(r.stacks),h=o(r.shown,ai);this.unit(r.stacks,r.bets,r.pot),this.actor=r.actor,n.jump({stacks:c,bets:o(r.bets),pot:r.pot,board:ai(r.board),hole:l,shown:h,folded:r.folded.map(u=>this.chair(u)).filter(Boolean),actor:this.chair(r.actor)}),t.cut?.(),e.people(this.at,u=>this.tools.seat?.(u)),e.state({stacks:c,button:this.chair(r.button),folded:r.folded.map(u=>this.chair(u)),actor:this.chair(r.actor),shown:h,pot:r.pot+Object.values(r.bets).reduce((u,d)=>u+d,0)}),this.hand=l.you||null,this.best(ai(r.board)),this.company(!0),r.phase==="SETTLED"&&this.o.onResult?.(),this.idle()}best(t){let e=null;try{e=this.hand&&t?.length&&this.tools.bestHand?.(this.hand,t)||null}catch{}let n=ai(e?.cards)||[];this.o.stage.shine?.best(n),this.o.plates.best(n.length?{name:e.name,cards:n}:null)}stacks(t){return Object.fromEntries(ms.map(e=>[e,this.at[e]&&t?.[this.at[e]]||0]))}unit(...t){let e=t.flatMap(i=>typeof i=="number"?[i]:Object.values(i||{})).reduce((i,r)=>i+r,0),n=1;for(;e/n>3e4;)n*=10;this.o.stage.chips.unit=n}async play(t){let{stage:e,plates:n}=this.o,{director:i,foyer:r}=e,a=t.who?this.chair(t.who):null;e.waiting=performance.now(),t.type!=="turn"&&(e.yourTurn=!1,hM.has(t.type)||(this.actor=null));let o={...t,who:a};switch(t.stacks&&(o.stacks=this.stacks(t.stacks)),t.type){case"leave":{let l=this.gone(t.who),c=t.who;this.absent.delete(a),delete this.at[a],l&&r.leaving(l),await i.play({...o,up:()=>{this.at[a]||n.away(a,c)}});return}case"join":{let l=this.chairAt(t.seatNo),c=r.waiting&&this.suits(t.who,r.waiting)?r.waiting:null;if(!l||this.at[l])throw new Error("No chair for a newcomer");this.at[l]=t.who,c?(this.guests.set(t.who,c),r.sat(c)):this.absent.set(l,t.who),n.people(this.at,h=>this.tools.seat?.(h)),n.stacks(this.stacks(t.stacks)),await i.play({...o,who:l,guest:c});return}case"hand":r.again(),e.season?.(),this.hand=null,this.best(null),this.unit(t.stacks),n.hand({button:this.chair(t.button),stacks:o.stacks}),await i.play({type:"hand",handNo:2,stacks:o.stacks});return;case"deal":this.hand=ai(t.you),await i.play({type:"deal",you:ai(t.you),order:t.order.map(l=>this.chair(l)).filter(l=>l&&(l!=="you"||t.you))});return;case"turn":this.actor=t.who,n.turn(a),!this.queue.length&&a==="you"&&(e.yourTurn=!0),await i.play({type:"turn",who:a}),a!=="you"&&i.people[a]&&i.play({type:"think",who:a,ms:1600}).catch(()=>{});return;case"street":if(t.extra)return;n.street(),await i.play({type:"street",street:t.street,cards:ai(t.cards)}),this.best(ai(t.board));return;case"showdown":{let l={},c={};for(let[h,u]of Object.entries(t.hands)){let d=this.chair(h);d&&(l[d]=ai(u),c[d]=t.best[h])}n.turn(null),await i.play({type:"showdown",hands:l,best:c,shown:h=>n.reveal(h,l[h],c[h])});return}case"award":{let l=t.pots.map(u=>({amount:u.amount,winners:u.winners.map(d=>this.chair(d)).filter(Boolean),shares:this.stacks(u.shares)})),c=this.stacks(t.amounts),h=t.winners.map(u=>this.chair(u)).filter(Boolean);n.award(c,h),h[0]&&i.celebrate({who:h[0]}),await i.play({type:"award",pots:l,winners:h,stacks:o.stacks}),n.stacks(o.stacks),this.o.onResult?.();return}default:if(!a&&t.who)return;n.event(o),t.action==="FOLD"&&a==="you"&&(this.hand=null,this.best(null)),await i.play(o)}}fail(t){this.closed||(this.close(),this.o.onFail?.(t))}close(){this.closed=!0,this.queue.length=0,this.calmed()}};function mM({canvas:s,layer:t,android:e=!1,base:n="/poker/table3d/",lang:i="en",crew:r=[],theme:a=null,onReady:o,onResult:l,onFail:c,onTrouble:h}){c0(n+"assets/"),document.querySelector('link[href$="table3d/table3d.css"]')||document.head.append(Object.assign(document.createElement("link"),{rel:"stylesheet",href:n+"table3d.css"}));let u=Rp(t,{lang:i,onSound:E=>{p.sound.on!==E&&p.sound.toggle()},onCamera:()=>p.home(),onTap:E=>d.tap(E)}),d=null,f=!1,p=Tp({canvas:s,android:e,live:!0,plates:u,free:E=>u.free(E),behind:()=>d?.behind()||0,everyFrame:E=>d?.tick(E),failed:E=>g(E)}),x=()=>{f||(f=!0,d.close(),s.removeEventListener("webglcontextlost",m),document.removeEventListener("pointerdown",y,!0),u.close(),p.close())},g=E=>{f||(x(),c?.(E))},m=E=>{E.preventDefault(),g(new Error("The picture was lost"))},y=()=>{document.removeEventListener("pointerdown",y,!0),p.sound.start().catch(()=>{})},S=(E="classic")=>{let M=E==="classic-casino"?"classic":E;return{table:M,room:M}},b=()=>new Promise(E=>{setTimeout(E,0)});return d=new ah({stage:p,plates:u,crew:r.filter(E=>E!=="vegas"),look:S,breathe:b,onReady:o,onResult:l,onFail:g,onTrouble:h}),u.buttons.sound||p.sound.toggle(),s.addEventListener("webglcontextlost",m),document.addEventListener("pointerdown",y,!0),a&&p.prepare({look:S(a),breathe:b,likely:Np(r)}).catch(g),{attach:E=>d.attach(E),frame:E=>{try{d.frame(E)}catch(M){g(M)}},link:()=>{},visible:E=>d.visible(!!E),resize:()=>p.resize(),close:x,stage:p,live:d}}window.PokerTable3DScene={open:mM};})();
