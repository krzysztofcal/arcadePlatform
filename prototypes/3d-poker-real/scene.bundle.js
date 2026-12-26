/*! three.js 0.188.0, MIT License, Copyright (c) 2010-2026 three.js authors */
(()=>{var _s={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},ys={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},h0=0,ph=1,d0=2;var Zs=1,f0=2,oo=3,wi=0,In=1,on=2,Js=0,ao=1,da=2,mh=3,gh=4,p0=5;var Qs=100,m0=101,g0=102,_0=103,y0=104,x0=200,v0=201,b0=202,M0=203,_h=204,yh=205,S0=206,w0=207,T0=208,E0=209,A0=210,R0=211,C0=212,I0=213,P0=214,Sl=0,wl=1,Tl=2,zr=3,El=4,Al=5,Rl=6,Cl=7,Kl=0,L0=1,N0=2,Ti=0,xh=1,vh=2,bh=3,Mh=4,fa=5,Sh=6,wh=7,rh="attached",U0="detached",Th=300,Qi=301,xs=302,er=303,pa=304,xi=1e3,Un=1001,Hr=1002,Et=1003,lo=1004;var ma=1005;var Lt=1006,jl=1007;var li=1008;var On=1009,Eh=1010,Ah=1011,co=1012,$l=1013,ci=1014,dn=1015,mn=1016,Zl=1017,Jl=1018,tr=1020,Rh=35902,Ch=35899,Ih=1021,Ph=1022,Zn=1023,vi=1026,Ei=1027,Ql=1028,ec=1029,vs=1030,tc=1031;var nc=1033,ga=33776,_a=33777,ya=33778,xa=33779,ic=35840,sc=35841,rc=35842,oc=35843,ac=36196,lc=37492,cc=37496,uc=37488,hc=37489,va=37490,dc=37491,fc=37808,pc=37809,mc=37810,gc=37811,_c=37812,yc=37813,xc=37814,vc=37815,bc=37816,Mc=37817,Sc=37818,wc=37819,Tc=37820,Ec=37821,Ac=36492,Rc=36494,Cc=36495,Ic=36283,Pc=36284,ba=36285,Lc=36286,D0=2200,O0=2201,B0=2202,ks=2300,zs=2301,bl=2302,oh=2303,Bs=2400,Fs=2401,Go=2402,Nc=2500,F0=2501,Lh=0,Ma=1,uo=2,k0=3200;var Sa=0,z0=1,ui="",Bt="srgb",pn="srgb-linear",Wo="linear",ht="srgb";var Ml=7680;var H0=519,V0=512,G0=513,W0=514,Nh=515,X0=516,q0=517,Uh=518,Dh=519,Oh=35044;var Bh="300 es",Yn=2e3,Vr=2001;function xg(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}var vg={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(vg.Float16Array=Float16Array);function bg(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function Gr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Y0(){let i=Gr("canvas");return i.style.display="block",i}var vf={},Wr=null;function Xo(...i){let e="THREE."+i.shift();Wr?Wr("log",e,...i):console.log(e,...i)}function K0(i){let e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Ne(...i){i=K0(i);let e="THREE."+i.shift();if(Wr)Wr("warn",e,...i);else{let t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function Ve(...i){i=K0(i);let e="THREE."+i.shift();if(Wr)Wr("error",e,...i);else{let t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function Kn(...i){let e=i.join(" ");e in vf||(vf[e]=!0,Ne(...i))}function j0(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var $0={[Sl]:Sl,[Tl]:Rl,[El]:El,[zr]:Al,[wl]:wl,[Rl]:Tl,[Cl]:Cl,[Al]:zr},jn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}},xn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],bf=1234567,Ho=Math.PI/180,Hs=180/Math.PI;function Ai(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(xn[i&255]+xn[i>>8&255]+xn[i>>16&255]+xn[i>>24&255]+"-"+xn[e&255]+xn[e>>8&255]+"-"+xn[e>>16&15|64]+xn[e>>24&255]+"-"+xn[t&63|128]+xn[t>>8&255]+"-"+xn[t>>16&255]+xn[t>>24&255]+xn[n&255]+xn[n>>8&255]+xn[n>>16&255]+xn[n>>24&255]).toLowerCase()}function je(i,e,t){return Math.max(e,Math.min(t,i))}function Fh(i,e){return(i%e+e)%e}function Mg(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function Sg(i,e,t){return i!==e?(t-i)/(e-i):0}function Vo(i,e,t){return(1-t)*i+t*e}function wg(i,e,t,n){return Vo(i,e,1-Math.exp(-t*n))}function Tg(i,e=1){return e-Math.abs(Fh(i,e*2)-e)}function Eg(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function Ag(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function Rg(i,e){return i+Math.floor(Math.random()*(e-i+1))}function Cg(i,e){return i+Math.random()*(e-i)}function Ig(i){return i*(.5-Math.random())}function Pg(i){i!==void 0&&(bf=i);let e=bf+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Lg(i){return i*Ho}function Ng(i){return i*Hs}function Ug(i){return i>0&&Number.isInteger(i)&&2**Math.round(Math.log2(i))===i}function Dg(i){return Math.pow(2,Math.ceil(Math.log2(i)))}function wa(i){return Math.pow(2,Math.floor(Math.log2(i)))}function Og(i,e,t,n,s){let r=Math.cos,o=Math.sin,a=r(t/2),l=o(t/2),c=r((e+n)/2),u=o((e+n)/2),h=r((e-n)/2),d=o((e-n)/2),f=r((n-e)/2),p=o((n-e)/2);switch(s){case"XYX":i.set(a*u,l*h,l*d,a*c);break;case"YZY":i.set(l*d,a*u,l*h,a*c);break;case"ZXZ":i.set(l*h,l*d,a*u,a*c);break;case"XZX":i.set(a*u,l*p,l*f,a*c);break;case"YXY":i.set(l*f,a*u,l*p,a*c);break;case"ZYZ":i.set(l*p,l*f,a*u,a*c);break;default:Ne("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Uc(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function kh(i,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return i;let t=Uc(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/t,-1)}function zh(i,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return i;let t=Uc(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*t)}var Rt={DEG2RAD:Ho,RAD2DEG:Hs,generateUUID:Ai,clamp:je,euclideanModulo:Fh,mapLinear:Mg,inverseLerp:Sg,lerp:Vo,damp:wg,pingpong:Tg,smoothstep:Eg,smootherstep:Ag,randInt:Rg,randFloat:Cg,randFloatSpread:Ig,seededRandom:Pg,degToRad:Lg,radToDeg:Ng,isPowerOfTwo:Ug,ceilPowerOfTwo:Dg,floorPowerOfTwo:wa,setQuaternionFromProperEuler:Og,normalize:zh,denormalize:kh},Xh=class Xh{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=je(this.x,e.x,t.x),this.y=je(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=je(this.x,e,t),this.y=je(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(je(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(je(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*n-o*s+e.x,this.y=r*s+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Xh.prototype.isVector2=!0;var ve=Xh,Je=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,o,a){let l=n[s+0],c=n[s+1],u=n[s+2],h=n[s+3],d=r[o+0],f=r[o+1],p=r[o+2],_=r[o+3];if(h!==_||l!==d||c!==f||u!==p){let m=l*d+c*f+u*p+h*_;m<0&&(d=-d,f=-f,p=-p,_=-_,m=-m);let g=1-a;if(m<.9995){let x=Math.acos(m),S=Math.sin(x);g=Math.sin(g*x)/S,a=Math.sin(a*x)/S,l=l*g+d*a,c=c*g+f*a,u=u*g+p*a,h=h*g+_*a}else{l=l*g+d*a,c=c*g+f*a,u=u*g+p*a,h=h*g+_*a;let x=1/Math.sqrt(l*l+c*c+u*u+h*h);l*=x,c*=x,u*=x,h*=x}}e[t]=l,e[t+1]=c,e[t+2]=u,e[t+3]=h}static multiplyQuaternionsFlat(e,t,n,s,r,o){let a=n[s],l=n[s+1],c=n[s+2],u=n[s+3],h=r[o],d=r[o+1],f=r[o+2],p=r[o+3];return e[t]=a*p+u*h+l*f-c*d,e[t+1]=l*p+u*d+c*h-a*f,e[t+2]=c*p+u*f+a*d-l*h,e[t+3]=u*p-a*h-l*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,l=Math.sin,c=a(n/2),u=a(s/2),h=a(r/2),d=l(n/2),f=l(s/2),p=l(r/2);switch(o){case"XYZ":this._x=d*u*h+c*f*p,this._y=c*f*h-d*u*p,this._z=c*u*p+d*f*h,this._w=c*u*h-d*f*p;break;case"YXZ":this._x=d*u*h+c*f*p,this._y=c*f*h-d*u*p,this._z=c*u*p-d*f*h,this._w=c*u*h+d*f*p;break;case"ZXY":this._x=d*u*h-c*f*p,this._y=c*f*h+d*u*p,this._z=c*u*p+d*f*h,this._w=c*u*h-d*f*p;break;case"ZYX":this._x=d*u*h-c*f*p,this._y=c*f*h+d*u*p,this._z=c*u*p-d*f*h,this._w=c*u*h+d*f*p;break;case"YZX":this._x=d*u*h+c*f*p,this._y=c*f*h+d*u*p,this._z=c*u*p-d*f*h,this._w=c*u*h-d*f*p;break;case"XZY":this._x=d*u*h-c*f*p,this._y=c*f*h-d*u*p,this._z=c*u*p+d*f*h,this._w=c*u*h+d*f*p;break;default:Ne("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],o=t[1],a=t[5],l=t[9],c=t[2],u=t[6],h=t[10],d=n+a+h;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(u-l)*f,this._y=(r-c)*f,this._z=(o-s)*f}else if(n>a&&n>h){let f=2*Math.sqrt(1+n-a-h);this._w=(u-l)/f,this._x=.25*f,this._y=(s+o)/f,this._z=(r+c)/f}else if(a>h){let f=2*Math.sqrt(1+a-n-h);this._w=(r-c)/f,this._x=(s+o)/f,this._y=.25*f,this._z=(l+u)/f}else{let f=2*Math.sqrt(1+h-n-a);this._w=(o-s)/f,this._x=(r+c)/f,this._y=(l+u)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(je(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,o=e._w,a=t._x,l=t._y,c=t._z,u=t._w;return this._x=n*u+o*a+s*c-r*l,this._y=s*u+o*l+r*a-n*c,this._z=r*u+o*c+n*l-s*a,this._w=o*u-n*a-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,o=e._w,a=this.dot(e);a<0&&(n=-n,s=-s,r=-r,o=-o,a=-a);let l=1-t;if(a<.9995){let c=Math.acos(a),u=Math.sin(c);l=Math.sin(l*c)/u,t=Math.sin(t*c)/u,this._x=this._x*l+n*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+o*t,this._onChangeCallback()}else this._x=this._x*l+n*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+o*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},qh=class qh{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Mf.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Mf.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,o=e.y,a=e.z,l=e.w,c=2*(o*s-a*n),u=2*(a*t-r*s),h=2*(r*n-o*t);return this.x=t+l*c+o*h-a*u,this.y=n+l*u+a*c-r*h,this.z=s+l*h+r*u-o*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=je(this.x,e.x,t.x),this.y=je(this.y,e.y,t.y),this.z=je(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=je(this.x,e,t),this.y=je(this.y,e,t),this.z=je(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(je(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,o=t.x,a=t.y,l=t.z;return this.x=s*l-r*a,this.y=r*o-n*l,this.z=n*a-s*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Lu.copy(this).projectOnVector(e),this.sub(Lu)}reflect(e){return this.sub(Lu.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(je(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};qh.prototype.isVector3=!0;var D=qh,Lu=new D,Mf=new Je,Yh=class Yh{constructor(e,t,n,s,r,o,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,l,c)}set(e,t,n,s,r,o,a,l,c){let u=this.elements;return u[0]=e,u[1]=s,u[2]=a,u[3]=t,u[4]=r,u[5]=l,u[6]=n,u[7]=o,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],u=n[4],h=n[7],d=n[2],f=n[5],p=n[8],_=s[0],m=s[3],g=s[6],x=s[1],S=s[4],M=s[7],E=s[2],b=s[5],y=s[8];return r[0]=o*_+a*x+l*E,r[3]=o*m+a*S+l*b,r[6]=o*g+a*M+l*y,r[1]=c*_+u*x+h*E,r[4]=c*m+u*S+h*b,r[7]=c*g+u*M+h*y,r[2]=d*_+f*x+p*E,r[5]=d*m+f*S+p*b,r[8]=d*g+f*M+p*y,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],u=e[8];return t*o*u-t*a*c-n*r*u+n*a*l+s*r*c-s*o*l}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],u=e[8],h=u*o-a*c,d=a*l-u*r,f=c*r-o*l,p=t*h+n*d+s*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let _=1/p;return e[0]=h*_,e[1]=(s*c-u*n)*_,e[2]=(a*n-s*o)*_,e[3]=d*_,e[4]=(u*t-s*l)*_,e[5]=(s*r-a*t)*_,e[6]=f*_,e[7]=(n*l-c*t)*_,e[8]=(o*t-n*r)*_,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*o+c*a)+o+e,-s*c,s*l,-s*(-c*o+l*a)+a+t,0,0,1),this}scale(e,t){return Kn("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Nu.makeScale(e,t)),this}rotate(e){return Kn("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Nu.makeRotation(-e)),this}translate(e,t){return Kn("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Nu.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};Yh.prototype.isMatrix3=!0;var Ke=Yh,Nu=new Ke,Sf=new Ke().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),wf=new Ke().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Bg(){let i={enabled:!0,workingColorSpace:pn,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===ht&&(s.r=Wi(s.r),s.g=Wi(s.g),s.b=Wi(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===ht&&(s.r=kr(s.r),s.g=kr(s.g),s.b=kr(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===ui?Wo:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[pn]:{primaries:e,whitePoint:n,transfer:Wo,toXYZ:Sf,fromXYZ:wf,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Bt},outputColorSpaceConfig:{drawingBufferColorSpace:Bt}},[Bt]:{primaries:e,whitePoint:n,transfer:ht,toXYZ:Sf,fromXYZ:wf,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Bt}}}),i}var Qe=Bg();function Wi(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function kr(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var br,Il=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{br===void 0&&(br=Gr("canvas")),br.width=e.width,br.height=e.height;let s=br.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=br}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Gr("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Wi(r[o]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Wi(t[n]/255)*255):t[n]=Wi(t[n]);return{data:t,width:e.width,height:e.height}}else return Ne("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Fg=0,Xr=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Fg++}),this.uuid=Ai(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Uu(s[o].image)):r.push(Uu(s[o]))}else r=Uu(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function Uu(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Il.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Ne("Texture: Unable to serialize Texture."),{})}var kg=0,Du=new D,rn=class i extends jn{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=Un,s=Un,r=Lt,o=li,a=Zn,l=On,c=i.DEFAULT_ANISOTROPY,u=ui){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:kg++}),this.uuid=Ai(),this.name="",this.source=new Xr(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new ve(0,0),this.repeat=new ve(1,1),this.center=new ve(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ke,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Du).x}get height(){return this.source.getSize(Du).y}get depth(){return this.source.getSize(Du).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){Ne(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Ne(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Th)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case xi:e.x=e.x-Math.floor(e.x);break;case Un:e.x=e.x<0?0:1;break;case Hr:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case xi:e.y=e.y-Math.floor(e.y);break;case Un:e.y=e.y<0?0:1;break;case Hr:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};rn.DEFAULT_IMAGE=null;rn.DEFAULT_MAPPING=Th;rn.DEFAULT_ANISOTROPY=1;var Kh=class Kh{constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*n+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=je(e.w,-1,1);this.w=2*Math.acos(t);let n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,l=e.elements,c=l[0],u=l[4],h=l[8],d=l[1],f=l[5],p=l[9],_=l[2],m=l[6],g=l[10];if(Math.abs(u-d)<.01&&Math.abs(h-_)<.01&&Math.abs(p-m)<.01){if(Math.abs(u+d)<.1&&Math.abs(h+_)<.1&&Math.abs(p+m)<.1&&Math.abs(c+f+g-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let S=(c+1)/2,M=(f+1)/2,E=(g+1)/2,b=(u+d)/4,y=(h+_)/4,v=(p+m)/4;return S>M&&S>E?S<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(S),s=b/n,r=y/n):M>E?M<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),n=b/s,r=v/s):E<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(E),n=y/r,s=v/r),this.set(n,s,r,t),this}let x=Math.sqrt((m-p)*(m-p)+(h-_)*(h-_)+(d-u)*(d-u));return Math.abs(x)<.001&&(x=1),this.x=(m-p)/x,this.y=(h-_)/x,this.z=(d-u)/x,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=je(this.x,e.x,t.x),this.y=je(this.y,e.y,t.y),this.z=je(this.z,e.z,t.z),this.w=je(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=je(this.x,e,t),this.y=je(this.y,e,t),this.z=je(this.z,e,t),this.w=je(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(je(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Kh.prototype.isVector4=!0;var lt=Kh,Pl=class extends jn{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Lt,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new lt(0,0,e,t),this.scissorTest=!1,this.viewport=new lt(0,0,e,t),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new rn({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:Lt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,o=this.textures.length;r<o;r++){let a=this.textures[r],l=a.images?a.images[0]:a.image;l.width=e,l.height=t,l.depth=n,a.isData3DTexture!==!0&&(a.isArrayTexture=l.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=e,s.image.height=t,s.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new Xr(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},An=class extends Pl{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},qo=class extends rn{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Et,this.minFilter=Et,this.wrapR=Un,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Ll=class extends rn{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Et,this.minFilter=Et,this.wrapR=Un,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var Yl=class Yl{constructor(e,t,n,s,r,o,a,l,c,u,h,d,f,p,_,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,l,c,u,h,d,f,p,_,m)}set(e,t,n,s,r,o,a,l,c,u,h,d,f,p,_,m){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=s,g[1]=r,g[5]=o,g[9]=a,g[13]=l,g[2]=c,g[6]=u,g[10]=h,g[14]=d,g[3]=f,g[7]=p,g[11]=_,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Yl().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,s=1/Mr.setFromMatrixColumn(e,0).length(),r=1/Mr.setFromMatrixColumn(e,1).length(),o=1/Mr.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(s),c=Math.sin(s),u=Math.cos(r),h=Math.sin(r);if(e.order==="XYZ"){let d=o*u,f=o*h,p=a*u,_=a*h;t[0]=l*u,t[4]=-l*h,t[8]=c,t[1]=f+p*c,t[5]=d-_*c,t[9]=-a*l,t[2]=_-d*c,t[6]=p+f*c,t[10]=o*l}else if(e.order==="YXZ"){let d=l*u,f=l*h,p=c*u,_=c*h;t[0]=d+_*a,t[4]=p*a-f,t[8]=o*c,t[1]=o*h,t[5]=o*u,t[9]=-a,t[2]=f*a-p,t[6]=_+d*a,t[10]=o*l}else if(e.order==="ZXY"){let d=l*u,f=l*h,p=c*u,_=c*h;t[0]=d-_*a,t[4]=-o*h,t[8]=p+f*a,t[1]=f+p*a,t[5]=o*u,t[9]=_-d*a,t[2]=-o*c,t[6]=a,t[10]=o*l}else if(e.order==="ZYX"){let d=o*u,f=o*h,p=a*u,_=a*h;t[0]=l*u,t[4]=p*c-f,t[8]=d*c+_,t[1]=l*h,t[5]=_*c+d,t[9]=f*c-p,t[2]=-c,t[6]=a*l,t[10]=o*l}else if(e.order==="YZX"){let d=o*l,f=o*c,p=a*l,_=a*c;t[0]=l*u,t[4]=_-d*h,t[8]=p*h+f,t[1]=h,t[5]=o*u,t[9]=-a*u,t[2]=-c*u,t[6]=f*h+p,t[10]=d-_*h}else if(e.order==="XZY"){let d=o*l,f=o*c,p=a*l,_=a*c;t[0]=l*u,t[4]=-h,t[8]=c*u,t[1]=d*h+_,t[5]=o*u,t[9]=f*h-p,t[2]=p*h-f,t[6]=a*u,t[10]=_*h+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(zg,e,Hg)}lookAt(e,t,n){let s=this.elements;return Fn.subVectors(e,t),Fn.lengthSq()===0&&(Fn.z=1),Fn.normalize(),os.crossVectors(n,Fn),os.lengthSq()===0&&(Math.abs(n.z)===1?Fn.x+=1e-4:Fn.z+=1e-4,Fn.normalize(),os.crossVectors(n,Fn)),os.normalize(),Va.crossVectors(Fn,os),s[0]=os.x,s[4]=Va.x,s[8]=Fn.x,s[1]=os.y,s[5]=Va.y,s[9]=Fn.y,s[2]=os.z,s[6]=Va.z,s[10]=Fn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],u=n[1],h=n[5],d=n[9],f=n[13],p=n[2],_=n[6],m=n[10],g=n[14],x=n[3],S=n[7],M=n[11],E=n[15],b=s[0],y=s[4],v=s[8],I=s[12],A=s[1],P=s[5],B=s[9],L=s[13],N=s[2],F=s[6],k=s[10],H=s[14],X=s[3],V=s[7],j=s[11],$=s[15];return r[0]=o*b+a*A+l*N+c*X,r[4]=o*y+a*P+l*F+c*V,r[8]=o*v+a*B+l*k+c*j,r[12]=o*I+a*L+l*H+c*$,r[1]=u*b+h*A+d*N+f*X,r[5]=u*y+h*P+d*F+f*V,r[9]=u*v+h*B+d*k+f*j,r[13]=u*I+h*L+d*H+f*$,r[2]=p*b+_*A+m*N+g*X,r[6]=p*y+_*P+m*F+g*V,r[10]=p*v+_*B+m*k+g*j,r[14]=p*I+_*L+m*H+g*$,r[3]=x*b+S*A+M*N+E*X,r[7]=x*y+S*P+M*F+E*V,r[11]=x*v+S*B+M*k+E*j,r[15]=x*I+S*L+M*H+E*$,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],o=e[1],a=e[5],l=e[9],c=e[13],u=e[2],h=e[6],d=e[10],f=e[14],p=e[3],_=e[7],m=e[11],g=e[15],x=l*f-c*d,S=a*f-c*h,M=a*d-l*h,E=o*f-c*u,b=o*d-l*u,y=o*h-a*u;return t*(_*x-m*S+g*M)-n*(p*x-m*E+g*b)+s*(p*S-_*E+g*y)-r*(p*M-_*b+m*y)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],o=e[5],a=e[9],l=e[2],c=e[6],u=e[10];return t*(o*u-a*c)-n*(r*u-a*l)+s*(r*c-o*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],u=e[8],h=e[9],d=e[10],f=e[11],p=e[12],_=e[13],m=e[14],g=e[15],x=t*a-n*o,S=t*l-s*o,M=t*c-r*o,E=n*l-s*a,b=n*c-r*a,y=s*c-r*l,v=u*_-h*p,I=u*m-d*p,A=u*g-f*p,P=h*m-d*_,B=h*g-f*_,L=d*g-f*m,N=x*L-S*B+M*P+E*A-b*I+y*v;if(N===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let F=1/N;return e[0]=(a*L-l*B+c*P)*F,e[1]=(s*B-n*L-r*P)*F,e[2]=(_*y-m*b+g*E)*F,e[3]=(d*b-h*y-f*E)*F,e[4]=(l*A-o*L-c*I)*F,e[5]=(t*L-s*A+r*I)*F,e[6]=(m*M-p*y-g*S)*F,e[7]=(u*y-d*M+f*S)*F,e[8]=(o*B-a*A+c*v)*F,e[9]=(n*A-t*B-r*v)*F,e[10]=(p*b-_*M+g*x)*F,e[11]=(h*M-u*b-f*x)*F,e[12]=(a*I-o*P-l*v)*F,e[13]=(t*P-n*I+s*v)*F,e[14]=(_*S-p*E-m*x)*F,e[15]=(u*E-h*S+d*x)*F,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,o=e.x,a=e.y,l=e.z,c=r*o,u=r*a;return this.set(c*o+n,c*a-s*l,c*l+s*a,0,c*a+s*l,u*a+n,u*l-s*o,0,c*l-s*a,u*l+s*o,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,o){return this.set(1,n,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,o=t._y,a=t._z,l=t._w,c=r+r,u=o+o,h=a+a,d=r*c,f=r*u,p=r*h,_=o*u,m=o*h,g=a*h,x=l*c,S=l*u,M=l*h,E=n.x,b=n.y,y=n.z;return s[0]=(1-(_+g))*E,s[1]=(f+M)*E,s[2]=(p-S)*E,s[3]=0,s[4]=(f-M)*b,s[5]=(1-(d+g))*b,s[6]=(m+x)*b,s[7]=0,s[8]=(p+S)*y,s[9]=(m-x)*y,s[10]=(1-(d+_))*y,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let o=Mr.set(s[0],s[1],s[2]).length(),a=Mr.set(s[4],s[5],s[6]).length(),l=Mr.set(s[8],s[9],s[10]).length();r<0&&(o=-o),ni.copy(this);let c=1/o,u=1/a,h=1/l;return ni.elements[0]*=c,ni.elements[1]*=c,ni.elements[2]*=c,ni.elements[4]*=u,ni.elements[5]*=u,ni.elements[6]*=u,ni.elements[8]*=h,ni.elements[9]*=h,ni.elements[10]*=h,t.setFromRotationMatrix(ni),n.x=o,n.y=a,n.z=l,this}makePerspective(e,t,n,s,r,o,a=Yn,l=!1){let c=this.elements,u=2*r/(t-e),h=2*r/(n-s),d=(t+e)/(t-e),f=(n+s)/(n-s),p,_;if(l)p=r/(o-r),_=o*r/(o-r);else if(a===Yn)p=-(o+r)/(o-r),_=-2*o*r/(o-r);else if(a===Vr)p=-o/(o-r),_=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=u,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=h,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=_,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,s,r,o,a=Yn,l=!1){let c=this.elements,u=2/(t-e),h=2/(n-s),d=-(t+e)/(t-e),f=-(n+s)/(n-s),p,_;if(l)p=1/(o-r),_=o/(o-r);else if(a===Yn)p=-2/(o-r),_=-(o+r)/(o-r);else if(a===Vr)p=-1/(o-r),_=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=u,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=h,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=_,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};Yl.prototype.isMatrix4=!0;var Be=Yl,Mr=new D,ni=new Be,zg=new D(0,0,0),Hg=new D(1,1,1),os=new D,Va=new D,Fn=new D,Tf=new Be,Ef=new Je,$n=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],u=s[9],h=s[2],d=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(je(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-u,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-je(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(je(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-h,f),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-je(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(je(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-je(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-u,f),this._y=0);break;default:Ne("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Tf.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Tf,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Ef.setFromEuler(this),this.setFromQuaternion(Ef,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};$n.DEFAULT_ORDER="XYZ";var Yo=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Vg=0,Af=new D,Sr=new Je,Bi=new Be,Ga=new D,Ro=new D,Gg=new D,Wg=new Je,Rf=new D(1,0,0),Cf=new D(0,1,0),If=new D(0,0,1),Pf={type:"added"},Xg={type:"removed"},wr={type:"childadded",child:null},Ou={type:"childremoved",child:null},Bu=!0,Fu=!0,Gt=class i extends jn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Vg++}),this.uuid=Ai(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new D,t=new $n,n=new Je,s=new D(1,1,1);function r(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Be},normalMatrix:{value:new Ke}}),this.matrix=new Be,this.matrixWorld=new Be,this.matrixAutoUpdate=Bu,this.matrixWorldAutoUpdate=Fu,this.matrixWorldNeedsUpdate=!1,this.layers=new Yo,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Sr.setFromAxisAngle(e,t),this.quaternion.multiply(Sr),this}rotateOnWorldAxis(e,t){return Sr.setFromAxisAngle(e,t),this.quaternion.premultiply(Sr),this}rotateX(e){return this.rotateOnAxis(Rf,e)}rotateY(e){return this.rotateOnAxis(Cf,e)}rotateZ(e){return this.rotateOnAxis(If,e)}translateOnAxis(e,t){return Af.copy(e).applyQuaternion(this.quaternion),this.position.add(Af.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Rf,e)}translateY(e){return this.translateOnAxis(Cf,e)}translateZ(e){return this.translateOnAxis(If,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Bi.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Ga.copy(e):Ga.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Ro.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Bi.lookAt(Ro,Ga,this.up):Bi.lookAt(Ga,Ro,this.up),this.quaternion.setFromRotationMatrix(Bi),s&&(Bi.extractRotation(s.matrixWorld),Sr.setFromRotationMatrix(Bi),this.quaternion.premultiply(Sr.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(Ve("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Pf),wr.child=e,this.dispatchEvent(wr),wr.child=null):Ve("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Xg),Ou.child=e,this.dispatchEvent(Ou),Ou.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Bi.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Bi.multiply(e.parent.matrixWorld)),e.applyMatrix4(Bi),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Pf),wr.child=e,this.dispatchEvent(wr),wr.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ro,e,Gg),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ro,Wg,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,u=l.length;c<u;c++){let h=l[c];r(e.shapes,h)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(e.materials,this.material[l]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(e.animations,l))}}if(t){let a=o(e.geometries),l=o(e.materials),c=o(e.textures),u=o(e.images),h=o(e.shapes),d=o(e.skeletons),f=o(e.animations),p=o(e.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),u.length>0&&(n.images=u),h.length>0&&(n.shapes=h),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),p.length>0&&(n.nodes=p)}return n.object=s,n;function o(a){let l=[];for(let c in a){let u=a[c];delete u.metadata,l.push(u)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Kn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Bu}static set DEFAULT_MATRIX_AUTO_UPDATE(e){Kn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Bu=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Kn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Fu}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){Kn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Fu=e}};Gt.DEFAULT_UP=new D(0,1,0);var qt=class extends Gt{constructor(){super(),this.isGroup=!0,this.type="Group"}},qg={type:"move"},qr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new qt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new qt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new D,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new D),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new qt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new D,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new D,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){o=!0;for(let _ of e.hand.values()){let m=t.getJointPose(_,n),g=this._getHandJoint(c,_);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}let u=c.joints["index-finger-tip"],h=c.joints["thumb-tip"],d=u.position.distanceTo(h.position),f=.02,p=.005;c.inputState.pinching&&d>f+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&d<=f-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));a!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(qg)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new qt;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Z0={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ii={h:0,s:0,l:0},Ls={h:0,s:0,l:0};function ku(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var Te=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Bt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Qe.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=Qe.workingColorSpace){return this.r=e,this.g=t,this.b=n,Qe.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=Qe.workingColorSpace){if(e=Fh(e,1),t=je(t,0,1),n=je(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,o=2*n-r;this.r=ku(o,r,e+1/3),this.g=ku(o,r,e),this.b=ku(o,r,e-1/3)}return Qe.colorSpaceToWorking(this,s),this}setStyle(e,t=Bt){function n(r){r!==void 0&&parseFloat(r)<1&&Ne("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Ne("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);Ne("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Bt){let n=Z0[e.toLowerCase()];return n!==void 0?this.setHex(n,t):Ne("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Wi(e.r),this.g=Wi(e.g),this.b=Wi(e.b),this}copyLinearToSRGB(e){return this.r=kr(e.r),this.g=kr(e.g),this.b=kr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Bt){return Qe.workingToColorSpace(vn.copy(this),e),Math.round(je(vn.r*255,0,255))*65536+Math.round(je(vn.g*255,0,255))*256+Math.round(je(vn.b*255,0,255))}getHexString(e=Bt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Qe.workingColorSpace){Qe.workingToColorSpace(vn.copy(this),t);let n=vn.r,s=vn.g,r=vn.b,o=Math.max(n,s,r),a=Math.min(n,s,r),l,c,u=(a+o)/2;if(a===o)l=0,c=0;else{let h=o-a;switch(c=u<=.5?h/(o+a):h/(2-o-a),o){case n:l=(s-r)/h+(s<r?6:0);break;case s:l=(r-n)/h+2;break;case r:l=(n-s)/h+4;break}l/=6}return e.h=l,e.s=c,e.l=u,e}getRGB(e,t=Qe.workingColorSpace){return Qe.workingToColorSpace(vn.copy(this),t),e.r=vn.r,e.g=vn.g,e.b=vn.b,e}getStyle(e=Bt){Qe.workingToColorSpace(vn.copy(this),e);let t=vn.r,n=vn.g,s=vn.b;return e!==Bt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(ii),this.setHSL(ii.h+e,ii.s+t,ii.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(ii),e.getHSL(Ls),ii.s===0&&(ii.h=Ls.h),Ls.s===0&&(Ls.h=ii.h);let n=Vo(ii.h,Ls.h,t),s=Vo(ii.s,Ls.s,t),r=Vo(ii.l,Ls.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},vn=new Te;Te.NAMES=Z0;var Ko=class extends Gt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new $n,this.environmentIntensity=1,this.environmentRotation=new $n,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},si=new D,Fi=new D,zu=new D,ki=new D,Tr=new D,Er=new D,Lf=new D,Hu=new D,Vu=new D,Gu=new D,Wu=new lt,Xu=new lt,qu=new lt,Yr=class i{constructor(e=new D,t=new D,n=new D){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),si.subVectors(e,t),s.cross(si);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){si.subVectors(s,t),Fi.subVectors(n,t),zu.subVectors(e,t);let o=si.dot(si),a=si.dot(Fi),l=si.dot(zu),c=Fi.dot(Fi),u=Fi.dot(zu),h=o*c-a*a;if(h===0)return r.set(0,0,0),null;let d=1/h,f=(c*l-a*u)*d,p=(o*u-a*l)*d;return r.set(1-f-p,p,f)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,ki)===null?!1:ki.x>=0&&ki.y>=0&&ki.x+ki.y<=1}static getInterpolation(e,t,n,s,r,o,a,l){return this.getBarycoord(e,t,n,s,ki)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,ki.x),l.addScaledVector(o,ki.y),l.addScaledVector(a,ki.z),l)}static getInterpolatedAttribute(e,t,n,s,r,o){return Wu.setScalar(0),Xu.setScalar(0),qu.setScalar(0),Wu.fromBufferAttribute(e,t),Xu.fromBufferAttribute(e,n),qu.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(Wu,r.x),o.addScaledVector(Xu,r.y),o.addScaledVector(qu,r.z),o}static isFrontFacing(e,t,n,s){return si.subVectors(n,t),Fi.subVectors(e,t),si.cross(Fi).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return si.subVectors(this.c,this.b),Fi.subVectors(this.a,this.b),si.cross(Fi).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,o,a;Tr.subVectors(s,n),Er.subVectors(r,n),Hu.subVectors(e,n);let l=Tr.dot(Hu),c=Er.dot(Hu);if(l<=0&&c<=0)return t.copy(n);Vu.subVectors(e,s);let u=Tr.dot(Vu),h=Er.dot(Vu);if(u>=0&&h<=u)return t.copy(s);let d=l*h-u*c;if(d<=0&&l>=0&&u<=0&&l-u>0)return o=l/(l-u),t.copy(n).addScaledVector(Tr,o);Gu.subVectors(e,r);let f=Tr.dot(Gu),p=Er.dot(Gu);if(p>=0&&f<=p)return t.copy(r);let _=f*c-l*p;if(_<=0&&c>=0&&p<=0)return a=c/(c-p),t.copy(n).addScaledVector(Er,a);let m=u*p-f*h;if(m<=0&&h-u>=0&&f-p>=0)return Lf.subVectors(r,s),a=(h-u)/(h-u+(f-p)),t.copy(s).addScaledVector(Lf,a);let g=1/(m+_+d);return o=_*g,a=d*g,t.copy(n).addScaledVector(Tr,o).addScaledVector(Er,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Rn=class{constructor(e=new D(1/0,1/0,1/0),t=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(ri.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(ri.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=ri.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,ri):ri.fromBufferAttribute(r,o),ri.applyMatrix4(e.matrixWorld),this.expandByPoint(ri);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Wa.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Wa.copy(n.boundingBox)),Wa.applyMatrix4(e.matrixWorld),this.union(Wa)}let s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return e.isEmpty()?!1:(this.clampPoint(e.center,ri),ri.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(Co),Xa.subVectors(this.max,Co),Ar.subVectors(e.a,Co),Rr.subVectors(e.b,Co),Cr.subVectors(e.c,Co),!Yu(Yg,Ar,Rr,Cr,Xa)))return!1;as.subVectors(Rr,Ar),ls.subVectors(Cr,Rr),Ns.subVectors(Ar,Cr);let t=[0,-as.z,as.y,0,-ls.z,ls.y,0,-Ns.z,Ns.y,as.z,0,-as.x,ls.z,0,-ls.x,Ns.z,0,-Ns.x,-as.y,as.x,0,-ls.y,ls.x,0,-Ns.y,Ns.x,0];return Yu(t,Ar,Rr,Cr,Xa)?(qa.crossVectors(as,ls),t=[qa.x,qa.y,qa.z],Yu(t,Ar,Rr,Cr,Xa)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,ri).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(ri).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(zi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),zi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),zi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),zi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),zi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),zi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),zi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),zi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(zi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},zi=[new D,new D,new D,new D,new D,new D,new D,new D],ri=new D,Wa=new Rn,Ar=new D,Rr=new D,Cr=new D,as=new D,ls=new D,Ns=new D,Co=new D,Xa=new D,qa=new D,Us=new D,Yg=[1,0,0,0,1,0,0,0,1];function Yu(i,e,t,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){Us.fromArray(i,r);let a=s.x*Math.abs(Us.x)+s.y*Math.abs(Us.y)+s.z*Math.abs(Us.z),l=e.dot(Us),c=t.dot(Us),u=n.dot(Us);if(Math.max(-Math.max(l,c,u),Math.min(l,c,u))>a)return!1}return!0}var Jt=new D,Ya=new ve,Kg=0,at=class extends jn{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Kg++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Oh,this.updateRanges=[],this.gpuType=dn,this.version=0,this._normalizationScale=e!==void 0?Uc(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Ya.fromBufferAttribute(this,t),Ya.applyMatrix3(e),this.setXY(t,Ya.x,Ya.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Jt.fromBufferAttribute(this,t),Jt.applyMatrix3(e),this.setXYZ(t,Jt.x,Jt.y,Jt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Jt.fromBufferAttribute(this,t),Jt.applyMatrix4(e),this.setXYZ(t,Jt.x,Jt.y,Jt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Jt.fromBufferAttribute(this,t),Jt.applyNormalMatrix(e),this.setXYZ(t,Jt.x,Jt.y,Jt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Jt.fromBufferAttribute(this,t),Jt.transformDirection(e),this.setXYZ(t,Jt.x,Jt.y,Jt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):kh(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):zh(e,this.array)}};var Kr=class extends at{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var jr=class extends at{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var Nt=class extends at{constructor(e,t,n){super(new Float32Array(e),t,n)}},jg=new Rn,Io=new D,Ku=new D,bn=class{constructor(e=new D,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):jg.setFromPoints(e).getCenter(n);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Io.subVectors(e,this.center);let t=Io.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Io,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Ku.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Io.copy(e.center).add(Ku)),this.expandByPoint(Io.copy(e.center).sub(Ku))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},$g=0,qn=new Be,ju=new Gt,Ir=new D,kn=new Rn,Po=new Rn,gi=new D,Ka=new D,ja=new D,At=class i extends jn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:$g++}),this.uuid=Ai(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(xg(e)?jr:Kr)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Ke().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return qn.makeRotationFromQuaternion(e),this.applyMatrix4(qn),this}rotateX(e){return qn.makeRotationX(e),this.applyMatrix4(qn),this}rotateY(e){return qn.makeRotationY(e),this.applyMatrix4(qn),this}rotateZ(e){return qn.makeRotationZ(e),this.applyMatrix4(qn),this}translate(e,t,n){return qn.makeTranslation(e,t,n),this.applyMatrix4(qn),this}scale(e,t,n){return qn.makeScale(e,t,n),this.applyMatrix4(qn),this}lookAt(e){return ju.lookAt(e),ju.updateMatrix(),this.applyMatrix4(ju.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ir).negate(),this.translate(Ir.x,Ir.y,Ir.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let o=e[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Nt(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Ne("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Rn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ve("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];kn.setFromBufferAttribute(r),this.morphTargetsRelative?(Ka.addVectors(this.boundingBox.min,kn.min),ja.addVectors(this.boundingBox.max,kn.max),this.boundingBox.expandByPoint(Ka),this.boundingBox.expandByPoint(ja)):(this.boundingBox.expandByPoint(kn.min),this.boundingBox.expandByPoint(kn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Ve('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new bn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ve("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new D,1/0);return}if(e){let n=this.boundingSphere.center;if(kn.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];Po.setFromBufferAttribute(a),this.morphTargetsRelative?(Ka.addVectors(kn.min,Po.min),ja.addVectors(kn.max,Po.max),kn.expandByPoint(Ka),kn.expandByPoint(ja)):(kn.expandByPoint(Po.min),kn.expandByPoint(Po.max))}kn.getCenter(n);let s=0;for(let r=0,o=e.count;r<o;r++)gi.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(gi));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],l=this.morphTargetsRelative;for(let c=0,u=a.count;c<u;c++)gi.fromBufferAttribute(a,c),l&&(Ir.fromBufferAttribute(e,c),gi.add(Ir)),s=Math.max(s,n.distanceToSquared(gi))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Ve('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Ve("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==n.count)&&(o=new at(new Float32Array(4*n.count),4),this.setAttribute("tangent",o));let a=[],l=[],c=new Uint8Array(n.count);for(let I=0;I<n.count;I++)a[I]=new D,l[I]=new D;let u=new D,h=new D,d=new D,f=new ve,p=new ve,_=new ve,m=new D,g=new D;function x(I,A,P){c[I]=c[A]=c[P]=1,u.fromBufferAttribute(n,I),h.fromBufferAttribute(n,A),d.fromBufferAttribute(n,P),f.fromBufferAttribute(r,I),p.fromBufferAttribute(r,A),_.fromBufferAttribute(r,P),h.sub(u),d.sub(u),p.sub(f),_.sub(f);let B=1/(p.x*_.y-_.x*p.y);isFinite(B)&&(m.copy(h).multiplyScalar(_.y).addScaledVector(d,-p.y).multiplyScalar(B),g.copy(d).multiplyScalar(p.x).addScaledVector(h,-_.x).multiplyScalar(B),a[I].add(m),a[A].add(m),a[P].add(m),l[I].add(g),l[A].add(g),l[P].add(g))}let S=this.groups;S.length===0&&(S=[{start:0,count:e.count}]);for(let I=0,A=S.length;I<A;++I){let P=S[I],B=P.start,L=P.count;for(let N=B,F=Math.min(e.count,B+L);N<F;N+=3)x(e.getX(N+0),e.getX(N+1),e.getX(N+2))}let M=new D,E=new D,b=new D,y=new D;function v(I){b.fromBufferAttribute(s,I),y.copy(b);let A=a[I];M.copy(A),M.sub(b.multiplyScalar(b.dot(A))).normalize(),M.lengthSq()===0&&(Math.abs(y.x)<.9?M.set(1,0,0):M.set(0,1,0),M.crossVectors(y,M).normalize()),E.crossVectors(y,A);let B=E.dot(l[I])<0?-1:1;o.setXYZW(I,M.x,M.y,M.z,B)}for(let I=0,A=n.count;I<A;++I)c[I]&&v(I);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new at(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);let s=new D,r=new D,o=new D,a=new D,l=new D,c=new D,u=new D,h=new D;if(e)for(let d=0,f=e.count;d<f;d+=3){let p=e.getX(d+0),_=e.getX(d+1),m=e.getX(d+2);s.fromBufferAttribute(t,p),r.fromBufferAttribute(t,_),o.fromBufferAttribute(t,m),u.subVectors(o,r),h.subVectors(s,r),u.cross(h),a.fromBufferAttribute(n,p),l.fromBufferAttribute(n,_),c.fromBufferAttribute(n,m),a.add(u),l.add(u),c.add(u),n.setXYZ(p,a.x,a.y,a.z),n.setXYZ(_,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let d=0,f=t.count;d<f;d+=3)s.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),o.fromBufferAttribute(t,d+2),u.subVectors(o,r),h.subVectors(s,r),u.cross(h),n.setXYZ(d+0,u.x,u.y,u.z),n.setXYZ(d+1,u.x,u.y,u.z),n.setXYZ(d+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)gi.fromBufferAttribute(e,t),gi.normalize(),e.setXYZ(t,gi.x,gi.y,gi.z)}toNonIndexed(){function e(a,l){let c=a.array,u=a.itemSize,h=a.normalized,d=new c.constructor(l.length*u),f=0,p=0;for(let _=0,m=l.length;_<m;_++){a.isInterleavedBufferAttribute?f=l[_]*a.data.stride+a.offset:f=l[_]*u;for(let g=0;g<u;g++)d[p++]=c[f++]}return new at(d,u,h)}if(this.index===null)return Ne("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=e(l,n);t.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let u=0,h=c.length;u<h;u++){let d=c[u],f=e(d,n);l.push(f)}t.morphAttributes[a]=l}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let l in n){let c=n[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],u=[];for(let h=0,d=c.length;h<d;h++){let f=c[h];u.push(f.toJSON(e.data))}u.length>0&&(s[l]=u,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let c in s){let u=s[c];this.setAttribute(c,u.clone(t))}let r=e.morphAttributes;for(let c in r){let u=[],h=r[c];for(let d=0,f=h.length;d<f;d++)u.push(h[d].clone(t));this.morphAttributes[c]=u}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let c=0,u=o.length;c<u;c++){let h=o[c];this.addGroup(h.start,h.count,h.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Vs=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Oh,this.updateRanges=[],this.version=0,this.uuid=Ai()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Nf(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),s=new this.constructor(n,this.stride);return s.setUsage(this.usage),s}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Nf(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function Nf(i){return i.buffer._uuid===void 0&&(i.buffer._uuid=Ai()),i.byteOffset===0&&i.byteLength===i.buffer.byteLength?i.buffer._uuid:i.buffer._uuid+":"+i.byteOffset+":"+i.byteLength}var En=new D,hs=class i{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s,this._normalizationScale=e!==void 0?Uc(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)En.fromBufferAttribute(this,t),En.applyMatrix4(e),this.setXYZ(t,En.x,En.y,En.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)En.fromBufferAttribute(this,t),En.applyNormalMatrix(e),this.setXYZ(t,En.x,En.y,En.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)En.fromBufferAttribute(this,t),En.transformDirection(e),this.setXYZ(t,En.x,En.y,En.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){Xo("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new at(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Xo("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):kh(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):zh(e,this.data.array)}},$u=new D,Zg=new D,Jg=new Ke,zn=class{constructor(e=new D(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=$u.subVectors(n,t).cross(Zg.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let s=e.delta($u),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let o=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(o<0||o>1)?null:t.copy(e.start).addScaledVector(s,o)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Jg.getNormalMatrix(e),s=this.coplanarPoint($u).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Qg=0,Mn=class extends jn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Qg++}),this.uuid=Ai(),this.name="",this.type="Material",this.blending=ao,this.side=wi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=_h,this.blendDst=yh,this.blendEquation=Qs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Te(0,0,0),this.blendAlpha=0,this.depthFunc=zr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=H0,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ml,this.stencilZFail=Ml,this.stencilZPass=Ml,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){Ne(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Ne(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(t){let r=s(e.textures),o=s(e.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Te().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new zn().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new ve().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new ve().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},$r=class extends Mn{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Te(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Pr,Lo=new D,Lr=new D,Nr=new D,Ur=new ve,No=new ve,J0=new Be,$a=new D,Uo=new D,Za=new D,Uf=new ve,Zu=new ve,Df=new ve,jo=class extends Gt{constructor(e=new $r){if(super(),this.isSprite=!0,this.type="Sprite",Pr===void 0){Pr=new At;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Vs(t,5);Pr.setIndex([0,1,2,0,2,3]),Pr.setAttribute("position",new hs(n,3,0,!1)),Pr.setAttribute("uv",new hs(n,2,3,!1))}this.geometry=Pr,this.material=e,this.center=new ve(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&Ve('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Lr.setFromMatrixScale(this.matrixWorld),J0.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),Nr.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Lr.multiplyScalar(-Nr.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let o=this.center;Ja($a.set(-.5,-.5,0),Nr,o,Lr,s,r),Ja(Uo.set(.5,-.5,0),Nr,o,Lr,s,r),Ja(Za.set(.5,.5,0),Nr,o,Lr,s,r),Uf.set(0,0),Zu.set(1,0),Df.set(1,1);let a=e.ray.intersectTriangle($a,Uo,Za,!1,Lo);if(a===null&&(Ja(Uo.set(-.5,.5,0),Nr,o,Lr,s,r),Zu.set(0,1),a=e.ray.intersectTriangle($a,Za,Uo,!1,Lo),a===null))return;let l=e.ray.origin.distanceTo(Lo);l<e.near||l>e.far||t.push({distance:l,point:Lo.clone(),uv:Yr.getInterpolation(Lo,$a,Uo,Za,Uf,Zu,Df,new ve),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this.count=e.count,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t.object.count=this.count,t}};function Ja(i,e,t,n,s,r){Ur.subVectors(i,t).addScalar(.5).multiply(n),s!==void 0?(No.x=r*Ur.x-s*Ur.y,No.y=s*Ur.x+r*Ur.y):No.copy(Ur),i.copy(e),i.x+=No.x,i.y+=No.y,i.applyMatrix4(J0)}var Hi=new D,Ju=new D,Qa=new D,el=new D,Xi=class{constructor(e=new D,t=new D(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Hi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Hi.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Hi.copy(this.origin).addScaledVector(this.direction,t),Hi.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Ju.copy(e).add(t).multiplyScalar(.5),Qa.copy(t).sub(e).normalize(),el.copy(this.origin).sub(Ju);let r=e.distanceTo(t)*.5,o=-this.direction.dot(Qa),a=el.dot(this.direction),l=-el.dot(Qa),c=el.lengthSq(),u=Math.abs(1-o*o),h,d,f,p;if(u>0)if(h=o*l-a,d=o*a-l,p=r*u,h>=0)if(d>=-p)if(d<=p){let _=1/u;h*=_,d*=_,f=h*(h+o*d+2*a)+d*(o*h+d+2*l)+c}else d=r,h=Math.max(0,-(o*d+a)),f=-h*h+d*(d+2*l)+c;else d=-r,h=Math.max(0,-(o*d+a)),f=-h*h+d*(d+2*l)+c;else d<=-p?(h=Math.max(0,-(-o*r+a)),d=h>0?-r:Math.min(Math.max(-r,-l),r),f=-h*h+d*(d+2*l)+c):d<=p?(h=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(h=Math.max(0,-(o*r+a)),d=h>0?r:Math.min(Math.max(-r,-l),r),f=-h*h+d*(d+2*l)+c);else d=o>0?-r:r,h=Math.max(0,-(o*d+a)),f=-h*h+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(Ju).addScaledVector(Qa,d),f}intersectSphere(e,t){if(e.radius<0)return null;Hi.subVectors(e.center,this.origin);let n=Hi.dot(this.direction),s=Hi.dot(Hi)-n*n,r=e.radius*e.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,o,a,l,c=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,s=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,s=(e.min.x-d.x)*c),u>=0?(r=(e.min.y-d.y)*u,o=(e.max.y-d.y)*u):(r=(e.max.y-d.y)*u,o=(e.min.y-d.y)*u),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),h>=0?(a=(e.min.z-d.z)*h,l=(e.max.z-d.z)*h):(a=(e.max.z-d.z)*h,l=(e.min.z-d.z)*h),n>l||a>s)||((a>n||n!==n)&&(n=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,Hi)!==null}intersectTriangle(e,t,n,s,r){let o=this.origin,a=this.direction,l=a.x,c=a.y,u=a.z,h=e.x-o.x,d=e.y-o.y,f=e.z-o.z,p=t.x-o.x,_=t.y-o.y,m=t.z-o.z,g=n.x-o.x,x=n.y-o.y,S=n.z-o.z,M=Math.abs(l),E=Math.abs(c),b=Math.abs(u),y,v,I,A,P,B,L,N,F,k,H,X;if(M>=E&&M>=b?(I=l,B=h,F=p,X=g,l>=0?(y=c,v=u,A=d,P=f,L=_,N=m,k=x,H=S):(y=u,v=c,A=f,P=d,L=m,N=_,k=S,H=x)):E>=b?(I=c,B=d,F=_,X=x,c>=0?(y=u,v=l,A=f,P=h,L=m,N=p,k=S,H=g):(y=l,v=u,A=h,P=f,L=p,N=m,k=g,H=S)):(I=u,B=f,F=m,X=S,u>=0?(y=l,v=c,A=h,P=d,L=p,N=_,k=g,H=x):(y=c,v=l,A=d,P=h,L=_,N=p,k=x,H=g)),I===0)return null;let V=y/I,j=v/I,$=1/I,ie=A-V*B,me=P-j*B,Y=L-V*F,oe=N-j*F,Ee=k-V*X,Ue=H-j*X,xe=Ee*oe-Ue*Y,Xe=ie*Ue-me*Ee,St=Y*me-oe*ie;if(s){if(xe<0||Xe<0||St<0)return null}else if((xe<0||Xe<0||St<0)&&(xe>0||Xe>0||St>0))return null;let De=xe+Xe+St;if(De===0)return null;let st=$*(xe*B+Xe*F+St*X);return(De>0?st<0:st>0)?null:this.at(st/De,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},hn=class extends Mn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Te(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new $n,this.combine=Kl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Of=new Be,Ds=new Xi,tl=new bn,Bf=new D,nl=new D,il=new D,sl=new D,Ff=new D,kf=new D,zf=new D,rl=new ve,ol=new ve,al=new ve,Qu=new lt,ll=new lt,Hf=new D,cl=new D,vt=class extends Gt{constructor(e=new At,t=new hn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){return this.getVertexAttribute("position",e,t)}getVertexAttribute(e,t,n){let s=this.geometry,r=s.attributes[e],o=s.morphAttributes[e],a=s.morphTargetsRelative;n.fromBufferAttribute(r,t);let l=this.morphTargetInfluences;if(o&&l){ll.setScalar(0);for(let c=0,u=o.length;c<u;c++){let h=l[c];h!==0&&(Qu.fromBufferAttribute(o[c],t),a?ll.addScaledVector(Qu,h):ll.addScaledVector(Qu.sub(n),h))}n.add(ll)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),tl.copy(n.boundingSphere),tl.applyMatrix4(r),Ds.copy(e.ray).recast(e.near),!(tl.containsPoint(Ds.origin)===!1&&(Ds.intersectSphere(tl,Bf)===null||Ds.origin.distanceToSquared(Bf)>(e.far-e.near)**2))&&(Of.copy(r).invert(),Ds.copy(e.ray).applyMatrix4(Of),!(n.boundingBox!==null&&Ds.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Ds)))}_computeIntersections(e,t,n){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,u=r.attributes.uv1,h=r.attributes.normal,d=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let p=0,_=d.length;p<_;p++){let m=d[p],g=o[m.materialIndex],x=Math.max(m.start,f.start),S=Math.min(a.count,Math.min(m.start+m.count,f.start+f.count));for(let M=x,E=S;M<E;M+=3){let b=a.getX(M),y=a.getX(M+1),v=a.getX(M+2);s=ul(this,g,e,n,c,u,h,b,y,v),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let p=Math.max(0,f.start),_=Math.min(a.count,f.start+f.count);for(let m=p,g=_;m<g;m+=3){let x=a.getX(m),S=a.getX(m+1),M=a.getX(m+2);s=ul(this,o,e,n,c,u,h,x,S,M),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let p=0,_=d.length;p<_;p++){let m=d[p],g=o[m.materialIndex],x=Math.max(m.start,f.start),S=Math.min(l.count,Math.min(m.start+m.count,f.start+f.count));for(let M=x,E=S;M<E;M+=3){let b=M,y=M+1,v=M+2;s=ul(this,g,e,n,c,u,h,b,y,v),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let p=Math.max(0,f.start),_=Math.min(l.count,f.start+f.count);for(let m=p,g=_;m<g;m+=3){let x=m,S=m+1,M=m+2;s=ul(this,o,e,n,c,u,h,x,S,M),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}};function e_(i,e,t,n,s,r,o,a){let l;if(e.side===In?l=n.intersectTriangle(o,r,s,!0,a):l=n.intersectTriangle(s,r,o,e.side===wi,a),l===null)return null;cl.copy(a),cl.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(cl);return c<t.near||c>t.far?null:{distance:c,point:cl.clone(),object:i}}function ul(i,e,t,n,s,r,o,a,l,c){i.getVertexAttribute("position",a,nl),i.getVertexAttribute("position",l,il),i.getVertexAttribute("position",c,sl);let u=e_(i,e,t,n,nl,il,sl,Hf);if(u){let h=new D;Yr.getBarycoord(Hf,nl,il,sl,h),s&&(i.getVertexAttribute("uv",a,rl),i.getVertexAttribute("uv",l,ol),i.getVertexAttribute("uv",c,al),u.uv=new ve().addScaledVector(rl,h.x).addScaledVector(ol,h.y).addScaledVector(al,h.z)),r&&(i.getVertexAttribute("uv1",a,rl),i.getVertexAttribute("uv1",l,ol),i.getVertexAttribute("uv1",c,al),u.uv1=new ve().addScaledVector(rl,h.x).addScaledVector(ol,h.y).addScaledVector(al,h.z)),o&&(i.getVertexAttribute("normal",a,Ff),i.getVertexAttribute("normal",l,kf),i.getVertexAttribute("normal",c,zf),u.normal=new D().addScaledVector(Ff,h.x).addScaledVector(kf,h.y).addScaledVector(zf,h.z),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));let d={a,b:l,c,normal:new D,materialIndex:0};Yr.getNormal(nl,il,sl,d.normal),u.face=d,u.barycoord=h}return u}var Do=new lt,Vf=new lt,Gf=new lt,Wf=new lt,Oo=new lt,hl=new D,eh=new bn,Xf=new Be,th=new Xi,Gs=class extends vt{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=rh,this.bindMatrix=new Be,this.bindMatrixInverse=new Be,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new Rn),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,hl),this.boundingBox.expandByPoint(hl)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new bn),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,hl),this.boundingSphere.expandByPoint(hl)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}raycast(e,t){let n=this.material,s=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),eh.copy(this.boundingSphere),eh.applyMatrix4(s),e.ray.intersectsSphere(eh)!==!1&&(Xf.copy(s).invert(),th.copy(e.ray).applyMatrix4(Xf),!(this.boundingBox!==null&&th.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,th)))}getVertexAttribute(e,t,n){return super.getVertexAttribute(e,t,n),e==="position"?this.applyBoneTransform(t,n):(e==="normal"||e==="tangent")&&(Oo.set(n.x,n.y,n.z,0),this.applyBoneTransform(t,Oo),n.x=Oo.x,n.y=Oo.y,n.z=Oo.z),n}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new lt,t=this.geometry.attributes.skinWeight;for(let n=0,s=t.count;n<s;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===rh?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===U0?this.bindMatrixInverse.copy(this.bindMatrix).invert():Ne("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,s=this.geometry;Vf.fromBufferAttribute(s.attributes.skinIndex,e),Gf.fromBufferAttribute(s.attributes.skinWeight,e),t.isVector4?(Do.copy(t),t.set(0,0,0,0)):(Do.set(t.x,t.y,t.z,1),t.set(0,0,0)),Do.applyMatrix4(this.bindMatrix);for(let r=0;r<4;r++){let o=Gf.getComponent(r);if(o!==0){let a=Vf.getComponent(r);Wf.copy(Do).applyMatrix4(n.boneInverses[a]).applyMatrix4(n.bones[a].matrixWorld),t.addScaledVector(Wf,o)}}return t.isVector4&&(t.w=Do.w),t.applyMatrix4(this.bindMatrixInverse)}},Zr=class extends Gt{constructor(){super(),this.isBone=!0,this.type="Bone"}},ds=class extends rn{constructor(e=null,t=1,n=1,s,r,o,a,l,c=Et,u=Et,h,d){super(null,o,a,l,c,u,s,r,h,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},qf=new Be,t_=new Be,$o=class i{constructor(e=[],t=[]){this.uuid=Ai(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){Ne("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,s=this.bones.length;n<s;n++)this.boneInverses.push(new Be)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new Be;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,s=this.boneTexture;for(let r=0,o=e.length;r<o;r++){let a=e[r]?e[r].matrixWorld:t_;qf.multiplyMatrices(a,t[r]),qf.toArray(n,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new i(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new ds(t,e,e,Zn,dn);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let s=this.bones[t];if(s.name===e)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,s=e.bones.length;n<s;n++){let r=e.bones[n],o=t[r];o===void 0&&(Ne("Skeleton: No bone found with UUID:",r),o=new Zr),this.bones.push(o),this.boneInverses.push(new Be().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let s=0,r=t.length;s<r;s++){let o=t[s];e.bones.push(o.uuid);let a=n[s];e.boneInverses.push(a.toArray())}return e}},qi=class extends at{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Dr=new Be,Yf=new Be,dl=[],Kf=new Rn,n_=new Be,Bo=new vt,Fo=new bn,bi=class extends vt{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new qi(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,n_)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Rn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Dr),Kf.copy(e.boundingBox).applyMatrix4(Dr),this.boundingBox.union(Kf)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new bn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Dr),Fo.copy(e.boundingSphere).applyMatrix4(Dr),this.boundingSphere.union(Fo)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=e*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(Bo.geometry=this.geometry,Bo.material=this.material,Bo.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Fo.copy(this.boundingSphere),Fo.applyMatrix4(n),e.ray.intersectsSphere(Fo)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Dr),Yf.multiplyMatrices(n,Dr),Bo.matrixWorld=Yf,Bo.raycast(e,dl);for(let o=0,a=dl.length;o<a;o++){let l=dl[o];l.instanceId=r,l.object=this,t.push(l)}dl.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new qi(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new ds(new Float32Array(s*this.count),s,this.count,Ql,dn));let r=this.morphTexture.source.data.data,o=0;for(let c=0;c<n.length;c++)o+=n[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=s*e;return r[l]=a,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},Os=new bn,i_=new ve(.5,.5),fl=new D,Mi=class{constructor(e=new zn,t=new zn,n=new zn,s=new zn,r=new zn,o=new zn){this.planes=[e,t,n,s,r,o]}set(e,t,n,s,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Yn,n=!1){let s=this.planes,r=e.elements,o=r[0],a=r[1],l=r[2],c=r[3],u=r[4],h=r[5],d=r[6],f=r[7],p=r[8],_=r[9],m=r[10],g=r[11],x=r[12],S=r[13],M=r[14],E=r[15];if(s[0].setComponents(c-o,f-u,g-p,E-x).normalize(),s[1].setComponents(c+o,f+u,g+p,E+x).normalize(),s[2].setComponents(c+a,f+h,g+_,E+S).normalize(),s[3].setComponents(c-a,f-h,g-_,E-S).normalize(),n)s[4].setComponents(l,d,m,M).normalize(),s[5].setComponents(c-l,f-d,g-m,E-M).normalize();else if(s[4].setComponents(c-l,f-d,g-m,E-M).normalize(),t===Yn)s[5].setComponents(c+l,f+d,g+m,E+M).normalize();else if(t===Vr)s[5].setComponents(l,d,m,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Os.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Os.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Os)}intersectsSprite(e){Os.center.set(0,0,0);let t=i_.distanceTo(e.center);return Os.radius=.7071067811865476+t,Os.applyMatrix4(e.matrixWorld),this.intersectsSphere(Os)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(fl.x=s.normal.x>0?e.max.x:e.min.x,fl.y=s.normal.y>0?e.max.y:e.min.y,fl.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(fl)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},jf=new Be,Nl=class i{constructor(){this.coordinateSystem=Yn,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];jf.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new Mi),n[s].setFromProjectionMatrix(jf,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new Mi),t[s].copy(n[s]);return this._count=e._count,this}clone(){return new i().copy(this)}};var Jr=class extends Mn{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Te(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Ul=new D,Dl=new D,$f=new Be,ko=new Xi,pl=new bn,nh=new D,Zf=new D,Ws=class extends Gt{constructor(e=new At,t=new Jr){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)Ul.fromBufferAttribute(t,s-1),Dl.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=Ul.distanceTo(Dl);e.setAttribute("lineDistance",new Nt(n,1))}else Ne("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),pl.copy(n.boundingSphere),pl.applyMatrix4(s),pl.radius+=r,e.ray.intersectsSphere(pl)===!1)return;$f.copy(s).invert(),ko.copy(e.ray).applyMatrix4($f);let a=r/s.getMaxScaleOnAxis(),l=a*a,c=this.isLineSegments?2:1,u=n.index,d=n.attributes.position;if(u!==null){let f=Math.max(0,o.start),p=Math.min(u.count,o.start+o.count);for(let _=f,m=p-1;_<m;_+=c){let g=u.getX(_),x=u.getX(_+1),S=ml(this,e,ko,l,g,x,_);S&&t.push(S)}if(this.isLineLoop){let _=u.getX(p-1),m=u.getX(f),g=ml(this,e,ko,l,_,m,p-1);g&&t.push(g)}}else{let f=Math.max(0,o.start),p=Math.min(d.count,o.start+o.count);for(let _=f,m=p-1;_<m;_+=c){let g=ml(this,e,ko,l,_,_+1,_);g&&t.push(g)}if(this.isLineLoop){let _=ml(this,e,ko,l,p-1,f,p-1);_&&t.push(_)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function ml(i,e,t,n,s,r,o){let a=i.geometry.attributes.position;if(Ul.fromBufferAttribute(a,s),Dl.fromBufferAttribute(a,r),t.distanceSqToSegment(Ul,Dl,nh,Zf)>n)return;nh.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(nh);if(!(c<e.near||c>e.far))return{distance:c,point:Zf.clone().applyMatrix4(i.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:i}}var Jf=new D,Qf=new D,Zo=class extends Ws{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)Jf.fromBufferAttribute(t,s),Qf.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+Jf.distanceTo(Qf);e.setAttribute("lineDistance",new Nt(n,1))}else Ne("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},Jo=class extends Ws{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},Qr=class extends Mn{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Te(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},e0=new Be,ah=new Xi,gl=new bn,_l=new D,Qo=class extends Gt{constructor(e=new At,t=new Qr){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),gl.copy(n.boundingSphere),gl.applyMatrix4(s),gl.radius+=r,e.ray.intersectsSphere(gl)===!1)return;e0.copy(s).invert(),ah.copy(e.ray).applyMatrix4(e0);let a=r/s.getMaxScaleOnAxis(),l=a*a,c=n.index,h=n.attributes.position;if(c!==null){let d=Math.max(0,o.start),f=Math.min(c.count,o.start+o.count);for(let p=d,_=f;p<_;p++){let m=c.getX(p);_l.fromBufferAttribute(h,m),t0(_l,m,l,s,e,t,this)}}else{let d=Math.max(0,o.start),f=Math.min(h.count,o.start+o.count);for(let p=d,_=f;p<_;p++)_l.fromBufferAttribute(h,p),t0(_l,p,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function t0(i,e,t,n,s,r,o){let a=ah.distanceSqToPoint(i);if(a<t){let l=new D;ah.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}var ea=class extends rn{constructor(e=[],t=Qi,n,s,r,o,a,l,c,u){super(e,t,n,s,r,o,a,l,c,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Xs=class extends rn{constructor(e,t,n,s,r,o,a,l,c){super(e,t,n,s,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var oi=class extends rn{constructor(e,t,n=ci,s,r,o,a=Et,l=Et,c,u=vi,h=1){if(u!==vi&&u!==Ei)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:e,height:t,depth:h};super(d,s,r,o,a,l,u,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Xr(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},ta=class extends oi{constructor(e,t=ci,n=Qi,s,r,o=Et,a=Et,l,c=vi){let u={width:e,height:e,depth:1},h=[u,u,u,u,u,u];super(e,e,t,n,s,r,o,a,l,c),this.image=h,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},na=class extends rn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},eo=class i extends At{constructor(e=1,t=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],u=[],h=[],d=0,f=0;p("z","y","x",-1,-1,n,t,e,o,r,0),p("z","y","x",1,-1,n,t,-e,o,r,1),p("x","z","y",1,1,e,n,t,s,o,2),p("x","z","y",1,-1,e,n,-t,s,o,3),p("x","y","z",1,-1,e,t,n,s,r,4),p("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new Nt(c,3)),this.setAttribute("normal",new Nt(u,3)),this.setAttribute("uv",new Nt(h,2));function p(_,m,g,x,S,M,E,b,y,v,I){let A=M/y,P=E/v,B=M/2,L=E/2,N=b/2,F=y+1,k=v+1,H=0,X=0,V=new D;for(let j=0;j<k;j++){let $=j*P-L;for(let ie=0;ie<F;ie++){let me=ie*A-B;V[_]=me*x,V[m]=$*S,V[g]=N,c.push(V.x,V.y,V.z),V[_]=0,V[m]=0,V[g]=b>0?1:-1,u.push(V.x,V.y,V.z),h.push(ie/y),h.push(1-j/v),H+=1}}for(let j=0;j<v;j++)for(let $=0;$<y;$++){let ie=d+$+F*j,me=d+$+F*(j+1),Y=d+($+1)+F*(j+1),oe=d+($+1)+F*j;l.push(ie,me,oe),l.push(me,Y,oe),X+=6}a.addGroup(f,X,I),f+=X,d+=H}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var fs=class i extends At{constructor(e=[new ve(0,-.5),new ve(.5,0),new ve(0,.5)],t=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:n,phiLength:s},t=Math.floor(t),s=je(s,0,Math.PI*2);let r=[],o=[],a=[],l=[],c=[],u=1/t,h=new D,d=new ve,f=new D,p=new D,_=new D,m=0,g=0;for(let x=0;x<=e.length-1;x++)switch(x){case 0:m=e[x+1].x-e[x].x,g=e[x+1].y-e[x].y,f.x=g*1,f.y=-m,f.z=g*0,_.copy(f),f.normalize(),l.push(f.x,f.y,f.z);break;case e.length-1:_.normalize(),l.push(_.x,_.y,_.z);break;default:m=e[x+1].x-e[x].x,g=e[x+1].y-e[x].y,f.x=g*1,f.y=-m,f.z=g*0,p.copy(f),f.x+=_.x,f.y+=_.y,f.z+=_.z,f.normalize(),l.push(f.x,f.y,f.z),_.copy(p)}for(let x=0;x<=t;x++){let S=n+x*u*s,M=Math.sin(S),E=Math.cos(S);for(let b=0;b<=e.length-1;b++){h.x=e[b].x*M,h.y=e[b].y,h.z=e[b].x*E,o.push(h.x,h.y,h.z),d.x=x/t,d.y=b/(e.length-1),a.push(d.x,d.y);let y=l[3*b+0]*M,v=l[3*b+1],I=l[3*b+0]*E;c.push(y,v,I)}}for(let x=0;x<t;x++)for(let S=0;S<e.length-1;S++){let M=S+x*e.length,E=M,b=M+e.length,y=M+e.length+1,v=M+1;r.push(E,b,v),r.push(y,v,b)}this.setIndex(r),this.setAttribute("position",new Nt(o,3)),this.setAttribute("uv",new Nt(a,2)),this.setAttribute("normal",new Nt(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.points,e.segments,e.phiStart,e.phiLength)}};var qs=class i extends At{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,o=t/2,a=Math.floor(n),l=Math.floor(s),c=a+1,u=l+1,h=e/a,d=t/l,f=[],p=[],_=[],m=[];for(let g=0;g<u;g++){let x=g*d-o;for(let S=0;S<c;S++){let M=S*h-r;p.push(M,-x,0),_.push(0,0,1),m.push(S/a),m.push(1-g/l)}}for(let g=0;g<l;g++)for(let x=0;x<a;x++){let S=x+c*g,M=x+c*(g+1),E=x+1+c*(g+1),b=x+1+c*g;f.push(S,M,b),f.push(M,E,b)}this.setIndex(f),this.setAttribute("position",new Nt(p,3)),this.setAttribute("normal",new Nt(_,3)),this.setAttribute("uv",new Nt(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}};function nr(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];if(n0(s))s.isRenderTargetTexture?(Ne("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if(n0(s[0])){let r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function Sn(i){let e={};for(let t=0;t<i.length;t++){let n=nr(i[t]);for(let s in n)e[s]=n[s]}return e}function n0(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function s_(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Hh(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Qe.workingColorSpace}var Dc={clone:nr,merge:Sn},r_=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,o_=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Hn=class extends Mn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=r_,this.fragmentShader=o_,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=nr(e.uniforms),this.uniformsGroups=s_(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new Te().setHex(s.value);break;case"v2":this.uniforms[n].value=new ve().fromArray(s.value);break;case"v3":this.uniforms[n].value=new D().fromArray(s.value);break;case"v4":this.uniforms[n].value=new lt().fromArray(s.value);break;case"m3":this.uniforms[n].value=new Ke().fromArray(s.value);break;case"m4":this.uniforms[n].value=new Be().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Ol=class extends Hn{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},bt=class extends Mn{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Te(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Te(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Sa,this.normalScale=new ve(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new $n,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Cn=class extends bt{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new ve(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new Te(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Te(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Te(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get reflectivity(){return je(2.5*(this.ior-1)/(this.ior+1),0,1)}set reflectivity(e){this.ior=(1+.4*e)/(1-.4*e)}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return Kn('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){Kn('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var ia=class extends Mn{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Te(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Te(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Sa,this.normalScale=new ve(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new $n,this.combine=Kl,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Bl=class extends Mn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=k0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Fl=class extends Mn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function us(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function zo(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}function a_(i){function e(s,r){return i[s]-i[r]}let t=i.length,n=new Array(t);for(let s=0;s!==t;++s)n[s]=s;return n.sort(e),n}function i0(i,e,t){let n=i.length,s=new i.constructor(n);for(let r=0,o=0;o!==n;++r){let a=t[r]*e;for(let l=0;l!==e;++l)s[o++]=i[a+l]}return s}function l_(i,e,t,n){let s=1,r=i[0];for(;r!==void 0&&r[n]===void 0;)r=i[s++];if(r===void 0)return;let o=r[n];if(o!==void 0)if(Array.isArray(o))do o=r[n],o!==void 0&&(e.push(r.time),t.push(...o)),r=i[s++];while(r!==void 0);else if(o.toArray!==void 0)do o=r[n],o!==void 0&&(e.push(r.time),o.toArray(t,t.length)),r=i[s++];while(r!==void 0);else do o=r[n],o!==void 0&&(e.push(r.time),t.push(o)),r=i[s++];while(r!==void 0)}var Si=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];e:{t:{let o;n:{i:if(!(e<s)){for(let a=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=t[++n],e<s)break t}o=t.length;break n}if(!(e>=r)){let a=t[1];e<a&&(n=2,r=a);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=t[--n-1],e>=r)break t}o=n,n=0;break n}break e}for(;n<o;){let a=n+o>>>1;e<t[a]?o=a:n=a+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let o=0;o!==s;++o)t[o]=n[r+o];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},kl=class extends Si{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Bs,endingEnd:Bs}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,o=e+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case Fs:r=e,a=2*t-n;break;case Go:r=s.length-2,a=t+s[r]-s[r+1];break;default:r=e,a=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Fs:o=e,l=2*n-t;break;case Go:o=1,l=n+s[1]-s[0];break;default:o=e-1,l=t}let c=(n-t)*.5,u=this.valueSize;this._weightPrev=c/(t-a),this._weightNext=c/(l-n),this._offsetPrev=r*u,this._offsetNext=o*u}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,u=this._offsetPrev,h=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(s-t),_=p*p,m=_*p,g=-d*m+2*d*_-d*p,x=(1+d)*m+(-1.5-2*d)*_+(-.5+d)*p+1,S=(-1-f)*m+(1.5+f)*_+.5*p,M=f*m-f*_;for(let E=0;E!==a;++E)r[E]=g*o[u+E]+x*o[c+E]+S*o[l+E]+M*o[h+E];return r}},sa=class extends Si{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,u=(n-t)/(s-t),h=1-u;for(let d=0;d!==a;++d)r[d]=o[c+d]*h+o[l+d]*u;return r}},zl=class extends Si{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Hl=class extends Si{interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,u=this.inTangents,h=this.outTangents;if(!u||!h){let p=(n-t)/(s-t),_=1-p;for(let m=0;m!==a;++m)r[m]=o[c+m]*_+o[l+m]*p;return r}let d=a*2,f=e-1;for(let p=0;p!==a;++p){let _=o[c+p],m=o[l+p],g=f*d+p*2,x=h[g],S=h[g+1],M=e*d+p*2,E=u[M],b=u[M+1],y=u_(n,t,x,E,s);r[p]=Q0(y,_,S,b,m)}return r}};function Q0(i,e,t,n,s){let r=1-i;return r*r*r*e+3*r*r*i*t+3*r*i*i*n+i*i*i*s}function c_(i,e,t,n,s){let r=1-i;return 3*r*r*(t-e)+6*r*i*(n-t)+3*i*i*(s-n)}function u_(i,e,t,n,s){let r=(i-e)/(s-e);for(let o=0;o<8;o++){let a=Q0(r,e,t,n,s)-i;if(Math.abs(a)<1e-10)break;let l=c_(r,e,t,n,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-a/l))}return r}var Dn=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=us(t,this.TimeBufferType),this.values=us(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:us(e.times,Array),values:us(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s),zo(e.settings)&&(n.settings={inTangents:us(e.settings.inTangents,Array),outTangents:us(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new zl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new sa(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new kl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Hl(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case ks:t=this.InterpolantFactoryMethodDiscrete;break;case zs:t=this.InterpolantFactoryMethodLinear;break;case bl:t=this.InterpolantFactoryMethodSmooth;break;case oh:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Ne("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return ks;case this.InterpolantFactoryMethodLinear:return zs;case this.InterpolantFactoryMethodSmooth:return bl;case this.InterpolantFactoryMethodBezier:return oh}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e;zo(this.settings)&&(s0(this.settings.inTangents,e),s0(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e;zo(this.settings)&&(r0(this.settings.inTangents,e),r0(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<e;)++r;for(;o!==-1&&n[o]>t;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(Ve("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(Ve("KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let l=n[a];if(typeof l=="number"&&isNaN(l)){Ve("KeyframeTrack: Time is not a valid number.",this,a,l),e=!1;break}if(o!==null&&o>l){Ve("KeyframeTrack: Out of order keys.",this,a,l,o),e=!1;break}o=l}if(s!==void 0&&bg(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){Ve("KeyframeTrack: Value is not a valid number.",this,a,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===bl,r=e.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=e[a],u=e[a+1];if(c!==u&&(a!==1||c!==e[0]))if(s)l=!0;else{let h=a*n,d=h-n,f=h+n;for(let p=0;p!==n;++p){let _=t[h+p];if(_!==t[d+p]||_!==t[f+p]){l=!0;break}}}if(l){if(a!==o){e[o]=e[a];let h=a*n,d=o*n;for(let f=0;f!==n;++f)t[d+f]=t[h+f]}++o}}if(r>0){e[o]=e[r];for(let a=r*n,l=o*n,c=0;c!==n;++c)t[l+c]=t[a+c];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,zo(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function s0(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]+=e}function r0(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]*=e}Dn.prototype.ValueTypeName="";Dn.prototype.TimeBufferType=Float32Array;Dn.prototype.ValueBufferType=Float32Array;Dn.prototype.DefaultInterpolation=zs;var Yi=class extends Dn{constructor(e,t,n){super(e,t,n)}};Yi.prototype.ValueTypeName="bool";Yi.prototype.ValueBufferType=Array;Yi.prototype.DefaultInterpolation=ks;Yi.prototype.InterpolantFactoryMethodLinear=void 0;Yi.prototype.InterpolantFactoryMethodSmooth=void 0;var ra=class extends Dn{constructor(e,t,n,s){super(e,t,n,s)}};ra.prototype.ValueTypeName="color";var Ki=class extends Dn{constructor(e,t,n,s){super(e,t,n,s)}};Ki.prototype.ValueTypeName="number";var Vl=class extends Si{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(n-t)/(s-t),c=e*a;for(let u=c+a;c!==u;c+=4)Je.slerpFlat(r,0,o,c-a,o,c,l);return r}},ji=class extends Dn{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new Vl(this.times,this.values,this.getValueSize(),e)}};ji.prototype.ValueTypeName="quaternion";ji.prototype.InterpolantFactoryMethodSmooth=void 0;var $i=class extends Dn{constructor(e,t,n){super(e,t,n)}};$i.prototype.ValueTypeName="string";$i.prototype.ValueBufferType=Array;$i.prototype.DefaultInterpolation=ks;$i.prototype.InterpolantFactoryMethodLinear=void 0;$i.prototype.InterpolantFactoryMethodSmooth=void 0;var ps=class extends Dn{constructor(e,t,n,s){super(e,t,n,s)}};ps.prototype.ValueTypeName="vector";var Ys=class{constructor(e="",t=-1,n=[],s=Nc){this.name=e,this.tracks=n,this.duration=t,this.blendMode=s,this.uuid=Ai(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,s=1/(e.fps||1);for(let o=0,a=n.length;o!==a;++o)t.push(d_(n[o]).scale(s));let r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r.userData=JSON.parse(e.userData||"{}"),r}static toJSON(e){let t=[],n=e.tracks,s={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let r=0,o=n.length;r!==o;++r)t.push(Dn.toJSON(n[r]));return s}static CreateFromMorphTargetSequence(e,t,n,s){let r=t.length,o=[];for(let a=0;a<r;a++){let l=[],c=[];l.push((a+r-1)%r,a,(a+1)%r),c.push(0,1,0);let u=a_(l);l=i0(l,1,u),c=i0(c,1,u),!s&&l[0]===0&&(l.push(r),c.push(c[0])),o.push(new Ki(".morphTargetInfluences["+t[a].name+"]",l,c).scale(1/n))}return new this(e,-1,o)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let s=e;n=s.geometry&&s.geometry.animations||s.animations}for(let s=0;s<n.length;s++)if(n[s].name===t)return n[s];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let s={},r=/^([\w-]*?)([\d]+)$/;for(let a=0,l=e.length;a<l;a++){let c=e[a],u=c.name.match(r);if(u&&u.length>1){let h=u[1],d=s[h];d||(s[h]=d=[]),d.push(c)}}let o=[];for(let a in s)o.push(this.CreateFromMorphTargetSequence(a,s[a],t,n));return o}resetDuration(){let e=this.tracks,t=0;for(let n=0,s=e.length;n!==s;++n){let r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let n=0;n<this.tracks.length;n++)e.push(this.tracks[n].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}};function h_(i){switch(i.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return Ki;case"vector":case"vector2":case"vector3":case"vector4":return ps;case"color":return ra;case"quaternion":return ji;case"bool":case"boolean":return Yi;case"string":return $i}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+i)}function d_(i){if(i.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=h_(i.type);if(i.times===void 0){let n=[],s=[];l_(i.keys,n,s,"value"),i.times=n,i.values=s}let t;return e.parse!==void 0?t=e.parse(i):t=new e(i.name,i.times,i.values,i.interpolation),zo(i.settings)&&(t.settings={inTangents:us(i.settings.inTangents,Float32Array),outTangents:us(i.settings.outTangents,Float32Array)}),t}var yi={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(o0(i)||(this.files[i]=e))},get:function(i){if(this.enabled!==!1&&!o0(i))return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};function o0(i){try{let e=i.slice(i.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}var to=class{constructor(e,t,n){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(u){a++,r===!1&&s.onStart!==void 0&&s.onStart(u,o,a),r=!0},this.itemEnd=function(u){o++,s.onProgress!==void 0&&s.onProgress(u,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(u){s.onError!==void 0&&s.onError(u)},this.resolveURL=function(u){return u=u.normalize("NFC"),l?l(u):u},this.setURLModifier=function(u){return l=u,this},this.addHandler=function(u,h){return c.push(u,h),this},this.removeHandler=function(u){let h=c.indexOf(u);return h!==-1&&c.splice(h,2),this},this.getHandler=function(u){for(let h=0,d=c.length;h<d;h+=2){let f=c[h],p=c[h+1];if(f.global&&(f.lastIndex=0),f.test(u))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},ep=new to,ai=class{constructor(e){this.manager=e!==void 0?e:ep,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};ai.DEFAULT_MATERIAL_NAME="__DEFAULT";var Vi={},lh=class extends Error{constructor(e,t){super(e),this.response=t}},Ks=class extends ai{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=yi.get(`file:${e}`);if(r!==void 0){this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0);return}if(Vi[e]!==void 0){Vi[e].push({onLoad:t,onProgress:n,onError:s});return}Vi[e]=[],Vi[e].push({onLoad:t,onProgress:n,onError:s});let o=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),a=this.mimeType,l=this.responseType;fetch(o).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&Ne("FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;let u=Vi[e],h=c.body.getReader(),d=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),f=d?parseInt(d):0,p=f!==0,_=0,m=new ReadableStream({start(g){x();function x(){h.read().then(({done:S,value:M})=>{if(S)g.close();else{_+=M.byteLength;let E=new ProgressEvent("progress",{lengthComputable:p,loaded:_,total:f});for(let b=0,y=u.length;b<y;b++){let v=u[b];v.onProgress&&v.onProgress(E)}g.enqueue(M),x()}},S=>{g.error(S)})}}});return new Response(m)}else throw new lh(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(u=>new DOMParser().parseFromString(u,a));case"json":return c.json();default:if(a==="")return c.text();{let h=/charset="?([^;"\s]*)"?/i.exec(a),d=h&&h[1]?h[1].toLowerCase():void 0,f=new TextDecoder(d);return c.arrayBuffer().then(p=>f.decode(p))}}}).then(c=>{yi.add(`file:${e}`,c);let u=Vi[e];delete Vi[e];for(let h=0,d=u.length;h<d;h++){let f=u[h];f.onLoad&&f.onLoad(c)}}).catch(c=>{let u=Vi[e];if(u===void 0)throw this.manager.itemError(e),c;delete Vi[e];for(let h=0,d=u.length;h<d;h++){let f=u[h];f.onError&&f.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var Or=new WeakMap,Gl=class extends ai{constructor(e){super(e)}load(e,t,n,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,o=yi.get(`image:${e}`);if(o!==void 0){if(o.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0);else{let h=Or.get(o);h===void 0&&(h=[],Or.set(o,h)),h.push({onLoad:t,onError:s})}return o}let a=Gr("img");function l(){u(),t&&t(this);let h=Or.get(this)||[];for(let d=0;d<h.length;d++){let f=h[d];f.onLoad&&f.onLoad(this)}Or.delete(this),r.manager.itemEnd(e)}function c(h){u(),s&&s(h),yi.remove(`image:${e}`);let d=Or.get(this)||[];for(let f=0;f<d.length;f++){let p=d[f];p.onError&&p.onError(h)}Or.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function u(){a.removeEventListener("load",l,!1),a.removeEventListener("error",c,!1)}return a.addEventListener("load",l,!1),a.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),yi.add(`image:${e}`,a),r.manager.itemStart(e),a.fetchPriority=this.priority,a.src=e,a}};var oa=class extends ai{constructor(e){super(e)}load(e,t,n,s){let r=this,o=new ds,a=new Ks(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setResponseType("arraybuffer"),a.setRequestHeader(this.requestHeader),a.setPath(this.path),a.setWithCredentials(r.withCredentials),a.load(e,function(l){let c;try{c=r.parse(l)}catch(u){s!==void 0?s(u):Ve(u);return}r._applyTexData(o,c),t&&t(o,c)},n,s),o}createDataTexture(e){let t=new ds;return this._applyTexData(t,this.parse(e)),t}_applyTexData(e,t){t.image!==void 0?e.image=t.image:t.data!==void 0&&(e.image.width=t.width,e.image.height=t.height,e.image.data=t.data),e.wrapS=t.wrapS!==void 0?t.wrapS:Un,e.wrapT=t.wrapT!==void 0?t.wrapT:Un,e.magFilter=t.magFilter!==void 0?t.magFilter:Lt,e.minFilter=t.minFilter!==void 0?t.minFilter:Lt,e.anisotropy=t.anisotropy!==void 0?t.anisotropy:1,t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.mipmaps!==void 0&&(e.mipmaps=t.mipmaps,e.minFilter=li),t.mipmapCount===1&&(e.minFilter=Lt),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),e.needsUpdate=!0}},js=class extends ai{constructor(e){super(e)}load(e,t,n,s){let r=new rn,o=new Gl(this.manager);return o.setPriority(this.priority),o.setCache(this.cache),o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(e,function(a){r.image=a,r.needsUpdate=!0,t!==void 0&&t(r)},n,s),r}},no=class extends Gt{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Te(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}};var ih=new Be,a0=new D,l0=new D,io=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ve(512,512),this.mapType=On,this.map=null,this.mapPass=null,this.matrix=new Be,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Mi,this._frameExtents=new ve(1,1),this._viewportCount=1,this._viewports=[new lt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;a0.setFromMatrixPosition(e.matrixWorld),t.position.copy(a0),l0.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(l0),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,s){ih.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(ih,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,o=s?s.z/r.x:1,a=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===Vr||e.reversedDepth?t.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,1,0,0,0,0,1):t.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,.5,.5,0,0,0,1),t.multiply(ih)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},yl=new D,xl=new Je,_i=new D,aa=class extends Gt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Be,this.projectionMatrix=new Be,this.projectionMatrixInverse=new Be,this.coordinateSystem=Yn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(yl,xl,_i),_i.x===1&&_i.y===1&&_i.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(yl,xl,_i.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){let s=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(yl,xl,_i),_i.x===1&&_i.y===1&&_i.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(yl,xl,_i.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},cs=new D,c0=new ve,u0=new ve,sn=class extends aa{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Hs*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(Ho*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Hs*2*Math.atan(Math.tan(Ho*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){cs.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(cs.x,cs.y).multiplyScalar(-e/cs.z),cs.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(cs.x,cs.y).multiplyScalar(-e/cs.z)}getViewSize(e,t){return this.getViewBounds(e,c0,u0),t.subVectors(u0,c0)}setViewOffset(e,t,n,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(Ho*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,t-=o.offsetY*n/c,s*=o.width/l,n*=o.height/c}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},ch=class extends io{constructor(){super(new sn(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=Hs*2*e.angle*this.focus,s=this.mapSize.width/this.mapSize.height*this.aspect,r=e.distance||t.far;(n!==t.fov||s!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=s,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},$s=class extends no{constructor(e,t,n=0,s=Math.PI/3,r=0,o=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Gt.DEFAULT_UP),this.updateMatrix(),this.target=new Gt,this.distance=n,this.angle=s,this.penumbra=r,this.decay=o,this.map=null,this.shadow=new ch}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},uh=class extends io{constructor(){super(new sn(90,1,.5,500)),this.isPointLightShadow=!0}},la=class extends no{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new uh}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},Zi=class extends aa{constructor(e=-1,t=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,o=n+e,a=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=u*this.view.offsetY,l=a-u*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},hh=class extends io{constructor(){super(new Zi(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},ms=class extends no{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Gt.DEFAULT_UP),this.updateMatrix(),this.target=new Gt,this.shadow=new hh}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var Ji=class{static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var sh=new WeakMap,ca=class extends ai{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&Ne("ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&Ne("ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,o=yi.get(`image-bitmap:${e}`);if(o!==void 0){if(r.manager.itemStart(e),o.then){o.then(c=>{sh.has(o)===!0?(s&&s(sh.get(o)),r.manager.itemError(e),r.manager.itemEnd(e)):(t&&t(c),r.manager.itemEnd(e))});return}setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0);return}let a={};a.credentials=this.withCredentials||this.crossOrigin!=="anonymous"?"include":"same-origin",a.headers=this.requestHeader,a.priority=this.priority,a.cache=this.cache,a.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let l=fetch(e,a).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign({},r.options,{colorSpaceConversion:"none"}))}).then(function(c){return yi.add(`image-bitmap:${e}`,c),t&&t(c),r.manager.itemEnd(e),c}).catch(function(c){s&&s(c),sh.set(l,c),yi.remove(`image-bitmap:${e}`),r.manager.itemError(e),r.manager.itemEnd(e)});yi.add(`image-bitmap:${e}`,l),r.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var Br=-90,Fr=1,so=class extends Gt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new sn(Br,Fr,e,t);s.layers=this.layers,this.add(s);let r=new sn(Br,Fr,e,t);r.layers=this.layers,this.add(r);let o=new sn(Br,Fr,e,t);o.layers=this.layers,this.add(o);let a=new sn(Br,Fr,e,t);a.layers=this.layers,this.add(a);let l=new sn(Br,Fr,e,t);l.layers=this.layers,this.add(l);let c=new sn(Br,Fr,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,o,a,l]=t;for(let c of t)this.remove(c);if(e===Yn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Vr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,u]=this.children,h=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let _=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let m=!1;e.isWebGLRenderer===!0?m=e.state.buffers.depth.getReversed():m=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,2,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,3,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(n,4,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=_,e.setRenderTarget(n,5,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,u),e.setRenderTarget(h,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},Wl=class extends sn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var Xl=class{constructor(e,t,n){this.binding=e,this.valueSize=n;let s,r,o;switch(t){case"quaternion":s=this._slerp,r=this._slerpAdditive,o=this._setAdditiveIdentityQuaternion,this.buffer=new Float64Array(n*6),this._workIndex=5;break;case"string":case"bool":s=this._select,r=this._select,o=this._setAdditiveIdentityOther,this.buffer=new Array(n*5);break;default:s=this._lerp,r=this._lerpAdditive,o=this._setAdditiveIdentityNumeric,this.buffer=new Float64Array(n*5)}this._mixBufferRegion=s,this._mixBufferRegionAdditive=r,this._setIdentity=o,this._origIndex=3,this._addIndex=4,this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,this.useCount=0,this.referenceCount=0}accumulate(e,t){let n=this.buffer,s=this.valueSize,r=e*s+s,o=this.cumulativeWeight;if(o===0){for(let a=0;a!==s;++a)n[r+a]=n[a];o=t}else{o+=t;let a=t/o;this._mixBufferRegion(n,r,0,a,s)}this.cumulativeWeight=o}accumulateAdditive(e){let t=this.buffer,n=this.valueSize,s=n*this._addIndex;this.cumulativeWeightAdditive===0&&this._setIdentity(),this._mixBufferRegionAdditive(t,s,0,e,n),this.cumulativeWeightAdditive+=e}apply(e){let t=this.valueSize,n=this.buffer,s=e*t+t,r=this.cumulativeWeight,o=this.cumulativeWeightAdditive,a=this.binding;if(this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,r<1){let l=t*this._origIndex;this._mixBufferRegion(n,s,l,1-r,t)}o>0&&this._mixBufferRegionAdditive(n,s,this._addIndex*t,1,t);for(let l=t,c=t+t;l!==c;++l)if(n[l]!==n[l+t]){a.setValue(n,s);break}}saveOriginalState(){let e=this.binding,t=this.buffer,n=this.valueSize,s=n*this._origIndex;e.getValue(t,s);for(let r=n,o=s;r!==o;++r)t[r]=t[s+r%n];this._setIdentity(),this.cumulativeWeight=0,this.cumulativeWeightAdditive=0}restoreOriginalState(){let e=this.valueSize*3;this.binding.setValue(this.buffer,e)}_setAdditiveIdentityNumeric(){let e=this._addIndex*this.valueSize,t=e+this.valueSize;for(let n=e;n<t;n++)this.buffer[n]=0}_setAdditiveIdentityQuaternion(){this._setAdditiveIdentityNumeric(),this.buffer[this._addIndex*this.valueSize+3]=1}_setAdditiveIdentityOther(){let e=this._origIndex*this.valueSize,t=this._addIndex*this.valueSize;for(let n=0;n<this.valueSize;n++)this.buffer[t+n]=this.buffer[e+n]}_select(e,t,n,s,r){if(s>=.5)for(let o=0;o!==r;++o)e[t+o]=e[n+o]}_slerp(e,t,n,s){Je.slerpFlat(e,t,e,t,e,n,s)}_slerpAdditive(e,t,n,s,r){let o=this._workIndex*r;Je.multiplyQuaternionsFlat(e,o,e,t,e,n),Je.slerpFlat(e,t,e,t,e,o,s)}_lerp(e,t,n,s,r){let o=1-s;for(let a=0;a!==r;++a){let l=t+a;e[l]=e[l]*o+e[n+a]*s}}_lerpAdditive(e,t,n,s,r){for(let o=0;o!==r;++o){let a=t+o;e[a]=e[a]+e[n+o]*s}}},Vh="\\[\\]\\.:\\/",f_=new RegExp("["+Vh+"]","g"),Gh="[^"+Vh+"]",p_="[^"+Vh.replace("\\.","")+"]",m_=/((?:WC+[\/:])*)/.source.replace("WC",Gh),g_=/(WCOD+)?/.source.replace("WCOD",p_),__=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Gh),y_=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Gh),x_=new RegExp("^"+m_+g_+__+y_+"$"),v_=["material","materials","bones","map"],vl=["__proto__","constructor","prototype"],dh=class{constructor(e,t,n){let s=n||gt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},gt=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(f_,"")}static parseTrackName(e){let t=x_.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);v_.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let l=n(a.children);if(l)return l}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Ne("PropertyBinding: No target node found for track: "+this.path+".");return}if(vl.includes(n)||vl.includes(t.objectIndex)||vl.includes(s)||vl.includes(r)){Ve("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){Ve("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){Ve("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){Ve("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let u=0;u<e.length;u++)if(e[u].name===c){c=u;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){Ve("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){Ve("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){Ve("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){Ve("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let o=e[s];if(o===void 0){let c=t.nodeName;Ve("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){Ve("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){Ve("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}if(o[r]===void 0){Ve("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",e);return}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};gt.Composite=dh;gt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};gt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};gt.prototype.GetterByBindingType=[gt.prototype._getValue_direct,gt.prototype._getValue_array,gt.prototype._getValue_arrayElement,gt.prototype._getValue_toArray];gt.prototype.SetterByBindingTypeAndVersioning=[[gt.prototype._setValue_direct,gt.prototype._setValue_direct_setNeedsUpdate,gt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[gt.prototype._setValue_array,gt.prototype._setValue_array_setNeedsUpdate,gt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[gt.prototype._setValue_arrayElement,gt.prototype._setValue_arrayElement_setNeedsUpdate,gt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[gt.prototype._setValue_fromArray,gt.prototype._setValue_fromArray_setNeedsUpdate,gt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var ql=class{constructor(e,t,n=null,s=t.blendMode){this._mixer=e,this._clip=t,this._localRoot=n,this.blendMode=s;let r=t.tracks,o=r.length,a=new Array(o),l={endingStart:Bs,endingEnd:Bs};for(let c=0;c!==o;++c){let u=r[c].createInterpolant(null);a[c]=u,u.settings=l}this._interpolantSettings=l,this._interpolants=a,this._propertyBindings=new Array(o),this._cacheIndex=null,this._byClipCacheIndex=null,this._timeScaleInterpolant=null,this._restoreTimeScale=null,this._weightInterpolant=null,this.loop=O0,this._loopCount=-1,this._startTime=null,this.time=0,this.timeScale=1,this._effectiveTimeScale=1,this.weight=1,this._effectiveWeight=1,this.repetitions=1/0,this.paused=!1,this.enabled=!0,this.clampWhenFinished=!1,this.zeroSlopeAtStart=!0,this.zeroSlopeAtEnd=!0}play(){return this._mixer._activateAction(this),this}stop(){return this._mixer._deactivateAction(this),this.reset()}reset(){return this.paused=!1,this.enabled=!0,this.time=0,this._loopCount=-1,this._startTime=null,this.stopFading().stopWarping()}isRunning(){return this.enabled&&!this.paused&&this.timeScale!==0&&this._startTime===null&&this._mixer._isActiveAction(this)}isScheduled(){return this._mixer._isActiveAction(this)}startAt(e){return this._startTime=e,this}setLoop(e,t){return this.loop=e,this.repetitions=t,this}setEffectiveWeight(e){return this.weight=e,this._effectiveWeight=this.enabled?e:0,this.stopFading()}getEffectiveWeight(){return this._effectiveWeight}fadeIn(e){return this._scheduleFading(e,0,1)}fadeOut(e){return this._scheduleFading(e,1,0)}crossFadeFrom(e,t,n=!1){if(e.fadeOut(t),this.fadeIn(t),n===!0){let s=this._clip.duration,r=e._clip.duration,o=r/s,a=s/r;e._restoreTimeScale=e.timeScale,this._restoreTimeScale=this.timeScale,e.warp(1,o,t),this.warp(a,1,t)}return this}crossFadeTo(e,t,n=!1){return e.crossFadeFrom(this,t,n)}stopFading(){let e=this._weightInterpolant;return e!==null&&(this._weightInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this}setEffectiveTimeScale(e){return this.timeScale=e,this._effectiveTimeScale=this.paused?0:e,this.stopWarping()}getEffectiveTimeScale(){return this._effectiveTimeScale}setDuration(e){return this.timeScale=this._clip.duration/e,this.stopWarping()}syncWith(e){return this.time=e.time,this.timeScale=e.timeScale,this.stopWarping()}halt(e){return this.warp(this._effectiveTimeScale,0,e)}warp(e,t,n){let s=this._mixer,r=s.time,o=this.timeScale,a=this._timeScaleInterpolant;a===null&&(a=s._lendControlInterpolant(),this._timeScaleInterpolant=a);let l=a.parameterPositions,c=a.sampleValues;return l[0]=r,l[1]=r+n,c[0]=e/o,c[1]=t/o,this}stopWarping(){let e=this._timeScaleInterpolant;return e!==null&&(this._timeScaleInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this._restoreTimeScale=null,this}getMixer(){return this._mixer}getClip(){return this._clip}getRoot(){return this._localRoot||this._mixer._root}_update(e,t,n,s){if(!this.enabled){this._updateWeight(e);return}let r=this._startTime;if(r!==null){let l=(e-r)*n;l<0||n===0?t=0:(this._startTime=null,t=n*l)}t*=this._updateTimeScale(e);let o=this._updateTime(t),a=this._updateWeight(e);if(a>0){let l=this._interpolants,c=this._propertyBindings;switch(this.blendMode){case F0:for(let u=0,h=l.length;u!==h;++u)l[u].evaluate(o),c[u].accumulateAdditive(a);break;case Nc:default:for(let u=0,h=l.length;u!==h;++u)l[u].evaluate(o),c[u].accumulate(s,a)}}}_updateWeight(e){let t=0;if(this.enabled){t=this.weight;let n=this._weightInterpolant;if(n!==null){let s=n.evaluate(e)[0];t*=s,e>n.parameterPositions[1]&&(this.stopFading(),s===0&&(this.enabled=!1))}}return this._effectiveWeight=t,t}_updateTimeScale(e){let t=0;if(!this.paused){t=this.timeScale;let n=this._timeScaleInterpolant;if(n!==null){let s=n.evaluate(e)[0];t*=s,e>n.parameterPositions[1]&&(t===0?this.paused=!0:(this._restoreTimeScale!==null&&(t=this._restoreTimeScale),this.timeScale=t),this.stopWarping())}}return this._effectiveTimeScale=t,t}_updateTime(e){let t=this._clip.duration,n=this.loop,s=this.time+e,r=this._loopCount,o=n===B0;if(e===0)return r===-1?s:o&&(r&1)===1?t-s:s;if(n===D0){r===-1&&(this._loopCount=0,this._setEndings(!0,!0,!1));e:{if(s>=t)s=t;else if(s<0)s=0;else{this.time=s;break e}this.clampWhenFinished?this.paused=!0:this.enabled=!1,this.time=s,this._mixer.dispatchEvent({type:"finished",action:this,direction:e<0?-1:1})}}else{if(r===-1&&(e>=0?(r=0,this._setEndings(!0,this.repetitions===0,o)):this._setEndings(this.repetitions===0,!0,o)),s>=t||s<0){let a=Math.floor(s/t);s-=t*a,r+=Math.abs(a);let l=this.repetitions-r;if(l<=0)this.clampWhenFinished?this.paused=!0:this.enabled=!1,s=e>0?t:0,this.time=s,this._mixer.dispatchEvent({type:"finished",action:this,direction:e>0?1:-1});else{if(l===1){let c=e<0;this._setEndings(c,!c,o)}else this._setEndings(!1,!1,o);this._loopCount=r,this.time=s,this._mixer.dispatchEvent({type:"loop",action:this,loopDelta:a})}}else this._loopCount=r,this.time=s;if(o&&(r&1)===1)return t-s}return s}_setEndings(e,t,n){let s=this._interpolantSettings,r=s.endingStart,o=s.endingEnd;if(n?(s.endingStart=Fs,s.endingEnd=Fs):(e?s.endingStart=this.zeroSlopeAtStart?Fs:Bs:s.endingStart=Go,t?s.endingEnd=this.zeroSlopeAtEnd?Fs:Bs:s.endingEnd=Go),s.endingStart!==r||s.endingEnd!==o){let a=this._interpolants;for(let l=0,c=a.length;l!==c;++l)a[l]._cachedIndex=0}}_scheduleFading(e,t,n){let s=this._mixer,r=s.time,o=this._weightInterpolant;o===null&&(o=s._lendControlInterpolant(),this._weightInterpolant=o);let a=o.parameterPositions,l=o.sampleValues;return a[0]=r,l[0]=t,a[1]=r+e,l[1]=n,this}},b_=new Float32Array(1),ua=class extends jn{constructor(e){super(),this._root=e,this._initMemoryManager(),this._accuIndex=0,this.time=0,this.timeScale=1,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}_bindAction(e,t){let n=e._localRoot||this._root,s=e._clip.tracks,r=s.length,o=e._propertyBindings,a=e._interpolants,l=n.uuid,c=this._bindingsByRootAndName,u=c.get(l);u===void 0&&(u=new Map,c.set(l,u));for(let h=0;h!==r;++h){let d=s[h],f=d.name,p=u.get(f);if(p!==void 0)++p.referenceCount,o[h]=p;else{if(p=o[h],p!==void 0){p._cacheIndex===null&&(++p.referenceCount,this._addInactiveBinding(p,l,f));continue}let _=t&&t._propertyBindings[h].binding.parsedPath;p=new Xl(gt.create(n,f,_),d.ValueTypeName,d.getValueSize()),++p.referenceCount,this._addInactiveBinding(p,l,f),o[h]=p}a[h].resultBuffer=p.buffer}}_activateAction(e){if(!this._isActiveAction(e)){if(e._cacheIndex===null){let n=(e._localRoot||this._root).uuid,s=e._clip.uuid,r=this._actionsByClip.get(s);this._bindAction(e,r&&r.knownActions[0]),this._addInactiveAction(e,s,n)}let t=e._propertyBindings;for(let n=0,s=t.length;n!==s;++n){let r=t[n];r.useCount++===0&&(this._lendBinding(r),r.saveOriginalState())}this._lendAction(e)}}_deactivateAction(e){if(this._isActiveAction(e)){let t=e._propertyBindings;for(let n=0,s=t.length;n!==s;++n){let r=t[n];--r.useCount===0&&(r.restoreOriginalState(),this._takeBackBinding(r))}this._takeBackAction(e)}}_initMemoryManager(){this._actions=[],this._nActiveActions=0,this._actionsByClip=new Map,this._bindings=[],this._nActiveBindings=0,this._bindingsByRootAndName=new Map,this._controlInterpolants=[],this._nActiveControlInterpolants=0;let e=this;this.stats={actions:{get total(){return e._actions.length},get inUse(){return e._nActiveActions}},bindings:{get total(){return e._bindings.length},get inUse(){return e._nActiveBindings}},controlInterpolants:{get total(){return e._controlInterpolants.length},get inUse(){return e._nActiveControlInterpolants}}}}_isActiveAction(e){let t=e._cacheIndex;return t!==null&&t<this._nActiveActions}_addInactiveAction(e,t,n){let s=this._actions,r=this._actionsByClip,o=r.get(t);if(o===void 0)o={knownActions:[e],actionByRoot:new Map},e._byClipCacheIndex=0,r.set(t,o);else{let a=o.knownActions;e._byClipCacheIndex=a.length,a.push(e)}e._cacheIndex=s.length,s.push(e),o.actionByRoot.set(n,e)}_removeInactiveAction(e){let t=this._actions,n=t[t.length-1],s=e._cacheIndex;n._cacheIndex=s,t[s]=n,t.pop(),e._cacheIndex=null;let r=e._clip.uuid,o=this._actionsByClip,a=o.get(r),l=a.knownActions,c=l[l.length-1],u=e._byClipCacheIndex;c._byClipCacheIndex=u,l[u]=c,l.pop(),e._byClipCacheIndex=null;let h=a.actionByRoot,d=(e._localRoot||this._root).uuid;h.delete(d),l.length===0&&o.delete(r),this._removeInactiveBindingsForAction(e)}_removeInactiveBindingsForAction(e){let t=e._propertyBindings;for(let n=0,s=t.length;n!==s;++n){let r=t[n];--r.referenceCount===0&&this._removeInactiveBinding(r)}}_lendAction(e){let t=this._actions,n=e._cacheIndex,s=this._nActiveActions++,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=n,t[n]=r}_takeBackAction(e){let t=this._actions,n=e._cacheIndex,s=--this._nActiveActions,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=n,t[n]=r}_addInactiveBinding(e,t,n){let s=this._bindingsByRootAndName,r=this._bindings,o=s.get(t);o===void 0&&(o=new Map,s.set(t,o)),o.set(n,e),e._cacheIndex=r.length,r.push(e)}_removeInactiveBinding(e){let t=this._bindings,n=e.binding,s=n.rootNode.uuid,r=n.path,o=this._bindingsByRootAndName,a=o.get(s),l=t[t.length-1],c=e._cacheIndex;l._cacheIndex=c,t[c]=l,t.pop(),a.delete(r),a.size===0&&o.delete(s)}_lendBinding(e){let t=this._bindings,n=e._cacheIndex,s=this._nActiveBindings++,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=n,t[n]=r}_takeBackBinding(e){let t=this._bindings,n=e._cacheIndex,s=--this._nActiveBindings,r=t[s];e._cacheIndex=s,t[s]=e,r._cacheIndex=n,t[n]=r}_lendControlInterpolant(){let e=this._controlInterpolants,t=this._nActiveControlInterpolants++,n=e[t];return n===void 0&&(n=new sa(new Float32Array(2),new Float32Array(2),1,b_),n.__cacheIndex=t,e[t]=n),n}_takeBackControlInterpolant(e){let t=this._controlInterpolants,n=e.__cacheIndex,s=--this._nActiveControlInterpolants,r=t[s];e.__cacheIndex=s,t[s]=e,r.__cacheIndex=n,t[n]=r}clipAction(e,t,n){let s=t||this._root,r=s.uuid,o=typeof e=="string"?Ys.findByName(s,e):e,a=o!==null?o.uuid:e,l=this._actionsByClip.get(a),c=null;if(n===void 0&&(o!==null?n=o.blendMode:n=Nc),l!==void 0){let h=l.actionByRoot.get(r);if(h!==void 0&&h.blendMode===n)return h;c=l.knownActions[0],o===null&&(o=c._clip)}if(o===null)return null;let u=new ql(this,o,t,n);return this._bindAction(u,c),this._addInactiveAction(u,a,r),u}existingAction(e,t){let n=t||this._root,s=n.uuid,r=typeof e=="string"?Ys.findByName(n,e):e,o=r?r.uuid:e,a=this._actionsByClip.get(o);return a!==void 0&&a.actionByRoot.get(s)||null}stopAllAction(){let e=this._actions,t=this._nActiveActions;for(let n=t-1;n>=0;--n)e[n].stop();return this}update(e){e*=this.timeScale;let t=this._actions,n=this._nActiveActions,s=this.time+=e,r=Math.sign(e),o=this._accuIndex^=1;for(let c=0;c!==n;++c)t[c]._update(s,e,r,o);let a=this._bindings,l=this._nActiveBindings;for(let c=0;c!==l;++c)a[c].apply(o);return this}setTime(e){this.time=0;for(let t=0;t<this._actions.length;t++)this._actions[t].time=0,this._actions[t]._loopCount=-1;return this.update(e)}getRoot(){return this._root}uncacheClip(e){let t=this._actions,n=e.uuid,s=this._actionsByClip,r=s.get(n);if(r!==void 0){let o=r.knownActions;for(let a=0,l=o.length;a!==l;++a){let c=o[a];this._deactivateAction(c);let u=c._cacheIndex,h=t[t.length-1];c._cacheIndex=null,c._byClipCacheIndex=null,h._cacheIndex=u,t[u]=h,t.pop(),this._removeInactiveBindingsForAction(c)}s.delete(n)}}uncacheRoot(e){let t=e.uuid,n=this._actionsByClip;for(let o of n.values()){let a=o.actionByRoot.get(t);a!==void 0&&(this._deactivateAction(a),this._removeInactiveAction(a))}let s=this._bindingsByRootAndName,r=s.get(t);if(r!==void 0)for(let o of r.values())o.restoreOriginalState(),this._removeInactiveBinding(o)}uncacheAction(e,t){let n=this.existingAction(e,t);n!==null&&(this._deactivateAction(n),this._removeInactiveAction(n))}};var ro=class{constructor(e=1,t=0,n=0){this.radius=e,this.phi=t,this.theta=n}set(e,t,n){return this.radius=e,this.phi=t,this.theta=n,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=je(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,n){return this.radius=Math.sqrt(e*e+t*t+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,n),this.phi=Math.acos(je(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};var jh=class jh{constructor(e,t,n,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=s,this}};jh.prototype.isMatrix2=!0;var fh=jh;var ha=class extends jn{constructor(e,t=null){super(),this.object=e,this.domElement=t,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(e){this.domElement!==null&&this.disconnect(),this.domElement=e}disconnect(){}dispose(){}update(){}},Gi=M_();function M_(){let i=new ArrayBuffer(4),e=new Float32Array(i),t=new Uint32Array(i),n=new Uint32Array(512),s=new Uint32Array(512);for(let l=0;l<256;++l){let c=l-127;c<-27?(n[l]=0,n[l|256]=32768,s[l]=24,s[l|256]=24):c<-14?(n[l]=1024>>-c-14,n[l|256]=1024>>-c-14|32768,s[l]=-c-1,s[l|256]=-c-1):c<=15?(n[l]=c+15<<10,n[l|256]=c+15<<10|32768,s[l]=13,s[l|256]=13):c<128?(n[l]=31744,n[l|256]=64512,s[l]=24,s[l|256]=24):(n[l]=31744,n[l|256]=64512,s[l]=13,s[l|256]=13)}let r=new Uint32Array(2048),o=new Uint32Array(64),a=new Uint32Array(64);for(let l=1;l<1024;++l){let c=l<<13,u=0;for(;(c&8388608)===0;)c<<=1,u-=8388608;c&=-8388609,u+=947912704,r[l]=c|u}for(let l=1024;l<2048;++l)r[l]=939524096+(l-1024<<13);for(let l=1;l<31;++l)o[l]=l<<23;o[31]=1199570944,o[32]=2147483648;for(let l=33;l<63;++l)o[l]=2147483648+(l-32<<23);o[63]=3347054592;for(let l=1;l<64;++l)l!==32&&(a[l]=1024);return{floatView:e,uint32View:t,baseTable:n,shiftTable:s,mantissaTable:r,exponentTable:o,offsetTable:a}}function S_(i){Math.abs(i)>65504&&Ne("DataUtils.toHalfFloat(): Value out of range."),i=je(i,-65504,65504),Gi.floatView[0]=i;let e=Gi.uint32View[0],t=e>>23&511;return Gi.baseTable[t]+((e&8388607)>>Gi.shiftTable[t])}function w_(i){let e=i>>10;return Gi.uint32View[0]=Gi.mantissaTable[Gi.offsetTable[e]+(i&1023)]+Gi.exponentTable[e],Gi.floatView[0]}var gs=class{static toHalfFloat(e){return S_(e)}static fromHalfFloat(e){return w_(e)}};function Wh(i,e,t,n){let s=T_(n);switch(t){case Ih:return i*e;case Ql:return i*e/s.components*s.byteLength;case ec:return i*e/s.components*s.byteLength;case vs:return i*e*2/s.components*s.byteLength;case tc:return i*e*2/s.components*s.byteLength;case Ph:return i*e*3/s.components*s.byteLength;case Zn:return i*e*4/s.components*s.byteLength;case nc:return i*e*4/s.components*s.byteLength;case ga:case _a:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case ya:case xa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case sc:case oc:return Math.max(i,16)*Math.max(e,8)/4;case ic:case rc:return Math.max(i,8)*Math.max(e,8)/2;case ac:case lc:case uc:case hc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case cc:case va:case dc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case fc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case pc:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case mc:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case gc:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case _c:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case yc:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case xc:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case vc:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case bc:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case Mc:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case Sc:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case wc:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case Tc:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case Ec:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Ac:case Rc:case Cc:return Math.ceil(i/4)*Math.ceil(e/4)*16;case Ic:case Pc:return Math.ceil(i/4)*Math.ceil(e/4)*8;case ba:case Lc:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function T_(i){switch(i){case On:case Eh:return{byteLength:1,components:1};case co:case Ah:case mn:return{byteLength:2,components:1};case Zl:case Jl:return{byteLength:2,components:4};case ci:case $l:case dn:return{byteLength:4,components:1};case Rh:case Ch:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?Ne("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function Mp(){let i=null,e=!1,t=null,n=null;function s(r,o){n=i.requestAnimationFrame(s),t(r,o)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function A_(i){let e=new WeakMap;function t(l,c){let u=l.array,h=l.usage,d=u.byteLength,f=i.createBuffer();i.bindBuffer(c,f),i.bufferData(c,u,h),l.onUploadCallback();let p;if(u instanceof Float32Array)p=i.FLOAT;else if(typeof Float16Array<"u"&&u instanceof Float16Array)p=i.HALF_FLOAT;else if(u instanceof Uint16Array)p=i.UNSIGNED_SHORT;else if(u instanceof Int16Array)p=i.SHORT;else if(u instanceof Uint32Array)p=i.UNSIGNED_INT;else if(u instanceof Int32Array)p=i.INT;else if(u instanceof Int8Array)p=i.BYTE;else if(u instanceof Uint8Array)p=i.UNSIGNED_BYTE;else if(u instanceof Uint8ClampedArray)p=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+u);return{buffer:f,type:p,bytesPerElement:u.BYTES_PER_ELEMENT,version:l.version,size:d}}function n(l,c,u){let h=c.array,d=c.updateRanges;if(i.bindBuffer(u,l),d.length===0)i.bufferSubData(u,0,h);else{d.sort(s);let f=0;for(let p=1;p<d.length;p++){let _=d[f],m=d[p];m.start<=_.start+_.count+1?_.count=Math.max(_.count,m.start+m.count-_.start):(++f,d[f]=m)}d.length=f+1;for(let p=0,_=d.length;p<_;p++){let m=d[p];i.bufferSubData(u,m.start*h.BYTES_PER_ELEMENT,h,m.start,m.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),e.get(l)}function o(l){l.isInterleavedBufferAttribute&&(l=l.data);let c=e.get(l);c&&(i.deleteBuffer(c.buffer),e.delete(l))}function a(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let h=e.get(l);(!h||h.version<l.version)&&e.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let u=e.get(l);if(u===void 0)e.set(l,t(l,c));else if(u.version<l.version){if(u.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(u.buffer,l,c),u.version=l.version}}return{get:r,remove:o,update:a}}var R_=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,C_=`#ifdef USE_ALPHAHASH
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
#endif`,I_=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,P_=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,L_=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,N_=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,U_=`#ifdef USE_AOMAP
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
#endif`,D_=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,O_=`#ifdef USE_BATCHING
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
#endif`,B_=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,F_=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,k_=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,z_=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,H_=`#ifdef USE_IRIDESCENCE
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
#endif`,V_=`#ifdef USE_BUMPMAP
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
#endif`,G_=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,W_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,X_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,q_=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Y_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,K_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,j_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,$_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,Z_=`#define PI 3.141592653589793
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
} // validated`,J_=`vec3 transformedNormal = objectNormal;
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
#endif`,Q_=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,ey=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,ty=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,ny=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,iy="gl_FragColor = linearToOutputTexel( gl_FragColor );",sy=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,ry=`#ifdef USE_ENVMAP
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
#endif`,oy=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,ay=`#ifdef USE_ENVMAP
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
#endif`,ly=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,cy=`#ifdef USE_ENVMAP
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
#endif`,uy=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,hy=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,dy=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fy=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,py=`#ifdef USE_GRADIENTMAP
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
}`,my=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,gy=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,_y=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,yy=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,xy=`#ifdef USE_ANISOTROPY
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
#endif`,vy=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,by=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,My=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Sy=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,wy=`PhysicalMaterial material;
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
#endif`,Ty=`uniform sampler2D dfgLUT;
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
}`,Ey=`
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
#endif`,Ay=`#if defined( RE_IndirectDiffuse )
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
#endif`,Ry=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Cy=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,Iy=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Py=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ly=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ny=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Uy=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Dy=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Oy=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,By=`#if defined( USE_POINTS_UV )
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
#endif`,Fy=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,ky=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,zy=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Hy=`#if defined( USE_MORPHCOLORS )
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
#endif`,Vy=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Gy=`#ifdef USE_MORPHTARGETS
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
#endif`,Wy=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Xy=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,qy=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Yy=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Ky=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,jy=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,$y=`#ifdef USE_NORMALMAP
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
#endif`,Zy=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Jy=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Qy=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,ex=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,tx=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,nx=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,ix=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,sx=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,rx=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,ox=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,ax=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,lx=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,cx=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,ux=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,hx=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,dx=`float getShadowMask() {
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
}`,fx=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,px=`#ifdef USE_SKINNING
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
#endif`,mx=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,gx=`#ifdef USE_SKINNING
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
#endif`,_x=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,yx=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,xx=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,vx=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,bx=`#ifdef USE_TRANSMISSION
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
#endif`,Mx=`#ifdef USE_TRANSMISSION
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
#endif`,Sx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,wx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Tx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Ex=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Ax=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Rx=`uniform sampler2D t2D;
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
}`,Cx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ix=`uniform float backgroundBlurriness;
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
}`,Px=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Lx=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Nx=`#include <common>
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
}`,Ux=`#if DEPTH_PACKING == 3200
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
}`,Dx=`#define DISTANCE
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
}`,Ox=`#define DISTANCE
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
}`,Bx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Fx=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,kx=`uniform float scale;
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
}`,zx=`uniform vec3 diffuse;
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
}`,Hx=`#include <common>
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
}`,Vx=`uniform vec3 diffuse;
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
}`,Gx=`#define LAMBERT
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
}`,Wx=`#define LAMBERT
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
}`,Xx=`#define MATCAP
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
}`,qx=`#define MATCAP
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
}`,Yx=`#define NORMAL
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
}`,Kx=`#define NORMAL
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
}`,jx=`#define PHONG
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
}`,$x=`#define PHONG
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
}`,Zx=`#define STANDARD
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
}`,Jx=`#define STANDARD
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
}`,Qx=`#define TOON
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
}`,e1=`#define TOON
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
}`,t1=`uniform float size;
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
}`,n1=`uniform vec3 diffuse;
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
}`,i1=`#include <common>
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
}`,s1=`uniform vec3 color;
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
}`,r1=`uniform float rotation;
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
}`,o1=`uniform vec3 diffuse;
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
}`,We={alphahash_fragment:R_,alphahash_pars_fragment:C_,alphamap_fragment:I_,alphamap_pars_fragment:P_,alphatest_fragment:L_,alphatest_pars_fragment:N_,aomap_fragment:U_,aomap_pars_fragment:D_,batching_pars_vertex:O_,batching_vertex:B_,begin_vertex:F_,beginnormal_vertex:k_,bsdfs:z_,iridescence_fragment:H_,bumpmap_pars_fragment:V_,clipping_planes_fragment:G_,clipping_planes_pars_fragment:W_,clipping_planes_pars_vertex:X_,clipping_planes_vertex:q_,color_fragment:Y_,color_pars_fragment:K_,color_pars_vertex:j_,color_vertex:$_,common:Z_,defaultnormal_vertex:J_,displacementmap_pars_vertex:Q_,displacementmap_vertex:ey,emissivemap_fragment:ty,emissivemap_pars_fragment:ny,colorspace_fragment:iy,colorspace_pars_fragment:sy,envmap_fragment:ry,envmap_common_pars_fragment:oy,envmap_pars_fragment:ay,envmap_pars_vertex:ly,envmap_physical_pars_fragment:xy,envmap_vertex:cy,fog_vertex:uy,fog_pars_vertex:hy,fog_fragment:dy,fog_pars_fragment:fy,gradientmap_pars_fragment:py,lightmap_pars_fragment:my,lights_lambert_fragment:gy,lights_lambert_pars_fragment:_y,lights_pars_begin:yy,lights_toon_fragment:vy,lights_toon_pars_fragment:by,lights_phong_fragment:My,lights_phong_pars_fragment:Sy,lights_physical_fragment:wy,lights_physical_pars_fragment:Ty,lights_fragment_begin:Ey,lights_fragment_maps:Ay,lights_fragment_end:Ry,lightprobes_pars_fragment:Cy,logdepthbuf_fragment:Iy,logdepthbuf_pars_fragment:Py,logdepthbuf_pars_vertex:Ly,logdepthbuf_vertex:Ny,map_fragment:Uy,map_pars_fragment:Dy,map_particle_fragment:Oy,map_particle_pars_fragment:By,metalnessmap_fragment:Fy,metalnessmap_pars_fragment:ky,morphinstance_vertex:zy,morphcolor_vertex:Hy,morphnormal_vertex:Vy,morphtarget_pars_vertex:Gy,morphtarget_vertex:Wy,normal_fragment_begin:Xy,normal_fragment_maps:qy,normal_pars_fragment:Yy,normal_pars_vertex:Ky,normal_vertex:jy,normalmap_pars_fragment:$y,clearcoat_normal_fragment_begin:Zy,clearcoat_normal_fragment_maps:Jy,clearcoat_pars_fragment:Qy,iridescence_pars_fragment:ex,opaque_fragment:tx,packing:nx,premultiplied_alpha_fragment:ix,project_vertex:sx,dithering_fragment:rx,dithering_pars_fragment:ox,roughnessmap_fragment:ax,roughnessmap_pars_fragment:lx,shadowmap_pars_fragment:cx,shadowmap_pars_vertex:ux,shadowmap_vertex:hx,shadowmask_pars_fragment:dx,skinbase_vertex:fx,skinning_pars_vertex:px,skinning_vertex:mx,skinnormal_vertex:gx,specularmap_fragment:_x,specularmap_pars_fragment:yx,tonemapping_fragment:xx,tonemapping_pars_fragment:vx,transmission_fragment:bx,transmission_pars_fragment:Mx,uv_pars_fragment:Sx,uv_pars_vertex:wx,uv_vertex:Tx,worldpos_vertex:Ex,background_vert:Ax,background_frag:Rx,backgroundCube_vert:Cx,backgroundCube_frag:Ix,cube_vert:Px,cube_frag:Lx,depth_vert:Nx,depth_frag:Ux,distance_vert:Dx,distance_frag:Ox,equirect_vert:Bx,equirect_frag:Fx,linedashed_vert:kx,linedashed_frag:zx,meshbasic_vert:Hx,meshbasic_frag:Vx,meshlambert_vert:Gx,meshlambert_frag:Wx,meshmatcap_vert:Xx,meshmatcap_frag:qx,meshnormal_vert:Yx,meshnormal_frag:Kx,meshphong_vert:jx,meshphong_frag:$x,meshphysical_vert:Zx,meshphysical_frag:Jx,meshtoon_vert:Qx,meshtoon_frag:e1,points_vert:t1,points_frag:n1,shadow_vert:i1,shadow_frag:s1,sprite_vert:r1,sprite_frag:o1},Aa=class extends An{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new ea(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new eo(5,5,5),r=new Hn({name:"CubemapFromEquirect",uniforms:nr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:In,blending:Js});r.uniforms.tEquirect.value=t;let o=new vt(s,r),a=t.minFilter;return t.minFilter===li&&(t.minFilter=Lt),new so(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,s);e.setRenderTarget(r)}},Fc=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new so(1,10,null),this._boxMesh=new vt(new eo(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===Qi||e.mapping===xs?(this._cubemapMaterial===null&&(this._cubemapMaterial=np(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=tp(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=e,r.activeMipmapLevel=t;let o=e.width>>t;e.viewport.set(0,0,o,o),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=np(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=tp(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function kc(i,e,t){return new Aa(i,{minFilter:li,generateMipmaps:e,type:mn,colorSpace:pn,depthBuffer:t})}function po(i,e,t){return new Hn({name:i,uniforms:e,vertexShader:We.cube_vert,fragmentShader:t,side:In,blending:Js,depthTest:!1,depthWrite:!1})}function tp(i){return po(i+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function np(i){return po(i+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var a1=256,ip=256,l1=512,Jh=class{constructor(e){this._cubeMapGenerator=new Fc(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let s=t*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,o=Math.min(Math.max(wa(6/r),16),a1),a=Math.min(2*o,ip),l=2/a,c=2/o,u=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);n!==null&&n.width!==o&&(n.dispose(),n=null),n===null&&(n=kc(o,!1,!1),n.texture.minFilter=Lt);let h=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=c1());let d=this._blurMaterial.uniforms;return d.envMap.value=h.texture,d.falloff.value=-.5/(u*u),d.level.value=Math.log2(h.width/a),d.sourceSize.value=a,d.radius.value=o>16?Math.ceil(4*u/l):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,s=e.mapping===Qi||e.mapping===xs?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(wa(s),ip),l1);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=kc(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}};function c1(){return po("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}var be={common:{diffuse:{value:new Te(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ke},alphaMap:{value:null},alphaMapTransform:{value:new Ke},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ke}},envmap:{envMap:{value:null},envMapRotation:{value:new Ke},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ke}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ke}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ke},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ke},normalScale:{value:new ve(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ke},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ke}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ke}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ke}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Te(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Te(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ke},alphaTest:{value:0},uvTransform:{value:new Ke}},sprite:{diffuse:{value:new Te(16777215)},opacity:{value:1},center:{value:new ve(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ke},alphaMap:{value:null},alphaMapTransform:{value:new Ke},alphaTest:{value:0}}},Ci={basic:{uniforms:Sn([be.common,be.specularmap,be.envmap,be.aomap,be.lightmap,be.fog]),vertexShader:We.meshbasic_vert,fragmentShader:We.meshbasic_frag},lambert:{uniforms:Sn([be.common,be.specularmap,be.envmap,be.aomap,be.lightmap,be.emissivemap,be.bumpmap,be.normalmap,be.displacementmap,be.fog,be.lights,{emissive:{value:new Te(0)},envMapIntensity:{value:1}}]),vertexShader:We.meshlambert_vert,fragmentShader:We.meshlambert_frag},phong:{uniforms:Sn([be.common,be.specularmap,be.envmap,be.aomap,be.lightmap,be.emissivemap,be.bumpmap,be.normalmap,be.displacementmap,be.fog,be.lights,{emissive:{value:new Te(0)},specular:{value:new Te(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:We.meshphong_vert,fragmentShader:We.meshphong_frag},standard:{uniforms:Sn([be.common,be.envmap,be.aomap,be.lightmap,be.emissivemap,be.bumpmap,be.normalmap,be.displacementmap,be.roughnessmap,be.metalnessmap,be.fog,be.lights,{emissive:{value:new Te(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:We.meshphysical_vert,fragmentShader:We.meshphysical_frag},toon:{uniforms:Sn([be.common,be.aomap,be.lightmap,be.emissivemap,be.bumpmap,be.normalmap,be.displacementmap,be.gradientmap,be.fog,be.lights,{emissive:{value:new Te(0)}}]),vertexShader:We.meshtoon_vert,fragmentShader:We.meshtoon_frag},matcap:{uniforms:Sn([be.common,be.bumpmap,be.normalmap,be.displacementmap,be.fog,{matcap:{value:null}}]),vertexShader:We.meshmatcap_vert,fragmentShader:We.meshmatcap_frag},points:{uniforms:Sn([be.points,be.fog]),vertexShader:We.points_vert,fragmentShader:We.points_frag},dashed:{uniforms:Sn([be.common,be.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:We.linedashed_vert,fragmentShader:We.linedashed_frag},depth:{uniforms:Sn([be.common,be.displacementmap]),vertexShader:We.depth_vert,fragmentShader:We.depth_frag},normal:{uniforms:Sn([be.common,be.bumpmap,be.normalmap,be.displacementmap,{opacity:{value:1}}]),vertexShader:We.meshnormal_vert,fragmentShader:We.meshnormal_frag},sprite:{uniforms:Sn([be.sprite,be.fog]),vertexShader:We.sprite_vert,fragmentShader:We.sprite_frag},background:{uniforms:{uvTransform:{value:new Ke},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:We.background_vert,fragmentShader:We.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ke}},vertexShader:We.backgroundCube_vert,fragmentShader:We.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:We.cube_vert,fragmentShader:We.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:We.equirect_vert,fragmentShader:We.equirect_frag},distance:{uniforms:Sn([be.common,be.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:We.distance_vert,fragmentShader:We.distance_frag},shadow:{uniforms:Sn([be.lights,be.fog,{color:{value:new Te(0)},opacity:{value:1}}]),vertexShader:We.shadow_vert,fragmentShader:We.shadow_frag}};Ci.physical={uniforms:Sn([Ci.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ke},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ke},clearcoatNormalScale:{value:new ve(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ke},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Ke},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ke},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ke},sheen:{value:0},sheenColor:{value:new Te(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ke},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ke},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ke},transmissionSamplerSize:{value:new ve},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ke},attenuationDistance:{value:0},attenuationColor:{value:new Te(0)},specularColor:{value:new Te(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ke},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ke},anisotropyVector:{value:new ve},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ke}}]),vertexShader:We.meshphysical_vert,fragmentShader:We.meshphysical_frag};var Oc={r:0,b:0,g:0},u1=new Be,Sp=new Ke;Sp.set(-1,0,0,0,1,0,0,0,1);function h1(i,e,t,n,s,r){let o=new Te(0),a=s===!0?0:1,l,c,u=null,h=0,d=null,f=new WeakMap,p=null;function _(E){let b=E.isScene===!0?E.background:null;if(b&&b.isTexture){let y=b.mapping;(y===Qi||y===xs||y===er||y===pa)&&E.backgroundBlurriness>0&&b.isPMREMTexture===!1?b=m(E):b=e.get(b)}return b}function m(E){let b=E.background,y=f.get(E);y===void 0&&(y={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){y.texture.removeEventListener("dispose",y.onTextureDispose),y.texture=null,y.renderTarget.dispose(),y.renderTarget=null}},f.set(E,y));let v=E.backgroundBlurriness;if(y.texture!==b||y.version!==b.pmremVersion||y.blurriness!==v){let I=b.image;if(!(I&&(b.isCubeTexture===!0?I.length===6&&I.includes(void 0)===!1:I.height>0)))return null;p===null&&(p=new Jh(i)),y.renderTarget=p.fromTexture(b,v,y.renderTarget),y.texture!==b&&(y.texture!==null&&y.texture.removeEventListener("dispose",y.onTextureDispose),b.addEventListener("dispose",y.onTextureDispose),y.texture=b),y.version=b.pmremVersion,y.blurriness=v}return y.renderTarget.texture}function g(E){let b=!1,y=_(E);y===null?S(o,a):y&&y.isColor&&(S(y,1),b=!0);let v=i.xr.getEnvironmentBlendMode();v==="additive"?t.buffers.color.setClear(0,0,0,1,r):v==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||b)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function x(E,b){let y=_(b);y&&y.isCubeTexture?(c===void 0&&(c=new vt(new eo(1,1,1),new Hn({name:"BackgroundCubeMaterial",uniforms:nr(Ci.backgroundCube.uniforms),vertexShader:Ci.backgroundCube.vertexShader,fragmentShader:Ci.backgroundCube.fragmentShader,side:In,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(v,I,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=y,c.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(u1.makeRotationFromEuler(b.backgroundRotation)).transpose(),y.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Sp),c.material.toneMapped=Qe.getTransfer(y.colorSpace)!==ht,(u!==y||h!==y.version||d!==i.toneMapping)&&(c.material.needsUpdate=!0,u=y,h=y.version,d=i.toneMapping),c.layers.enableAll(),E.unshift(c,c.geometry,c.material,0,0,null)):y&&y.isTexture&&(l===void 0&&(l=new vt(new qs(2,2),new Hn({name:"BackgroundMaterial",uniforms:nr(Ci.background.uniforms),vertexShader:Ci.background.vertexShader,fragmentShader:Ci.background.fragmentShader,side:wi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=y,l.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,l.material.toneMapped=Qe.getTransfer(y.colorSpace)!==ht,y.matrixAutoUpdate===!0&&y.updateMatrix(),l.material.uniforms.uvTransform.value.copy(y.matrix),(u!==y||h!==y.version||d!==i.toneMapping)&&(l.material.needsUpdate=!0,u=y,h=y.version,d=i.toneMapping),l.layers.enableAll(),E.unshift(l,l.geometry,l.material,0,0,null))}function S(E,b){E.getRGB(Oc,Hh(i)),t.buffers.color.setClear(Oc.r,Oc.g,Oc.b,b,r)}function M(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),f=new WeakMap,p!==null&&(p.dispose(),p=null)}return{getClearColor:function(){return o},setClearColor:function(E,b=1){o.set(E),a=b,S(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(E){a=E,S(o,a)},render:g,addToRenderList:x,dispose:M}}function d1(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null),r=s,o=!1;function a(P,B,L,N,F){let k=!1,H=h(P,N,L,B);r!==H&&(r=H,c(r.object)),k=f(P,N,L,F),k&&p(P,N,L,F),F!==null&&e.update(F,i.ELEMENT_ARRAY_BUFFER),(k||o)&&(o=!1,M(P,B,L,N),F!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(F).buffer))}function l(){return i.createVertexArray()}function c(P){return i.bindVertexArray(P)}function u(P){return i.deleteVertexArray(P)}function h(P,B,L,N){let F=N.wireframe===!0,k=n[B.id];k===void 0&&(k={},n[B.id]=k);let H=P.isInstancedMesh===!0?P.id:0,X=k[H];X===void 0&&(X={},k[H]=X);let V=X[L.id];V===void 0&&(V={},X[L.id]=V);let j=V[F];return j===void 0&&(j=d(l()),V[F]=j),j}function d(P){let B=[],L=[],N=[];for(let F=0;F<t;F++)B[F]=0,L[F]=0,N[F]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:B,enabledAttributes:L,attributeDivisors:N,object:P,attributes:{},index:null}}function f(P,B,L,N){let F=r.attributes,k=B.attributes,H=0,X=L.getAttributes();for(let V in X)if(X[V].location>=0){let $=F[V],ie=k[V];if(ie===void 0&&(V==="instanceMatrix"&&P.instanceMatrix&&(ie=P.instanceMatrix),V==="instanceColor"&&P.instanceColor&&(ie=P.instanceColor)),$===void 0||$.attribute!==ie||ie&&$.data!==ie.data)return!0;H++}return r.attributesNum!==H||r.index!==N}function p(P,B,L,N){let F={},k=B.attributes,H=0,X=L.getAttributes();for(let V in X)if(X[V].location>=0){let $=k[V];$===void 0&&(V==="instanceMatrix"&&P.instanceMatrix&&($=P.instanceMatrix),V==="instanceColor"&&P.instanceColor&&($=P.instanceColor));let ie={};ie.attribute=$,$&&$.data&&(ie.data=$.data),F[V]=ie,H++}r.attributes=F,r.attributesNum=H,r.index=N}function _(){let P=r.newAttributes;for(let B=0,L=P.length;B<L;B++)P[B]=0}function m(P){g(P,0)}function g(P,B){let L=r.newAttributes,N=r.enabledAttributes,F=r.attributeDivisors;L[P]=1,N[P]===0&&(i.enableVertexAttribArray(P),N[P]=1),F[P]!==B&&(i.vertexAttribDivisor(P,B),F[P]=B)}function x(){let P=r.newAttributes,B=r.enabledAttributes;for(let L=0,N=B.length;L<N;L++)B[L]!==P[L]&&(i.disableVertexAttribArray(L),B[L]=0)}function S(P,B,L,N,F,k,H){H===!0?i.vertexAttribIPointer(P,B,L,F,k):i.vertexAttribPointer(P,B,L,N,F,k)}function M(P,B,L,N){_();let F=N.attributes,k=L.getAttributes(),H=B.defaultAttributeValues;for(let X in k){let V=k[X];if(V.location>=0){let j=F[X];if(j===void 0&&(X==="instanceMatrix"&&P.instanceMatrix&&(j=P.instanceMatrix),X==="instanceColor"&&P.instanceColor&&(j=P.instanceColor)),j!==void 0){let $=j.normalized,ie=j.itemSize,me=e.get(j);if(me===void 0)continue;let Y=me.buffer,oe=me.type,Ee=me.bytesPerElement,Ue=oe===i.INT||oe===i.UNSIGNED_INT||j.gpuType===$l;if(j.isInterleavedBufferAttribute){let xe=j.data,Xe=xe.isInterleavedBuffer===!0?xe.stride:xe.itemSize,St=j.offset;if(xe.isInstancedInterleavedBuffer||xe.isInstancedBufferAttribute){for(let De=0;De<V.locationSize;De++)g(V.location+De,xe.meshPerAttribute);P.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=xe.meshPerAttribute*xe.count)}else for(let De=0;De<V.locationSize;De++)m(V.location+De);i.bindBuffer(i.ARRAY_BUFFER,Y);for(let De=0;De<V.locationSize;De++)S(V.location+De,ie/V.locationSize,oe,$,Xe*Ee,(St+ie/V.locationSize*De)*Ee,Ue)}else{if(j.isInstancedBufferAttribute){for(let xe=0;xe<V.locationSize;xe++)g(V.location+xe,j.meshPerAttribute);P.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=j.meshPerAttribute*j.count)}else for(let xe=0;xe<V.locationSize;xe++)m(V.location+xe);i.bindBuffer(i.ARRAY_BUFFER,Y);for(let xe=0;xe<V.locationSize;xe++)S(V.location+xe,ie/V.locationSize,oe,$,ie*Ee,ie/V.locationSize*xe*Ee,Ue)}}else if(H!==void 0){let $=H[X];if($!==void 0)switch($.length){case 2:i.vertexAttrib2fv(V.location,$);break;case 3:i.vertexAttrib3fv(V.location,$);break;case 4:i.vertexAttrib4fv(V.location,$);break;default:i.vertexAttrib1fv(V.location,$)}}}}x()}function E(){I();for(let P in n){let B=n[P];for(let L in B){let N=B[L];for(let F in N){let k=N[F];for(let H in k)u(k[H].object),delete k[H];delete N[F]}}delete n[P]}}function b(P){if(n[P.id]===void 0)return;let B=n[P.id];for(let L in B){let N=B[L];for(let F in N){let k=N[F];for(let H in k)u(k[H].object),delete k[H];delete N[F]}}delete n[P.id]}function y(P){for(let B in n){let L=n[B];for(let N in L){let F=L[N];if(F[P.id]===void 0)continue;let k=F[P.id];for(let H in k)u(k[H].object),delete k[H];delete F[P.id]}}}function v(P){for(let B in n){let L=n[B],N=P.isInstancedMesh===!0?P.id:0,F=L[N];if(F!==void 0){for(let k in F){let H=F[k];for(let X in H)u(H[X].object),delete H[X];delete F[k]}delete L[N],Object.keys(L).length===0&&delete n[B]}}}function I(){A(),o=!0,r!==s&&(r=s,c(r.object))}function A(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:I,resetDefaultState:A,dispose:E,releaseStatesOfGeometry:b,releaseStatesOfObject:v,releaseStatesOfProgram:y,initAttributes:_,enableAttribute:m,disableUnusedAttributes:x}}function f1(i,e,t){let n;function s(l){n=l}function r(l,c){i.drawArrays(n,l,c),t.update(c,n,1)}function o(l,c,u){u!==0&&(i.drawArraysInstanced(n,l,c,u),t.update(c,n,u))}function a(l,c,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,u);let d=0;for(let f=0;f<u;f++)d+=c[f];t.update(d,n,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function p1(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let y=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(y.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(y){return!(y!==Zn&&n.convert(y)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(y){let v=y===mn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(y!==On&&y!==dn&&!v&&n.convert(y)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(y){if(y==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";y="mediump"}return y==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",u=l(c);u!==c&&(Ne("WebGLRenderer:",c,"not supported, using",u,"instead."),c=u);let h=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),d=t.logarithmicDepthBuffer===!0&&h===!1;t.reversedDepthBuffer===!0&&h===!1&&Ne("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&h===!0&&Ne("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),g=i.getParameter(i.MAX_VERTEX_ATTRIBS),x=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),S=i.getParameter(i.MAX_VARYING_VECTORS),M=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),E=i.getParameter(i.MAX_SAMPLES),b=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:h,maxTextures:f,maxVertexTextures:p,maxTextureSize:_,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:x,maxVaryings:S,maxFragmentUniforms:M,maxSamples:E,samples:b}}function m1(i){let e=this,t=null,n=0,s=!1,r=!1,o=new zn,a=new Ke,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,d){let f=h.length!==0||d||n!==0||s;return s=d,n=h.length,f},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,d){t=u(h,d,0)},this.setState=function(h,d,f){let p=h.clippingPlanes,_=h.clipIntersection,m=h.clipShadows,g=i.get(h);if(!s||p===null||p.length===0||r&&!m)r?u(null):c();else{let x=r?0:n,S=x*4,M=g.clippingState||null;l.value=M,M=u(p,d,S,f);for(let E=0;E!==S;++E)M[E]=t[E];g.clippingState=M,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=x}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function u(h,d,f,p){let _=h!==null?h.length:0,m=null;if(_!==0){if(m=l.value,p!==!0||m===null){let g=f+_*4,x=d.matrixWorldInverse;a.getNormalMatrix(x),(m===null||m.length<g)&&(m=new Float32Array(g));for(let S=0,M=f;S!==_;++S,M+=4)o.copy(h[S]).applyMatrix4(x,a),o.normal.toArray(m,M),m[M+3]=o.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=_,e.numIntersection=0,m}}var sp=256,g1=3,_1=20,wp=256,Tp=16,y1=3,x1=new D,v1=new Te,fo=class i{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new Fc(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){let{size:o=256,position:a=x1}=r,l=this._renderer;this._setSize(o);let c=this._allocateTarget(),u=this._getSourceTarget(!0);t>0&&(u.texture.mipmapsAutoUpdate=!1);let h=l.autoClear,d=l.autoClearColor,f=l.autoClearDepth,p=l.autoClearStencil,_=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,_===null&&(e.background=l.getClearColor(v1));let m=new so(n,s,u);return m.position.copy(a),m.update(l,e),l.autoClear=h,l.autoClearColor=d,l.autoClearDepth=f,l.autoClearStencil=p,e.background=_,t>0&&(u.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(sp,wa(e))}_fromTexture(e,t){e.mapping===Qi||e.mapping===xs?this._setSize(e.image.length===0?sp:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=kc(e,!1,!1),n=Math.log2(e)-g1;for(let s=0;s<=n;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=kc(t,!0,e)),this._sourceTarget}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=b1(),this._integrationMaterial=M1());let t=this._cubeSize,n=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/Tp);for(let o=0;o<=n;o++){let a=i.lodToRoughness(o,n);if(o>n-y1)r.roughness.value=a,this._cubeMapGenerator.render(e,o,this._integrationMaterial);else{let l=a>0?Math.log2(t)+.5*Math.log2(6/(wp*Math.pow(a,4)))+.5:0;s.roughness.value=a,s.lodBias.value=l,this._cubeMapGenerator.render(e,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=S1());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(e,0,n),s.envMap.value=e.texture,this._cubeMapGenerator.render(r,0,n)}};function b1(){return po("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${wp}u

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
	`)}function M1(){return po("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Tp}},`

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
	`)}function S1(){return po("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${_1}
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
	`)}function w1(i){let e=new WeakMap,t=new WeakMap,n=null;function s(d,f=!1){return d==null?null:f?o(d):r(d)}function r(d){if(d&&d.isTexture){let f=d.mapping;if(f===er||f===pa)if(e.has(d)){let p=e.get(d).texture;return a(p,d.mapping)}else{let p=d.image;if(p&&p.height>0){let _=new Aa(p.height);return _.fromEquirectangularTexture(i,d),e.set(d,_),d.addEventListener("dispose",c),a(_.texture,d.mapping)}else return null}}return d}function o(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let f=d.mapping,p=f===er||f===pa,_=f===Qi||f===xs;if(p||_){let m=t.get(d),g=m!==void 0?m.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==g)return n===null&&(n=new fo(i)),m=p?n.fromEquirectangular(d,m):n.fromCubemap(d,m),m.texture.pmremVersion=d.pmremVersion,t.set(d,m),m.texture;if(m!==void 0)return m.texture;{let x=d.image;return p&&x&&x.height>0||_&&x&&l(x)?(n===null&&(n=new fo(i)),m=p?n.fromEquirectangular(d):n.fromCubemap(d),m.texture.pmremVersion=d.pmremVersion,t.set(d,m),d.addEventListener("dispose",u),m.texture):null}}}return d}function a(d,f){return f===er?d.mapping=Qi:f===pa&&(d.mapping=xs),d}function l(d){let f=0,p=6;for(let _=0;_<p;_++)d[_]!==void 0&&f++;return f===p}function c(d){let f=d.target;f.removeEventListener("dispose",c);let p=e.get(f);p!==void 0&&(e.delete(f),p.dispose())}function u(d){let f=d.target;f.removeEventListener("dispose",u);let p=t.get(f);p!==void 0&&(t.delete(f),p.dispose())}function h(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:h}}function T1(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&Kn("WebGLRenderer: "+n+" extension not supported."),s}}}function E1(i,e,t,n){let s={},r=new WeakMap,o=new FinalizationRegistry(p=>delete s[p]);function a(p){l(p.target)}function l(p){p.index!==null&&e.remove(p.index);for(let m in p.attributes)e.remove(p.attributes[m]);p.removeEventListener("dispose",a),delete s[p.id],o.unregister(p);let _=r.get(p);_&&(e.remove(_),r.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,t.memory.geometries--}function c(p,_){return s[_.id]!==void 0||(_.addEventListener("dispose",a),s[_.id]=new WeakRef(_),o.register(_,_.id,_),t.memory.geometries++),_}function u(p){let _=p.attributes;for(let m in _)e.update(_[m],i.ARRAY_BUFFER)}function h(p){let _=p.index,m=p.attributes.position,g=0;if(m===void 0)return;let x=_!==null?_.count:m.count-1,S=m.count>=65535?jr:Kr,M=new S(Math.ceil(x/3)*6,1),E=M.array;if(_!==null){let y=_.array;g=_.version;for(let v=0,I=0;v<x;v+=3){let A=y[v+0],P=y[v+1],B=y[v+2];E[I++]=A,E[I++]=P,E[I++]=P,E[I++]=B,E[I++]=B,E[I++]=A}}else{g=m.version;for(let y=0,v=0;y<x;y+=3){let I=y+0,A=y+1,P=y+2;E[v++]=I,E[v++]=A,E[v++]=A,E[v++]=P,E[v++]=P,E[v++]=I}}M.version=g;let b=r.get(p);b&&e.remove(b),r.set(p,M)}function d(p){let _=r.get(p);if(_){let m=p.index;m!==null&&_.version<m.version&&h(p)}else h(p);return r.get(p)}function f(){for(let p in s){let _=s[p].deref();_!==void 0&&l(_)}}return{get:c,update:u,getWireframeAttribute:d,dispose:f}}function A1(i,e,t){let n;function s(h){n=h}let r,o;function a(h){r=h.type,o=h.bytesPerElement}function l(h,d){i.drawElements(n,d,r,h*o),t.update(d,n,1)}function c(h,d,f){f!==0&&(i.drawElementsInstanced(n,d,r,h*o,f),t.update(d,n,f))}function u(h,d,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,h,0,f);let _=0;for(let m=0;m<f;m++)_+=d[m];t.update(_,n,1)}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=u}function R1(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(t.calls++,o){case i.TRIANGLES:t.triangles+=a*(r/3);break;case i.LINES:t.lines+=a*(r/2);break;case i.LINE_STRIP:t.lines+=a*(r-1);break;case i.LINE_LOOP:t.lines+=a*r;break;case i.POINTS:t.points+=a*r;break;default:Ve("WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function C1(i,e,t){let n=new WeakMap,s=new lt;function r(o,a,l){let c=o.morphTargetInfluences,u=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,h=u!==void 0?u.length:0,d=n.get(a);if(d===void 0||d.count!==h){let I=function(){y.dispose(),n.delete(a),a.removeEventListener("dispose",I)};d!==void 0&&d.texture.dispose();let f=a.morphAttributes.position!==void 0,p=a.morphAttributes.normal!==void 0,_=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],g=a.morphAttributes.normal||[],x=a.morphAttributes.color||[],S=0;f===!0&&(S=1),p===!0&&(S=2),_===!0&&(S=3);let M=a.attributes.position.count*S,E=1;M>e.maxTextureSize&&(E=Math.ceil(M/e.maxTextureSize),M=e.maxTextureSize);let b=new Float32Array(M*E*4*h),y=new qo(b,M,E,h);y.type=dn,y.needsUpdate=!0;let v=S*4;for(let A=0;A<h;A++){let P=m[A],B=g[A],L=x[A],N=M*E*4*A;for(let F=0;F<P.count;F++){let k=F*v;f===!0&&(s.fromBufferAttribute(P,F),b[N+k+0]=s.x,b[N+k+1]=s.y,b[N+k+2]=s.z,b[N+k+3]=0),p===!0&&(s.fromBufferAttribute(B,F),b[N+k+4]=s.x,b[N+k+5]=s.y,b[N+k+6]=s.z,b[N+k+7]=0),_===!0&&(s.fromBufferAttribute(L,F),b[N+k+8]=s.x,b[N+k+9]=s.y,b[N+k+10]=s.z,b[N+k+11]=L.itemSize===4?s.w:1)}}d={count:h,texture:y,size:new ve(M,E)},n.set(a,d),a.addEventListener("dispose",I)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",o.morphTexture,t);else{let f=0;for(let _=0;_<c.length;_++)f+=c[_];let p=a.morphTargetsRelative?1:1-f;l.getUniforms().setValue(i,"morphTargetBaseInfluence",p),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",d.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function I1(i,e,t,n,s){let r=new WeakMap;function o(c){let u=s.render.frame,h=c.geometry,d=e.get(c,h);if(r.get(d)!==u&&(e.update(d),r.set(d,u)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==u&&(t.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,u))),c.isSkinnedMesh){let f=c.skeleton;r.get(f)!==u&&(f.update(),r.set(f,u))}return d}function a(){r=new WeakMap}function l(c){let u=c.target;u.removeEventListener("dispose",l),n.releaseStatesOfObject(u),t.remove(u.instanceMatrix),u.instanceColor!==null&&t.remove(u.instanceColor)}return{update:o,dispose:a}}var P1={[xh]:"LINEAR_TONE_MAPPING",[vh]:"REINHARD_TONE_MAPPING",[bh]:"CINEON_TONE_MAPPING",[Mh]:"ACES_FILMIC_TONE_MAPPING",[Sh]:"AGX_TONE_MAPPING",[wh]:"NEUTRAL_TONE_MAPPING",[fa]:"CUSTOM_TONE_MAPPING"};function L1(i,e,t,n,s,r){let o=new An(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,l=null,c=null,u=new At;u.setAttribute("position",new Nt([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute("uv",new Nt([0,2,0,0,2,0],2));let h=new Ol({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),d=new vt(u,h),f=new Zi(-1,1,1,-1,0,1),p=null,_=null,m=!1,g,x=null,S=[],M=!1,E=performance.now();this.setSize=function(b,y){o.setSize(b,y),a!==null&&a.setSize(b,y),l!==null&&l.setSize(b,y);for(let v=0;v<S.length;v++){let I=S[v];I.setSize&&I.setSize(b,y)}},this.setEffects=function(b){S=b,M=S.length>0&&S[0].isRenderPass===!0;let y=o.width,v=o.height;S.length>0&&a===null&&(a=new An(y,v,{type:mn,depthBuffer:!1,stencilBuffer:!1}),l=new An(y,v,{type:mn,depthBuffer:!1,stencilBuffer:!1}));let I=s===!0&&S.some(A=>A.needsDepthTexture===!0);I!==(o.depthTexture!==null)&&(I===!0&&c===null&&(c=new oi(y,v),r===!0&&(c.format=Ei,c.type=tr)),o.dispose(),o.depthTexture=I?c:null,o.resolveDepthBuffer=I,o.storeMultisampledDepthBuffer=I);for(let A=0;A<S.length;A++){let P=S[A];P.setSize&&P.setSize(y,v),I&&P.needsDepthTexture===!0&&P.setDepthTexture&&P.setDepthTexture(c)}},this.begin=function(b,y){if(m||b.toneMapping===Ti&&S.length===0)return!1;if(x=y,y!==null){let v=y.width,I=y.height;(o.width!==v||o.height!==I)&&this.setSize(v,I)}return M===!1&&b.setRenderTarget(o),g=b.toneMapping,b.toneMapping=Ti,!0},this.hasRenderPass=function(){return M},this.end=function(b){b.toneMapping=g,m=!0;let y=performance.now(),v=(y-E)/1e3;E=y;let I=o,A=a;for(let P=0;P<S.length;P++){let B=S[P];B.enabled!==!1&&(B.render(b,A,I,v),B.needsSwap!==!1&&(I=A,A=A===a?l:a))}if(p!==b.outputColorSpace||_!==b.toneMapping){p=b.outputColorSpace,_=b.toneMapping,h.defines={},Qe.getTransfer(p)===ht&&(h.defines.SRGB_TRANSFER="");let P=P1[_];P&&(h.defines[P]=""),h.needsUpdate=!0}h.uniforms.tDiffuse.value=I.texture,b.setRenderTarget(x),b.render(d,f),x=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),u.dispose(),h.dispose()}}var Ep=new rn,Ap=new oi(1,1),Rp=new ta(1),Cp=new qo,Ip=new Ll,Pp=new ea,rp=[],op=[],ap=new Float32Array(16),lp=new Float32Array(9),cp=new Float32Array(4);function mo(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=rp[s];if(r===void 0&&(r=new Float32Array(s),rp[s]=r),e!==0){n.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,i[o].toArray(r,a)}return r}function an(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function ln(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Hc(i,e){let t=op[e];t===void 0&&(t=new Int32Array(e),op[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function N1(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function U1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(an(t,e))return;i.uniform2fv(this.addr,e),ln(t,e)}}function D1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(an(t,e))return;i.uniform3fv(this.addr,e),ln(t,e)}}function O1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(an(t,e))return;i.uniform4fv(this.addr,e),ln(t,e)}}function B1(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(an(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),ln(t,e)}else{if(an(t,n))return;cp.set(n),i.uniformMatrix2fv(this.addr,!1,cp),ln(t,n)}}function F1(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(an(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),ln(t,e)}else{if(an(t,n))return;lp.set(n),i.uniformMatrix3fv(this.addr,!1,lp),ln(t,n)}}function k1(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(an(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),ln(t,e)}else{if(an(t,n))return;ap.set(n),i.uniformMatrix4fv(this.addr,!1,ap),ln(t,n)}}function z1(i,e){let t=this.cache;e=Number(e),t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function H1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(an(t,e))return;i.uniform2iv(this.addr,e),ln(t,e)}}function V1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(an(t,e))return;i.uniform3iv(this.addr,e),ln(t,e)}}function G1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(an(t,e))return;i.uniform4iv(this.addr,e),ln(t,e)}}function W1(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function X1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(an(t,e))return;i.uniform2uiv(this.addr,e),ln(t,e)}}function q1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(an(t,e))return;i.uniform3uiv(this.addr,e),ln(t,e)}}function Y1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(an(t,e))return;i.uniform4uiv(this.addr,e),ln(t,e)}}function Vc(i){return i.version===0&&(i.compareFunction=Dh,i.needsUpdate=!0),i}function K1(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=Vc(Ap):r=Ep,t.setTexture2D(e||r,s)}function j1(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Ip,s)}function $1(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=Vc(Rp):r=Pp,t.setTextureCube(e||r,s)}function Z1(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Cp,s)}function J1(i){switch(i){case 5126:return N1;case 35664:return U1;case 35665:return D1;case 35666:return O1;case 35674:return B1;case 35675:return F1;case 35676:return k1;case 5124:case 35670:return z1;case 35667:case 35671:return H1;case 35668:case 35672:return V1;case 35669:case 35673:return G1;case 5125:return W1;case 36294:return X1;case 36295:return q1;case 36296:return Y1;case 35678:case 36198:case 36298:case 36306:case 35682:return K1;case 35679:case 36299:case 36307:return j1;case 35680:case 36300:case 36308:case 36293:return $1;case 36289:case 36303:case 36311:case 36292:return Z1}}function Q1(i,e){i.uniform1fv(this.addr,e)}function ev(i,e){let t=mo(e,this.size,2);i.uniform2fv(this.addr,t)}function tv(i,e){let t=mo(e,this.size,3);i.uniform3fv(this.addr,t)}function nv(i,e){let t=mo(e,this.size,4);i.uniform4fv(this.addr,t)}function iv(i,e){let t=mo(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function sv(i,e){let t=mo(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function rv(i,e){let t=mo(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function ov(i,e){i.uniform1iv(this.addr,e)}function av(i,e){i.uniform2iv(this.addr,e)}function lv(i,e){i.uniform3iv(this.addr,e)}function cv(i,e){i.uniform4iv(this.addr,e)}function uv(i,e){i.uniform1uiv(this.addr,e)}function hv(i,e){i.uniform2uiv(this.addr,e)}function dv(i,e){i.uniform3uiv(this.addr,e)}function fv(i,e){i.uniform4uiv(this.addr,e)}function pv(i,e,t){let n=this.cache,s=e.length,r=Hc(t,s);an(n,r)||(i.uniform1iv(this.addr,r),ln(n,r));let o;this.type===i.SAMPLER_2D_SHADOW?o=Vc(Ap):o=Ep;for(let a=0;a!==s;++a)t.setTexture2D(e[a]||o,r[a])}function mv(i,e,t){let n=this.cache,s=e.length,r=Hc(t,s);an(n,r)||(i.uniform1iv(this.addr,r),ln(n,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||Ip,r[o])}function gv(i,e,t){let n=this.cache,s=e.length,r=Hc(t,s);an(n,r)||(i.uniform1iv(this.addr,r),ln(n,r));let o;this.type===i.SAMPLER_CUBE_SHADOW?o=Vc(Rp):o=Pp;for(let a=0;a!==s;++a)t.setTextureCube(e[a]||o,r[a])}function _v(i,e,t){let n=this.cache,s=e.length,r=Hc(t,s);an(n,r)||(i.uniform1iv(this.addr,r),ln(n,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||Cp,r[o])}function yv(i){switch(i){case 5126:return Q1;case 35664:return ev;case 35665:return tv;case 35666:return nv;case 35674:return iv;case 35675:return sv;case 35676:return rv;case 5124:case 35670:return ov;case 35667:case 35671:return av;case 35668:case 35672:return lv;case 35669:case 35673:return cv;case 5125:return uv;case 36294:return hv;case 36295:return dv;case 36296:return fv;case 35678:case 36198:case 36298:case 36306:case 35682:return pv;case 35679:case 36299:case 36307:return mv;case 35680:case 36300:case 36308:case 36293:return gv;case 36289:case 36303:case 36311:case 36292:return _v}}var Qh=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=J1(t.type)}},ed=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=yv(t.type)}},td=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(e,t[a.id],n)}}},$h=/(\w+)(\])?(\[|\.)?/g;function up(i,e){i.seq.push(e),i.map[e.id]=e}function xv(i,e,t){let n=i.name,s=n.length;for($h.lastIndex=0;;){let r=$h.exec(n),o=$h.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){up(t,c===void 0?new Qh(a,i,e):new ed(a,i,e));break}else{let h=t.map[a];h===void 0&&(h=new td(a),up(t,h)),t=h}}}var ho=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let o=0;o<n;++o){let a=e.getActiveUniform(t,o),l=e.getUniformLocation(t,a.name);xv(a,l,this)}let s=[],r=[];for(let o of this.seq)o.type===e.SAMPLER_2D_SHADOW||o.type===e.SAMPLER_CUBE_SHADOW||o.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,o=t.length;r!==o;++r){let a=t[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(e,l.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let o=e[s];o.id in t&&n.push(o)}return n}};function hp(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var vv=37297,bv=0;function Mv(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return n.join(`
`)}var dp=new Ke;function Sv(i){Qe._getMatrix(dp,Qe.workingColorSpace,i);let e=`mat3( ${dp.elements.map(t=>t.toFixed(4))} )`;switch(Qe.getTransfer(i)){case Wo:return[e,"LinearTransferOETF"];case ht:return[e,"sRGBTransferOETF"];default:return Ne("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function fp(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return t.toUpperCase()+`

`+r+`

`+Mv(i.getShaderSource(e),a)}else return r}function wv(i,e){let t=Sv(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var Tv={[xh]:"Linear",[vh]:"Reinhard",[bh]:"Cineon",[Mh]:"ACESFilmic",[Sh]:"AgX",[wh]:"Neutral",[fa]:"Custom"};function Ev(i,e){let t=Tv[e];return t===void 0?(Ne("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Bc=new D;function Av(){Qe.getLuminanceCoefficients(Bc);let i=Bc.x.toFixed(4),e=Bc.y.toFixed(4),t=Bc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Rv(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ea).join(`
`)}function Cv(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function Iv(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:i.getAttribLocation(e,o),locationSize:a}}return t}function Ea(i){return i!==""}function pp(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function mp(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var Pv=/^[ \t]*#include +<([\w\d./]+)>/gm;function nd(i){return i.replace(Pv,Lv)}function Lv(i,e){let t=We[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return nd(t)}var Nv=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function gp(i){return i.replace(Nv,Uv)}function Uv(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function _p(i){let e=`precision ${i.precision} float;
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
#define LOW_PRECISION`),e}var Dv={[Zs]:"SHADOWMAP_TYPE_PCF",[oo]:"SHADOWMAP_TYPE_VSM"};function Ov(i){return Dv[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var Bv={[xs]:"ENVMAP_MODE_REFRACTION"};function Fv(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":Bv[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var kv={[Kl]:"ENVMAP_BLENDING_MULTIPLY",[L0]:"ENVMAP_BLENDING_MIX",[N0]:"ENVMAP_BLENDING_ADD"};function zv(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":kv[i.combine]||"ENVMAP_BLENDING_NONE"}function Hv(i,e,t,n){let s=i.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,l=Ov(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",u=Fv(t),h=zv(t),d=Rv(t),f=Cv(r),p=s.createProgram(),_,m,g=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(_=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(Ea).join(`
`),_.length>0&&(_+=`
`),m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(Ea).join(`
`),m.length>0&&(m+=`
`)):(_=[_p(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ea).join(`
`),m=[_p(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+u:"",t.envMap?"#define "+h:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==Ti?"#define TONE_MAPPING":"",t.toneMapping!==Ti?We.tonemapping_pars_fragment:"",t.toneMapping!==Ti?Ev("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",We.colorspace_pars_fragment,wv("linearToOutputTexel",t.outputColorSpace),Av(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Ea).join(`
`)),o=nd(o),o=pp(o,t),o=mp(o,t),a=nd(a),a=pp(a,t),a=mp(a,t),o=gp(o),a=gp(a),t.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,_=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+_,m=["#define varying in",t.glslVersion===Bh?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Bh?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let x=g+_+o,S=g+m+a,M=hp(s,s.VERTEX_SHADER,x),E=hp(s,s.FRAGMENT_SHADER,S);s.attachShader(p,M),s.attachShader(p,E),t.index0AttributeName!==void 0?s.bindAttribLocation(p,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function b(A){if(i.debug.checkShaderErrors){let P=s.getProgramInfoLog(p)||"",B=s.getShaderInfoLog(M)||"",L=s.getShaderInfoLog(E)||"",N=P.trim(),F=B.trim(),k=L.trim(),H=!0,X=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(H=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,p,M,E);else{let V=fp(s,M,"vertex"),j=fp(s,E,"fragment");Ve("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Material Name: `+A.name+`
Material Type: `+A.type+`

Program Info Log: `+N+`
`+V+`
`+j)}else N!==""?Ne("WebGLProgram: Program Info Log:",N):(F===""||k==="")&&(X=!1);X&&(A.diagnostics={runnable:H,programLog:N,vertexShader:{log:F,prefix:_},fragmentShader:{log:k,prefix:m}})}s.deleteShader(M),s.deleteShader(E),y=new ho(s,p),v=Iv(s,p)}let y;this.getUniforms=function(){return y===void 0&&b(this),y};let v;this.getAttributes=function(){return v===void 0&&b(this),v};let I=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return I===!1&&(I=s.getProgramParameter(p,vv)),I},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=bv++,this.cacheKey=e,this.usedTimes=1,this.program=p,this.vertexShader=M,this.fragmentShader=E,this}var Vv=0,id=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new sd(e),t.set(e,n)),n}},sd=class{constructor(e){this.id=Vv++,this.code=e,this.usedTimes=0}};function Gv(i){return i===vs||i===va||i===ba}function Wv(i,e,t,n,s,r){let o=new Yo,a=new id,l=new Set,c=[],u=new Map,h=n.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(y){return l.add(y),y===0?"uv":`uv${y}`}function p(y,v,I,A,P,B){let L=A.fog,N=P.geometry,F=y.isMeshStandardMaterial||y.isMeshLambertMaterial||y.isMeshPhongMaterial?A.environment:null,k=y.isMeshStandardMaterial||y.isMeshLambertMaterial&&!y.envMap||y.isMeshPhongMaterial&&!y.envMap,H=e.get(y.envMap||F,k),X=d[y.type],V=n.precision;y.precision!==null&&(V=n.getMaxPrecision(y.precision),V!==y.precision&&Ne("WebGLProgram.getParameters:",y.precision,"not supported, using",V,"instead."));let j=N.morphAttributes.position||N.morphAttributes.normal||N.morphAttributes.color,$=j!==void 0?j.length:0,ie=0;N.morphAttributes.position!==void 0&&(ie=1),N.morphAttributes.normal!==void 0&&(ie=2),N.morphAttributes.color!==void 0&&(ie=3);let me,Y,oe,Ee;if(X){let ge=Ci[X];me=ge.vertexShader,Y=ge.fragmentShader}else{me=y.vertexShader,Y=y.fragmentShader;let ge=a.getVertexShaderStage(y),Ge=a.getFragmentShaderStage(y);a.update(y,ge,Ge),oe=ge.id,Ee=Ge.id}let Ue=i.getRenderTarget(),xe=i.state.buffers.depth.getReversed(),Xe=P.isInstancedMesh===!0,St=P.isBatchedMesh===!0,De=!!y.map,st=!!y.matcap,_t=!!H,Fe=_t&&H.isPMREMTexture===!0,wt=!!y.aoMap,It=!!y.lightMap,gn=!!y.bumpMap&&y.wireframe===!1,yt=!!y.normalMap,wn=!!y.displacementMap,Ut=!!y.emissiveMap,Ht=!!y.metalnessMap,jt=!!y.roughnessMap,$t=y.anisotropy>0,C=y.clearcoat>0,Dt=y.diffuseRoughness>0,mt=y.dispersion>0,nt=y.retroreflectivity>0,ue=y.iridescence>0,dt=y.sheen>0,ze=y.transmission>0,ke=$t&&!!y.anisotropyMap,R=C&&!!y.clearcoatMap,w=C&&!!y.clearcoatNormalMap,G=C&&!!y.clearcoatRoughnessMap,re=Dt&&!!y.diffuseRoughnessMap,ne=ue&&!!y.iridescenceMap,le=ue&&!!y.iridescenceThicknessMap,he=dt&&!!y.sheenColorMap,Q=dt&&!!y.sheenRoughnessMap,ee=!!y.specularMap,ce=!!y.specularColorMap,we=!!y.specularIntensityMap,U=ze&&!!y.transmissionMap,Z=ze&&!!y.thicknessMap,se=!!y.gradientMap,ae=!!y.alphaMap,de=y.alphaTest>0,_e=!!y.alphaHash,He=!!y.extensions,te=Ti;y.toneMapped&&(Ue===null||Ue.isXRRenderTarget===!0)&&(te=i.toneMapping);let qe=Fe?H.isCompressedCubeTexture?H.image[0].mipmaps:H.mipmaps:null,Ae={shaderID:X,shaderType:y.type,shaderName:y.name,vertexShader:me,fragmentShader:Y,defines:y.defines,customVertexShaderID:oe,customFragmentShaderID:Ee,isRawShaderMaterial:y.isRawShaderMaterial===!0,glslVersion:y.glslVersion,precision:V,batching:St,batchingColor:St&&P._colorsTexture!==null,instancing:Xe,instancingColor:Xe&&P.instanceColor!==null,instancingMorph:Xe&&P.morphTexture!==null,outputColorSpace:Ue===null?i.outputColorSpace:Ue.isXRRenderTarget===!0?Ue.texture.colorSpace:Qe.workingColorSpace,alphaToCoverage:!!y.alphaToCoverage,map:De,matcap:st,envMap:_t,envMapMode:_t&&H.mapping,envMapPMREM:Fe,envMapMaxLod:Fe?qe.length-1:null,envMapSize:Fe?qe[0].width:null,aoMap:wt,lightMap:It,bumpMap:gn,normalMap:yt,displacementMap:wn,emissiveMap:Ut,normalMapObjectSpace:yt&&y.normalMapType===z0,normalMapTangentSpace:yt&&y.normalMapType===Sa,packedNormalMap:yt&&y.normalMapType===Sa&&Gv(y.normalMap.format),metalnessMap:Ht,roughnessMap:jt,anisotropy:$t,anisotropyMap:ke,clearcoat:C,clearcoatMap:R,clearcoatNormalMap:w,clearcoatRoughnessMap:G,diffuseRoughness:Dt,diffuseRoughnessMap:re,dispersion:mt,retroreflection:nt,iridescence:ue,iridescenceMap:ne,iridescenceThicknessMap:le,sheen:dt,sheenColorMap:he,sheenRoughnessMap:Q,specularMap:ee,specularColorMap:ce,specularIntensityMap:we,transmission:ze,transmissionMap:U,thicknessMap:Z,gradientMap:se,opaque:y.transparent===!1&&y.blending===ao&&y.alphaToCoverage===!1,alphaMap:ae,alphaTest:de,alphaHash:_e,combine:y.combine,mapUv:De&&f(y.map.channel),aoMapUv:wt&&f(y.aoMap.channel),lightMapUv:It&&f(y.lightMap.channel),bumpMapUv:gn&&f(y.bumpMap.channel),normalMapUv:yt&&f(y.normalMap.channel),displacementMapUv:wn&&f(y.displacementMap.channel),emissiveMapUv:Ut&&f(y.emissiveMap.channel),metalnessMapUv:Ht&&f(y.metalnessMap.channel),roughnessMapUv:jt&&f(y.roughnessMap.channel),anisotropyMapUv:ke&&f(y.anisotropyMap.channel),clearcoatMapUv:R&&f(y.clearcoatMap.channel),clearcoatNormalMapUv:w&&f(y.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:G&&f(y.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:re&&f(y.diffuseRoughnessMap.channel),iridescenceMapUv:ne&&f(y.iridescenceMap.channel),iridescenceThicknessMapUv:le&&f(y.iridescenceThicknessMap.channel),sheenColorMapUv:he&&f(y.sheenColorMap.channel),sheenRoughnessMapUv:Q&&f(y.sheenRoughnessMap.channel),specularMapUv:ee&&f(y.specularMap.channel),specularColorMapUv:ce&&f(y.specularColorMap.channel),specularIntensityMapUv:we&&f(y.specularIntensityMap.channel),transmissionMapUv:U&&f(y.transmissionMap.channel),thicknessMapUv:Z&&f(y.thicknessMap.channel),alphaMapUv:ae&&f(y.alphaMap.channel),vertexTangents:!!N.attributes.tangent&&(yt||$t),vertexNormals:!!N.attributes.normal,vertexColors:y.vertexColors,vertexAlphas:y.vertexColors===!0&&!!N.attributes.color&&N.attributes.color.itemSize===4,pointsUvs:P.isPoints===!0&&!!N.attributes.uv&&(De||ae),fog:!!L,useFog:y.fog===!0,fogExp2:!!L&&L.isFogExp2,flatShading:y.wireframe===!1&&(y.flatShading===!0||N.attributes.normal===void 0&&yt===!1&&(y.isMeshLambertMaterial||y.isMeshPhongMaterial||y.isMeshStandardMaterial||y.isMeshPhysicalMaterial)),sizeAttenuation:y.sizeAttenuation===!0,logarithmicDepthBuffer:h,reversedDepthBuffer:xe,skinning:P.isSkinnedMesh===!0,hasPositionAttribute:N.attributes.position!==void 0,morphTargets:N.morphAttributes.position!==void 0,morphNormals:N.morphAttributes.normal!==void 0,morphColors:N.morphAttributes.color!==void 0,morphTargetsCount:$,morphTextureStride:ie,numSunLights:v.sun.length,numDirLights:v.directional.length,numPointLights:v.point.length,numSpotLights:v.spot.length,numSpotLightMaps:v.spotLightMap.length,numRectAreaLights:v.rectArea.length,numHemiLights:v.hemi.length,numSunLightShadows:v.sunShadowMap.length,numDirLightShadows:v.directionalShadowMap.length,numPointLightShadows:v.pointShadowMap.length,numSpotLightShadows:v.spotShadowMap.length,numSpotLightShadowsWithMaps:v.numSpotLightShadowsWithMaps,numLightProbeGrids:B.filter(ge=>ge.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:y.dithering,shadowMapEnabled:i.shadowMap.enabled&&I.length>0,shadowMapType:i.shadowMap.type,toneMapping:te,decodeVideoTexture:De&&y.map.isVideoTexture===!0&&Qe.getTransfer(y.map.colorSpace)===ht,decodeVideoTextureEmissive:Ut&&y.emissiveMap.isVideoTexture===!0&&Qe.getTransfer(y.emissiveMap.colorSpace)===ht,premultipliedAlpha:y.premultipliedAlpha,doubleSided:y.side===on,flipSided:y.side===In,useDepthPacking:y.depthPacking>=0,depthPacking:y.depthPacking||0,index0AttributeName:y.index0AttributeName,extensionClipCullDistance:He&&y.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(He&&y.extensions.multiDraw===!0||St)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:y.customProgramCacheKey()};return Ae.vertexUv1s=l.has(1),Ae.vertexUv2s=l.has(2),Ae.vertexUv3s=l.has(3),l.clear(),Ae}function _(y){let v=[];if(y.shaderID?v.push(y.shaderID):(v.push(y.customVertexShaderID),v.push(y.customFragmentShaderID)),y.defines!==void 0)for(let I in y.defines)v.push(I),v.push(y.defines[I]);return y.isRawShaderMaterial===!1&&(m(v,y),g(v,y)),v.push(y.customProgramCacheKey),v.join()}function m(y,v){y.push(v.precision),y.push(v.outputColorSpace),y.push(v.envMapMode),y.push(v.envMapPMREM),y.push(v.envMapMaxLod),y.push(v.envMapSize),y.push(v.mapUv),y.push(v.alphaMapUv),y.push(v.lightMapUv),y.push(v.aoMapUv),y.push(v.bumpMapUv),y.push(v.normalMapUv),y.push(v.displacementMapUv),y.push(v.emissiveMapUv),y.push(v.metalnessMapUv),y.push(v.roughnessMapUv),y.push(v.anisotropyMapUv),y.push(v.clearcoatMapUv),y.push(v.clearcoatNormalMapUv),y.push(v.clearcoatRoughnessMapUv),y.push(v.diffuseRoughnessMapUv),y.push(v.iridescenceMapUv),y.push(v.iridescenceThicknessMapUv),y.push(v.sheenColorMapUv),y.push(v.sheenRoughnessMapUv),y.push(v.specularMapUv),y.push(v.specularColorMapUv),y.push(v.specularIntensityMapUv),y.push(v.transmissionMapUv),y.push(v.thicknessMapUv),y.push(v.combine),y.push(v.fogExp2),y.push(v.sizeAttenuation),y.push(v.morphTargetsCount),y.push(v.numSunLights),y.push(v.numDirLights),y.push(v.numPointLights),y.push(v.numSpotLights),y.push(v.numSpotLightMaps),y.push(v.numHemiLights),y.push(v.numRectAreaLights),y.push(v.numSunLightShadows),y.push(v.numDirLightShadows),y.push(v.numPointLightShadows),y.push(v.numSpotLightShadows),y.push(v.numSpotLightShadowsWithMaps),y.push(v.numLightProbeGrids),y.push(v.shadowMapType),y.push(v.toneMapping),y.push(v.numClippingPlanes),y.push(v.numClipIntersection),y.push(v.depthPacking)}function g(y,v){o.disableAll(),v.instancing&&o.enable(0),v.instancingColor&&o.enable(1),v.instancingMorph&&o.enable(2),v.matcap&&o.enable(3),v.envMap&&o.enable(4),v.normalMapObjectSpace&&o.enable(5),v.normalMapTangentSpace&&o.enable(6),v.clearcoat&&o.enable(7),v.iridescence&&o.enable(8),v.alphaTest&&o.enable(9),v.vertexColors&&o.enable(10),v.vertexAlphas&&o.enable(11),v.vertexUv1s&&o.enable(12),v.vertexUv2s&&o.enable(13),v.vertexUv3s&&o.enable(14),v.vertexTangents&&o.enable(15),v.anisotropy&&o.enable(16),v.alphaHash&&o.enable(17),v.batching&&o.enable(18),v.dispersion&&o.enable(19),v.retroreflection&&o.enable(24),v.diffuseRoughness&&o.enable(25),v.batchingColor&&o.enable(20),v.gradientMap&&o.enable(21),v.packedNormalMap&&o.enable(22),v.vertexNormals&&o.enable(23),y.push(o.mask),o.disableAll(),v.fog&&o.enable(0),v.useFog&&o.enable(1),v.flatShading&&o.enable(2),v.logarithmicDepthBuffer&&o.enable(3),v.reversedDepthBuffer&&o.enable(4),v.skinning&&o.enable(5),v.morphTargets&&o.enable(6),v.morphNormals&&o.enable(7),v.morphColors&&o.enable(8),v.premultipliedAlpha&&o.enable(9),v.shadowMapEnabled&&o.enable(10),v.doubleSided&&o.enable(11),v.flipSided&&o.enable(12),v.useDepthPacking&&o.enable(13),v.dithering&&o.enable(14),v.transmission&&o.enable(15),v.sheen&&o.enable(16),v.opaque&&o.enable(17),v.pointsUvs&&o.enable(18),v.decodeVideoTexture&&o.enable(19),v.decodeVideoTextureEmissive&&o.enable(20),v.alphaToCoverage&&o.enable(21),v.numLightProbeGrids>0&&o.enable(22),v.hasPositionAttribute&&o.enable(23),y.push(o.mask)}function x(y){let v=d[y.type],I;if(v){let A=Ci[v];I=Dc.clone(A.uniforms)}else I=y.uniforms;return I}function S(y,v){let I=u.get(v);return I!==void 0?++I.usedTimes:(I=new Hv(i,v,y,s),c.push(I),u.set(v,I)),I}function M(y){if(--y.usedTimes===0){let v=c.indexOf(y);c[v]=c[c.length-1],c.pop(),u.delete(y.cacheKey),y.destroy()}}function E(y){a.remove(y)}function b(){a.dispose()}return{getParameters:p,getProgramCacheKey:_,getUniforms:x,acquireProgram:S,releaseProgram:M,releaseShaderCache:E,programs:c,dispose:b}}function Xv(){let i=new WeakMap;function e(o){return i.has(o)}function t(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,l){i.get(o)[a]=l}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function qv(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function yp(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function xp(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function o(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function a(d,f,p,_,m,g){let x=i[e];return x===void 0?(x={id:d.id,object:d,geometry:f,material:p,materialVariant:o(d),groupOrder:_,renderOrder:d.renderOrder,z:m,group:g},i[e]=x):(x.id=d.id,x.object=d,x.geometry=f,x.material=p,x.materialVariant=o(d),x.groupOrder=_,x.renderOrder=d.renderOrder,x.z=m,x.group=g),e++,x}function l(d,f,p,_,m,g,x){x.reversedDepth===!0&&(m=-m);let S=a(d,f,p,_,m,g);p.transmission>0?n.push(S):p.transparent===!0?s.push(S):t.push(S)}function c(d,f,p,_,m,g){let x=a(d,f,p,_,m,g);p.transmission>0?n.unshift(x):p.transparent===!0?s.unshift(x):t.unshift(x)}function u(d,f){t.length>1&&t.sort(d||qv),n.length>1&&n.sort(f||yp),s.length>1&&s.sort(f||yp)}function h(){for(let d=e,f=i.length;d<f;d++){let p=i[d];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:h,sort:u}}function Yv(){let i=new WeakMap;function e(n,s){let r=i.get(n),o;return r===void 0?(o=new xp,i.set(n,[o])):s>=r.length?(o=new xp,r.push(o)):o=r[s],o}function t(){i=new WeakMap}return{get:e,dispose:t}}function Kv(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new D,color:new Te};break;case"SpotLight":t={position:new D,direction:new D,color:new Te,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new D,color:new Te,distance:0,decay:0};break;case"HemisphereLight":t={direction:new D,skyColor:new Te,groundColor:new Te};break;case"RectAreaLight":t={color:new Te,position:new D,halfWidth:new D,halfHeight:new D};break}return i[e.id]=t,t}}}function jv(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ve};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ve};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ve,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var $v=0;function Zv(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function Jv(i){let e=new Kv,t=jv(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new D,r=new Be,o=new Be;function a(c){let u=0,h=0,d=0,f=0,p=0,_=0,m=0,g=0,x=0,S=0,M=0,E=0,b=0,y=0,v=0,I=0;c.sort(Zv);for(let P=0,B=c.length;P<B;P++){let L=c[P],N=L.color,F=L.intensity,k=L.distance,H=null;if(L.shadow&&L.shadow.map&&(L.shadow.map.texture.format===vs?H=L.shadow.map.texture:H=L.shadow.map.depthTexture||L.shadow.map.texture),L.isAmbientLight)u+=N.r*F,h+=N.g*F,d+=N.b*F;else if(L.isSunLight){let X=e.get(L);if(X.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let V=L.shadow,j=t.get(L);j.shadowIntensity=V.intensity,j.shadowBias=V.bias,j.shadowNormalBias=V.normalBias,j.shadowRadius=V.radius,j.shadowMapSize.copy(V.mapSize).multiply(V.getFrameExtents()),n.sunShadow[p]=j,n.sunShadowMap[p]=H;let $=V.getViewportCount();for(let ie=0;ie<$;ie++)n.sunShadowMatrix[_+ie]=V.getMatrix(ie),n.sunShadowCascade[_+ie]=V._cascadeData[ie];_+=$,p++}n.sun[f]=X,f++}else if(L.isDirectionalLight){let X=e.get(L);if(X.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let V=L.shadow,j=t.get(L);j.shadowIntensity=V.intensity,j.shadowBias=V.bias,j.shadowNormalBias=V.normalBias,j.shadowRadius=V.radius,j.shadowMapSize=V.mapSize,n.directionalShadow[m]=j,n.directionalShadowMap[m]=H,n.directionalShadowMatrix[m]=L.shadow.matrix,E++}n.directional[m]=X,m++}else if(L.isSpotLight){let X=e.get(L);X.position.setFromMatrixPosition(L.matrixWorld),X.color.copy(N).multiplyScalar(F),X.distance=k,X.coneCos=Math.cos(L.angle),X.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),X.decay=L.decay,n.spot[x]=X;let V=L.shadow;if(L.map&&(n.spotLightMap[v]=L.map,v++,V.updateMatrices(L),L.castShadow&&I++),n.spotLightMatrix[x]=V.matrix,L.castShadow){let j=t.get(L);j.shadowIntensity=V.intensity,j.shadowBias=V.bias,j.shadowNormalBias=V.normalBias,j.shadowRadius=V.radius,j.shadowMapSize=V.mapSize,n.spotShadow[x]=j,n.spotShadowMap[x]=H,y++}x++}else if(L.isRectAreaLight){let X=e.get(L);X.color.copy(N).multiplyScalar(F),X.halfWidth.set(L.width*.5,0,0),X.halfHeight.set(0,L.height*.5,0),n.rectArea[S]=X,S++}else if(L.isPointLight){let X=e.get(L);if(X.color.copy(L.color).multiplyScalar(L.intensity),X.distance=L.distance,X.decay=L.decay,L.castShadow){let V=L.shadow,j=t.get(L);j.shadowIntensity=V.intensity,j.shadowBias=V.bias,j.shadowNormalBias=V.normalBias,j.shadowRadius=V.radius,j.shadowMapSize=V.mapSize,j.shadowCameraNear=V.camera.near,j.shadowCameraFar=V.camera.far,n.pointShadow[g]=j,n.pointShadowMap[g]=H,n.pointShadowMatrix[g]=L.shadow.matrix,b++}n.point[g]=X,g++}else if(L.isHemisphereLight){let X=e.get(L);X.skyColor.copy(L.color).multiplyScalar(F),X.groundColor.copy(L.groundColor).multiplyScalar(F),n.hemi[M]=X,M++}}S>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=be.LTC_FLOAT_1,n.rectAreaLTC2=be.LTC_FLOAT_2):(n.rectAreaLTC1=be.LTC_HALF_1,n.rectAreaLTC2=be.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=h,n.ambient[2]=d;let A=n.hash;(A.sunLength!==f||A.directionalLength!==m||A.pointLength!==g||A.spotLength!==x||A.rectAreaLength!==S||A.hemiLength!==M||A.numSunShadows!==p||A.numDirectionalShadows!==E||A.numPointShadows!==b||A.numSpotShadows!==y||A.numSpotMaps!==v)&&(n.sun.length=f,n.directional.length=m,n.spot.length=x,n.rectArea.length=S,n.point.length=g,n.hemi.length=M,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=_,n.sunShadowCascade.length=_,n.directionalShadow.length=E,n.directionalShadowMap.length=E,n.directionalShadowMatrix.length=E,n.pointShadow.length=b,n.pointShadowMap.length=b,n.pointShadowMatrix.length=b,n.spotShadow.length=y,n.spotShadowMap.length=y,n.spotLightMatrix.length=y+v-I,n.spotLightMap.length=v,n.numSpotLightShadowsWithMaps=I,A.sunLength=f,A.directionalLength=m,A.pointLength=g,A.spotLength=x,A.rectAreaLength=S,A.hemiLength=M,A.numSunShadows=p,A.numDirectionalShadows=E,A.numPointShadows=b,A.numSpotShadows=y,A.numSpotMaps=v,n.version=$v++)}function l(c,u){let h=0,d=0,f=0,p=0,_=0,m=0,g=u.matrixWorldInverse;for(let x=0,S=c.length;x<S;x++){let M=c[x];if(M.isSunLight){let E=n.sun[h];E.direction.setFromMatrixPosition(M.matrixWorld),E.direction.transformDirection(g),h++}else if(M.isDirectionalLight){let E=n.directional[d];E.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(g),d++}else if(M.isSpotLight){let E=n.spot[p];E.position.setFromMatrixPosition(M.matrixWorld),E.position.applyMatrix4(g),E.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(g),p++}else if(M.isRectAreaLight){let E=n.rectArea[_];E.position.setFromMatrixPosition(M.matrixWorld),E.position.applyMatrix4(g),o.identity(),r.copy(M.matrixWorld),r.premultiply(g),o.extractRotation(r),E.halfWidth.set(M.width*.5,0,0),E.halfHeight.set(0,M.height*.5,0),E.halfWidth.applyMatrix4(o),E.halfHeight.applyMatrix4(o),_++}else if(M.isPointLight){let E=n.point[f];E.position.setFromMatrixPosition(M.matrixWorld),E.position.applyMatrix4(g),f++}else if(M.isHemisphereLight){let E=n.hemi[m];E.direction.setFromMatrixPosition(M.matrixWorld),E.direction.transformDirection(g),m++}}}return{setup:a,setupView:l,state:n}}function vp(i){let e=new Jv(i),t=[],n=[],s=[];function r(h){u.camera=h,t.length=0,n.length=0,s.length=0}function o(h){h.isLightProbeGrid?s.push(h):t.push(h)}function a(h){n.push(h)}function l(){e.setup(t),s.sort((h,d)=>h.priority-d.priority||h.id-d.id)}function c(h){e.setupView(t,h)}let u={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:u,setupLights:l,setupLightsView:c,pushLight:o,pushShadow:a}}function Qv(i){let e=new WeakMap;function t(s,r=0){let o=e.get(s),a;return o===void 0?(a=new vp(i),e.set(s,[a])):r>=o.length?(a=new vp(i),o.push(a)):a=o[r],a}function n(){e=new WeakMap}return{get:t,dispose:n}}var eb=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,tb=`uniform sampler2D shadow_pass;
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
}`,nb=[new D(1,0,0),new D(-1,0,0),new D(0,1,0),new D(0,-1,0),new D(0,0,1),new D(0,0,-1)],ib=[new D(0,-1,0),new D(0,-1,0),new D(0,0,1),new D(0,0,-1),new D(0,-1,0),new D(0,-1,0)],bp=new Be,Ta=new D,Zh=new D;function sb(i,e,t){let n=new Mi,s=new ve,r=new ve,o=new lt,a=new Bl,l=new Fl,c={},u=t.maxTextureSize,h={[wi]:In,[In]:wi,[on]:on},d=new Hn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ve},radius:{value:4}},vertexShader:eb,fragmentShader:tb}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let p=new At;p.setAttribute("position",new at(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let _=new vt(p,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Zs;let g=this.type;this.render=function(b,y,v){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||b.length===0)return;this.type===f0&&(Ne("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Zs);let I=i.getRenderTarget(),A=i.getActiveCubeFace(),P=i.getActiveMipmapLevel(),B=i.state;B.setBlending(Js),B.buffers.depth.getReversed()===!0?B.buffers.color.setClear(0,0,0,0):B.buffers.color.setClear(1,1,1,1),B.buffers.depth.setTest(!0),B.setScissorTest(!1);let L=g!==this.type;L&&y.traverse(function(N){N.material&&(Array.isArray(N.material)?N.material.forEach(F=>F.needsUpdate=!0):N.material.needsUpdate=!0)});for(let N=0,F=b.length;N<F;N++){let k=b[N],H=k.shadow;if(H===void 0){Ne("WebGLShadowMap:",k,"has no shadow.");continue}if(H.autoUpdate===!1&&H.needsUpdate===!1)continue;s.copy(H.mapSize);let X=H.getFrameExtents();s.multiply(X),r.copy(H.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/X.x),s.x=r.x*X.x,H.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/X.y),s.y=r.y*X.y,H.mapSize.y=r.y));let V=i.state.buffers.depth.getReversed();if(H.camera._reversedDepth=V,H.map===null||L===!0){if(H.map!==null&&(H.map.depthTexture!==null&&(H.map.depthTexture.dispose(),H.map.depthTexture=null),H.map.dispose()),this.type===oo){if(k.isPointLight){Ne("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}H.map=new An(s.x,s.y,{format:vs,type:mn,minFilter:Lt,magFilter:Lt,generateMipmaps:!1}),H.map.texture.name=k.name+".shadowMap",H.map.depthTexture=new oi(s.x,s.y,dn),H.map.depthTexture.name=k.name+".shadowMapDepth",H.map.depthTexture.format=vi,H.map.depthTexture.compareFunction=null,H.map.depthTexture.minFilter=Et,H.map.depthTexture.magFilter=Et}else k.isPointLight?(H.map=new Aa(s.x),H.map.depthTexture=new ta(s.x,ci)):(H.map=new An(s.x,s.y),H.map.depthTexture=new oi(s.x,s.y,ci)),H.map.depthTexture.name=k.name+".shadowMap",H.map.depthTexture.format=vi,this.type===Zs?(H.map.depthTexture.compareFunction=V?Uh:Nh,H.map.depthTexture.minFilter=Lt,H.map.depthTexture.magFilter=Lt):(H.map.depthTexture.compareFunction=null,H.map.depthTexture.minFilter=Et,H.map.depthTexture.magFilter=Et);H.camera.updateProjectionMatrix()}H.map.isWebGLCubeRenderTarget!==!0&&(H.map.width!==s.x||H.map.height!==s.y)&&H.map.setSize(s.x,s.y);let j=H.map.isWebGLCubeRenderTarget?6:H.getViewportCount();k.isPointLight!==!0&&H.updateMatrices(k,v);let $=(H.camera.layers.mask&4294967294)!==0?H.camera.layers:v.layers;for(let ie=0;ie<j;ie++){let me=H.getCamera(ie);if(k.isPointLight){let Y=H.camera,oe=H.matrix,Ee=k.distance||Y.far;Ee!==Y.far&&(Y.far=Ee,Y.updateProjectionMatrix()),Ta.setFromMatrixPosition(k.matrixWorld),Y.position.copy(Ta),Zh.copy(Y.position),Zh.add(nb[ie]),Y.up.copy(ib[ie]),Y.lookAt(Zh),Y.updateMatrixWorld(),oe.makeTranslation(-Ta.x,-Ta.y,-Ta.z),bp.multiplyMatrices(Y.projectionMatrix,Y.matrixWorldInverse),H._frustum.setFromProjectionMatrix(bp,Y.coordinateSystem,Y.reversedDepth)}if(H.map.isWebGLCubeRenderTarget)i.setRenderTarget(H.map,ie),i.clear();else{ie===0&&(i.setRenderTarget(H.map),i.clear());let Y=H.getViewport(ie);o.set(r.x*Y.x,r.y*Y.y,r.x*Y.z,r.y*Y.w),B.viewport(o)}n=H.getFrustum(ie),M(y,v,me,k,$,this.type)}H.isPointLightShadow!==!0&&this.type===oo&&x(H,v),H.needsUpdate=!1}g=this.type,m.needsUpdate=!1,i.setRenderTarget(I,A,P)};function x(b,y){let v=e.update(_);d.defines.VSM_SAMPLES!==b.blurSamples&&(d.defines.VSM_SAMPLES=b.blurSamples,f.defines.VSM_SAMPLES=b.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),b.mapPass===null?b.mapPass=new An(s.x,s.y,{format:vs,type:mn}):(b.mapPass.width!==b.map.width||b.mapPass.height!==b.map.height)&&b.mapPass.setSize(b.map.width,b.map.height),d.uniforms.shadow_pass.value=b.map.depthTexture,d.uniforms.resolution.value.set(b.map.width,b.map.height),d.uniforms.radius.value=b.radius,i.setRenderTarget(b.mapPass),i.clear(),i.renderBufferDirect(y,null,v,d,_,null),f.uniforms.shadow_pass.value=b.mapPass.texture,f.uniforms.resolution.value.set(b.map.width,b.map.height),f.uniforms.radius.value=b.radius,i.setRenderTarget(b.map),i.clear(),i.renderBufferDirect(y,null,v,f,_,null)}function S(b,y,v,I){let A=null,P=v.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(P!==void 0)A=P;else if(A=v.isPointLight===!0?l:a,i.localClippingEnabled&&y.clipShadows===!0&&Array.isArray(y.clippingPlanes)&&y.clippingPlanes.length!==0||y.displacementMap&&y.displacementScale!==0||y.alphaMap&&y.alphaTest>0||y.map&&y.alphaTest>0||y.alphaToCoverage===!0){let B=A.uuid,L=y.uuid,N=c[B];N===void 0&&(N={},c[B]=N);let F=N[L];F===void 0&&(F=A.clone(),N[L]=F,y.addEventListener("dispose",E)),A=F}if(A.visible=y.visible,A.wireframe=y.wireframe,I===oo?A.side=y.shadowSide!==null?y.shadowSide:y.side:A.side=y.shadowSide!==null?y.shadowSide:h[y.side],A.alphaMap=y.alphaMap,A.alphaTest=y.alphaToCoverage===!0?.5:y.alphaTest,A.map=y.map,A.clipShadows=y.clipShadows,A.clippingPlanes=y.clippingPlanes,A.clipIntersection=y.clipIntersection,A.displacementMap=y.displacementMap,A.displacementScale=y.displacementScale,A.displacementBias=y.displacementBias,A.wireframeLinewidth=y.wireframeLinewidth,A.linewidth=y.linewidth,v.isPointLight===!0&&A.isMeshDistanceMaterial===!0){let B=i.properties.get(A);B.light=v}return A}function M(b,y,v,I,A,P){if(b.visible===!1)return;if(b.layers.test(A)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&P===oo)&&(!b.frustumCulled||b.intersectsFrustum(n))){b.modelViewMatrix.multiplyMatrices(v.matrixWorldInverse,b.matrixWorld);let N=e.update(b),F=b.material;if(Array.isArray(F)){let k=N.groups;for(let H=0,X=k.length;H<X;H++){let V=k[H],j=F[V.materialIndex];if(j&&j.visible){let $=S(b,j,I,P);b.onBeforeShadow(i,b,y,v,N,$,V),i.renderBufferDirect(v,null,N,$,b,V),b.onAfterShadow(i,b,y,v,N,$,V)}}}else if(F.visible){let k=S(b,F,I,P);b.onBeforeShadow(i,b,y,v,N,k,null),i.renderBufferDirect(v,null,N,k,b,null),b.onAfterShadow(i,b,y,v,N,k,null)}}let L=b.children;for(let N=0,F=L.length;N<F;N++)M(L[N],y,v,I,A,P)}function E(b){b.target.removeEventListener("dispose",E);for(let v in c){let I=c[v],A=b.target.uuid;A in I&&(I[A].dispose(),delete I[A])}}}function rb(i,e){function t(){let U=!1,Z=new lt,se=null,ae=new lt(0,0,0,0);return{setMask:function(de){se!==de&&!U&&(i.colorMask(de,de,de,de),se=de)},setLocked:function(de){U=de},setClear:function(de,_e,He,te,qe){qe===!0&&(de*=te,_e*=te,He*=te),Z.set(de,_e,He,te),ae.equals(Z)===!1&&(i.clearColor(de,_e,He,te),ae.copy(Z))},reset:function(){U=!1,se=null,ae.set(-1,0,0,0)}}}function n(){let U=!1,Z=!1,se=null,ae=null,de=null;return{setReversed:function(_e){if(Z!==_e){let He=e.get("EXT_clip_control");_e?He.clipControlEXT(He.LOWER_LEFT_EXT,He.ZERO_TO_ONE_EXT):He.clipControlEXT(He.LOWER_LEFT_EXT,He.NEGATIVE_ONE_TO_ONE_EXT),Z=_e;let te=de;de=null,this.setClear(te)}},getReversed:function(){return Z},setTest:function(_e){_e?xe(i.DEPTH_TEST):Xe(i.DEPTH_TEST)},setMask:function(_e){se!==_e&&!U&&(i.depthMask(_e),se=_e)},setFunc:function(_e){if(Z&&(_e=$0[_e]),ae!==_e){switch(_e){case Sl:i.depthFunc(i.NEVER);break;case wl:i.depthFunc(i.ALWAYS);break;case Tl:i.depthFunc(i.LESS);break;case zr:i.depthFunc(i.LEQUAL);break;case El:i.depthFunc(i.EQUAL);break;case Al:i.depthFunc(i.GEQUAL);break;case Rl:i.depthFunc(i.GREATER);break;case Cl:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}ae=_e}},setLocked:function(_e){U=_e},setClear:function(_e){de!==_e&&(de=_e,Z&&(_e=1-_e),i.clearDepth(_e))},reset:function(){U=!1,se=null,ae=null,de=null,Z=!1}}}function s(){let U=!1,Z=null,se=null,ae=null,de=null,_e=null,He=null,te=null,qe=null;return{setTest:function(Ae){U||(Ae?xe(i.STENCIL_TEST):Xe(i.STENCIL_TEST))},setMask:function(Ae){Z!==Ae&&!U&&(i.stencilMask(Ae),Z=Ae)},setFunc:function(Ae,ge,Ge){(se!==Ae||ae!==ge||de!==Ge)&&(i.stencilFunc(Ae,ge,Ge),se=Ae,ae=ge,de=Ge)},setOp:function(Ae,ge,Ge){(_e!==Ae||He!==ge||te!==Ge)&&(i.stencilOp(Ae,ge,Ge),_e=Ae,He=ge,te=Ge)},setLocked:function(Ae){U=Ae},setClear:function(Ae){qe!==Ae&&(i.clearStencil(Ae),qe=Ae)},reset:function(){U=!1,Z=null,se=null,ae=null,de=null,_e=null,He=null,te=null,qe=null}}}let r=new t,o=new n,a=new s,l={},c=new WeakMap,u={},h={},d={},f=new WeakMap,p=[],_=null,m=!1,g=null,x=null,S=null,M=null,E=null,b=null,y=null,v=new Te(0,0,0),I=0,A=!1,P=null,B=null,L=null,N=null,F=null,k=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),H=!1,X=0,V=i.getParameter(i.VERSION);V.indexOf("WebGL")!==-1?(X=parseFloat(/^WebGL (\d)/.exec(V)[1]),H=X>=1):V.indexOf("OpenGL ES")!==-1&&(X=parseFloat(/^OpenGL ES (\d)/.exec(V)[1]),H=X>=2);let j=null,$={},ie=i.getParameter(i.SCISSOR_BOX),me=i.getParameter(i.VIEWPORT),Y=new lt().fromArray(ie),oe=new lt().fromArray(me);function Ee(U,Z,se,ae){let de=new Uint8Array(4),_e=i.createTexture();i.bindTexture(U,_e),i.texParameteri(U,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(U,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let He=0;He<se;He++)U===i.TEXTURE_3D||U===i.TEXTURE_2D_ARRAY?i.texImage3D(Z,0,i.RGBA,1,1,ae,0,i.RGBA,i.UNSIGNED_BYTE,de):i.texImage2D(Z+He,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,de);return _e}let Ue={};Ue[i.TEXTURE_2D]=Ee(i.TEXTURE_2D,i.TEXTURE_2D,1),Ue[i.TEXTURE_CUBE_MAP]=Ee(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ue[i.TEXTURE_2D_ARRAY]=Ee(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Ue[i.TEXTURE_3D]=Ee(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),xe(i.DEPTH_TEST),o.setFunc(zr),yt(!1),wn(ph),xe(i.CULL_FACE),It(Js);function xe(U){u[U]!==!0&&(i.enable(U),u[U]=!0)}function Xe(U){u[U]!==!1&&(i.disable(U),u[U]=!1)}function St(U,Z){return U===i.FRAMEBUFFER?d[i.DRAW_FRAMEBUFFER]===Z&&d[i.READ_FRAMEBUFFER]===Z?!1:(i.bindFramebuffer(i.FRAMEBUFFER,Z),d[i.DRAW_FRAMEBUFFER]=Z,d[i.READ_FRAMEBUFFER]=Z,!0):d[U]===Z?!1:(i.bindFramebuffer(U,Z),d[U]=Z,!0)}function De(U){return U===i.FRAMEBUFFER&&(U=i.DRAW_FRAMEBUFFER),d[U]||null}function st(U,Z){let se=p,ae=!1;if(U){se=f.get(Z),se===void 0&&(se=[],f.set(Z,se));let de=U.textures;if(se.length!==de.length||se[0]!==i.COLOR_ATTACHMENT0){for(let _e=0,He=de.length;_e<He;_e++)se[_e]=i.COLOR_ATTACHMENT0+_e;se.length=de.length,ae=!0}}else se[0]!==i.BACK&&(se[0]=i.BACK,ae=!0);ae&&i.drawBuffers(se)}function _t(U){return _!==U?(i.useProgram(U),_=U,!0):!1}let Fe={[Qs]:i.FUNC_ADD,[m0]:i.FUNC_SUBTRACT,[g0]:i.FUNC_REVERSE_SUBTRACT};Fe[_0]=i.MIN,Fe[y0]=i.MAX;let wt={[x0]:i.ZERO,[v0]:i.ONE,[b0]:i.SRC_COLOR,[_h]:i.SRC_ALPHA,[A0]:i.SRC_ALPHA_SATURATE,[T0]:i.DST_COLOR,[S0]:i.DST_ALPHA,[M0]:i.ONE_MINUS_SRC_COLOR,[yh]:i.ONE_MINUS_SRC_ALPHA,[E0]:i.ONE_MINUS_DST_COLOR,[w0]:i.ONE_MINUS_DST_ALPHA,[R0]:i.CONSTANT_COLOR,[C0]:i.ONE_MINUS_CONSTANT_COLOR,[I0]:i.CONSTANT_ALPHA,[P0]:i.ONE_MINUS_CONSTANT_ALPHA};function It(U,Z,se,ae,de,_e,He,te,qe,Ae){if(U===Js){m===!0&&(Xe(i.BLEND),m=!1);return}if(m===!1&&(xe(i.BLEND),m=!0),U!==p0){if(U!==g||Ae!==A){if((x!==Qs||E!==Qs)&&(i.blendEquation(i.FUNC_ADD),x=Qs,E=Qs),Ae)switch(U){case ao:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case da:i.blendFunc(i.ONE,i.ONE);break;case mh:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case gh:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:Ve("WebGLState: Invalid blending: ",U);break}else switch(U){case ao:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case da:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case mh:Ve("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case gh:Ve("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Ve("WebGLState: Invalid blending: ",U);break}S=null,M=null,b=null,y=null,v.set(0,0,0),I=0,g=U,A=Ae}return}de=de||Z,_e=_e||se,He=He||ae,(Z!==x||de!==E)&&(i.blendEquationSeparate(Fe[Z],Fe[de]),x=Z,E=de),(se!==S||ae!==M||_e!==b||He!==y)&&(i.blendFuncSeparate(wt[se],wt[ae],wt[_e],wt[He]),S=se,M=ae,b=_e,y=He),(te.equals(v)===!1||qe!==I)&&(i.blendColor(te.r,te.g,te.b,qe),v.copy(te),I=qe),g=U,A=!1}function gn(U,Z){U.side===on?Xe(i.CULL_FACE):xe(i.CULL_FACE);let se=U.side===In;Z&&(se=!se),yt(se),U.blending===ao&&U.transparent===!1?It(Js):It(U.blending,U.blendEquation,U.blendSrc,U.blendDst,U.blendEquationAlpha,U.blendSrcAlpha,U.blendDstAlpha,U.blendColor,U.blendAlpha,U.premultipliedAlpha),o.setFunc(U.depthFunc),o.setTest(U.depthTest),o.setMask(U.depthWrite),r.setMask(U.colorWrite);let ae=U.stencilWrite;a.setTest(ae),ae&&(a.setMask(U.stencilWriteMask),a.setFunc(U.stencilFunc,U.stencilRef,U.stencilFuncMask),a.setOp(U.stencilFail,U.stencilZFail,U.stencilZPass)),Ht(U.polygonOffset,U.polygonOffsetFactor,U.polygonOffsetUnits),U.alphaToCoverage===!0?xe(i.SAMPLE_ALPHA_TO_COVERAGE):Xe(i.SAMPLE_ALPHA_TO_COVERAGE)}function yt(U){P!==U&&(U?i.frontFace(i.CW):i.frontFace(i.CCW),P=U)}function wn(U){U!==h0?(xe(i.CULL_FACE),U!==B&&(U===ph?i.cullFace(i.BACK):U===d0?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Xe(i.CULL_FACE),B=U}function Ut(U){U!==L&&(H&&i.lineWidth(U),L=U)}function Ht(U,Z,se){U?(xe(i.POLYGON_OFFSET_FILL),(N!==Z||F!==se)&&(N=Z,F=se,o.getReversed()&&(Z=-Z,se=-se),i.polygonOffset(Z,se))):Xe(i.POLYGON_OFFSET_FILL)}function jt(U){U?xe(i.SCISSOR_TEST):Xe(i.SCISSOR_TEST)}function $t(U){U===void 0&&(U=i.TEXTURE0+k-1),j!==U&&(i.activeTexture(U),j=U)}function C(U,Z,se){se===void 0&&(j===null?se=i.TEXTURE0+k-1:se=j);let ae=$[se];ae===void 0&&(ae={type:void 0,texture:void 0},$[se]=ae),(ae.type!==U||ae.texture!==Z)&&(j!==se&&(i.activeTexture(se),j=se),i.bindTexture(U,Z||Ue[U]),ae.type=U,ae.texture=Z)}function Dt(){let U=$[j];U!==void 0&&U.type!==void 0&&(i.bindTexture(U.type,null),U.type=void 0,U.texture=void 0)}function mt(){try{i.compressedTexImage2D(...arguments)}catch(U){Ve("WebGLState:",U)}}function nt(){try{i.compressedTexImage3D(...arguments)}catch(U){Ve("WebGLState:",U)}}function ue(){try{i.texSubImage2D(...arguments)}catch(U){Ve("WebGLState:",U)}}function dt(){try{i.texSubImage3D(...arguments)}catch(U){Ve("WebGLState:",U)}}function ze(){try{i.compressedTexSubImage2D(...arguments)}catch(U){Ve("WebGLState:",U)}}function ke(){try{i.compressedTexSubImage3D(...arguments)}catch(U){Ve("WebGLState:",U)}}function R(){try{i.texStorage2D(...arguments)}catch(U){Ve("WebGLState:",U)}}function w(){try{i.texStorage3D(...arguments)}catch(U){Ve("WebGLState:",U)}}function G(){try{i.texImage2D(...arguments)}catch(U){Ve("WebGLState:",U)}}function re(){try{i.texImage3D(...arguments)}catch(U){Ve("WebGLState:",U)}}function ne(U){return h[U]!==void 0?h[U]:i.getParameter(U)}function le(U,Z){h[U]!==Z&&(i.pixelStorei(U,Z),h[U]=Z)}function he(U){Y.equals(U)===!1&&(i.scissor(U.x,U.y,U.z,U.w),Y.copy(U))}function Q(U){oe.equals(U)===!1&&(i.viewport(U.x,U.y,U.z,U.w),oe.copy(U))}function ee(U,Z){let se=c.get(Z);se===void 0&&(se=new WeakMap,c.set(Z,se));let ae=se.get(U);ae===void 0&&(ae=i.getUniformBlockIndex(Z,U.name),i.uniformBlockBinding(Z,ae,ae),se.set(U,ae))}function ce(U,Z,se){let de=c.get(Z).get(U);l[de]!==se&&(i.bindBufferBase(i.UNIFORM_BUFFER,de,se),l[de]=se)}function we(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),u={},h={},j=null,$={},d={},l={},f=new WeakMap,p=[],_=null,m=!1,g=null,x=null,S=null,M=null,E=null,b=null,y=null,v=new Te(0,0,0),I=0,A=!1,P=null,B=null,L=null,N=null,F=null,Y.set(0,0,i.canvas.width,i.canvas.height),oe.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:xe,disable:Xe,bindFramebuffer:St,getBoundFramebuffer:De,drawBuffers:st,useProgram:_t,setBlending:It,setMaterial:gn,setFlipSided:yt,setCullFace:wn,setLineWidth:Ut,setPolygonOffset:Ht,setScissorTest:jt,activeTexture:$t,bindTexture:C,unbindTexture:Dt,compressedTexImage2D:mt,compressedTexImage3D:nt,texImage2D:G,texImage3D:re,pixelStorei:le,getParameter:ne,updateUBOMapping:ee,uniformBlockBinding:ce,texStorage2D:R,texStorage3D:w,texSubImage2D:ue,texSubImage3D:dt,compressedTexSubImage2D:ze,compressedTexSubImage3D:ke,scissor:he,viewport:Q,reset:we}}function ob(i,e,t,n,s,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new ve,u=new WeakMap,h=new Set,d,f=new WeakMap,p=new Set,_=new FinalizationRegistry(R=>p.delete(R)),m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(R,w){return m?new OffscreenCanvas(R,w):Gr("canvas")}function x(R,w,G){let re=1,ne=ke(R);if((ne.width>G||ne.height>G)&&(re=G/Math.max(ne.width,ne.height)),re<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){let le=Math.floor(re*ne.width),he=Math.floor(re*ne.height);d===void 0&&(d=g(le,he));let Q=w?g(le,he):d;return Q.width=le,Q.height=he,Q.getContext("2d").drawImage(R,0,0,le,he),Ne("WebGLRenderer: Texture has been resized from ("+ne.width+"x"+ne.height+") to ("+le+"x"+he+")."),Q}else return"data"in R&&Ne("WebGLRenderer: Image in DataTexture is too big ("+ne.width+"x"+ne.height+")."),R;return R}function S(R){return R.type===dn&&(e.has("OES_texture_float_linear")===!1||e.has("EXT_color_buffer_float")===!1)?!1:R.generateMipmaps}function M(R){i.generateMipmap(R)}function E(R){return R.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?i.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function b(R,w,G,re,ne,le=!1){if(R!==null){if(i[R]!==void 0)return i[R];Ne("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let he;re&&(he=e.get("EXT_texture_norm16"),he||Ne("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let Q=w;if(w===i.RED&&(G===i.FLOAT&&(Q=i.R32F),G===i.HALF_FLOAT&&(Q=i.R16F),G===i.UNSIGNED_BYTE&&(Q=i.R8),G===i.UNSIGNED_SHORT&&he&&(Q=he.R16_EXT),G===i.SHORT&&he&&(Q=he.R16_SNORM_EXT)),w===i.RED_INTEGER&&(G===i.UNSIGNED_BYTE&&(Q=i.R8UI),G===i.UNSIGNED_SHORT&&(Q=i.R16UI),G===i.UNSIGNED_INT&&(Q=i.R32UI),G===i.BYTE&&(Q=i.R8I),G===i.SHORT&&(Q=i.R16I),G===i.INT&&(Q=i.R32I)),w===i.RG&&(G===i.FLOAT&&(Q=i.RG32F),G===i.HALF_FLOAT&&(Q=i.RG16F),G===i.UNSIGNED_BYTE&&(Q=i.RG8),G===i.UNSIGNED_SHORT&&he&&(Q=he.RG16_EXT),G===i.SHORT&&he&&(Q=he.RG16_SNORM_EXT)),w===i.RG_INTEGER&&(G===i.UNSIGNED_BYTE&&(Q=i.RG8UI),G===i.UNSIGNED_SHORT&&(Q=i.RG16UI),G===i.UNSIGNED_INT&&(Q=i.RG32UI),G===i.BYTE&&(Q=i.RG8I),G===i.SHORT&&(Q=i.RG16I),G===i.INT&&(Q=i.RG32I)),w===i.RGB_INTEGER&&(G===i.UNSIGNED_BYTE&&(Q=i.RGB8UI),G===i.UNSIGNED_SHORT&&(Q=i.RGB16UI),G===i.UNSIGNED_INT&&(Q=i.RGB32UI),G===i.BYTE&&(Q=i.RGB8I),G===i.SHORT&&(Q=i.RGB16I),G===i.INT&&(Q=i.RGB32I)),w===i.RGBA_INTEGER&&(G===i.UNSIGNED_BYTE&&(Q=i.RGBA8UI),G===i.UNSIGNED_SHORT&&(Q=i.RGBA16UI),G===i.UNSIGNED_INT&&(Q=i.RGBA32UI),G===i.BYTE&&(Q=i.RGBA8I),G===i.SHORT&&(Q=i.RGBA16I),G===i.INT&&(Q=i.RGBA32I)),w===i.RGB&&(G===i.UNSIGNED_SHORT&&he&&(Q=he.RGB16_EXT),G===i.SHORT&&he&&(Q=he.RGB16_SNORM_EXT),G===i.UNSIGNED_INT_5_9_9_9_REV&&(Q=i.RGB9_E5),G===i.UNSIGNED_INT_10F_11F_11F_REV&&(Q=i.R11F_G11F_B10F)),w===i.RGBA){let ee=le?Wo:Qe.getTransfer(ne);G===i.FLOAT&&(Q=i.RGBA32F),G===i.HALF_FLOAT&&(Q=i.RGBA16F),G===i.UNSIGNED_BYTE&&(Q=ee===ht?i.SRGB8_ALPHA8:i.RGBA8),G===i.UNSIGNED_SHORT&&he&&(Q=he.RGBA16_EXT),G===i.SHORT&&he&&(Q=he.RGBA16_SNORM_EXT),G===i.UNSIGNED_SHORT_4_4_4_4&&(Q=i.RGBA4),G===i.UNSIGNED_SHORT_5_5_5_1&&(Q=i.RGB5_A1)}return(Q===i.R16F||Q===i.R32F||Q===i.RG16F||Q===i.RG32F||Q===i.RGBA16F||Q===i.RGBA32F)&&e.get("EXT_color_buffer_float"),Q}function y(R,w){let G;return R?w===null||w===ci||w===tr?G=i.DEPTH24_STENCIL8:w===dn?G=i.DEPTH32F_STENCIL8:w===co&&(G=i.DEPTH24_STENCIL8,Ne("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):w===null||w===ci||w===tr?G=i.DEPTH_COMPONENT24:w===dn?G=i.DEPTH_COMPONENT32F:w===co&&(G=i.DEPTH_COMPONENT16),G}function v(R,w){return S(R)===!0||R.isFramebufferTexture&&R.minFilter!==Et&&R.minFilter!==Lt?Math.log2(Math.max(w.width,w.height))+1:R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?w.mipmaps.length:1}function I(R){let w=new WeakRef(R);n.get(R).__ref=w,p.add(w),_.register(R,w,w)}function A(R){let w=n.get(R).__ref;w!==void 0&&(p.delete(w),_.unregister(w))}function P(R){L(R.target)}function B(R){N(R.target)}function L(R){R.removeEventListener("dispose",P),A(R),k(R),R.isVideoTexture&&u.delete(R),R.isHTMLTexture&&h.delete(R)}function N(R){R.removeEventListener("dispose",B),A(R),X(R)}function F(){for(let R of p){let w=R.deref();w!==void 0&&(w.isRenderTarget===!0?N(w):L(w))}p.clear(),h.clear()}function k(R){let w=n.get(R);if(w.__webglInit===void 0)return;let G=R.source,re=f.get(G);if(re){let ne=re[w.__cacheKey];ne.usedTimes--,ne.usedTimes===0&&H(R),Object.keys(re).length===0&&f.delete(G)}n.remove(R)}function H(R){let w=n.get(R);i.deleteTexture(w.__webglTexture);let G=R.source,re=f.get(G);delete re[w.__cacheKey],o.memory.textures--}function X(R){let w=n.get(R);w.__depthDisposeCallback&&w.__depthDisposeCallback();let G=R.depthTexture;if(G&&G.renderTarget===R&&L(G),R.isWebGLCubeRenderTarget)for(let ne=0;ne<6;ne++){if(Array.isArray(w.__webglFramebuffer[ne]))for(let le=0;le<w.__webglFramebuffer[ne].length;le++)i.deleteFramebuffer(w.__webglFramebuffer[ne][le]);else i.deleteFramebuffer(w.__webglFramebuffer[ne]);w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer[ne])}else{if(Array.isArray(w.__webglFramebuffer))for(let ne=0;ne<w.__webglFramebuffer.length;ne++)i.deleteFramebuffer(w.__webglFramebuffer[ne]);else i.deleteFramebuffer(w.__webglFramebuffer);if(w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer),w.__webglMultisampledFramebuffer&&i.deleteFramebuffer(w.__webglMultisampledFramebuffer),w.__webglColorRenderbuffer)for(let ne=0;ne<w.__webglColorRenderbuffer.length;ne++)w.__webglColorRenderbuffer[ne]&&i.deleteRenderbuffer(w.__webglColorRenderbuffer[ne]);w.__webglDepthRenderbuffer&&i.deleteRenderbuffer(w.__webglDepthRenderbuffer)}let re=R.textures;for(let ne=0,le=re.length;ne<le;ne++){let he=n.get(re[ne]);he.__webglTexture&&(i.deleteTexture(he.__webglTexture),o.memory.textures--),n.remove(re[ne])}n.remove(R)}let V=0;function j(){V=0}function $(){return V}function ie(R){V=R}function me(){let R=V;return R>=s.maxTextures&&Ne("WebGLTextures: Trying to use "+(R+1)+" texture units while this GPU supports only "+s.maxTextures),V+=1,R}function Y(R){let w=[];return w.push(R.wrapS),w.push(R.wrapT),w.push(R.wrapR||0),w.push(R.magFilter),w.push(R.minFilter),w.push(R.anisotropy),w.push(R.internalFormat),w.push(R.format),w.push(R.type),w.push(R.generateMipmaps),w.push(R.mipmapsAutoUpdate),w.push(R.premultiplyAlpha),w.push(R.flipY),w.push(R.unpackAlignment),w.push(R.colorSpace),w.join()}function oe(R,w){let G=n.get(R);if(R.isVideoTexture&&dt(R),R.isRenderTargetTexture===!1&&R.isExternalTexture!==!0&&R.version>0&&G.__version!==R.version){let re=R.image;if(re===null)Ne("WebGLRenderer: Texture marked for update but no image data found.");else if(re.complete===!1)Ne("WebGLRenderer: Texture marked for update but image is incomplete");else{It(G,R,w);return}}else R.isExternalTexture&&(G.__webglTexture=R.sourceTexture?R.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,G.__webglTexture,i.TEXTURE0+w)}function Ee(R,w){let G=n.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&G.__version!==R.version){It(G,R,w);return}else R.isExternalTexture&&(G.__webglTexture=R.sourceTexture?R.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,G.__webglTexture,i.TEXTURE0+w)}function Ue(R,w){let G=n.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&G.__version!==R.version){It(G,R,w);return}t.bindTexture(i.TEXTURE_3D,G.__webglTexture,i.TEXTURE0+w)}function xe(R,w){let G=n.get(R);if(R.version>0&&G.__version!==R.version){gn(G,R,w);return}t.bindTexture(i.TEXTURE_CUBE_MAP,G.__webglTexture,i.TEXTURE0+w)}let Xe={[xi]:i.REPEAT,[Un]:i.CLAMP_TO_EDGE,[Hr]:i.MIRRORED_REPEAT},St={[Et]:i.NEAREST,[lo]:i.NEAREST_MIPMAP_NEAREST,[ma]:i.NEAREST_MIPMAP_LINEAR,[Lt]:i.LINEAR,[jl]:i.LINEAR_MIPMAP_NEAREST,[li]:i.LINEAR_MIPMAP_LINEAR},De={[V0]:i.NEVER,[Dh]:i.ALWAYS,[G0]:i.LESS,[Nh]:i.LEQUAL,[W0]:i.EQUAL,[Uh]:i.GEQUAL,[X0]:i.GREATER,[q0]:i.NOTEQUAL};function st(R,w){let G=w.magFilter,re=w.minFilter;if(w.type===dn&&w.format!==vi&&w.format!==Ei&&e.has("OES_texture_float_linear")===!1&&((G!==Et||re!==Et&&re!==lo)&&Kn("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),G=Et,re=re!==Et&&re!==Lt&&w.mipmaps.length>0?lo:Et),i.texParameteri(R,i.TEXTURE_WRAP_S,Xe[w.wrapS]),i.texParameteri(R,i.TEXTURE_WRAP_T,Xe[w.wrapT]),(R===i.TEXTURE_3D||R===i.TEXTURE_2D_ARRAY)&&i.texParameteri(R,i.TEXTURE_WRAP_R,Xe[w.wrapR]),i.texParameteri(R,i.TEXTURE_MAG_FILTER,St[G]),i.texParameteri(R,i.TEXTURE_MIN_FILTER,St[re]),w.compareFunction&&(i.texParameteri(R,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(R,i.TEXTURE_COMPARE_FUNC,De[w.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(w.magFilter===Et||w.minFilter!==ma&&w.minFilter!==li||w.type===dn&&e.has("OES_texture_float_linear")===!1)return;if(w.anisotropy>1||n.get(w).__currentAnisotropy){let ne=e.get("EXT_texture_filter_anisotropic");i.texParameterf(R,ne.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(w.anisotropy,s.getMaxAnisotropy())),n.get(w).__currentAnisotropy=w.anisotropy}}}function _t(R,w){let G=!1;R.__webglInit===void 0&&(R.__webglInit=!0,w.addEventListener("dispose",P),I(w));let re=w.source,ne=f.get(re);ne===void 0&&(ne={},f.set(re,ne));let le=Y(w);if(le!==R.__cacheKey){ne[le]===void 0&&(ne[le]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,G=!0),ne[le].usedTimes++;let he=ne[R.__cacheKey];he!==void 0&&(ne[R.__cacheKey].usedTimes--,he.usedTimes===0&&H(w)),R.__cacheKey=le,R.__webglTexture=ne[le].texture}return G}function Fe(R,w,G){return Math.floor(Math.floor(R/G)/w)}function wt(R,w,G,re){let le=R.updateRanges;if(le.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,w.width,w.height,G,re,w.data);else{le.sort((we,U)=>we.start-U.start);let he=0;for(let we=1;we<le.length;we++){let U=le[he],Z=le[we],se=U.start+U.count,ae=Fe(Z.start,w.width,4),de=Fe(U.start,w.width,4);Z.start<=se+1&&ae===de&&Fe(Z.start+Z.count-1,w.width,4)===ae?U.count=Math.max(U.count,Z.start+Z.count-U.start):(++he,le[he]=Z)}le.length=he+1;let Q=t.getParameter(i.UNPACK_ROW_LENGTH),ee=t.getParameter(i.UNPACK_SKIP_PIXELS),ce=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,w.width);for(let we=0,U=le.length;we<U;we++){let Z=le[we],se=Math.floor(Z.start/4),ae=Math.ceil(Z.count/4),de=se%w.width,_e=Math.floor(se/w.width),He=ae,te=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,de),t.pixelStorei(i.UNPACK_SKIP_ROWS,_e),t.texSubImage2D(i.TEXTURE_2D,0,de,_e,He,te,G,re,w.data)}R.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,Q),t.pixelStorei(i.UNPACK_SKIP_PIXELS,ee),t.pixelStorei(i.UNPACK_SKIP_ROWS,ce)}}function It(R,w,G){let re=i.TEXTURE_2D;(w.isDataArrayTexture||w.isCompressedArrayTexture)&&(re=i.TEXTURE_2D_ARRAY),w.isData3DTexture&&(re=i.TEXTURE_3D);let ne=_t(R,w),le=w.source;t.bindTexture(re,R.__webglTexture,i.TEXTURE0+G);let he=n.get(le);if(le.version!==he.__version||ne===!0){if(t.activeTexture(i.TEXTURE0+G),(typeof ImageBitmap<"u"&&w.image instanceof ImageBitmap)===!1){let te=Qe.getPrimaries(Qe.workingColorSpace),qe=w.colorSpace===ui?null:Qe.getPrimaries(w.colorSpace),Ae=w.colorSpace===ui||te===qe?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ae)}t.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment);let ee=x(w.image,!1,s.maxTextureSize);ee=ze(w,ee);let ce=r.convert(w.format,w.colorSpace),we=r.convert(w.type),U=b(w.internalFormat,ce,we,w.normalized,w.colorSpace,w.isVideoTexture);st(re,w);let Z,se=w.mipmaps,ae=w.isVideoTexture!==!0,de=he.__version===void 0||ne===!0,_e=le.dataReady,He=v(w,ee);if(w.isDepthTexture)U=y(w.format===Ei,w.type),de&&(ae?t.texStorage2D(i.TEXTURE_2D,1,U,ee.width,ee.height):t.texImage2D(i.TEXTURE_2D,0,U,ee.width,ee.height,0,ce,we,null));else if(w.isDataTexture)if(se.length>0){ae&&de&&t.texStorage2D(i.TEXTURE_2D,He,U,se[0].width,se[0].height);for(let te=0,qe=se.length;te<qe;te++)Z=se[te],ae?_e&&t.texSubImage2D(i.TEXTURE_2D,te,0,0,Z.width,Z.height,ce,we,Z.data):t.texImage2D(i.TEXTURE_2D,te,U,Z.width,Z.height,0,ce,we,Z.data);w.generateMipmaps=!1}else ae?(de&&t.texStorage2D(i.TEXTURE_2D,He,U,ee.width,ee.height),_e&&wt(w,ee,ce,we)):t.texImage2D(i.TEXTURE_2D,0,U,ee.width,ee.height,0,ce,we,ee.data);else if(w.isCompressedTexture)if(w.isCompressedArrayTexture){ae&&de&&t.texStorage3D(i.TEXTURE_2D_ARRAY,He,U,se[0].width,se[0].height,ee.depth);for(let te=0,qe=se.length;te<qe;te++)if(Z=se[te],w.format!==Zn)if(ce!==null)if(ae){if(_e)if(w.layerUpdates.size>0){let Ae=Wh(Z.width,Z.height,w.format,w.type);for(let ge of w.layerUpdates){let Ge=Z.data.subarray(ge*Ae/Z.data.BYTES_PER_ELEMENT,(ge+1)*Ae/Z.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,te,0,0,ge,Z.width,Z.height,1,ce,Ge)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,te,0,0,0,Z.width,Z.height,ee.depth,ce,Z.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,te,U,Z.width,Z.height,ee.depth,0,Z.data,0,0);else Ne("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ae?_e&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,te,0,0,0,Z.width,Z.height,ee.depth,ce,we,Z.data):t.texImage3D(i.TEXTURE_2D_ARRAY,te,U,Z.width,Z.height,ee.depth,0,ce,we,Z.data);w.layerUpdates.size>0&&w.clearLayerUpdates()}else{ae&&de&&t.texStorage2D(i.TEXTURE_2D,He,U,se[0].width,se[0].height);for(let te=0,qe=se.length;te<qe;te++)Z=se[te],w.format!==Zn?ce!==null?ae?_e&&t.compressedTexSubImage2D(i.TEXTURE_2D,te,0,0,Z.width,Z.height,ce,Z.data):t.compressedTexImage2D(i.TEXTURE_2D,te,U,Z.width,Z.height,0,Z.data):Ne("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ae?_e&&t.texSubImage2D(i.TEXTURE_2D,te,0,0,Z.width,Z.height,ce,we,Z.data):t.texImage2D(i.TEXTURE_2D,te,U,Z.width,Z.height,0,ce,we,Z.data)}else if(w.isDataArrayTexture)if(ae){if(de&&t.texStorage3D(i.TEXTURE_2D_ARRAY,He,U,ee.width,ee.height,ee.depth),_e)if(w.layerUpdates.size>0){let te=Wh(ee.width,ee.height,w.format,w.type);for(let qe of w.layerUpdates){let Ae=ee.data.subarray(qe*te/ee.data.BYTES_PER_ELEMENT,(qe+1)*te/ee.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,qe,ee.width,ee.height,1,ce,we,Ae)}w.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,ee.width,ee.height,ee.depth,ce,we,ee.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,U,ee.width,ee.height,ee.depth,0,ce,we,ee.data);else if(w.isData3DTexture)ae?(de&&t.texStorage3D(i.TEXTURE_3D,He,U,ee.width,ee.height,ee.depth),_e&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,ee.width,ee.height,ee.depth,ce,we,ee.data)):t.texImage3D(i.TEXTURE_3D,0,U,ee.width,ee.height,ee.depth,0,ce,we,ee.data);else if(w.isFramebufferTexture){if(de)if(ae)t.texStorage2D(i.TEXTURE_2D,He,U,ee.width,ee.height);else{let te=ee.width,qe=ee.height;for(let Ae=0;Ae<He;Ae++)t.texImage2D(i.TEXTURE_2D,Ae,U,te,qe,0,ce,we,null),te>>=1,qe>>=1}}else if(w.isHTMLTexture){if(typeof i.texElementSubImage2D=="function"){let te=i.canvas;if(te.getAttribute("content")!=="drawable"&&te.setAttribute("content","drawable"),ee.hasAttribute("drawable")||ee.setAttribute("drawable",""),ee.parentNode!==te){te.appendChild(ee),h.add(w),te.onpaint=Ge=>{let Ot=Ge.changedElements;for(let Nn of h)Ot.includes(Nn.image)&&(Nn.needsUpdate=!0)},te.requestPaint();return}let qe;try{qe=te.getElementImageDefaultSize(ee)}catch(Ge){if(Ge.name!=="InvalidStateError")throw Ge;te.requestPaint();return}let Ae=Math.ceil(qe.width),ge=Math.ceil(qe.height);if(Ae===0||ge===0)return;(de||R.__width!==Ae||R.__height!==ge)&&(t.texImage2D(i.TEXTURE_2D,0,i.RGBA8,Ae,ge,0,i.RGBA,i.UNSIGNED_BYTE,null),R.__width=Ae,R.__height=ge),i.texElementSubImage2D(i.TEXTURE_2D,0,0,0,ee,{width:Ae,height:ge}),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(se.length>0){if(ae&&de){let te=ke(se[0]);t.texStorage2D(i.TEXTURE_2D,He,U,te.width,te.height)}for(let te=0,qe=se.length;te<qe;te++)Z=se[te],ae?_e&&t.texSubImage2D(i.TEXTURE_2D,te,0,0,ce,we,Z):t.texImage2D(i.TEXTURE_2D,te,U,ce,we,Z);w.generateMipmaps=!1}else if(ae){if(de){let te=ke(ee);t.texStorage2D(i.TEXTURE_2D,He,U,te.width,te.height)}_e&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,ce,we,ee)}else t.texImage2D(i.TEXTURE_2D,0,U,ce,we,ee);S(w)&&w.mipmapsAutoUpdate===!0&&M(re),he.__version=le.version,w.onUpdate&&w.onUpdate(w)}R.__version=w.version}function gn(R,w,G){if(w.image.length!==6)return;let re=_t(R,w),ne=w.source;t.bindTexture(i.TEXTURE_CUBE_MAP,R.__webglTexture,i.TEXTURE0+G);let le=n.get(ne);if(ne.version!==le.__version||re===!0){t.activeTexture(i.TEXTURE0+G);let he=Qe.getPrimaries(Qe.workingColorSpace),Q=w.colorSpace===ui?null:Qe.getPrimaries(w.colorSpace),ee=w.colorSpace===ui||he===Q?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ee);let ce=w.isCompressedTexture||w.image[0].isCompressedTexture,we=w.image[0]&&w.image[0].isDataTexture,U=[];for(let ge=0;ge<6;ge++)!ce&&!we?U[ge]=x(w.image[ge],!0,s.maxCubemapSize):U[ge]=we?w.image[ge].image:w.image[ge],U[ge]=ze(w,U[ge]);let Z=U[0],se=r.convert(w.format,w.colorSpace),ae=r.convert(w.type),de=b(w.internalFormat,se,ae,w.normalized,w.colorSpace),_e=w.isVideoTexture!==!0,He=le.__version===void 0||re===!0,te=ne.dataReady,qe=v(w,Z);st(i.TEXTURE_CUBE_MAP,w);let Ae;if(w.isDepthTexture){if(de=y(w.format===Ei,w.type),He)if(_e)t.texStorage2D(i.TEXTURE_CUBE_MAP,1,de,Z.width,Z.height);else for(let ge=0;ge<6;ge++)t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0,de,Z.width,Z.height,0,se,ae,null)}else if(ce){_e&&He&&t.texStorage2D(i.TEXTURE_CUBE_MAP,qe,de,Z.width,Z.height);for(let ge=0;ge<6;ge++){Ae=U[ge].mipmaps;for(let Ge=0;Ge<Ae.length;Ge++){let Ot=Ae[Ge];w.format!==Zn?se!==null?_e?te&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ge,0,0,Ot.width,Ot.height,se,Ot.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ge,de,Ot.width,Ot.height,0,Ot.data):Ne("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):_e?te&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ge,0,0,Ot.width,Ot.height,se,ae,Ot.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ge,de,Ot.width,Ot.height,0,se,ae,Ot.data)}}}else{if(Ae=w.mipmaps,_e&&He){Ae.length>0&&qe++;let ge=ke(U[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,qe,de,ge.width,ge.height)}for(let ge=0;ge<6;ge++)if(we){_e?te&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0,0,0,U[ge].width,U[ge].height,se,ae,U[ge].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0,de,U[ge].width,U[ge].height,0,se,ae,U[ge].data);for(let Ge=0;Ge<Ae.length;Ge++){let Nn=Ae[Ge].image[ge].image;_e?te&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ge+1,0,0,Nn.width,Nn.height,se,ae,Nn.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ge+1,de,Nn.width,Nn.height,0,se,ae,Nn.data)}}else{_e?te&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0,0,0,se,ae,U[ge]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0,de,se,ae,U[ge]);for(let Ge=0;Ge<Ae.length;Ge++){let Ot=Ae[Ge];_e?te&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ge+1,0,0,se,ae,Ot.image[ge]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Ge+1,de,se,ae,Ot.image[ge])}}}S(w)&&w.mipmapsAutoUpdate===!0&&M(i.TEXTURE_CUBE_MAP),le.__version=ne.version,w.onUpdate&&w.onUpdate(w)}R.__version=w.version}function yt(R,w,G,re,ne,le){let he=r.convert(G.format,G.colorSpace),Q=r.convert(G.type),ee=b(G.internalFormat,he,Q,G.normalized,G.colorSpace),ce=n.get(w),we=n.get(G);if(we.__renderTarget=w,!ce.__hasExternalTextures){let U=Math.max(1,w.width>>le),Z=Math.max(1,w.height>>le);ne===i.TEXTURE_3D||ne===i.TEXTURE_2D_ARRAY?t.texImage3D(ne,le,ee,U,Z,w.depth,0,he,Q,null):t.texImage2D(ne,le,ee,U,Z,0,he,Q,null)}t.bindFramebuffer(i.FRAMEBUFFER,R),ue(w)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,re,ne,we.__webglTexture,0,nt(w)):(ne===i.TEXTURE_2D||ne>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&ne<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,re,ne,we.__webglTexture,le),t.bindFramebuffer(i.FRAMEBUFFER,null)}function wn(R,w,G){if(i.bindRenderbuffer(i.RENDERBUFFER,R),w.depthBuffer){let re=w.depthTexture,ne=re&&re.isDepthTexture?re.type:null,le=y(w.stencilBuffer,ne),he=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;ue(w)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,nt(w),le,w.width,w.height):G?i.renderbufferStorageMultisample(i.RENDERBUFFER,nt(w),le,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,le,w.width,w.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,he,i.RENDERBUFFER,R)}else{let re=w.textures;for(let ne=0;ne<re.length;ne++){let le=re[ne],he=r.convert(le.format,le.colorSpace),Q=r.convert(le.type),ee=b(le.internalFormat,he,Q,le.normalized,le.colorSpace);ue(w)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,nt(w),ee,w.width,w.height):G?i.renderbufferStorageMultisample(i.RENDERBUFFER,nt(w),ee,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,ee,w.width,w.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Ut(R,w,G){let re=w.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,R),!(w.depthTexture&&w.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let ne=n.get(w.depthTexture);ne.__renderTarget=w;let le=re?w.depthTexture.image[0]:w.depthTexture.image;(!ne.__webglTexture||le.width!==w.width||le.height!==w.height)&&(le.width=w.width,le.height=w.height,w.depthTexture.needsUpdate=!0),re?xe(w.depthTexture,0):oe(w.depthTexture,0);let he=ne.__webglTexture,Q=nt(w),ee=re?i.TEXTURE_CUBE_MAP_POSITIVE_X+G:i.TEXTURE_2D,ce=w.depthTexture.format===Ei?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(w.depthTexture.format===vi)ue(w)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ce,ee,he,0,Q):i.framebufferTexture2D(i.FRAMEBUFFER,ce,ee,he,0);else if(w.depthTexture.format===Ei)ue(w)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ce,ee,he,0,Q):i.framebufferTexture2D(i.FRAMEBUFFER,ce,ee,he,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Ht(R){let w=n.get(R),G=R.isWebGLCubeRenderTarget===!0;if(w.__boundDepthTexture!==R.depthTexture){let re=R.depthTexture;if(w.__depthDisposeCallback&&w.__depthDisposeCallback(),re){let ne=()=>{delete w.__boundDepthTexture,delete w.__depthDisposeCallback,re.removeEventListener("dispose",ne)};re.addEventListener("dispose",ne),w.__depthDisposeCallback=ne}w.__boundDepthTexture=re}if(R.depthTexture&&!w.__autoAllocateDepthBuffer)if(G)for(let re=0;re<6;re++)Ut(w.__webglFramebuffer[re],R,re);else R.texture.mipmaps.length>0?Ut(w.__webglFramebuffer[0],R,0):Ut(w.__webglFramebuffer,R,0);else if(G){w.__webglDepthbuffer=[];for(let re=0;re<6;re++)if(t.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer[re]),w.__webglDepthbuffer[re]===void 0)w.__webglDepthbuffer[re]=i.createRenderbuffer(),wn(w.__webglDepthbuffer[re],R,!1);else{let ne=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,le=w.__webglDepthbuffer[re];i.bindRenderbuffer(i.RENDERBUFFER,le),i.framebufferRenderbuffer(i.FRAMEBUFFER,ne,i.RENDERBUFFER,le)}}else if(R.texture.mipmaps.length>0?t.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer),w.__webglDepthbuffer===void 0)w.__webglDepthbuffer=i.createRenderbuffer(),wn(w.__webglDepthbuffer,R,!1);else{let ne=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,le=w.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,le),i.framebufferRenderbuffer(i.FRAMEBUFFER,ne,i.RENDERBUFFER,le)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function jt(R,w,G){let re=n.get(R);w!==void 0&&yt(re.__webglFramebuffer,R,R.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),G!==void 0&&Ht(R)}function $t(R){let w=R.texture,G=n.get(R),re=n.get(w);R.addEventListener("dispose",B),I(R);let ne=R.textures,le=R.isWebGLCubeRenderTarget===!0,he=ne.length>1;if(he||(re.__webglTexture===void 0&&(re.__webglTexture=i.createTexture()),re.__version=w.version,o.memory.textures++),le){G.__webglFramebuffer=[];for(let Q=0;Q<6;Q++)if(w.mipmaps.length>0){G.__webglFramebuffer[Q]=[];for(let ee=0;ee<w.mipmaps.length;ee++)G.__webglFramebuffer[Q][ee]=i.createFramebuffer()}else G.__webglFramebuffer[Q]=i.createFramebuffer()}else{if(w.mipmaps.length>0){G.__webglFramebuffer=[];for(let Q=0;Q<w.mipmaps.length;Q++)G.__webglFramebuffer[Q]=i.createFramebuffer()}else G.__webglFramebuffer=i.createFramebuffer();if(he)for(let Q=0,ee=ne.length;Q<ee;Q++){let ce=n.get(ne[Q]);ce.__webglTexture===void 0&&(ce.__webglTexture=i.createTexture(),o.memory.textures++)}if(R.samples>0&&ue(R)===!1){G.__webglMultisampledFramebuffer=i.createFramebuffer(),G.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,G.__webglMultisampledFramebuffer);for(let Q=0;Q<ne.length;Q++){let ee=ne[Q];G.__webglColorRenderbuffer[Q]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,G.__webglColorRenderbuffer[Q]);let ce=r.convert(ee.format,ee.colorSpace),we=r.convert(ee.type),U=b(ee.internalFormat,ce,we,ee.normalized,ee.colorSpace,R.isXRRenderTarget===!0),Z=nt(R);i.renderbufferStorageMultisample(i.RENDERBUFFER,Z,U,R.width,R.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Q,i.RENDERBUFFER,G.__webglColorRenderbuffer[Q])}i.bindRenderbuffer(i.RENDERBUFFER,null),R.depthBuffer&&(G.__webglDepthRenderbuffer=i.createRenderbuffer(),wn(G.__webglDepthRenderbuffer,R,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(le){t.bindTexture(i.TEXTURE_CUBE_MAP,re.__webglTexture),st(i.TEXTURE_CUBE_MAP,w);for(let Q=0;Q<6;Q++)if(w.mipmaps.length>0)for(let ee=0;ee<w.mipmaps.length;ee++)yt(G.__webglFramebuffer[Q][ee],R,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,ee);else yt(G.__webglFramebuffer[Q],R,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+Q,0);S(w)?M(i.TEXTURE_CUBE_MAP):w.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,w.mipmaps.length-1),t.unbindTexture()}else if(he){for(let Q=0,ee=ne.length;Q<ee;Q++){let ce=ne[Q],we=n.get(ce),U=i.TEXTURE_2D;(R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(U=R.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(U,we.__webglTexture),st(U,ce),yt(G.__webglFramebuffer,R,ce,i.COLOR_ATTACHMENT0+Q,U,0),S(ce)&&M(U)}t.unbindTexture()}else{let Q=i.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(Q=R.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(Q,re.__webglTexture),st(Q,w),w.mipmaps.length>0)for(let ee=0;ee<w.mipmaps.length;ee++)yt(G.__webglFramebuffer[ee],R,w,i.COLOR_ATTACHMENT0,Q,ee);else yt(G.__webglFramebuffer,R,w,i.COLOR_ATTACHMENT0,Q,0);S(w)?M(Q):w.mipmaps.length>0&&i.texParameteri(Q,i.TEXTURE_MAX_LEVEL,w.mipmaps.length-1),t.unbindTexture()}R.depthBuffer&&Ht(R)}function C(R){let w=R.textures;for(let G=0,re=w.length;G<re;G++){let ne=w[G];if(S(ne)&&ne.mipmapsAutoUpdate===!0){let le=E(R),he=n.get(ne).__webglTexture;t.bindTexture(le,he),M(le),t.unbindTexture()}}}let Dt=[];function mt(R){if(R.samples>0){if(ue(R)===!1){let w=R.textures,G=R.width,re=R.height,ne=i.COLOR_BUFFER_BIT,le=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,he=n.get(R),Q=w.length>1;if(Q)for(let ce=0;ce<w.length;ce++)t.bindFramebuffer(i.FRAMEBUFFER,he.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ce,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,he.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ce,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,he.__webglMultisampledFramebuffer),R.texture.mipmaps.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,he.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,he.__webglFramebuffer);for(let ce=0;ce<w.length;ce++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(ne|=i.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(ne|=i.STENCIL_BUFFER_BIT)),Q){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,he.__webglColorRenderbuffer[ce]);let we=n.get(w[ce]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,we,0)}i.blitFramebuffer(0,0,G,re,0,0,G,re,ne,i.NEAREST),l===!0&&(Dt.length=0,Dt.push(i.COLOR_ATTACHMENT0+ce),R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&Dt.push(le),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Dt))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),Q)for(let ce=0;ce<w.length;ce++){t.bindFramebuffer(i.FRAMEBUFFER,he.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ce,i.RENDERBUFFER,he.__webglColorRenderbuffer[ce]);let we=n.get(w[ce]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,he.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ce,i.TEXTURE_2D,we,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,he.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&l){let w=R.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[w])}}}function nt(R){return Math.min(s.maxSamples,R.samples)}function ue(R){let w=n.get(R);return R.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&w.__useRenderToTexture!==!1}function dt(R){let w=o.render.frame;u.get(R)!==w&&(u.set(R,w),R.update())}function ze(R,w){let G=R.colorSpace,re=R.format,ne=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||G!==pn&&G!==ui&&(Qe.getTransfer(G)===ht?(re!==Zn||ne!==On)&&Ne("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Ve("WebGLTextures: Unsupported texture color space:",G)),w}function ke(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(c.width=R.naturalWidth||R.width,c.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(c.width=R.displayWidth,c.height=R.displayHeight):(c.width=R.width,c.height=R.height),c}this.allocateTextureUnit=me,this.resetTextureUnits=j,this.getTextureUnits=$,this.setTextureUnits=ie,this.setTexture2D=oe,this.setTexture2DArray=Ee,this.setTexture3D=Ue,this.setTextureCube=xe,this.rebindTextures=jt,this.setupRenderTarget=$t,this.updateRenderTargetMipmap=C,this.updateMultisampleRenderTarget=mt,this.setupDepthRenderbuffer=Ht,this.setupFrameBufferTexture=yt,this.useMultisampledRTT=ue,this.dispose=F}function ab(i,e){function t(n,s=ui){let r,o=Qe.getTransfer(s);if(n===On)return i.UNSIGNED_BYTE;if(n===Zl)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Jl)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Rh)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Ch)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Eh)return i.BYTE;if(n===Ah)return i.SHORT;if(n===co)return i.UNSIGNED_SHORT;if(n===$l)return i.INT;if(n===ci)return i.UNSIGNED_INT;if(n===dn)return i.FLOAT;if(n===mn)return i.HALF_FLOAT;if(n===Ih)return i.ALPHA;if(n===Ph)return i.RGB;if(n===Zn)return i.RGBA;if(n===vi)return i.DEPTH_COMPONENT;if(n===Ei)return i.DEPTH_STENCIL;if(n===Ql)return i.RED;if(n===ec)return i.RED_INTEGER;if(n===vs)return i.RG;if(n===tc)return i.RG_INTEGER;if(n===nc)return i.RGBA_INTEGER;if(n===ga||n===_a||n===ya||n===xa)if(o===ht)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===ga)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===_a)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===ya)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===xa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===ga)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===_a)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===ya)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===xa)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===ic||n===sc||n===rc||n===oc)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===ic)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===sc)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===rc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===oc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===ac||n===lc||n===cc||n===uc||n===hc||n===va||n===dc)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===ac||n===lc)return o===ht?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===cc)return o===ht?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===uc)return r.COMPRESSED_R11_EAC;if(n===hc)return r.COMPRESSED_SIGNED_R11_EAC;if(n===va)return r.COMPRESSED_RG11_EAC;if(n===dc)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===fc||n===pc||n===mc||n===gc||n===_c||n===yc||n===xc||n===vc||n===bc||n===Mc||n===Sc||n===wc||n===Tc||n===Ec)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===fc)return o===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===pc)return o===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===mc)return o===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===gc)return o===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===_c)return o===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===yc)return o===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===xc)return o===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===vc)return o===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===bc)return o===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Mc)return o===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Sc)return o===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===wc)return o===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Tc)return o===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Ec)return o===ht?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Ac||n===Rc||n===Cc)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Ac)return o===ht?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Rc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Cc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Ic||n===Pc||n===ba||n===Lc)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===Ic)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Pc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===ba)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Lc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===tr?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var lb=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,cb=`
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

}`,rd=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new na(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Hn({vertexShader:lb,fragmentShader:cb,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new vt(new qs(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},od=class extends jn{constructor(e,t){super();let n=this,s=null,r=1,o=null,a="local-floor",l=1,c=null,u=null,h=null,d=null,f=null,p=null,_=typeof XRWebGLBinding<"u",m=new rd,g={},x=t.getContextAttributes(),S=null,M=null,E=[],b=[],y=new ve,v=null,I=null,A=new sn;A.viewport=new lt;let P=new sn;P.viewport=new lt;let B=[A,P],L=new Wl,N=null,F=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let oe=E[Y];return oe===void 0&&(oe=new qr,E[Y]=oe),oe.getTargetRaySpace()},this.getControllerGrip=function(Y){let oe=E[Y];return oe===void 0&&(oe=new qr,E[Y]=oe),oe.getGripSpace()},this.getHand=function(Y){let oe=E[Y];return oe===void 0&&(oe=new qr,E[Y]=oe),oe.getHandSpace()};function k(Y){let oe=b.indexOf(Y.inputSource);if(oe===-1)return;let Ee=E[oe];Ee!==void 0&&(Ee.update(Y.inputSource,Y.frame,c||o),Ee.dispatchEvent({type:Y.type,data:Y.inputSource}))}function H(){s.removeEventListener("select",k),s.removeEventListener("selectstart",k),s.removeEventListener("selectend",k),s.removeEventListener("squeeze",k),s.removeEventListener("squeezestart",k),s.removeEventListener("squeezeend",k),s.removeEventListener("end",H),s.removeEventListener("inputsourceschange",X);for(let Y=0;Y<E.length;Y++){let oe=b[Y];oe!==null&&(b[Y]=null,E[Y].disconnect(oe))}N=null,F=null,m.reset();for(let Y in g)delete g[Y];if(e.setRenderTarget(S),f=null,d=null,h=null,s=null,M=null,me.stop(),n.isPresenting=!1,e.setPixelRatio(v),e.setSize(y.width,y.height,!1),I!==null){let Y=I.camera;Y.fov=I.fov,Y.zoom=I.zoom,Y.updateProjectionMatrix(),I=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){r=Y,n.isPresenting===!0&&Ne("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){a=Y,n.isPresenting===!0&&Ne("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(Y){c=Y},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return h===null&&_&&(h=new XRWebGLBinding(s,t)),h},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(Y){if(s=Y,s!==null){if(S=e.getRenderTarget(),s.addEventListener("select",k),s.addEventListener("selectstart",k),s.addEventListener("selectend",k),s.addEventListener("squeeze",k),s.addEventListener("squeezestart",k),s.addEventListener("squeezeend",k),s.addEventListener("end",H),s.addEventListener("inputsourceschange",X),x.xrCompatible!==!0&&await t.makeXRCompatible(),v=e.getPixelRatio(),e.getSize(y),_&&"createProjectionLayer"in XRWebGLBinding.prototype){let Ee=null,Ue=null,xe=null;x.depth&&(xe=x.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Ee=x.stencil?Ei:vi,Ue=x.stencil?tr:ci);let Xe={colorFormat:t.RGBA8,depthFormat:xe,scaleFactor:r};h=this.getBinding(),d=h.createProjectionLayer(Xe),s.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),M=new An(d.textureWidth,d.textureHeight,{format:Zn,type:On,depthTexture:new oi(d.textureWidth,d.textureHeight,Ue,void 0,void 0,void 0,void 0,void 0,void 0,Ee),stencilBuffer:x.stencil,colorSpace:e.outputColorSpace,samples:x.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let Ee={antialias:x.antialias,alpha:!0,depth:x.depth,stencil:x.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,t,Ee),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),M=new An(f.framebufferWidth,f.framebufferHeight,{format:Zn,type:On,colorSpace:e.outputColorSpace,stencilBuffer:x.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),me.setContext(s),me.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function X(Y){for(let oe=0;oe<Y.removed.length;oe++){let Ee=Y.removed[oe],Ue=b.indexOf(Ee);Ue>=0&&(b[Ue]=null,E[Ue].disconnect(Ee))}for(let oe=0;oe<Y.added.length;oe++){let Ee=Y.added[oe],Ue=b.indexOf(Ee);if(Ue===-1){for(let Xe=0;Xe<E.length;Xe++)if(Xe>=b.length){b.push(Ee),Ue=Xe;break}else if(b[Xe]===null){b[Xe]=Ee,Ue=Xe;break}if(Ue===-1)break}let xe=E[Ue];xe&&xe.connect(Ee)}}function V(Y,oe){oe===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(oe.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(s===null)return;let oe=Y.near,Ee=Y.far;m.texture!==null&&(m.depthNear>0&&(oe=m.depthNear),m.depthFar>0&&(Ee=m.depthFar)),L.near=P.near=A.near=oe,L.far=P.far=A.far=Ee,(N!==L.near||F!==L.far)&&(s.updateRenderState({depthNear:L.near,depthFar:L.far}),N=L.near,F=L.far),L.layers.mask=Y.layers.mask|6,A.layers.mask=L.layers.mask&-5,P.layers.mask=L.layers.mask&-3;let Ue=Y.parent,xe=L.cameras;V(L,Ue);for(let Xe=0;Xe<xe.length;Xe++)V(xe[Xe],Ue);L.projectionMatrix.copy(A.projectionMatrix),L.projectionMatrixInverse.copy(A.projectionMatrixInverse),I===null&&Y.isPerspectiveCamera&&(I={camera:Y,fov:Y.fov,zoom:Y.zoom}),j(Y,L,Ue)};function j(Y,oe,Ee){Ee===null?Y.matrix.copy(oe.matrixWorld):(Y.matrix.copy(Ee.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(oe.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(oe.projectionMatrix),Y.projectionMatrixInverse.copy(oe.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=Hs*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return L},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(Y){l=Y,d!==null&&(d.fixedFoveation=Y),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Y)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(L)},this.getCameraTexture=function(Y){return g[Y]};let $=null;function ie(Y,oe){if(u=oe.getViewerPose(c||o),p=oe,u!==null){let Ee=u.views;f!==null&&(e.setRenderTargetFramebuffer(M,f.framebuffer),e.setRenderTarget(M));let Ue=!1;Ee.length!==L.cameras.length&&(L.cameras.length=0,Ue=!0);for(let De=0;De<Ee.length;De++){let st=Ee[De],_t=null;if(f!==null)_t=f.getViewport(st);else{let wt=h.getViewSubImage(d,st);_t=wt.viewport,De===0&&(e.setRenderTargetTextures(M,wt.colorTexture,wt.depthStencilTexture),e.setRenderTarget(M))}let Fe=B[De];Fe===void 0&&(Fe=new sn,Fe.layers.enable(De),Fe.viewport=new lt,B[De]=Fe),Fe.matrix.fromArray(st.transform.matrix),Fe.matrix.decompose(Fe.position,Fe.quaternion,Fe.scale),Fe.projectionMatrix.fromArray(st.projectionMatrix),Fe.projectionMatrixInverse.copy(Fe.projectionMatrix).invert(),Fe.viewport.set(_t.x,_t.y,_t.width,_t.height),De===0&&(L.matrix.copy(Fe.matrix),L.matrix.decompose(L.position,L.quaternion,L.scale)),Ue===!0&&L.cameras.push(Fe)}let xe=s.enabledFeatures;if(xe&&xe.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&_){h=n.getBinding();let De=h.getDepthInformation(Ee[0]);De&&De.isValid&&De.texture&&m.init(De,s.renderState)}if(xe&&xe.includes("camera-access")&&_){e.state.unbindTexture(),h=n.getBinding();for(let De=0;De<Ee.length;De++){let st=Ee[De].camera;if(st){let _t=g[st];_t||(_t=new na,g[st]=_t);let Fe=h.getCameraImage(st);_t.sourceTexture=Fe}}}}for(let Ee=0;Ee<E.length;Ee++){let Ue=b[Ee],xe=E[Ee];Ue!==null&&xe!==void 0&&xe.update(Ue,oe,c||o)}$&&$(Y,oe),oe.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:oe}),p=null}let me=new Mp;me.setAnimationLoop(ie),this.setAnimationLoop=function(Y){$=Y},this.dispose=function(){}}},ub=new Be,Lp=new Ke;Lp.set(-1,0,0,0,1,0,0,0,1);function hb(i,e){function t(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function n(m,g){g.color.getRGB(m.fogColor.value,Hh(i)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function s(m,g,x,S,M){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(m,g):g.isMeshLambertMaterial?(r(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(m,g),h(m,g)):g.isMeshPhongMaterial?(r(m,g),u(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(m,g),d(m,g),g.isMeshPhysicalMaterial&&f(m,g,M)):g.isMeshMatcapMaterial?(r(m,g),p(m,g)):g.isMeshDepthMaterial?r(m,g):g.isMeshDistanceMaterial?(r(m,g),_(m,g)):g.isMeshNormalMaterial?r(m,g):g.isLineBasicMaterial?(o(m,g),g.isLineDashedMaterial&&a(m,g)):g.isPointsMaterial?l(m,g,x,S):g.isSpriteMaterial?c(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,t(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,t(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===In&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,t(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===In&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,t(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,t(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,t(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);let x=e.get(g),S=x.envMap,M=x.envMapRotation;S&&(m.envMap.value=S,m.envMapRotation.value.setFromMatrix4(ub.makeRotationFromEuler(M)).transpose(),S.isCubeTexture&&S.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(Lp),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,t(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,t(g.aoMap,m.aoMapTransform))}function o(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,t(g.map,m.mapTransform))}function a(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function l(m,g,x,S){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*x,m.scale.value=S*.5,g.map&&(m.map.value=g.map,t(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function c(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,t(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,t(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function u(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function h(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function d(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,t(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,t(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function f(m,g,x){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,t(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,t(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,t(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,t(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,t(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,t(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===In&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,t(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,t(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=x.texture,m.transmissionSamplerSize.value.set(x.width,x.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,t(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,t(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,t(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,t(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,t(g.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,g){g.matcap&&(m.matcap.value=g.matcap)}function _(m,g){let x=e.get(g).light;m.referencePosition.value.setFromMatrixPosition(x.matrixWorld),m.nearDistance.value=x.shadow.camera.near,m.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function db(i,e,t,n){let s={},r={};function o(x,S){let M=S.program;n.uniformBlockBinding(x,M,s[x.id])}function a(x,S){let M=s[x.id];M===void 0&&(p(x),M=l(x),s[x.id]=M,x.addEventListener("dispose",m));let E=S.program;n.updateUBOMapping(x,E);let b=e.render.frame;r[x.id]!==b&&(c(x),r[x.id]=b)}function l(x){let S=i.createBuffer(),M=x.__size,E=x.usage;return i.bindBuffer(i.UNIFORM_BUFFER,S),i.bufferData(i.UNIFORM_BUFFER,M,E),i.bindBuffer(i.UNIFORM_BUFFER,null),S}function c(x){let S=s[x.id],M=x.uniforms,E=x.__cache;i.bindBuffer(i.UNIFORM_BUFFER,S);for(let b=0,y=M.length;b<y;b++){let v=M[b];if(Array.isArray(v))for(let I=0,A=v.length;I<A;I++)u(v[I],b,I,E);else u(v,b,0,E)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function u(x,S,M,E){if(d(x,S,M,E)===!0){let b=x.__offset,y=x.value;if(Array.isArray(y)){let v=0;for(let I=0;I<y.length;I++){let A=y[I],P=_(A,!0);h(A,x.__data,v),v+=P.storage/Float32Array.BYTES_PER_ELEMENT}}else h(y,x.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,b,x.__data)}}function h(x,S,M){typeof x=="number"||typeof x=="boolean"?S[M]=x:x.isMatrix3?(S[M]=x.elements[0],S[M+1]=x.elements[1],S[M+2]=x.elements[2],S[M+3]=0,S[M+4]=x.elements[3],S[M+5]=x.elements[4],S[M+6]=x.elements[5],S[M+7]=0,S[M+8]=x.elements[6],S[M+9]=x.elements[7],S[M+10]=x.elements[8],S[M+11]=0):ArrayBuffer.isView(x)?S.set(x.subarray(0,S.length-M),M):x.toArray(S,M)}function d(x,S,M,E){let b=x.value,y=S+"_"+M;if(Array.isArray(b)){E[y]===void 0&&(E[y]=[]);let v=E[y],I=!1;for(let A=0;A<b.length;A++)f(b[A],v,A)===!0&&(I=!0);return I}return f(b,E,y)}function f(x,S,M){if(S[M]===void 0)return typeof x=="number"||typeof x=="boolean"?S[M]=x:ArrayBuffer.isView(x)?S[M]=x.slice():S[M]=x.clone(),!0;{let E=S[M];if(typeof x=="number"||typeof x=="boolean"){if(E!==x)return S[M]=x,!0}else{if(ArrayBuffer.isView(x))return!0;if(E.equals(x)===!1)return E.copy(x),!0}}return!1}function p(x){let S=x.uniforms,M=0,E=16;for(let y=0,v=S.length;y<v;y++){let I=Array.isArray(S[y])?S[y]:[S[y]];for(let A=0,P=I.length;A<P;A++){let B=I[A],L=Array.isArray(B.value)?B.value:[B.value],N=Array.isArray(S[y])||Array.isArray(B.value),F=M;for(let H=0,X=L.length;H<X;H++){let V=L[H],j=_(V,N),$=M%E,ie=$%j.boundary,me=$+ie;M+=ie,me!==0&&E-me<j.storage&&(M+=E-me),H===0&&(F=M),M+=j.storage}let k=B.type==="int"?Int32Array:B.type==="uint"?Uint32Array:Float32Array;B.__data=new k((M-F)/Float32Array.BYTES_PER_ELEMENT),B.__offset=F}}let b=M%E;return b>0&&(M+=E-b),x.__size=M,x.__cache={},this}function _(x,S){let M={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(M.boundary=4,M.storage=4):x.isVector2?(M.boundary=8,M.storage=8):x.isVector3||x.isColor?(M.boundary=16,M.storage=12):x.isVector4?(M.boundary=16,M.storage=16):x.isMatrix3?(M.boundary=16,M.storage=48):x.isMatrix4?(M.boundary=16,M.storage=64):x.isTexture?Ne("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(x)?(M.boundary=16,M.storage=x.byteLength):Ne("WebGLRenderer: Unsupported uniform value type.",x),S===!0&&(M.boundary=16,M.storage=Math.ceil(M.storage/16)*16),M}function m(x){let S=x.target;S.removeEventListener("dispose",m),i.deleteBuffer(s[S.id]),delete s[S.id],delete r[S.id]}function g(){for(let x in s)i.deleteBuffer(s[x]);s={},r={}}return{bind:o,update:a,dispose:g}}var fb=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Ri=null;function pb(){return Ri===null&&(Ri=new ds(fb,16,16,vs,mn),Ri.name="DFG_LUT",Ri.minFilter=Lt,Ri.magFilter=Lt,Ri.wrapS=Un,Ri.wrapT=Un,Ri.generateMipmaps=!1,Ri.needsUpdate=!0),Ri}var zc=class{constructor(e={}){let{canvas:t=Y0(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:h=!1,reversedDepthBuffer:d=!1,outputBufferType:f=On}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=o;let _=f,m=new Set([nc,tc,ec]),g=new Set([On,ci,co,tr,Zl,Jl]),x=new Uint32Array(4),S=new Int32Array(4),M={textures:[],min:[],max:[],resolution:[],intensity:[]},E=null,b=null,y=[],v=[],I=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Ti,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let A=this,P=!1,B=null,L=null,N=null,F=null;this._outputColorSpace=Bt;let k=0,H=0,X=null,V=-1,j=null,$=new lt,ie=new lt,me=null,Y=new Te(0),oe=0,Ee=t.width,Ue=t.height,xe=1,Xe=null,St=null,De=new lt(0,0,Ee,Ue),st=new lt(0,0,Ee,Ue),_t=!1,Fe=new Mi,wt=new Nl,It=!1,gn=!1,yt=new Be,wn=new D,Ut=new lt,Ht={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},jt=!1;function $t(){return X===null?xe:1}let C=n;function Dt(T,O){return t.getContext(T,O)}let mt,nt,ue,dt,ze,ke,R,w,G,re,ne,le,he,Q,ee,ce,we,U,Z,se,ae,de,_e;try{let T={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:h};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"188"}`),t.addEventListener("webglcontextlost",qe,!1),t.addEventListener("webglcontextrestored",Ae,!1),t.addEventListener("webglcontextcreationerror",ge,!1),C===null){let O="webgl2";if(C=Dt(O,T),C===null)throw Dt(O)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}He()}catch(T){throw t.removeEventListener("webglcontextlost",qe,!1),t.removeEventListener("webglcontextrestored",Ae,!1),t.removeEventListener("webglcontextcreationerror",ge,!1),Ve("WebGLRenderer: "+T.message),T}function He(){mt=new T1(C),mt.init(),ae=new ab(C,mt),nt=new p1(C,mt,e,ae),ue=new rb(C,mt),nt.reversedDepthBuffer&&d&&ue.buffers.depth.setReversed(!0),L=C.createFramebuffer(),N=C.createFramebuffer(),F=C.createFramebuffer(),dt=new R1(C),ze=new Xv,ke=new ob(C,mt,ue,ze,nt,ae,dt),R=new w1(A),w=new A_(C),de=new d1(C,w),G=new E1(C,w,dt,de),re=new I1(C,G,w,de,dt),U=new C1(C,nt,ke),ee=new m1(ze),ne=new Wv(A,R,mt,nt,de,ee),le=new hb(A,ze),he=new Yv,Q=new Qv(mt),we=new h1(A,R,ue,re,p,l),ce=new sb(A,re,nt),_e=new db(C,dt,nt,ue),Z=new f1(C,mt,dt),se=new A1(C,mt,dt),dt.programs=ne.programs,A.capabilities=nt,A.extensions=mt,A.properties=ze,A.renderLists=he,A.shadowMap=ce,A.state=ue,A.info=dt}_!==On&&(I=new L1(_,t.width,t.height,a,s,r));let te=new od(A,C);this.xr=te,this.getContext=function(){return C},this.getContextAttributes=function(){return C.getContextAttributes()},this.forceContextLoss=function(){let T=mt.get("WEBGL_lose_context");T&&T.loseContext()},this.forceContextRestore=function(){let T=mt.get("WEBGL_lose_context");T&&T.restoreContext()},this.getPixelRatio=function(){return xe},this.setPixelRatio=function(T){T===void 0||T===xe||(xe=T,this.setSize(Ee,Ue,!1))},this.getSize=function(T){return T.set(Ee,Ue)},this.setSize=function(T,O,K=!0){if(te.isPresenting){Ne("WebGLRenderer: Can't change size while VR device is presenting.");return}Ee=T,Ue=O,t.width=Math.floor(T*xe),t.height=Math.floor(O*xe),K===!0&&(t.style.width=T+"px",t.style.height=O+"px"),I!==null&&I.setSize(t.width,t.height),this.setViewport(0,0,T,O)},this.getDrawingBufferSize=function(T){return T.set(Ee*xe,Ue*xe).floor()},this.setDrawingBufferSize=function(T,O,K){Ee=T,Ue=O,xe=K,t.width=Math.floor(T*K),t.height=Math.floor(O*K),I!==null&&I.setSize(t.width,t.height),this.setViewport(0,0,T,O)},this.setEffects=function(T){if(_===On){Ve("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(T){for(let O=0;O<T.length;O++)if(T[O].isOutputPass===!0){Ne("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}I.setEffects(T||[])},this.getCurrentViewport=function(T){return T.copy($)},this.getViewport=function(T){return T.copy(De)},this.setViewport=function(T,O,K,W){T.isVector4?De.set(T.x,T.y,T.z,T.w):De.set(T,O,K,W),ue.viewport($.copy(De).multiplyScalar($t()).round())},this.getScissor=function(T){return T.copy(st)},this.setScissor=function(T,O,K,W){T.isVector4?st.set(T.x,T.y,T.z,T.w):st.set(T,O,K,W),ue.scissor(ie.copy(st).multiplyScalar($t()).round())},this.getScissorTest=function(){return _t},this.setScissorTest=function(T){ue.setScissorTest(_t=T)},this.setOpaqueSort=function(T){Xe=T},this.setTransparentSort=function(T){St=T},this.getClearColor=function(T){return T.copy(we.getClearColor())},this.setClearColor=function(){we.setClearColor(...arguments)},this.getClearAlpha=function(){return we.getClearAlpha()},this.setClearAlpha=function(){we.setClearAlpha(...arguments)},this.clear=function(T=!0,O=!0,K=!0){let W=0;if(T){let q=!1;if(X!==null){let fe=X.texture.format;q=m.has(fe)}if(q){let fe=X.texture.type,Re=g.has(fe),pe=we.getClearColor(),Me=we.getClearAlpha(),Oe=pe.r,Ye=pe.g,it=pe.b;Re?(x[0]=Oe,x[1]=Ye,x[2]=it,x[3]=Me,C.clearBufferuiv(C.COLOR,0,x)):(S[0]=Oe,S[1]=Ye,S[2]=it,S[3]=Me,C.clearBufferiv(C.COLOR,0,S))}else W|=C.COLOR_BUFFER_BIT}O&&(W|=C.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),K&&(W|=C.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),W!==0&&C.clear(W)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(T){T.setRenderer(this),B=T},this.dispose=function(){t.removeEventListener("webglcontextlost",qe,!1),t.removeEventListener("webglcontextrestored",Ae,!1),t.removeEventListener("webglcontextcreationerror",ge,!1),I!==null&&I.dispose(),we.dispose(),he.dispose(),Q.dispose(),ke.dispose(),ze.dispose(),R.dispose(),re.dispose(),G.dispose(),de.dispose(),_e.dispose(),ne.dispose(),te.dispose(),te.removeEventListener("sessionstart",za),te.removeEventListener("sessionend",Eo),pi.stop()};function qe(T){T.preventDefault(),Xo("WebGLRenderer: Context Lost."),P=!0}function Ae(){Xo("WebGLRenderer: Context Restored."),P=!1;let T=dt.autoReset,O=ce.enabled,K=ce.autoUpdate,W=ce.needsUpdate,q=ce.type;He(),dt.autoReset=T,ce.enabled=O,ce.autoUpdate=K,ce.needsUpdate=W,ce.type=q}function ge(T){Ve("WebGLRenderer: A WebGL context could not be created. Reason: ",T.statusMessage)}function Ge(T){let O=T.target;O.removeEventListener("dispose",Ge),Ot(O)}function Ot(T){Nn(T),ze.remove(T)}function Nn(T){let O=ze.get(T).programs;O!==void 0&&(O.forEach(function(K){ne.releaseProgram(K)}),(T.isShaderMaterial||T.isNodeMaterial)&&ne.releaseShaderCache(T))}this.renderBufferDirect=function(T,O,K,W,q,fe){O===null&&(O=Ht);let Re=q.isMesh&&q.matrixWorld.determinantAffine()<0,pe=fn(T,O,K,W,q);ue.setMaterial(W,Re);let Me=K.index,Oe=1;if(W.wireframe===!0){if(Me=G.getWireframeAttribute(K),Me===void 0)return;Oe=2}let Ye=K.drawRange,it=K.attributes.position,Pe=Ye.start*Oe,tt=(Ye.start+Ye.count)*Oe;fe!==null&&(Pe=Math.max(Pe,fe.start*Oe),tt=Math.min(tt,(fe.start+fe.count)*Oe)),Me!==null?(Pe=Math.max(Pe,0),tt=Math.min(tt,Me.count)):it!=null&&(Pe=Math.max(Pe,0),tt=Math.min(tt,it.count));let Vt=tt-Pe;if(Vt<0||Vt===1/0)return;de.setup(q,W,pe,K,Me);let Tt,xt=Z;if(Me!==null&&(Tt=w.get(Me),xt=se,xt.setIndex(Tt)),q.isMesh)W.wireframe===!0?(ue.setLineWidth(W.wireframeLinewidth*$t()),xt.setMode(C.LINES)):xt.setMode(C.TRIANGLES);else if(q.isLine){let _n=W.linewidth;_n===void 0&&(_n=1),ue.setLineWidth(_n*$t()),q.isLineSegments?xt.setMode(C.LINES):q.isLineLoop?xt.setMode(C.LINE_LOOP):xt.setMode(C.LINE_STRIP)}else q.isPoints?xt.setMode(C.POINTS):q.isSprite&&xt.setMode(C.TRIANGLES);if(q.isBatchedMesh)if(mt.get("WEBGL_multi_draw"))xt.renderMultiDraw(q._multiDrawStarts,q._multiDrawCounts,q._multiDrawCount);else{let _n=q._multiDrawStarts,Ce=q._multiDrawCounts,Tn=q._multiDrawCount,ct=Me?w.get(Me).bytesPerElement:1,Is=ze.get(W).currentProgram.getUniforms();for(let yn=0;yn<Tn;yn++)Is.setValue(C,"_gl_DrawID",yn),xt.render(_n[yn]/ct,Ce[yn])}else if(q.isInstancedMesh)xt.renderInstances(Pe,Vt,q.count);else if(K.isInstancedBufferGeometry){let _n=K._maxInstanceCount!==void 0?K._maxInstanceCount:1/0,Ce=Math.min(K.instanceCount,_n);xt.renderInstances(Pe,Vt,Ce)}else xt.render(Pe,Vt)};function To(T,O,K,W){B!==null&&T.isNodeMaterial&&B.setObject(W,T),It===!0&&ee.setState(T,K,!1),T.transparent===!0&&T.side===on&&T.forceSinglePass===!1?(T.side=In,T.needsUpdate=!0,Le(T,O,W),T.side=wi,T.needsUpdate=!0,Le(T,O,W),T.side=on):Le(T,O,W)}this.compile=function(T,O,K=null){K===null&&(K=T),B!==null&&B.renderStart(T,O,K),b=Q.get(K),b.init(O),v.push(b),K.traverseVisible(function(q){q.isLight&&q.layers.test(O.layers)&&(b.pushLight(q),q.castShadow&&b.pushShadow(q))}),T!==K&&T.traverseVisible(function(q){q.isLight&&q.layers.test(O.layers)&&(b.pushLight(q),q.castShadow&&b.pushShadow(q))}),b.setupLights(),B!==null&&B.updateLights(b.state.lightsArray),gn=this.localClippingEnabled,It=ee.init(this.clippingPlanes,gn),It===!0&&ee.setGlobalState(this.clippingPlanes,O),B!==null&&ce.render(b.state.shadowsArray,K,O);let W=new Set;return T.traverse(function(q){if(!(q.isMesh||q.isPoints||q.isLine||q.isSprite))return;let fe=q.material;if(fe)if(Array.isArray(fe))for(let Re=0;Re<fe.length;Re++){let pe=fe[Re];To(pe,K,O,q),W.add(pe)}else To(fe,K,O,q),W.add(fe)}),b=v.pop(),B!==null&&B.renderEnd(),W},this.compileAsync=function(T,O,K=null){let W=this.compile(T,O,K);return new Promise(q=>{function fe(){if(W.forEach(function(Re){let Me=ze.get(Re).currentProgram;(Me===void 0||Me.isReady())&&W.delete(Re)}),W.size===0){q(T);return}setTimeout(fe,10)}mt.get("KHR_parallel_shader_compile")!==null?fe():setTimeout(fe,10)})};let is=null;function Pu(T){is&&is(T)}function za(){pi.stop()}function Eo(){pi.start()}let pi=new Mp;pi.setAnimationLoop(Pu),typeof self<"u"&&pi.setContext(self),this.setAnimationLoop=function(T){is=T,te.setAnimationLoop(T),T===null?pi.stop():pi.start()},te.addEventListener("sessionstart",za),te.addEventListener("sessionend",Eo),this.render=function(T,O){if(O!==void 0&&O.isCamera!==!0){Ve("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(P===!0)return;B!==null&&B.renderStart(T,O);let K=te.enabled===!0&&te.isPresenting===!0,W=I!==null&&(X===null||K)&&I.begin(A,X);if(T.matrixWorldAutoUpdate===!0&&T.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),te.enabled===!0&&te.isPresenting===!0&&(I===null||I.isCompositing()===!1)&&(te.cameraAutoUpdate===!0&&te.updateCamera(O),O=te.getCamera()),T.isScene===!0&&T.onBeforeRender(A,T,O,X),b=Q.get(T,v.length),b.init(O),b.state.textureUnits=ke.getTextureUnits(),v.push(b),yt.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),O.isArrayCamera?wt.setFromArrayCamera(O):Fe.setFromProjectionMatrix(yt,Yn,O.reversedDepth),gn=this.localClippingEnabled,It=ee.init(this.clippingPlanes,gn),E=he.get(T,y.length),E.init(),y.push(E),this.info.render.frame++,te.enabled===!0&&te.isPresenting===!0){let Re=A.xr.getDepthSensingMesh();Re!==null&&vr(Re,O,-1/0,A.sortObjects)}vr(T,O,0,A.sortObjects),E.finish(),B!==null&&B.updateLights(b.state.lightsArray),A.sortObjects===!0&&E.sort(Xe,St),jt=te.enabled===!1||te.isPresenting===!1||te.hasDepthSensing()===!1,jt&&we.addToRenderList(E,T),this.info.autoReset===!0&&this.info.reset(),It===!0&&ee.beginShadows();let q=b.state.shadowsArray;if(ce.render(q,T,O),It===!0&&ee.endShadows(),(W&&I.hasRenderPass())===!1){let Re=E.opaque,pe=E.transmissive;if(b.setupLights(),O.isArrayCamera){let Me=O.cameras;if(pe.length>0)for(let Oe=0,Ye=Me.length;Oe<Ye;Oe++){let it=Me[Oe];z(Re,pe,T,it)}jt&&we.render(T);for(let Oe=0,Ye=Me.length;Oe<Ye;Oe++){let it=Me[Oe];Ao(E,T,it,it.viewport)}}else pe.length>0&&z(Re,pe,T,O),jt&&we.render(T),Ao(E,T,O)}X!==null&&H===0&&(ke.updateMultisampleRenderTarget(X),ke.updateRenderTargetMipmap(X)),W&&I.end(A),T.isScene===!0&&T.onAfterRender(A,T,O),de.resetDefaultState(),V=-1,j=null,v.pop(),v.length>0?(b=v[v.length-1],ke.setTextureUnits(b.state.textureUnits),It===!0&&ee.setGlobalState(A.clippingPlanes,b.state.camera)):b=null,y.pop(),y.length>0?E=y[y.length-1]:E=null,B!==null&&B.renderEnd()};function vr(T,O,K,W){if(T.visible===!1)return;if(T.layers.test(O.layers)){if(T.isGroup)K=T.renderOrder;else if(T.isLOD)T.autoUpdate===!0&&T.update(O);else if(T.isLight)b.pushLight(T),T.castShadow&&b.pushShadow(T);else if(T.isSprite){let Re=O.isArrayCamera?wt:Fe;if(!T.frustumCulled||T.intersectsFrustum(Re)){W&&Ut.setFromMatrixPosition(T.matrixWorld).applyMatrix4(yt);let pe=re.update(T),Me=T.material;Me.visible&&E.push(T,pe,Me,K,Ut.z,null,O)}}else if(T.isMesh||T.isLine||T.isPoints){let Re=O.isArrayCamera?wt:Fe;if(!T.frustumCulled||T.intersectsFrustum(Re)){let pe=re.update(T),Me=T.material;if(W&&(T.boundingSphere!==void 0?(T.boundingSphere===null&&T.computeBoundingSphere(),Ut.copy(T.boundingSphere.center)):(pe.boundingSphere===null&&pe.computeBoundingSphere(),Ut.copy(pe.boundingSphere.center)),Ut.applyMatrix4(T.matrixWorld).applyMatrix4(yt)),Array.isArray(Me)){let Oe=pe.groups;for(let Ye=0,it=Oe.length;Ye<it;Ye++){let Pe=Oe[Ye],tt=Me[Pe.materialIndex];tt&&tt.visible&&E.push(T,pe,tt,K,Ut.z,Pe,O)}}else Me.visible&&E.push(T,pe,Me,K,Ut.z,null,O)}}}let fe=T.children;for(let Re=0,pe=fe.length;Re<pe;Re++)vr(fe[Re],O,K,W)}function Ao(T,O,K,W){let{opaque:q,transmissive:fe,transparent:Re}=T;b.setupLightsView(K),It===!0&&ee.setGlobalState(A.clippingPlanes,K),W&&ue.viewport($.copy(W)),q.length>0&&J(q,O,K),fe.length>0&&J(fe,O,K),Re.length>0&&J(Re,O,K),ue.buffers.depth.setTest(!0),ue.buffers.depth.setMask(!0),ue.buffers.color.setMask(!0),ue.setPolygonOffset(!1)}function z(T,O,K,W){if((K.isScene===!0?K.overrideMaterial:null)!==null)return;if(b.state.transmissionRenderTarget[W.id]===void 0){let Pe=mt.has("EXT_color_buffer_half_float")||mt.has("EXT_color_buffer_float");b.state.transmissionRenderTarget[W.id]=new An(1,1,{generateMipmaps:!0,type:Pe?mn:On,minFilter:li,samples:Math.max(4,nt.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Qe.workingColorSpace})}let fe=b.state.transmissionRenderTarget[W.id],Re=W.viewport||$;fe.setSize(Re.z*A.transmissionResolutionScale,Re.w*A.transmissionResolutionScale);let pe=A.getRenderTarget(),Me=A.getActiveCubeFace(),Oe=A.getActiveMipmapLevel();A.setRenderTarget(fe),A.getClearColor(Y),oe=A.getClearAlpha(),oe<1&&A.setClearColor(16777215,.5),A.clear(),jt&&we.render(K);let Ye=A.toneMapping;A.toneMapping=Ti;let it=W.viewport;if(W.viewport!==void 0&&(W.viewport=void 0),b.setupLightsView(W),It===!0&&ee.setGlobalState(A.clippingPlanes,W),J(T,K,W),ke.updateMultisampleRenderTarget(fe),ke.updateRenderTargetMipmap(fe),mt.has("WEBGL_multisampled_render_to_texture")===!1){let Pe=!1;for(let tt=0,Vt=O.length;tt<Vt;tt++){let Tt=O[tt],{object:xt,geometry:_n,material:Ce,group:Tn}=Tt;if(Ce.side===on&&xt.layers.test(W.layers)){let ct=Ce.side;Ce.side=In,Ce.needsUpdate=!0,ye(xt,K,W,_n,Ce,Tn),Ce.side=ct,Ce.needsUpdate=!0,Pe=!0}}Pe===!0&&(ke.updateMultisampleRenderTarget(fe),ke.updateRenderTargetMipmap(fe))}A.setRenderTarget(pe,Me,Oe),A.setClearColor(Y,oe),it!==void 0&&(W.viewport=it),A.toneMapping=Ye}function J(T,O,K){let W=O.isScene===!0?O.overrideMaterial:null;for(let q=0,fe=T.length;q<fe;q++){let Re=T[q],{object:pe,geometry:Me,group:Oe}=Re,Ye=Re.material;Ye.allowOverride===!0&&W!==null&&(Ye=W),pe.layers.test(K.layers)&&ye(pe,O,K,Me,Ye,Oe)}}function ye(T,O,K,W,q,fe){B!==null&&q.isNodeMaterial&&B.setObject(T,q),T.onBeforeRender(A,O,K,W,q,fe),T.modelViewMatrix.multiplyMatrices(K.matrixWorldInverse,T.matrixWorld),T.normalMatrix.getNormalMatrix(T.modelViewMatrix),q.onBeforeRender(A,O,K,W,T,fe),q.transparent===!0&&q.side===on&&q.forceSinglePass===!1?(q.side=In,q.needsUpdate=!0,A.renderBufferDirect(K,O,W,q,T,fe),q.side=wi,q.needsUpdate=!0,A.renderBufferDirect(K,O,W,q,T,fe),q.side=on):A.renderBufferDirect(K,O,W,q,T,fe),T.onAfterRender(A,O,K,W,q,fe)}function Ze(T){let O=0;for(let K of T)K.texture!==null&&O++;return O}function Le(T,O,K){O.isScene!==!0&&(O=Ht);let W=ze.get(T),q=b.state.lights,fe=b.state.shadowsArray,Re=q.state.version,pe=ne.getParameters(T,q.state,fe,O,K,b.state.lightProbeGridArray),Me=ne.getProgramCacheKey(pe),Oe=W.programs;W.environment=T.isMeshStandardMaterial||T.isMeshLambertMaterial||T.isMeshPhongMaterial?O.environment:null,W.fog=O.fog;let Ye=T.isMeshStandardMaterial||T.isMeshLambertMaterial&&!T.envMap||T.isMeshPhongMaterial&&!T.envMap;W.envMap=R.get(T.envMap||W.environment,Ye),W.envMapRotation=W.environment!==null&&T.envMap===null?O.environmentRotation:T.envMapRotation,Oe===void 0&&(T.addEventListener("dispose",Ge),Oe=new Map,W.programs=Oe,W.programVariants=new Map);let it=Oe.get(Me);if(it!==void 0){if(W.currentProgram===it&&W.lightsStateVersion===Re)return Wt(T,pe),it}else pe.uniforms=ne.getUniforms(T),B!==null&&T.isNodeMaterial&&B.build(T,K,pe),T.onBeforeCompile(pe,A),it=ne.acquireProgram(pe,Me),Oe.set(Me,it),W.uniforms=pe.uniforms;let Pe=W.uniforms;return(!T.isShaderMaterial&&!T.isRawShaderMaterial||T.clipping===!0)&&(Pe.clippingPlanes=ee.uniform),Wt(T,pe),W.needsLights=ss(T),W.lightsStateVersion=Re,W.needsLights&&(Pe.ambientLightColor.value=q.state.ambient,Pe.sunLights.value=q.state.sun,Pe.sunLightShadows.value=q.state.sunShadow,Pe.directionalLights.value=q.state.directional,Pe.directionalLightShadows.value=q.state.directionalShadow,Pe.spotLights.value=q.state.spot,Pe.spotLightShadows.value=q.state.spotShadow,Pe.rectAreaLights.value=q.state.rectArea,Pe.ltc_1.value=q.state.rectAreaLTC1,Pe.ltc_2.value=q.state.rectAreaLTC2,Pe.pointLights.value=q.state.point,Pe.pointLightShadows.value=q.state.pointShadow,Pe.hemisphereLights.value=q.state.hemi,Pe.sunShadowMatrix.value=q.state.sunShadowMatrix,Pe.sunShadowCascade.value=q.state.sunShadowCascade,Pe.directionalShadowMatrix.value=q.state.directionalShadowMatrix,Pe.spotLightMatrix.value=q.state.spotLightMatrix,Pe.spotLightMap.value=q.state.spotLightMap,Pe.pointShadowMatrix.value=q.state.pointShadowMatrix),W.numLightProbeGrids=Ze(b.state.lightProbeGridArray),W.currentProgram=it,W.uniformsList=null,it}function rt(T,O,K,W,q){let fe=ze.get(T),Re=fe.currentProgram.id+","+W+","+q,pe=fe.programVariants.get(Re);return pe===void 0?(pe=Le(T,O,K),fe.programVariants.set(Re,pe)):(fe.currentProgram=pe,fe.uniformsList=null,fe.outputColorSpace=W,fe.toneMapping=q),pe}function Zt(T){if(T.uniformsList===null){let O=T.currentProgram.getUniforms();T.uniformsList=ho.seqWithValue(O.seq,T.uniforms)}return T.uniformsList}function Wt(T,O){let K=ze.get(T);K.outputColorSpace=O.outputColorSpace,K.batching=O.batching,K.batchingColor=O.batchingColor,K.instancing=O.instancing,K.instancingColor=O.instancingColor,K.instancingMorph=O.instancingMorph,K.skinning=O.skinning,K.morphTargets=O.morphTargets,K.morphNormals=O.morphNormals,K.morphColors=O.morphColors,K.morphTargetsCount=O.morphTargetsCount,K.numClippingPlanes=O.numClippingPlanes,K.numIntersection=O.numClipIntersection,K.vertexAlphas=O.vertexAlphas,K.vertexTangents=O.vertexTangents,K.toneMapping=O.toneMapping}function fn(T,O,K,W,q){O.isScene!==!0&&(O=Ht),ke.resetTextureUnits();let fe=O.fog,Re=W.isMeshStandardMaterial||W.isMeshLambertMaterial||W.isMeshPhongMaterial?O.environment:null,pe=X===null?A.outputColorSpace:X.isXRRenderTarget===!0?X.texture.colorSpace:Qe.workingColorSpace,Me=W.isMeshStandardMaterial||W.isMeshLambertMaterial&&!W.envMap||W.isMeshPhongMaterial&&!W.envMap,Oe=R.get(W.envMap||Re,Me),Ye=W.vertexColors===!0&&!!K.attributes.color&&K.attributes.color.itemSize===4,it=!!K.attributes.tangent&&(!!W.normalMap||W.anisotropy>0),Pe=!!K.morphAttributes.position,tt=!!K.morphAttributes.normal,Vt=!!K.morphAttributes.color,Tt=Ti;W.toneMapped&&(X===null||X.isXRRenderTarget===!0)&&(Tt=A.toneMapping);let xt=K.morphAttributes.position||K.morphAttributes.normal||K.morphAttributes.color,_n=xt!==void 0?xt.length:0,Ce=ze.get(W),Tn=b.state.lights;if(It===!0&&(gn===!0||T!==j)){let Pt=T===j&&W.id===V;ee.setState(W,T,Pt)}let ct=!1,Is=!1;W.version===Ce.__version?Ce.needsLights&&Ce.lightsStateVersion!==Tn.state.version||q.isBatchedMesh&&Ce.batching===!1||!q.isBatchedMesh&&Ce.batching===!0||q.isBatchedMesh&&Ce.batchingColor===!0&&q._colorsTexture===null||q.isBatchedMesh&&Ce.batchingColor===!1&&q._colorsTexture!==null||q.isInstancedMesh&&Ce.instancing===!1||!q.isInstancedMesh&&Ce.instancing===!0||q.isSkinnedMesh&&Ce.skinning===!1||!q.isSkinnedMesh&&Ce.skinning===!0||q.isInstancedMesh&&Ce.instancingColor===!0&&q.instanceColor===null||q.isInstancedMesh&&Ce.instancingColor===!1&&q.instanceColor!==null||q.isInstancedMesh&&Ce.instancingMorph===!0&&q.morphTexture===null||q.isInstancedMesh&&Ce.instancingMorph===!1&&q.morphTexture!==null||Ce.envMap!==Oe||W.fog===!0&&Ce.fog!==fe||Ce.numClippingPlanes!==void 0&&(Ce.numClippingPlanes!==ee.numPlanes||Ce.numIntersection!==ee.numIntersection)||Ce.vertexAlphas!==Ye||Ce.vertexTangents!==it||Ce.morphTargets!==Pe||Ce.morphNormals!==tt||Ce.morphColors!==Vt||Ce.morphTargetsCount!==_n||Ce.numLightProbeGrids!==Ze(b.state.lightProbeGridArray)?ct=!0:(Ce.outputColorSpace!==pe||Ce.toneMapping!==Tt)&&(Is=!0):(ct=!0,Ce.__version=W.version);let yn=Ce.currentProgram;(ct===!0||Is===!0)&&(yn=Is===!0?rt(W,O,q,pe,Tt):Le(W,O,q),B&&W.isNodeMaterial&&B.onUpdateProgram(W,yn,Ce));let Ha=!1,rs=!1,Ps=!1,ot=yn.getUniforms(),un=Ce.uniforms;if(ue.useProgram(yn.program)&&(Ha=!0,rs=!0,Ps=!0),W.id!==V&&(V=W.id,rs=!0),Ha||j!==T){ue.buffers.depth.getReversed()&&T.reversedDepth!==!0&&(T._reversedDepth=!0,T.updateProjectionMatrix()),ot.setValue(C,"projectionMatrix",T.projectionMatrix),ot.setValue(C,"viewMatrix",T.matrixWorldInverse);let nn=ot.map.cameraPosition;nn!==void 0&&nn.setValue(C,wn.setFromMatrixPosition(T.matrixWorld)),nt.logarithmicDepthBuffer&&ot.setValue(C,"logDepthBufFC",2/(Math.log(T.far+1)/Math.LN2)),(W.isMeshPhongMaterial||W.isMeshToonMaterial||W.isMeshLambertMaterial||W.isMeshBasicMaterial||W.isMeshStandardMaterial||W.isShaderMaterial)&&ot.setValue(C,"isOrthographic",T.isOrthographicCamera===!0),j!==T&&(j=T,rs=!0,Ps=!0)}if(Ce.needsLights&&(Tn.state.sunShadowMap.length>0&&ot.setValue(C,"sunShadowMap",Tn.state.sunShadowMap,ke),Tn.state.directionalShadowMap.length>0&&ot.setValue(C,"directionalShadowMap",Tn.state.directionalShadowMap,ke),Tn.state.spotShadowMap.length>0&&ot.setValue(C,"spotShadowMap",Tn.state.spotShadowMap,ke),Tn.state.pointShadowMap.length>0&&ot.setValue(C,"pointShadowMap",Tn.state.pointShadowMap,ke)),q.isSkinnedMesh){ot.setOptional(C,q,"bindMatrix"),ot.setOptional(C,q,"bindMatrixInverse");let Pt=q.skeleton;Pt&&(Pt.boneTexture===null&&Pt.computeBoneTexture(),ot.setValue(C,"boneTexture",Pt.boneTexture,ke))}q.isBatchedMesh&&(ot.setOptional(C,q,"batchingTexture"),ot.setValue(C,"batchingTexture",q._matricesTexture,ke),ot.setOptional(C,q,"batchingIdTexture"),ot.setValue(C,"batchingIdTexture",q._indirectTexture,ke),ot.setOptional(C,q,"batchingColorTexture"),q._colorsTexture!==null&&ot.setValue(C,"batchingColorTexture",q._colorsTexture,ke));let ti=K.morphAttributes;if((ti.position!==void 0||ti.normal!==void 0||ti.color!==void 0)&&U.update(q,K,yn),(rs||Ce.receiveShadow!==q.receiveShadow)&&(Ce.receiveShadow=q.receiveShadow,ot.setValue(C,"receiveShadow",q.receiveShadow)),(W.isMeshStandardMaterial||W.isMeshLambertMaterial||W.isMeshPhongMaterial)&&W.envMap===null&&O.environment!==null&&(un.envMapIntensity.value=O.environmentIntensity),un.dfgLUT!==void 0&&(un.dfgLUT.value=pb()),rs){if(ot.setValue(C,"toneMappingExposure",A.toneMappingExposure),Ce.needsLights&&Xt(un,Ps),fe&&W.fog===!0&&le.refreshFogUniforms(un,fe),le.refreshMaterialUniforms(un,W,xe,Ue,b.state.transmissionRenderTarget[T.id]),Ce.needsLights&&Ce.numLightProbeGrids>0){let Pt=M,nn=0;for(let mi of b.state.lightProbeGridArray)mi.texture!==null&&(Pt.textures[nn]=mi.texture,Pt.min[nn]=mi.boundingBox.min,Pt.max[nn]=mi.boundingBox.max,Pt.resolution[nn]=mi.resolution,Pt.intensity[nn]=mi.intensity,nn++);for(let mi in Pt)Pt[mi].length=nn;un.probesSH.value=Pt.textures,un.probesMin.value=Pt.min,un.probesMax.value=Pt.max,un.probesResolution.value=Pt.resolution,un.probesIntensity.value=Pt.intensity}ho.upload(C,Zt(Ce),un,ke)}if(W.isShaderMaterial&&W.uniformsNeedUpdate===!0&&(ho.upload(C,Zt(Ce),un,ke),W.uniformsNeedUpdate=!1),W.isSpriteMaterial&&ot.setValue(C,"center",q.center),ot.setValue(C,"modelViewMatrix",q.modelViewMatrix),ot.setValue(C,"normalMatrix",q.normalMatrix),ot.setValue(C,"modelMatrix",q.matrixWorld),W.uniformsGroups!==void 0){let Pt=W.uniformsGroups;for(let nn=0,mi=Pt.length;nn<mi;nn++){let xf=Pt[nn];_e.update(xf,yn),_e.bind(xf,yn)}}return yn}function Xt(T,O){T.ambientLightColor.needsUpdate=O,T.sunLights.needsUpdate=O,T.sunLightShadows.needsUpdate=O,T.directionalLights.needsUpdate=O,T.directionalLightShadows.needsUpdate=O,T.pointLights.needsUpdate=O,T.pointLightShadows.needsUpdate=O,T.spotLights.needsUpdate=O,T.spotLightShadows.needsUpdate=O,T.rectAreaLights.needsUpdate=O,T.hemisphereLights.needsUpdate=O}function ss(T){return T.isMeshLambertMaterial||T.isMeshToonMaterial||T.isMeshPhongMaterial||T.isMeshStandardMaterial||T.isShadowMaterial||T.isShaderMaterial&&T.lights===!0}this.getActiveCubeFace=function(){return k},this.getActiveMipmapLevel=function(){return H},this.getRenderTarget=function(){return X},this.setRenderTargetTextures=function(T,O,K){let W=ze.get(T);W.__autoAllocateDepthBuffer=T.resolveDepthBuffer===!1,W.__autoAllocateDepthBuffer===!1&&(W.__useRenderToTexture=!1),ze.get(T.texture).__webglTexture=O,ze.get(T.depthTexture).__webglTexture=W.__autoAllocateDepthBuffer?void 0:K,W.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(T,O){let K=ze.get(T);K.__webglFramebuffer=O,K.__useDefaultFramebuffer=O===void 0},this.setRenderTarget=function(T,O=0,K=0){X=T,k=O,H=K;let W=null,q=!1,fe=!1;if(T){let pe=ze.get(T);if(pe.__useDefaultFramebuffer!==void 0){ue.bindFramebuffer(C.FRAMEBUFFER,pe.__webglFramebuffer),$.copy(T.viewport),ie.copy(T.scissor),me=T.scissorTest,ue.viewport($),ue.scissor(ie),ue.setScissorTest(me),V=-1;return}else if(pe.__webglFramebuffer===void 0)ke.setupRenderTarget(T);else if(pe.__hasExternalTextures)ke.rebindTextures(T,ze.get(T.texture).__webglTexture,ze.get(T.depthTexture).__webglTexture);else if(T.depthBuffer){let Ye=T.depthTexture;if(pe.__boundDepthTexture!==Ye){if(Ye!==null&&ze.has(Ye)&&(T.width!==Ye.image.width||T.height!==Ye.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");ke.setupDepthRenderbuffer(T)}}let Me=T.texture;(Me.isData3DTexture||Me.isDataArrayTexture||Me.isCompressedArrayTexture)&&(fe=!0);let Oe=ze.get(T).__webglFramebuffer;T.isWebGLCubeRenderTarget?(Array.isArray(Oe[O])?W=Oe[O][K]:W=Oe[O],q=!0):T.samples>0&&ke.useMultisampledRTT(T)===!1?W=ze.get(T).__webglMultisampledFramebuffer:Array.isArray(Oe)?W=Oe[K]:W=Oe,$.copy(T.viewport),ie.copy(T.scissor),me=T.scissorTest}else $.copy(De).multiplyScalar(xe).round(),ie.copy(st).multiplyScalar(xe).round(),me=_t;if(K!==0&&(W=L),ue.bindFramebuffer(C.FRAMEBUFFER,W)&&ue.drawBuffers(T,W),ue.viewport($),ue.scissor(ie),ue.setScissorTest(me),q){let pe=ze.get(T.texture);C.framebufferTexture2D(C.FRAMEBUFFER,C.COLOR_ATTACHMENT0,C.TEXTURE_CUBE_MAP_POSITIVE_X+O,pe.__webglTexture,K)}else if(fe){let pe=O;for(let Me=0;Me<T.textures.length;Me++){let Oe=ze.get(T.textures[Me]);C.framebufferTextureLayer(C.FRAMEBUFFER,C.COLOR_ATTACHMENT0+Me,Oe.__webglTexture,K,pe)}}else if(T!==null&&K!==0){let pe=ze.get(T.texture);C.framebufferTexture2D(C.FRAMEBUFFER,C.COLOR_ATTACHMENT0,C.TEXTURE_2D,pe.__webglTexture,K)}V=-1};function Cs(T){let O=ze.get(T);return(O.__readFormat!==T.format||O.__readType!==T.type)&&(O.__readFormat=T.format,O.__readType=T.type,O.__formatReadable=nt.textureFormatReadable(T.format),O.__typeReadable=nt.textureTypeReadable(T.type)),O}this.readRenderTargetPixels=function(T,O,K,W,q,fe,Re,pe=0){if(!(T&&T.isWebGLRenderTarget)){Ve("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Me=ze.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&Re!==void 0&&(Me=Me[Re]),Array.isArray(Me)&&(Me=Me[0]),Me){let Oe=ue.getBoundFramebuffer(C.READ_FRAMEBUFFER);ue.bindFramebuffer(C.READ_FRAMEBUFFER,Me);try{let Ye=T.textures[pe],it=Ye.format,Pe=Ye.type;T.textures.length>1&&C.readBuffer(C.COLOR_ATTACHMENT0+pe);let tt=Cs(Ye);if(tt.__formatReadable===!1){Ve("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(tt.__typeReadable===!1){Ve("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=T.width-W&&K>=0&&K<=T.height-q&&C.readPixels(O,K,W,q,ae.convert(it),ae.convert(Pe),fe)}finally{ue.bindFramebuffer(C.READ_FRAMEBUFFER,Oe)}}},this.readRenderTargetPixelsAsync=async function(T,O,K,W,q,fe,Re,pe=0){if(!(T&&T.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Me=ze.get(T).__webglFramebuffer;if(T.isWebGLCubeRenderTarget&&Re!==void 0&&(Me=Me[Re]),Array.isArray(Me)&&(Me=Me[0]),Me)if(O>=0&&O<=T.width-W&&K>=0&&K<=T.height-q){let Oe=ue.getBoundFramebuffer(C.READ_FRAMEBUFFER);ue.bindFramebuffer(C.READ_FRAMEBUFFER,Me);let Ye=T.textures[pe],it=Ye.format,Pe=Ye.type;T.textures.length>1&&C.readBuffer(C.COLOR_ATTACHMENT0+pe);let tt=Cs(Ye);if(tt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(tt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Vt=C.createBuffer();C.bindBuffer(C.PIXEL_PACK_BUFFER,Vt),C.bufferData(C.PIXEL_PACK_BUFFER,fe.byteLength,C.STREAM_READ),C.readPixels(O,K,W,q,ae.convert(it),ae.convert(Pe),0),C.bindBuffer(C.PIXEL_PACK_BUFFER,null),ue.bindFramebuffer(C.READ_FRAMEBUFFER,Oe);let Tt=C.fenceSync(C.SYNC_GPU_COMMANDS_COMPLETE,0);return C.flush(),await j0(C,Tt,4),C.bindBuffer(C.PIXEL_PACK_BUFFER,Vt),C.getBufferSubData(C.PIXEL_PACK_BUFFER,0,fe),C.bindBuffer(C.PIXEL_PACK_BUFFER,null),C.deleteBuffer(Vt),C.deleteSync(Tt),fe}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(T,O=null,K=0){let W=Math.pow(2,-K),q=Math.floor(T.image.width*W),fe=Math.floor(T.image.height*W),Re=O!==null?O.x:0,pe=O!==null?O.y:0;ke.setTexture2D(T,0),ue.activeTexture(C.TEXTURE0),C.copyTexSubImage2D(C.TEXTURE_2D,K,0,0,Re,pe,q,fe),ue.unbindTexture()},this.copyTextureToTexture=function(T,O,K=null,W=null,q=0,fe=0){let Re,pe,Me,Oe,Ye,it,Pe,tt,Vt,Tt=T.isCompressedTexture?T.mipmaps[fe]:T.image;if(K!==null)Re=K.max.x-K.min.x,pe=K.max.y-K.min.y,Me=K.isBox3?K.max.z-K.min.z:1,Oe=K.min.x,Ye=K.min.y,it=K.isBox3?K.min.z:0;else{let ot=Math.pow(2,-q);Re=Math.floor(T.width*ot),pe=Math.floor(T.height*ot),T.isDataArrayTexture?Me=Tt.depth:T.isData3DTexture?Me=Math.floor(Tt.depth*ot):Me=1,Oe=0,Ye=0,it=0}W!==null?(Pe=W.x,tt=W.y,Vt=W.z):(Pe=0,tt=0,Vt=0);let xt=ae.convert(O.format),_n=ae.convert(O.type),Ce;O.isData3DTexture?(ke.setTexture3D(O,0),Ce=C.TEXTURE_3D):O.isDataArrayTexture||O.isCompressedArrayTexture?(ke.setTexture2DArray(O,0),Ce=C.TEXTURE_2D_ARRAY):(ke.setTexture2D(O,0),Ce=C.TEXTURE_2D),ue.activeTexture(C.TEXTURE0),ue.pixelStorei(C.UNPACK_FLIP_Y_WEBGL,O.flipY),ue.pixelStorei(C.UNPACK_PREMULTIPLY_ALPHA_WEBGL,O.premultiplyAlpha),ue.pixelStorei(C.UNPACK_ALIGNMENT,O.unpackAlignment);let Tn=ue.getParameter(C.UNPACK_ROW_LENGTH),ct=ue.getParameter(C.UNPACK_IMAGE_HEIGHT),Is=ue.getParameter(C.UNPACK_SKIP_PIXELS),yn=ue.getParameter(C.UNPACK_SKIP_ROWS),Ha=ue.getParameter(C.UNPACK_SKIP_IMAGES);ue.pixelStorei(C.UNPACK_ROW_LENGTH,Tt.width),ue.pixelStorei(C.UNPACK_IMAGE_HEIGHT,Tt.height),ue.pixelStorei(C.UNPACK_SKIP_PIXELS,Oe),ue.pixelStorei(C.UNPACK_SKIP_ROWS,Ye),ue.pixelStorei(C.UNPACK_SKIP_IMAGES,it);let rs=T.isDataArrayTexture||T.isData3DTexture,Ps=O.isDataArrayTexture||O.isData3DTexture;if(T.isDepthTexture){let ot=ze.get(T),un=ze.get(O),ti=ze.get(ot.__renderTarget),Pt=ze.get(un.__renderTarget);ue.bindFramebuffer(C.READ_FRAMEBUFFER,ti.__webglFramebuffer),ue.bindFramebuffer(C.DRAW_FRAMEBUFFER,Pt.__webglFramebuffer);for(let nn=0;nn<Me;nn++)rs&&(C.framebufferTextureLayer(C.READ_FRAMEBUFFER,C.COLOR_ATTACHMENT0,ze.get(T).__webglTexture,q,it+nn),C.framebufferTextureLayer(C.DRAW_FRAMEBUFFER,C.COLOR_ATTACHMENT0,ze.get(O).__webglTexture,fe,Vt+nn)),C.blitFramebuffer(Oe,Ye,Oe+Re,Ye+pe,Pe,tt,Pe+Re,tt+pe,C.DEPTH_BUFFER_BIT,C.NEAREST);ue.bindFramebuffer(C.READ_FRAMEBUFFER,null),ue.bindFramebuffer(C.DRAW_FRAMEBUFFER,null)}else if(q!==0||T.isRenderTargetTexture||ze.has(T)){let ot=ze.get(T),un=ze.get(O);ue.bindFramebuffer(C.READ_FRAMEBUFFER,N),ue.bindFramebuffer(C.DRAW_FRAMEBUFFER,F);for(let ti=0;ti<Me;ti++)rs?C.framebufferTextureLayer(C.READ_FRAMEBUFFER,C.COLOR_ATTACHMENT0,ot.__webglTexture,q,it+ti):C.framebufferTexture2D(C.READ_FRAMEBUFFER,C.COLOR_ATTACHMENT0,C.TEXTURE_2D,ot.__webglTexture,q),Ps?C.framebufferTextureLayer(C.DRAW_FRAMEBUFFER,C.COLOR_ATTACHMENT0,un.__webglTexture,fe,Vt+ti):C.framebufferTexture2D(C.DRAW_FRAMEBUFFER,C.COLOR_ATTACHMENT0,C.TEXTURE_2D,un.__webglTexture,fe),q!==0?C.blitFramebuffer(Oe,Ye,Oe+Re,Ye+pe,Pe,tt,Pe+Re,tt+pe,C.COLOR_BUFFER_BIT,C.NEAREST):Ps?C.copyTexSubImage3D(Ce,fe,Pe,tt,Vt+ti,Oe,Ye,Re,pe):C.copyTexSubImage2D(Ce,fe,Pe,tt,Oe,Ye,Re,pe);ue.bindFramebuffer(C.READ_FRAMEBUFFER,null),ue.bindFramebuffer(C.DRAW_FRAMEBUFFER,null)}else Ps?T.isDataTexture||T.isData3DTexture?C.texSubImage3D(Ce,fe,Pe,tt,Vt,Re,pe,Me,xt,_n,Tt.data):O.isCompressedArrayTexture?C.compressedTexSubImage3D(Ce,fe,Pe,tt,Vt,Tt.width,Tt.height,Me,xt,Tt.data):C.texSubImage3D(Ce,fe,Pe,tt,Vt,Re,pe,Me,xt,_n,Tt):T.isDataTexture?C.texSubImage2D(C.TEXTURE_2D,fe,Pe,tt,Re,pe,xt,_n,Tt.data):T.isCompressedTexture?C.compressedTexSubImage2D(C.TEXTURE_2D,fe,Pe,tt,Tt.width,Tt.height,xt,Tt.data):C.texSubImage2D(C.TEXTURE_2D,fe,Pe,tt,Re,pe,xt,_n,Tt);ue.pixelStorei(C.UNPACK_ROW_LENGTH,Tn),ue.pixelStorei(C.UNPACK_IMAGE_HEIGHT,ct),ue.pixelStorei(C.UNPACK_SKIP_PIXELS,Is),ue.pixelStorei(C.UNPACK_SKIP_ROWS,yn),ue.pixelStorei(C.UNPACK_SKIP_IMAGES,Ha),fe===0&&O.generateMipmaps===!0&&O.mipmapsAutoUpdate===!0&&C.generateMipmap(Ce),ue.unbindTexture()},this.initRenderTarget=function(T){ze.get(T).__webglFramebuffer===void 0&&ke.setupRenderTarget(T)},this.initTexture=function(T){T.isCubeTexture?ke.setTextureCube(T,0):T.isData3DTexture?ke.setTexture3D(T,0):T.isDataArrayTexture||T.isCompressedArrayTexture?ke.setTexture2DArray(T,0):ke.setTexture2D(T,0),ue.unbindTexture()},this.resetState=function(){k=0,H=0,X=null,ue.reset(),de.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Yn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Qe._getDrawingBufferColorSpace(e),t.unpackColorSpace=Qe._getUnpackColorSpace()}};var mb=new Float64Array(1),ZE=new Int32Array(mb.buffer);function ad(i,e){if(e===Lh)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),i;if(e===uo||e===Ma){let t=i.getIndex();if(t===null){let r=[],o=i.getAttribute("position");if(o!==void 0){for(let a=0;a<o.count;a++)r.push(a);i.setIndex(r),t=i.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),i}let n=t.count-2,s=[];if(e===uo)for(let r=1;r<=n;r++)s.push(t.getX(0)),s.push(t.getX(r)),s.push(t.getX(r+1));else for(let r=0;r<n;r++)r%2===0?(s.push(t.getX(r)),s.push(t.getX(r+1)),s.push(t.getX(r+2))):(s.push(t.getX(r+2)),s.push(t.getX(r+1)),s.push(t.getX(r)));return s.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles."),i.setIndex(s),i.clearGroups(),i}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),i}function go(i){let e=new Map,t=new Map,n=i.clone();return Np(i,n,function(s,r){e.set(r,s),t.set(s,r)}),n.traverse(function(s){if(!s.isSkinnedMesh)return;let r=s,o=e.get(s),a=o.skeleton.bones;r.skeleton=o.skeleton.clone(),r.bindMatrix.copy(o.bindMatrix),r.skeleton.bones=a.map(function(l){return t.get(l)}),r.bind(r.skeleton,r.bindMatrix)}),n}function Np(i,e,t){t(i,e);for(let n=0;n<i.children.length;n++)Np(i.children[n],e.children[n],t)}var Gc=class extends ai{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new pd(t)}),this.register(function(t){return new md(t)}),this.register(function(t){return new gd(t)}),this.register(function(t){return new Td(t)}),this.register(function(t){return new Ed(t)}),this.register(function(t){return new Ad(t)}),this.register(function(t){return new yd(t)}),this.register(function(t){return new xd(t)}),this.register(function(t){return new vd(t)}),this.register(function(t){return new bd(t)}),this.register(function(t){return new fd(t)}),this.register(function(t){return new Md(t)}),this.register(function(t){return new _d(t)}),this.register(function(t){return new wd(t)}),this.register(function(t){return new Sd(t)}),this.register(function(t){return new hd(t)}),this.register(function(t){return new Wc(t,et.EXT_MESHOPT_COMPRESSION)}),this.register(function(t){return new Wc(t,et.KHR_MESHOPT_COMPRESSION)}),this.register(function(t){return new Rd(t)})}load(e,t,n,s){let r=this,o;if(this.resourcePath!=="")o=this.resourcePath;else if(this.path!==""){let c=Ji.extractUrlBase(e);o=Ji.resolveURL(c,this.path)}else o=Ji.extractUrlBase(e);this.manager.itemStart(e);let a=function(c){s?s(c):console.error(c),r.manager.itemError(e),r.manager.itemEnd(e)},l=new Ks(this.manager);l.setPriority(this.priority),l.setCache(this.cache),l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(e,function(c){try{r.parse(c,o,function(u){t(u),r.manager.itemEnd(e)},a)}catch(u){a(u)}},n,a)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,s){let r,o={},a={},l=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(l.decode(new Uint8Array(e,0,4))===Fp){try{o[et.KHR_BINARY_GLTF]=new Cd(e)}catch(h){s&&s(h);return}r=JSON.parse(o[et.KHR_BINARY_GLTF].content)}else r=JSON.parse(l.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){s&&s(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let c=new Od(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let u=0;u<this.pluginCallbacks.length;u++){let h=this.pluginCallbacks[u](c);h.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),a[h.name]=h,o[h.name]=!0}if(r.extensionsUsed)for(let u=0;u<r.extensionsUsed.length;++u){let h=r.extensionsUsed[u],d=r.extensionsRequired||[];switch(h){case et.KHR_MATERIALS_UNLIT:o[h]=new dd;break;case et.KHR_DRACO_MESH_COMPRESSION:o[h]=new Id(r,this.dracoLoader);break;case et.KHR_TEXTURE_TRANSFORM:o[h]=new Pd;break;case et.KHR_MESH_QUANTIZATION:o[h]=new Ld;break;default:d.indexOf(h)>=0&&a[h]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+h+'".')}}c.setExtensions(o),c.setPlugins(a),c.parse(n,s)}parseAsync(e,t){let n=this;return new Promise(function(s,r){n.parse(e,t,s,r)})}};function gb(){let i={};return{get:function(e){return i[e]},add:function(e,t){i[e]=t},remove:function(e){delete i[e]},removeAll:function(){i={}}}}function Ft(i,e,t){let n=i.json.materials[e];return n.extensions&&n.extensions[t]?n.extensions[t]:null}var et={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DIFFUSE_ROUGHNESS:"KHR_materials_diffuse_roughness",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",KHR_MESHOPT_COMPRESSION:"KHR_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},hd=class{constructor(e){this.parser=e,this.name=et.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,s=t.length;n<s;n++){let r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n="light:"+e,s=t.cache.get(n);if(s)return s;let r=t.json,l=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e],c,u=new Te(16777215);l.color!==void 0&&u.setRGB(l.color[0],l.color[1],l.color[2],pn);let h=l.range!==void 0?l.range:0;switch(l.type){case"directional":c=new ms(u),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new la(u),c.distance=h;break;case"spot":c=new $s(u),c.distance=h,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,c.angle=l.spot.outerConeAngle,c.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return c.position.set(0,0,0),Pi(c,l),l.intensity!==void 0&&(c.intensity=l.intensity),c.name=t.createUniqueName(l.name||"light_"+e),s=Promise.resolve(c),t.cache.add(n,s),s}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,r=n.json.nodes[e],a=(r.extensions&&r.extensions[this.name]||{}).light;return a===void 0?null:this._loadLight(a).then(function(l){return n._getNodeRef(t.cache,a,l)})}},dd=class{constructor(){this.name=et.KHR_MATERIALS_UNLIT}getMaterialType(){return hn}extendParams(e,t,n){let s=[];e.color=new Te(1,1,1),e.opacity=1;let r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let o=r.baseColorFactor;e.color.setRGB(o[0],o[1],o[2],pn),e.opacity=o[3]}r.baseColorTexture!==void 0&&s.push(n.assignTexture(e,"map",r.baseColorTexture,Bt))}return Promise.all(s)}},fd=class{constructor(e){this.parser=e,this.name=et.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let n=Ft(this.parser,e,this.name);return n===null||n.emissiveStrength!==void 0&&(t.emissiveIntensity=n.emissiveStrength),Promise.resolve()}},pd=class{constructor(e){this.parser=e,this.name=et.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){return Ft(this.parser,e,this.name)!==null?Cn:null}extendMaterialParams(e,t){let n=Ft(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];if(n.clearcoatFactor!==void 0&&(t.clearcoat=n.clearcoatFactor),n.clearcoatTexture!==void 0&&s.push(this.parser.assignTexture(t,"clearcoatMap",n.clearcoatTexture)),n.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=n.clearcoatRoughnessFactor),n.clearcoatRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"clearcoatRoughnessMap",n.clearcoatRoughnessTexture)),n.clearcoatNormalTexture!==void 0&&(s.push(this.parser.assignTexture(t,"clearcoatNormalMap",n.clearcoatNormalTexture)),n.clearcoatNormalTexture.scale!==void 0)){let r=n.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new ve(r,r)}return Promise.all(s)}},md=class{constructor(e){this.parser=e,this.name=et.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(e){return Ft(this.parser,e,this.name)!==null?Cn:null}extendMaterialParams(e,t){let n=Ft(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return t.diffuseRoughness=n.diffuseRoughnessFactor!==void 0?n.diffuseRoughnessFactor:0,n.diffuseRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"diffuseRoughnessMap",n.diffuseRoughnessTexture)),Promise.all(s)}},gd=class{constructor(e){this.parser=e,this.name=et.KHR_MATERIALS_DISPERSION}getMaterialType(e){return Ft(this.parser,e,this.name)!==null?Cn:null}extendMaterialParams(e,t){let n=Ft(this.parser,e,this.name);return n===null||(t.dispersion=n.dispersion!==void 0?n.dispersion:0),Promise.resolve()}},_d=class{constructor(e){this.parser=e,this.name=et.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){return Ft(this.parser,e,this.name)!==null?Cn:null}extendMaterialParams(e,t){let n=Ft(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return n.iridescenceFactor!==void 0&&(t.iridescence=n.iridescenceFactor),n.iridescenceTexture!==void 0&&s.push(this.parser.assignTexture(t,"iridescenceMap",n.iridescenceTexture)),n.iridescenceIor!==void 0&&(t.iridescenceIOR=n.iridescenceIor),n.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessMinimum=n.iridescenceThicknessMinimum),n.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessMaximum=n.iridescenceThicknessMaximum),n.iridescenceThicknessTexture!==void 0&&s.push(this.parser.assignTexture(t,"iridescenceThicknessMap",n.iridescenceThicknessTexture)),Promise.all(s)}},yd=class{constructor(e){this.parser=e,this.name=et.KHR_MATERIALS_SHEEN}getMaterialType(e){return Ft(this.parser,e,this.name)!==null?Cn:null}extendMaterialParams(e,t){let n=Ft(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];if(t.sheenColor=new Te(0,0,0),t.sheenRoughness=0,t.sheen=1,n.sheenColorFactor!==void 0){let r=n.sheenColorFactor;t.sheenColor.setRGB(r[0],r[1],r[2],pn)}return n.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=n.sheenRoughnessFactor),n.sheenColorTexture!==void 0&&s.push(this.parser.assignTexture(t,"sheenColorMap",n.sheenColorTexture,Bt)),n.sheenRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"sheenRoughnessMap",n.sheenRoughnessTexture)),Promise.all(s)}},xd=class{constructor(e){this.parser=e,this.name=et.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){return Ft(this.parser,e,this.name)!==null?Cn:null}extendMaterialParams(e,t){let n=Ft(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return n.transmissionFactor!==void 0&&(t.transmission=n.transmissionFactor),n.transmissionTexture!==void 0&&s.push(this.parser.assignTexture(t,"transmissionMap",n.transmissionTexture)),Promise.all(s)}},vd=class{constructor(e){this.parser=e,this.name=et.KHR_MATERIALS_VOLUME}getMaterialType(e){return Ft(this.parser,e,this.name)!==null?Cn:null}extendMaterialParams(e,t){let n=Ft(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];t.thickness=n.thicknessFactor!==void 0?n.thicknessFactor:0,n.thicknessTexture!==void 0&&s.push(this.parser.assignTexture(t,"thicknessMap",n.thicknessTexture)),t.attenuationDistance=n.attenuationDistance||1/0;let r=n.attenuationColor||[1,1,1];return t.attenuationColor=new Te().setRGB(r[0],r[1],r[2],pn),Promise.all(s)}},bd=class{constructor(e){this.parser=e,this.name=et.KHR_MATERIALS_IOR}getMaterialType(e){return Ft(this.parser,e,this.name)!==null?Cn:null}extendMaterialParams(e,t){let n=Ft(this.parser,e,this.name);return n===null||(t.ior=n.ior!==void 0?n.ior:1.5,t.ior===0&&(t.ior=1e3)),Promise.resolve()}},Md=class{constructor(e){this.parser=e,this.name=et.KHR_MATERIALS_SPECULAR}getMaterialType(e){return Ft(this.parser,e,this.name)!==null?Cn:null}extendMaterialParams(e,t){let n=Ft(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];t.specularIntensity=n.specularFactor!==void 0?n.specularFactor:1,n.specularTexture!==void 0&&s.push(this.parser.assignTexture(t,"specularIntensityMap",n.specularTexture));let r=n.specularColorFactor||[1,1,1];return t.specularColor=new Te().setRGB(r[0],r[1],r[2],pn),n.specularColorTexture!==void 0&&s.push(this.parser.assignTexture(t,"specularColorMap",n.specularColorTexture,Bt)),Promise.all(s)}},Sd=class{constructor(e){this.parser=e,this.name=et.EXT_MATERIALS_BUMP}getMaterialType(e){return Ft(this.parser,e,this.name)!==null?Cn:null}extendMaterialParams(e,t){let n=Ft(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return t.bumpScale=n.bumpFactor!==void 0?n.bumpFactor:1,n.bumpTexture!==void 0&&s.push(this.parser.assignTexture(t,"bumpMap",n.bumpTexture)),Promise.all(s)}},wd=class{constructor(e){this.parser=e,this.name=et.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){return Ft(this.parser,e,this.name)!==null?Cn:null}extendMaterialParams(e,t){let n=Ft(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return n.anisotropyStrength!==void 0&&(t.anisotropy=n.anisotropyStrength),n.anisotropyRotation!==void 0&&(t.anisotropyRotation=n.anisotropyRotation),n.anisotropyTexture!==void 0&&s.push(this.parser.assignTexture(t,"anisotropyMap",n.anisotropyTexture)),Promise.all(s)}},Td=class{constructor(e){this.parser=e,this.name=et.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,s=n.textures[e];if(!s.extensions||!s.extensions[this.name])return null;let r=s.extensions[this.name],o=t.options.ktx2Loader;if(!o){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,o)}},Ed=class{constructor(e){this.parser=e,this.name=et.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let o=r.extensions[t],a=s.images[o.source],l=n.textureLoader;if(a.uri){let c=n.options.manager.getHandler(a.uri);c!==null&&(l=c)}return n.loadTextureImage(e,o.source,l)}},Ad=class{constructor(e){this.parser=e,this.name=et.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let o=r.extensions[t],a=s.images[o.source],l=n.textureLoader;if(a.uri){let c=n.options.manager.getHandler(a.uri);c!==null&&(l=c)}return n.loadTextureImage(e,o.source,l)}},Wc=class{constructor(e,t){this.name=t,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let s=n.extensions[this.name],r=this.parser.getDependency("buffer",s.buffer),o=this.parser.options.meshoptDecoder;if(!o||!o.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(a){let l=s.byteOffset||0,c=s.byteLength||0,u=s.count,h=s.byteStride,d=new Uint8Array(a,l,c);return o.decodeGltfBufferAsync?o.decodeGltfBufferAsync(u,h,d,s.mode,s.filter).then(function(f){return f.buffer}):o.ready.then(function(){let f=new ArrayBuffer(u*h);return o.decodeGltfBuffer(new Uint8Array(f),u,h,d,s.mode,s.filter),f})})}else return null}},Rd=class{constructor(e){this.name=et.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let s=t.meshes[n.mesh];for(let c of s.primitives)if(c.mode!==Jn.TRIANGLES&&c.mode!==Jn.TRIANGLE_STRIP&&c.mode!==Jn.TRIANGLE_FAN&&c.mode!==void 0)return null;let o=n.extensions[this.name].attributes,a=[],l={};for(let c in o)a.push(this.parser.getDependency("accessor",o[c]).then(u=>(l[c]=u,l[c])));return a.length<1?null:(a.push(this.parser.createNodeMesh(e)),Promise.all(a).then(c=>{let u=c.pop(),h=u.isGroup?u.children:[u],d=c[0].count,f=[];for(let p of h){let _=new Be,m=new D,g=new Je,x=new D(1,1,1),S=new bi(p.geometry,p.material,d);for(let E=0;E<d;E++)l.TRANSLATION&&m.fromBufferAttribute(l.TRANSLATION,E),l.ROTATION&&g.fromBufferAttribute(l.ROTATION,E),l.SCALE&&x.fromBufferAttribute(l.SCALE,E),S.setMatrixAt(E,_.compose(m,g,x));let M=null;for(let E in l)if(E==="_COLOR_0"){let b=l[E];S.instanceColor=new qi(b.array,b.itemSize,b.normalized)}else if(E!=="TRANSLATION"&&E!=="ROTATION"&&E!=="SCALE"){if(M===null){let y=S.geometry;M=new At,M.name=y.name;for(let v in y.attributes)M.setAttribute(v,y.attributes[v]);for(let v in y.morphAttributes)M.morphAttributes[v]=y.morphAttributes[v];y.index!==null&&M.setIndex(y.index),M.morphTargetsRelative=y.morphTargetsRelative;for(let v of y.groups)M.addGroup(v.start,v.count,v.materialIndex);y.boundingBox!==null&&(M.boundingBox=y.boundingBox.clone()),y.boundingSphere!==null&&(M.boundingSphere=y.boundingSphere.clone()),M.drawRange.start=y.drawRange.start,M.drawRange.count=y.drawRange.count,M.userData=Object.assign({},y.userData),S.geometry=M}let b=l[E];M.setAttribute(E,new qi(b.array,b.itemSize,b.normalized))}Gt.prototype.copy.call(S,p),this.parser.assignFinalMaterial(S),f.push(S)}return u.isGroup?(u.clear(),u.add(...f),u):f[0]}))}},Fp="glTF",Ra=12,Up={JSON:1313821514,BIN:5130562},Cd=class{constructor(e){this.name=et.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,Ra),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==Fp)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let s=this.header.length-Ra,r=new DataView(e,Ra),o=0;for(;o<s;){let a=r.getUint32(o,!0);o+=4;let l=r.getUint32(o,!0);if(o+=4,l===Up.JSON){let c=new Uint8Array(e,Ra+o,a);this.content=n.decode(c)}else if(l===Up.BIN){let c=Ra+o;this.body=e.slice(c,c+a)}o+=a}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},Id=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=et.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,s=this.dracoLoader,r=e.extensions[this.name].bufferView,o=e.extensions[this.name].attributes,a={},l={},c={};for(let u in o){let h=Ud[u]||u.toLowerCase();a[h]=o[u]}for(let u in e.attributes){let h=Ud[u]||u.toLowerCase();if(o[u]!==void 0){let d=n.accessors[e.attributes[u]],f=_o[d.componentType];c[h]=f.name,l[h]=d.normalized===!0}}return t.getDependency("bufferView",r).then(function(u){return new Promise(function(h,d){s.decodeDracoFile(u,function(f){for(let p in f.attributes){let _=f.attributes[p],m=l[p];m!==void 0&&(_.normalized=m)}h(f)},a,c,pn,d)})})}},Pd=class{constructor(){this.name=et.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){if((t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0)return e;if(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),t.rotation!==void 0){let n=Math.cos(e.rotation),s=Math.sin(e.rotation);e.matrix.set(e.repeat.x*n,e.repeat.y*s,e.offset.x,-e.repeat.x*s,e.repeat.y*n,e.offset.y,0,0,1),e.matrixAutoUpdate=!1}return e.needsUpdate=!0,e}},Ld=class{constructor(){this.name=et.KHR_MESH_QUANTIZATION}},Xc=class extends Si{constructor(e,t,n,s){super(e,t,n,s)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s*3+s;for(let o=0;o!==s;o++)t[o]=n[r+o];return t}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=a*2,c=a*3,u=s-t,h=(n-t)/u,d=h*h,f=d*h,p=e*c,_=p-c,m=-2*f+3*d,g=f-d,x=1-m,S=g-d+h;for(let M=0;M!==a;M++){let E=o[_+M+a],b=o[_+M+l]*u,y=o[p+M+a],v=o[p+M]*u;r[M]=x*E+S*b+m*y+g*v}return r}},_b=new Je,Nd=class extends Xc{interpolate_(e,t,n,s){let r=super.interpolate_(e,t,n,s);return _b.fromArray(r).normalize().toArray(r),r}},Jn={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},_o={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},Dp={9728:Et,9729:Lt,9984:lo,9985:jl,9986:ma,9987:li},Op={33071:Un,33648:Hr,10497:xi},ld={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},Ud={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},bs={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},yb={CUBICSPLINE:void 0,LINEAR:zs,STEP:ks},cd={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function xb(i){return i.DefaultMaterial===void 0&&(i.DefaultMaterial=new bt({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:wi})),i.DefaultMaterial}function ir(i,e,t){for(let n in t.extensions)i[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function Pi(i,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(i.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function vb(i,e,t){let n=!1,s=!1,r=!1;for(let c=0,u=e.length;c<u;c++){let h=e[c];if(h.POSITION!==void 0&&(n=!0),h.NORMAL!==void 0&&(s=!0),h.COLOR_0!==void 0&&(r=!0),n&&s&&r)break}if(!n&&!s&&!r)return Promise.resolve(i);let o=[],a=[],l=[];for(let c=0,u=e.length;c<u;c++){let h=e[c];if(n){let d=h.POSITION!==void 0?t.getDependency("accessor",h.POSITION):i.attributes.position;o.push(d)}if(s){let d=h.NORMAL!==void 0?t.getDependency("accessor",h.NORMAL):i.attributes.normal;a.push(d)}if(r){let d=h.COLOR_0!==void 0?t.getDependency("accessor",h.COLOR_0):i.attributes.color;l.push(d)}}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(l)]).then(function(c){let u=c[0],h=c[1],d=c[2];return n&&(i.morphAttributes.position=u),s&&(i.morphAttributes.normal=h),r&&(i.morphAttributes.color=d),i.morphTargetsRelative=!0,i})}function bb(i,e){if(i.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)i.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(i.morphTargetInfluences.length===t.length){i.morphTargetDictionary={};for(let n=0,s=t.length;n<s;n++)i.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function Mb(i){let e,t=i.extensions&&i.extensions[et.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+ud(t.attributes):e=i.indices+":"+ud(i.attributes)+":"+i.mode,i.targets!==void 0)for(let n=0,s=i.targets.length;n<s;n++)e+=":"+ud(i.targets[n]);return e}function ud(i){let e="",t=Object.keys(i).sort();for(let n=0,s=t.length;n<s;n++)e+=t[n]+":"+i[t[n]]+";";return e}function Dd(i){switch(i){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function Sb(i){return i.search(/\.jpe?g($|\?)/i)>0||i.search(/^data\:image\/jpeg/)===0?"image/jpeg":i.search(/\.webp($|\?)/i)>0||i.search(/^data\:image\/webp/)===0?"image/webp":i.search(/\.ktx2($|\?)/i)>0||i.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var wb=new Be,Od=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new gb,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed=new Map;let n=!1,s=-1,r=!1,o=-1;if(typeof navigator<"u"&&typeof navigator.userAgent<"u"){let a=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(a)===!0;let l=a.match(/Version\/(\d+)/);s=n&&l?parseInt(l[1],10):-1,r=a.indexOf("Firefox")>-1,o=r?a.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&s<17||r&&o<98?(this.textureLoader=new js(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)):(this.textureLoader=new ca(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Ks(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType("arraybuffer"),(this.options.withCredentials||this.options.crossOrigin==="use-credentials")&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,s=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(o){return o._markDefs&&o._markDefs()}),Promise.all(this._invokeAll(function(o){return o.beforeRoot&&o.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(o){let a={scene:o[0][s.scene||0],scenes:o[0],animations:o[1],cameras:o[2],asset:s.asset,parser:n,userData:{}};return ir(r,a,s),Pi(a,s),Promise.all(n._invokeAll(function(l){return l.afterRoot&&l.afterRoot(a)})).then(function(){for(let l of a.scenes)l.updateMatrixWorld();e(a)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let s=0,r=t.length;s<r;s++){let o=t[s].joints;for(let a=0,l=o.length;a<l;a++)e[o[a]].isBone=!0}for(let s=0,r=e.length;s<r;s++){let o=e[s];o.mesh!==void 0&&(this._addNodeRef(this.meshCache,o.mesh),o.skin!==void 0&&(n[o.mesh].isSkinnedMesh=!0)),o.camera!==void 0&&this._addNodeRef(this.cameraCache,o.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let s=n.clone(),r=(o,a)=>{let l=this.associations.get(o);l!=null&&this.associations.set(a,l);for(let[c,u]of o.children.entries())r(u,a.children[c])};return r(n,s),s.name+="_instance_"+e.uses[t]++,s}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let s=e(t[n]);if(s)return s}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let s=0;s<t.length;s++){let r=e(t[s]);r&&n.push(r)}return n}getDependency(e,t){let n=e+":"+t,s=this.cache.get(n);if(!s){switch(e){case"scene":s=this.loadScene(t);break;case"node":s=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":s=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":s=this.loadAccessor(t);break;case"bufferView":s=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":s=this.loadBuffer(t);break;case"material":s=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":s=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":s=this.loadSkin(t);break;case"animation":s=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":s=this.loadCamera(t);break;default:if(s=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!s)throw new Error("Unknown type: "+e);break}this.cache.add(n,s)}return s}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,s=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(s.map(function(r,o){return n.getDependency(e,o)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[et.KHR_BINARY_GLTF].body);let s=this.options;return new Promise(function(r,o){n.load(Ji.resolveURL(t.uri,s.path),r,void 0,function(){o(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){let s=t.byteLength||0,r=t.byteOffset||0;return n.slice(r,r+s)})}loadAccessor(e){let t=this,n=this.json,s=this.json.accessors[e];if(s.bufferView===void 0&&s.sparse===void 0){let o=ld[s.type],a=_o[s.componentType],l=s.normalized===!0,c=new a(s.count*o);return Promise.resolve(new at(c,o,l))}let r=[];return s.bufferView!==void 0?r.push(this.getDependency("bufferView",s.bufferView)):r.push(null),s.sparse!==void 0&&(r.push(this.getDependency("bufferView",s.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",s.sparse.values.bufferView))),Promise.all(r).then(function(o){let a=o[0],l=ld[s.type],c=_o[s.componentType],u=c.BYTES_PER_ELEMENT,h=u*l,d=s.byteOffset||0,f=s.bufferView!==void 0?n.bufferViews[s.bufferView].byteStride:void 0,p=s.normalized===!0,_,m;if(f&&f!==h){let g=Math.floor(d/f),x="InterleavedBuffer:"+s.bufferView+":"+s.componentType+":"+g+":"+s.count,S=t.cache.get(x);S||(_=new c(a,g*f,s.count*f/u),S=new Vs(_,f/u),t.cache.add(x,S)),m=new hs(S,l,d%f/u,p)}else a===null?_=new c(s.count*l):_=new c(a,d,s.count*l),m=new at(_,l,p);if(s.sparse!==void 0){let g=ld.SCALAR,x=_o[s.sparse.indices.componentType],S=s.sparse.indices.byteOffset||0,M=s.sparse.values.byteOffset||0,E=new x(o[1],S,s.sparse.count*g),b=new c(o[2],M,s.sparse.count*l);a!==null&&(m=new at(m.array.slice(),m.itemSize,m.normalized)),m.normalized=!1;for(let y=0,v=E.length;y<v;y++){let I=E[y];if(m.setX(I,b[y*l]),l>=2&&m.setY(I,b[y*l+1]),l>=3&&m.setZ(I,b[y*l+2]),l>=4&&m.setW(I,b[y*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}m.normalized=p}return m})}loadTexture(e){let t=this.json,n=this.options,r=t.textures[e].source,o=t.images[r],a=this.textureLoader;if(o.uri){let l=n.manager.getHandler(o.uri);l!==null&&(a=l)}return this.loadTextureImage(e,r,a)}loadTextureImage(e,t,n){let s=this,r=this.json,o=r.textures[e],a=r.images[t],l=(a.uri||a.bufferView)+":"+o.sampler;if(this.textureCache[l])return this.textureCache[l];let c=this.loadImageSource(t,n).then(function(u){u.flipY=!1,u.name=o.name||a.name||"",u.name===""&&typeof a.uri=="string"&&a.uri.startsWith("data:image/")===!1&&(u.name=a.uri);let d=(r.samplers||{})[o.sampler]||{};return u.magFilter=Dp[d.magFilter]||Lt,u.minFilter=Dp[d.minFilter]||li,u.wrapS=Op[d.wrapS]||xi,u.wrapT=Op[d.wrapT]||xi,u.generateMipmaps=!u.isCompressedTexture&&u.minFilter!==Et&&u.minFilter!==Lt,s.associations.set(u,{textures:e}),u}).catch(function(){return null});return this.textureCache[l]=c,c}loadImageSource(e,t){let n=this,s=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(d=>d.clone());let o=s.images[e],a=self.URL||self.webkitURL,l=o.uri||"",c=!1,u;if(t.isKTX2Loader===!0&&o.bufferView!==void 0)u=n.getDependency("bufferView",o.bufferView).then(function(d){return new Promise(function(f,p){t.parse(d,f,p)})});else{if(o.bufferView!==void 0)l=n.getDependency("bufferView",o.bufferView).then(function(d){c=!0;let f=new Blob([d],{type:o.mimeType});return l=a.createObjectURL(f),l});else if(o.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");u=Promise.resolve(l).then(function(d){return new Promise(function(f,p){let _=f;t.isImageBitmapLoader===!0&&(_=function(m){let g=new rn(m);g.needsUpdate=!0,f(g)}),t.load(Ji.resolveURL(d,r.path),_,void 0,p)})})}let h=u.then(function(d){return c===!0&&a.revokeObjectURL(l),Pi(d,o),d.userData.mimeType=o.mimeType||Sb(o.uri),d}).catch(function(d){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),d});return this.sourceCache[e]=h,h}assignTexture(e,t,n,s){let r=this;return this.getDependency("texture",n.index).then(function(o){if(!o)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(o=o.clone(),o.channel=n.texCoord),r.extensions[et.KHR_TEXTURE_TRANSFORM]){let a=n.extensions!==void 0?n.extensions[et.KHR_TEXTURE_TRANSFORM]:void 0;if(a){let l=r.associations.get(o);o=r.extensions[et.KHR_TEXTURE_TRANSFORM].extendTexture(o,a),r.associations.set(o,l)}}return s!==void 0&&(o.colorSpace=s),e[t]=o,o})}assignFinalMaterial(e){let t=e.geometry,n=e.material,s=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,o=t.attributes.normal===void 0;if(e.isPoints){let a="PointsMaterial:"+n.uuid,l=this.cache.get(a);l||(l=new Qr,Mn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,l.sizeAttenuation=!1,this.cache.add(a,l)),n=l}else if(e.isLine){let a="LineBasicMaterial:"+n.uuid,l=this.cache.get(a);l||(l=new Jr,Mn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,this.cache.add(a,l)),n=l}if(s||r||o){let a="ClonedMaterial:"+n.uuid+":";s&&(a+="derivative-tangents:"),r&&(a+="vertex-colors:"),o&&(a+="flat-shading:");let l=this.cache.get(a);l||(l=n.clone(),r&&(l.vertexColors=!0),o&&(l.flatShading=!0),s&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(a,l),this.associations.set(l,this.associations.get(n))),n=l}e.material=n}getMaterialType(){return bt}loadMaterial(e){let t=this,n=this.json,s=this.extensions,r=n.materials[e],o,a={},l=r.extensions||{},c=[];if(l[et.KHR_MATERIALS_UNLIT]){let h=s[et.KHR_MATERIALS_UNLIT];o=h.getMaterialType(),c.push(h.extendParams(a,r,t))}else{let h=r.pbrMetallicRoughness||{};if(a.color=new Te(1,1,1),a.opacity=1,Array.isArray(h.baseColorFactor)){let d=h.baseColorFactor;a.color.setRGB(d[0],d[1],d[2],pn),a.opacity=d[3]}h.baseColorTexture!==void 0&&c.push(t.assignTexture(a,"map",h.baseColorTexture,Bt)),a.metalness=h.metallicFactor!==void 0?h.metallicFactor:1,a.roughness=h.roughnessFactor!==void 0?h.roughnessFactor:1,h.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(a,"metalnessMap",h.metallicRoughnessTexture)),c.push(t.assignTexture(a,"roughnessMap",h.metallicRoughnessTexture))),o=this._invokeOne(function(d){return d.getMaterialType&&d.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(d){return d.extendMaterialParams&&d.extendMaterialParams(e,a)})))}r.doubleSided===!0&&(a.side=on);let u=r.alphaMode||cd.OPAQUE;if(u===cd.BLEND?(a.transparent=!0,a.depthWrite=!1):(a.transparent=!1,u===cd.MASK&&(a.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&o!==hn&&(c.push(t.assignTexture(a,"normalMap",r.normalTexture)),a.normalScale=new ve(1,1),r.normalTexture.scale!==void 0)){let h=r.normalTexture.scale;a.normalScale.set(h,h)}if(r.occlusionTexture!==void 0&&o!==hn&&(c.push(t.assignTexture(a,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(a.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&o!==hn){let h=r.emissiveFactor;a.emissive=new Te().setRGB(h[0],h[1],h[2],pn)}return r.emissiveTexture!==void 0&&o!==hn&&c.push(t.assignTexture(a,"emissiveMap",r.emissiveTexture,Bt)),Promise.all(c).then(function(){let h=new o(a);return r.name&&(h.name=r.name),Pi(h,r),t.associations.set(h,{materials:e}),r.extensions&&ir(s,h,r),h})}createUniqueName(e){let t=gt.sanitizeNodeName(e||"");if(this.nodeNamesUsed.has(t)){let n=this.nodeNamesUsed.get(t)+1;return this.nodeNamesUsed.set(t,n),t+"_"+n}else return this.nodeNamesUsed.set(t,0),t}loadGeometries(e){let t=this,n=this.extensions,s=this.primitiveCache;function r(a){return n[et.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(a,t).then(function(l){return Bp(l,a,t)})}let o=[];for(let a=0,l=e.length;a<l;a++){let c=e[a],u=Mb(c),h=s[u];if(h)o.push(h.promise);else{let d;c.extensions&&c.extensions[et.KHR_DRACO_MESH_COMPRESSION]?d=r(c):d=Bp(new At,c,t),c.mode===Jn.TRIANGLE_STRIP?d=d.then(f=>ad(f,Ma)):c.mode===Jn.TRIANGLE_FAN&&(d=d.then(f=>ad(f,uo))),s[u]={primitive:c,promise:d},o.push(d)}}return Promise.all(o)}loadMesh(e){let t=this,n=this.json,s=this.extensions,r=n.meshes[e],o=r.primitives,a=[];for(let l=0,c=o.length;l<c;l++){let u=o[l].material===void 0?xb(this.cache):this.getDependency("material",o[l].material);a.push(u)}return a.push(t.loadGeometries(o)),Promise.all(a).then(async function(l){let c=l.slice(0,l.length-1),u=l[l.length-1],h=[];for(let f=0,p=u.length;f<p;f++){let _=u[f],m=o[f],g,x=c[f];if(m.mode===Jn.TRIANGLES||m.mode===Jn.TRIANGLE_STRIP||m.mode===Jn.TRIANGLE_FAN||m.mode===void 0){let S=r.isSkinnedMesh===!0,M=_.hasAttribute("skinIndex")&&_.hasAttribute("skinWeight");S&&M===!1&&console.warn("THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled."),g=S&&M?new Gs(_,x):new vt(_,x),g.isSkinnedMesh===!0&&g.normalizeSkinWeights()}else if(m.mode===Jn.LINES)g=new Zo(_,x);else if(m.mode===Jn.LINE_STRIP)g=new Ws(_,x);else if(m.mode===Jn.LINE_LOOP)g=new Jo(_,x);else if(m.mode===Jn.POINTS)g=new Qo(_,x);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+m.mode);Object.keys(g.geometry.morphAttributes).length>0&&bb(g,r),g.name=t.createUniqueName(r.name||"mesh_"+e),Pi(g,r),m.extensions&&ir(s,g,m),t.assignFinalMaterial(g),h.push(g)}for(let f=0,p=h.length;f<p;f++)t.associations.set(h[f],{meshes:e,primitives:f});if(h.length===1)return r.extensions&&ir(s,h[0],r),h[0];let d=new qt;r.extensions&&ir(s,d,r),t.associations.set(d,{meshes:e});for(let f=0,p=h.length;f<p;f++)d.add(h[f]);return d})}loadCamera(e){let t,n=this.json.cameras[e],s=n[n.type];if(!s){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new sn(Rt.radToDeg(s.yfov),s.aspectRatio||1,s.znear||1,s.zfar||2e6):n.type==="orthographic"&&(t=new Zi(-s.xmag,s.xmag,s.ymag,-s.ymag,s.znear,s.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),Pi(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let s=0,r=t.joints.length;s<r;s++)n.push(this._loadNodeShallow(t.joints[s]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(s){let r=s.pop(),o=s,a=[],l=[];for(let c=0,u=o.length;c<u;c++){let h=o[c];if(h){a.push(h);let d=new Be;r!==null&&d.fromArray(r.array,c*16),l.push(d)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[c])}return new $o(a,l)})}loadAnimation(e){let t=this.json,n=this,s=t.animations[e],r=s.name?s.name:"animation_"+e,o=[],a=[],l=[],c=[],u=[];for(let h=0,d=s.channels.length;h<d;h++){let f=s.channels[h],p=s.samplers[f.sampler],_=f.target,m=_.node,g=s.parameters!==void 0?s.parameters[p.input]:p.input,x=s.parameters!==void 0?s.parameters[p.output]:p.output;_.node!==void 0&&(o.push(this.getDependency("node",m)),a.push(this.getDependency("accessor",g)),l.push(this.getDependency("accessor",x)),c.push(p),u.push(_))}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(l),Promise.all(c),Promise.all(u)]).then(function(h){let d=h[0],f=h[1],p=h[2],_=h[3],m=h[4],g=[];for(let S=0,M=d.length;S<M;S++){let E=d[S],b=f[S],y=p[S],v=_[S],I=m[S];if(E===void 0)continue;E.updateMatrix&&E.updateMatrix();let A=n._createAnimationTracks(E,b,y,v,I);if(A)for(let P=0;P<A.length;P++)g.push(A[P])}let x=new Ys(r,void 0,g);return Pi(x,s),x})}createNodeMesh(e){let t=this.json,n=this,s=t.nodes[e];return s.mesh===void 0?null:n.getDependency("mesh",s.mesh).then(function(r){let o=n._getNodeRef(n.meshCache,s.mesh,r);return s.weights!==void 0&&o.traverse(function(a){if(a.isMesh)for(let l=0,c=s.weights.length;l<c;l++)a.morphTargetInfluences[l]=s.weights[l]}),o})}loadNode(e){let t=this.json,n=this,s=t.nodes[e],r=n._loadNodeShallow(e),o=[],a=s.children||[];for(let c=0,u=a.length;c<u;c++)o.push(n.getDependency("node",a[c]));let l=s.skin===void 0?Promise.resolve(null):n.getDependency("skin",s.skin);return Promise.all([r,Promise.all(o),l]).then(function(c){let u=c[0],h=c[1],d=c[2];d!==null&&u.traverse(function(f){f.isSkinnedMesh&&f.bind(d,wb)});for(let f=0,p=h.length;f<p;f++)u.add(h[f]);if(u.userData.pivot!==void 0&&h.length>0){let f=u.userData.pivot,p=h[0];u.pivot=new D().fromArray(f),u.position.x-=f[0],u.position.y-=f[1],u.position.z-=f[2],p.position.set(0,0,0),delete u.userData.pivot}return u})}_loadNodeShallow(e){let t=this.json,n=this.extensions,s=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let r=t.nodes[e],o=r.name?s.createUniqueName(r.name):"",a=[],l=s._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(e)});return l&&a.push(l),r.camera!==void 0&&a.push(s.getDependency("camera",r.camera).then(function(c){return s._getNodeRef(s.cameraCache,r.camera,c)})),s._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(e)}).forEach(function(c){a.push(c)}),this.nodeCache[e]=Promise.all(a).then(function(c){let u;if(r.isBone===!0?u=new Zr:c.length>1?u=new qt:c.length===1?u=c[0]:u=new Gt,u!==c[0])for(let h=0,d=c.length;h<d;h++)u.add(c[h]);if(r.name&&(u.userData.name=r.name,u.name=o),Pi(u,r),r.extensions&&ir(n,u,r),r.matrix!==void 0){let h=new Be;h.fromArray(r.matrix),u.applyMatrix4(h)}else r.translation!==void 0&&u.position.fromArray(r.translation),r.rotation!==void 0&&u.quaternion.fromArray(r.rotation),r.scale!==void 0&&u.scale.fromArray(r.scale);if(!s.associations.has(u))s.associations.set(u,{});else if(r.mesh!==void 0&&s.meshCache.refs[r.mesh]>1){let h=s.associations.get(u);s.associations.set(u,{...h})}return s.associations.get(u).nodes=e,u}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],s=this,r=new qt;n.name&&(r.name=s.createUniqueName(n.name)),Pi(r,n),n.extensions&&ir(t,r,n);let o=n.nodes||[],a=[];for(let l=0,c=o.length;l<c;l++)a.push(s.getDependency("node",o[l]));return Promise.all(a).then(function(l){for(let u=0,h=l.length;u<h;u++){let d=l[u];d.parent!==null?r.add(go(d)):r.add(d)}let c=u=>{let h=new Map;for(let[d,f]of s.associations)(d instanceof Mn||d instanceof rn)&&h.set(d,f);return u.traverse(d=>{let f=s.associations.get(d);f!=null&&h.set(d,f)}),h};return s.associations=c(r),r})}_createAnimationTracks(e,t,n,s,r){let o=[],a=e.name?e.name:e.uuid,l=[];function c(f){f.morphTargetInfluences&&l.push(f.name?f.name:f.uuid)}bs[r.path]===bs.weights?(c(e),e.isGroup&&e.children.forEach(c)):l.push(a);let u;switch(bs[r.path]){case bs.weights:u=Ki;break;case bs.rotation:u=ji;break;case bs.translation:case bs.scale:u=ps;break;default:switch(n.itemSize){case 1:u=Ki;break;case 2:case 3:default:u=ps;break}break}let h=s.interpolation!==void 0?yb[s.interpolation]:zs,d=this._getArrayFromAccessor(n);for(let f=0,p=l.length;f<p;f++){let _=new u(l[f]+"."+bs[r.path],t.array,d,h);s.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(_),o.push(_)}return o}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let n=Dd(t.constructor),s=new Float32Array(t.length);for(let r=0,o=t.length;r<o;r++)s[r]=t[r]*n;t=s}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){let s=this instanceof ji?Nd:Xc;return new s(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function Tb(i,e,t){let n=e.attributes,s=new Rn;if(n.POSITION!==void 0){let a=t.json.accessors[n.POSITION],l=a.min,c=a.max;if(l!==void 0&&c!==void 0){if(s.set(new D(l[0],l[1],l[2]),new D(c[0],c[1],c[2])),a.normalized){let u=Dd(_o[a.componentType]);s.min.multiplyScalar(u),s.max.multiplyScalar(u)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=e.targets;if(r!==void 0){let a=new D,l=new D;for(let c=0,u=r.length;c<u;c++){let h=r[c];if(h.POSITION!==void 0){let d=t.json.accessors[h.POSITION],f=d.min,p=d.max;if(f!==void 0&&p!==void 0){if(l.setX(Math.max(Math.abs(f[0]),Math.abs(p[0]))),l.setY(Math.max(Math.abs(f[1]),Math.abs(p[1]))),l.setZ(Math.max(Math.abs(f[2]),Math.abs(p[2]))),d.normalized){let _=Dd(_o[d.componentType]);l.multiplyScalar(_)}a.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}s.expandByVector(a)}i.boundingBox=s;let o=new bn;s.getCenter(o.center),o.radius=s.min.distanceTo(s.max)/2,i.boundingSphere=o}function Bp(i,e,t){let n=e.attributes,s=[];function r(o,a){return t.getDependency("accessor",o).then(function(l){i.setAttribute(a,l)})}for(let o in n){let a=Ud[o]||o.toLowerCase();a in i.attributes||s.push(r(n[o],a))}if(e.indices!==void 0&&!i.index){let o=t.getDependency("accessor",e.indices).then(function(a){i.setIndex(a)});s.push(o)}return Qe.workingColorSpace!==pn&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${Qe.workingColorSpace}" not supported.`),Pi(i,e),Tb(i,e,t),Promise.all(s).then(function(){return e.targets!==void 0?vb(i,e.targets,t):i})}var qc=class extends oa{constructor(e){super(e),this.type=mn}parse(e){let o=function(v,I){switch(v){case 1:throw new Error("THREE.HDRLoader: Read Error: "+(I||""));case 2:throw new Error("THREE.HDRLoader: Write Error: "+(I||""));case 3:throw new Error("THREE.HDRLoader: Bad File Format: "+(I||""));default:case 4:throw new Error("THREE.HDRLoader: Memory Error: "+(I||""))}},h=function(v,I,A){I=I||1024;let B=v.pos,L=-1,N=0,F="",k=String.fromCharCode.apply(null,new Uint16Array(v.subarray(B,B+128)));for(;0>(L=k.indexOf(`
`))&&N<I&&B<v.byteLength;)F+=k,N+=k.length,B+=128,k=String.fromCharCode.apply(null,new Uint16Array(v.subarray(B,B+128)));return-1<L?(A!==!1&&(v.pos+=N+L+1),F+k.slice(0,L)):!1},d=function(v){let I=/^#\?(\S+)/,A=/^\s*GAMMA\s*=\s*(\d+(\.\d+)?)\s*$/,P=/^\s*EXPOSURE\s*=\s*(\d+(\.\d+)?)\s*$/,B=/^\s*FORMAT=(\S+)\s*$/,L=/^\s*\-Y\s+(\d+)\s+\+X\s+(\d+)\s*$/,N={valid:0,string:"",comments:"",programtype:"RGBE",format:"",gamma:1,exposure:1,width:0,height:0},F,k;for((v.pos>=v.byteLength||!(F=h(v)))&&o(1,"no header found"),(k=F.match(I))||o(3,"bad initial token"),N.valid|=1,N.programtype=k[1],N.string+=F+`
`;F=h(v),F!==!1;){if(N.string+=F+`
`,F.charAt(0)==="#"){N.comments+=F+`
`;continue}if((k=F.match(A))&&(N.gamma=parseFloat(k[1])),(k=F.match(P))&&(N.exposure=parseFloat(k[1])),(k=F.match(B))&&(N.valid|=2,N.format=k[1]),(k=F.match(L))&&(N.valid|=4,N.height=parseInt(k[1],10),N.width=parseInt(k[2],10)),N.valid&2&&N.valid&4)break}return N.valid&2||o(3,"missing format specifier"),N.valid&4||o(3,"missing image size specifier"),N},f=function(v,I,A){let P=I;if(P<8||P>32767||v[0]!==2||v[1]!==2||v[2]&128)return new Uint8Array(v);P!==(v[2]<<8|v[3])&&o(3,"wrong scanline width");let B=new Uint8Array(4*I*A);B.length||o(4,"unable to allocate buffer space");let L=0,N=0,F=4*P,k=new Uint8Array(4),H=new Uint8Array(F),X=A;for(;X>0&&N<v.byteLength;){N+4>v.byteLength&&o(1),k[0]=v[N++],k[1]=v[N++],k[2]=v[N++],k[3]=v[N++],(k[0]!=2||k[1]!=2||(k[2]<<8|k[3])!=P)&&o(3,"bad rgbe scanline format");let V=0,j;for(;V<F&&N<v.byteLength;){j=v[N++];let ie=j>128;if(ie&&(j-=128),(j===0||V+j>F)&&o(3,"bad scanline data"),ie){let me=v[N++];for(let Y=0;Y<j;Y++)H[V++]=me}else H.set(v.subarray(N,N+j),V),V+=j,N+=j}let $=P;for(let ie=0;ie<$;ie++){let me=0;B[L]=H[ie+me],me+=P,B[L+1]=H[ie+me],me+=P,B[L+2]=H[ie+me],me+=P,B[L+3]=H[ie+me],L+=4}X--}return B},p=function(v,I,A,P){let B=v[I+3],L=Math.pow(2,B-128)/255;A[P+0]=v[I+0]*L,A[P+1]=v[I+1]*L,A[P+2]=v[I+2]*L,A[P+3]=1},_=function(v,I,A,P){let B=v[I+3],L=Math.pow(2,B-128)/255;A[P+0]=gs.toHalfFloat(Math.min(v[I+0]*L,65504)),A[P+1]=gs.toHalfFloat(Math.min(v[I+1]*L,65504)),A[P+2]=gs.toHalfFloat(Math.min(v[I+2]*L,65504)),A[P+3]=gs.toHalfFloat(1)},m=new Uint8Array(e);m.pos=0;let g=d(m),x=g.width,S=g.height,M=f(m.subarray(m.pos),x,S),E,b,y;switch(this.type){case dn:y=M.length/4;let v=new Float32Array(y*4);for(let A=0;A<y;A++)p(M,A*4,v,A*4);E=v,b=dn;break;case mn:y=M.length/4;let I=new Uint16Array(y*4);for(let A=0;A<y;A++)_(M,A*4,I,A*4);E=I,b=mn;break;default:throw new Error("THREE.HDRLoader: Unsupported type: "+this.type)}return{width:x,height:S,data:E,header:g.string,gamma:g.gamma,exposure:g.exposure,type:b,colorSpace:pn,minFilter:Lt,magFilter:Lt,generateMipmaps:!1,flipY:!0}}setDataType(e){return this.type=e,this}};var kp={type:"change"},Fd={type:"start"},Hp={type:"end"},Yc=new Xi,zp=new zn,Eb=Math.cos(70*Rt.DEG2RAD),cn=new D,Bn=2*Math.PI,ut={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},Bd=1e-6,Kc=class extends ha{constructor(e,t=null){super(e,t),this.state=ut.NONE,this.target=new D,this.cursor=new D,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:_s.ROTATE,MIDDLE:_s.DOLLY,RIGHT:_s.PAN},this.touches={ONE:ys.ROTATE,TWO:ys.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle="",this._domElementKeyEvents=null,this._lastPosition=new D,this._lastQuaternion=new Je,this._lastTargetPosition=new D,this._quat=new Je().setFromUnitVectors(e.up,new D(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new ro,this._sphericalDelta=new ro,this._scale=1,this._panOffset=new D,this._rotateStart=new ve,this._rotateEnd=new ve,this._rotateDelta=new ve,this._panStart=new ve,this._panEnd=new ve,this._panDelta=new ve,this._dollyStart=new ve,this._dollyEnd=new ve,this._dollyDelta=new ve,this._dollyDirection=new D,this._mouse=new ve,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=Rb.bind(this),this._onPointerDown=Ab.bind(this),this._onPointerUp=Cb.bind(this),this._onContextMenu=Ob.bind(this),this._onMouseWheel=Lb.bind(this),this._onKeyDown=Nb.bind(this),this._onTouchStart=Ub.bind(this),this._onTouchMove=Db.bind(this),this._onMouseDown=Ib.bind(this),this._onMouseMove=Pb.bind(this),this._interceptControlDown=Bb.bind(this),this._interceptControlUp=Fb.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(e){this._cursorStyle=e,e==="grab"?this.domElement.style.cursor="grab":this.domElement.style.cursor=""}get cursorStyle(){return this._cursorStyle}connect(e){super.connect(e),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.ownerDocument.addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.state=ut.NONE,this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.ownerDocument.removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{capture:!0}),this._controlActive=!1,this._pointers.length=0,this._pointerPositions={},this.domElement.style.touchAction="",this._cursorStyle==="grab"&&(this.domElement.style.cursor="")}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0),this.object.updateProjectionMatrix(),this.dispatchEvent(kp),this.update(),this.state=ut.NONE}pan(e,t){this._pan(e,t),this.update()}dollyIn(e){this._dollyIn(e),this.update()}dollyOut(e){this._dollyOut(e),this.update()}rotateLeft(e){this._rotateLeft(e),this.update()}rotateUp(e){this._rotateUp(e),this.update()}update(e=null){let t=this.object.position;cn.copy(t).sub(this.target),cn.applyQuaternion(this._quat),this._spherical.setFromVector3(cn),this.autoRotate&&this.state===ut.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(n)&&isFinite(s)&&(n<-Math.PI?n+=Bn:n>Math.PI&&(n-=Bn),s<-Math.PI?s+=Bn:s>Math.PI&&(s-=Bn),n<=s?this._spherical.theta=Math.max(n,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+s)/2?Math.max(n,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let o=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=o!=this._spherical.radius}if(cn.setFromSpherical(this._spherical),cn.applyQuaternion(this._quatInverse),t.copy(this.target).add(cn),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let o=null;if(this.object.isPerspectiveCamera){let a=cn.length();o=this._clampDistance(a*this._scale);let l=a-o;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),r=!!l}else if(this.object.isOrthographicCamera){let a=new D(this._mouse.x,this._mouse.y,0);a.unproject(this.object);let l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=l!==this.object.zoom;let c=new D(this._mouse.x,this._mouse.y,0);c.unproject(this.object),this.object.position.sub(c).add(a),this.object.updateMatrixWorld(),o=cn.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;o!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(o).add(this.object.position):(Yc.origin.copy(this.object.position),Yc.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(Yc.direction))<Eb?this.object.lookAt(this.target):(zp.setFromNormalAndCoplanarPoint(this.object.up,this.target),Yc.intersectPlane(zp,this.target))))}else if(this.object.isOrthographicCamera){let o=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),o!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>Bd||8*(1-this._lastQuaternion.dot(this.object.quaternion))>Bd||this._lastTargetPosition.distanceToSquared(this.target)>Bd?(this.dispatchEvent(kp),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e!==null?Bn/60*this.autoRotateSpeed*e:Bn/60/60*this.autoRotateSpeed}_getZoomScale(e){let t=Math.abs(e*.01);return Math.pow(.95,this.zoomSpeed*t)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,t){cn.setFromMatrixColumn(t,0),cn.multiplyScalar(-e),this._panOffset.add(cn)}_panUp(e,t){this.screenSpacePanning===!0?cn.setFromMatrixColumn(t,1):(cn.setFromMatrixColumn(t,0),cn.crossVectors(this.object.up,cn)),cn.multiplyScalar(e),this._panOffset.add(cn)}_pan(e,t){let n=this.domElement;if(this.object.isPerspectiveCamera){let s=this.object.position;cn.copy(s).sub(this.target);let r=cn.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*r/n.clientHeight,this.object.matrix),this._panUp(2*t*r/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(t*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(e,t){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let n=this.domElement.getBoundingClientRect(),s=e-n.left,r=t-n.top,o=n.width,a=n.height;this._mouse.x=s/o*2-1,this._mouse.y=-(r/a)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientY),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(Bn*this._rotateDelta.x/t.clientHeight),this._rotateUp(Bn*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.zoomToCursor&&(this._performCursorZoom=!0,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let t=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(Bn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),t=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(-Bn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),t=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(Bn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),t=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(-Bn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),t=!0;break}t&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._rotateStart.set(n,s)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._panStart.set(n,s)}}_handleTouchStartDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,s=e.pageY-t.y,r=Math.sqrt(n*n+s*s);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{let n=this._getSecondPointerPosition(e),s=.5*(e.pageX+n.x),r=.5*(e.pageY+n.y);this._rotateEnd.set(s,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(Bn*this._rotateDelta.x/t.clientHeight),this._rotateUp(Bn*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._panEnd.set(n,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,s=e.pageY-t.y,r=Math.sqrt(n*n+s*s);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let o=(e.pageX+t.x)*.5,a=(e.pageY+t.y)*.5;this._updateZoomParameters(o,a)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId){this._pointers.splice(t,1);return}}_isTrackingPointer(e){for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId)return!0;return!1}_trackPointer(e){let t=this._pointerPositions[e.pointerId];t===void 0&&(t=new ve,this._pointerPositions[e.pointerId]=t),t.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){let t=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[t]}_customWheelEvent(e){let t=e.deltaMode,n={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(t){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100;break}return e.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}};function Ab(i){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(i.pointerId),this.domElement.ownerDocument.addEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(i)&&(this._addPointer(i),i.pointerType==="touch"?this._onTouchStart(i):this._onMouseDown(i),this._cursorStyle==="grab"&&(this.domElement.style.cursor="grabbing")))}function Rb(i){this.enabled!==!1&&(i.pointerType==="touch"?this._onTouchMove(i):this._onMouseMove(i))}function Cb(i){switch(this._removePointer(i),this._pointers.length){case 0:this.domElement.releasePointerCapture(i.pointerId),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(Hp),this.state=ut.NONE,this._cursorStyle==="grab"&&(this.domElement.style.cursor="grab");break;case 1:let e=this._pointers[0],t=this._pointerPositions[e];this._onTouchStart({pointerId:e,pageX:t.x,pageY:t.y});break}}function Ib(i){let e;switch(i.button){case 0:e=this.mouseButtons.LEFT;break;case 1:e=this.mouseButtons.MIDDLE;break;case 2:e=this.mouseButtons.RIGHT;break;default:e=-1}switch(e){case _s.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(i),this.state=ut.DOLLY;break;case _s.ROTATE:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=ut.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=ut.ROTATE}break;case _s.PAN:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=ut.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=ut.PAN}break;default:this.state=ut.NONE}this.state!==ut.NONE&&this.dispatchEvent(Fd)}function Pb(i){switch(this.state){case ut.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(i);break;case ut.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(i);break;case ut.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(i);break}}function Lb(i){this.enabled===!1||this.enableZoom===!1||this.state!==ut.NONE||(i.preventDefault(),this.dispatchEvent(Fd),this._handleMouseWheel(this._customWheelEvent(i)),this.dispatchEvent(Hp))}function Nb(i){this.enabled!==!1&&this._handleKeyDown(i)}function Ub(i){switch(this._trackPointer(i),this._pointers.length){case 1:switch(this.touches.ONE){case ys.ROTATE:if(this.enableRotate===!1){this.state=ut.NONE;break}this._handleTouchStartRotate(i),this.state=ut.TOUCH_ROTATE;break;case ys.PAN:if(this.enablePan===!1){this.state=ut.NONE;break}this._handleTouchStartPan(i),this.state=ut.TOUCH_PAN;break;default:this.state=ut.NONE}break;case 2:switch(this.touches.TWO){case ys.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(i),this.state=ut.TOUCH_DOLLY_PAN;break;case ys.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(i),this.state=ut.TOUCH_DOLLY_ROTATE;break;default:this.state=ut.NONE}break;default:this.state=ut.NONE}this.state!==ut.NONE&&this.dispatchEvent(Fd)}function Db(i){switch(this._trackPointer(i),this.state){case ut.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(i),this.update();break;case ut.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(i),this.update();break;case ut.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(i),this.update();break;case ut.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(i),this.update();break;default:this.state=ut.NONE}}function Ob(i){this.enabled!==!1&&i.preventDefault()}function Bb(i){i.key==="Control"&&(this._controlActive=!0,this.domElement.ownerDocument.addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function Fb(i){i.key==="Control"&&(this._controlActive=!1,this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}var jc=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},kb=new Zi(-1,1,1,-1,0,1),kd=class extends At{constructor(){super(),this.setAttribute("position",new Nt([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Nt([0,2,0,0,2,0],2))}},zb=new kd,$c=class{constructor(e){this._mesh=new vt(zb,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,kb)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var Zc=class extends jc{constructor(e,t="tDiffuse"){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof Hn?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=Dc.clone(e.uniforms),this.material=new Hn({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new $c(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var ft=.7404,Hb=.063,Vb=.088,Ms=6,sr=18,Gb="A23456789TJQK",Wb="SHDC";function Vp(i){return i.onBeforeCompile=e=>{e.vertexShader=`attribute vec2 cuv; varying vec2 vCuv;
`+e.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
vCuv = cuv;`),e.fragmentShader=`varying vec2 vCuv;
`+e.fragmentShader.replace("#include <clipping_planes_fragment>",`#include <clipping_planes_fragment>
vec2 cp = abs(vCuv) - vec2(.0315, .044) + .0034; if (length(max(cp, 0.)) > .0034) discard;`)},i}var Qc=class extends qt{constructor(e){super();let t=(Ms+1)*(sr+1);this.pos=new Float32Array(t*3);let n=new Float32Array(t*3),s=new Float32Array(t*2),r=new Float32Array(t*2),o=new Float32Array(t*2),a=[],l=[];for(let u=0,h=0;u<=sr;u+=1)for(let d=0;d<=Ms;d+=1,h+=1){let f=(d/Ms-.5)*Hb,p=(u/sr-.5)*Vb;if(this.pos.set([f,0,p],h*3),n.set([0,1,0],h*3),o.set([f,p],h*2),r.set([d/Ms,u/sr],h*2),d<Ms&&u<sr){let _=h,m=h+1,g=h+Ms+1,x=g+1;a.push(_,g,m,m,g,x),l.push(_,m,g,m,x,g)}}let c=(u,h,d)=>{let f=new At;return f.setAttribute("position",new at(new Float32Array(this.pos),3)),f.setAttribute("normal",new at(n.map(p=>p*d),3)),f.setAttribute("uv",new at(h,2)),f.setAttribute("cuv",new at(o,2)),f.setIndex(u),f};this.face=new vt(c(a,s,1),e.face),this.back=new vt(c(l,r,-1),e.back);for(let u of[this.face,this.back])u.castShadow=u===this.back,u.receiveShadow=!0,u.frustumCulled=!1,this.add(u);this.curl=0,this.set("AS")}set(e){this.code=e;let t=Gb.indexOf(e[0]),n=Wb.indexOf(e[1]),s=this.face.geometry.attributes.uv;for(let r=0,o=0;r<=sr;r+=1)for(let a=0;a<=Ms;a+=1,o+=1)s.setXY(o,(t+.004+a/Ms*.992)/13,(n+.004+r/sr*.992)/4);s.needsUpdate=!0}bend(e,t=1.42,n=-.02){if(e===this.curl)return;this.curl=e;let s=.022;for(let r of[this.face,this.back]){let o=r.geometry.attributes.position,a=r.geometry.attributes.normal,l=r===this.face?1:-1;for(let c=0;c<o.count;c+=1){let u=this.pos[c*3],h=this.pos[c*3+2],d=h-n;if(d<=0){o.setXYZ(c,u,0,h),a.setXYZ(c,0,l,0);continue}let f=t*e,p=Math.min(1,d/s)*f,_=s/Math.max(f,1e-4),m=Math.max(0,d-s),g=-(_*(1-Math.cos(p))+m*Math.sin(f)),x=n+_*Math.sin(p)+m*Math.cos(f);o.setXYZ(c,u,g,x),a.setXYZ(c,0,Math.cos(p)*l,Math.sin(p)*l)}o.needsUpdate=!0,a.needsUpdate=!0}}};function Xp(i){let e={roughness:.4};return{face:Vp(new bt({...e,map:i("deck.webp",!0)})),back:Vp(new bt({...e,map:i("back.webp",!0)}))}}var Gp=[500,100,25,5,1],or=.0195,yo=.0033,rr=28,Wp=150;function Xb(i){let e=[],t=[],n=[],s=[],r=[[or-9e-4,0,-.5],[or,7e-4,0],[or,yo-7e-4,0],[or-9e-4,yo,.5]];for(let a=0;a<=rr;a+=1){let l=a/rr*Math.PI*2,c=Math.cos(l),u=Math.sin(l);r.forEach(([h,d,f],p)=>{let _=Math.hypot(1,f);e.push(h*c,d,h*u),t.push(c/_,f/_,u/_),n.push((i+.004+a/rr*.992)/5,.99-.18*(p/3))})}for(let a=0;a<rr;a+=1)for(let l=0;l<3;l+=1){let c=a*4+l,u=c+4;s.push(c,c+1,u,u,c+1,u+1)}for(let[a,l]of[[yo,1],[0,-1]]){let c=e.length/3;e.push(0,a,0),t.push(0,l,0),n.push((i+.5)/5,.4);for(let u=0;u<=rr;u+=1){let h=u/rr*Math.PI*2,d=Math.cos(h),f=Math.sin(h);e.push((or-9e-4)*d,a,(or-9e-4)*f),t.push(0,l,0),n.push((i+.5+.487*d)/5,.4+.39*f)}for(let u=1;u<=rr;u+=1)l>0?s.push(c,c+u+1,c+u):s.push(c,c+u,c+u+1)}let o=new At;return o.setAttribute("position",new Nt(e,3)),o.setAttribute("normal",new Nt(t,3)),o.setAttribute("uv",new Nt(n,2)),o.setIndex(s),o}function qb(i){let e=Math.max(0,Math.round(i)),t={};return t[1]=e%5+(e>=20?5:0),e-=t[1],t[5]=e/5%5+(e>=60?5:0),e-=t[5]*5,t[25]=e/25%4+(e>=250?4:0),e-=t[25]*25,t[500]=Math.floor(e/500)>1?Math.floor(e/500)-1:0,e-=t[500]*500,t[100]=e/100,t}var Jc=i=>{let e=Math.sin(i*127.1)*43758.5453;return e-Math.floor(e)},eu=class extends qt{constructor(e){super();let t=new bt({map:e("chips5.webp",!0),roughness:.52});this.meshes=Gp.map((n,s)=>{let r=new bi(Xb(s),t,Wp);return r.castShadow=r.receiveShadow=!0,r.frustumCulled=!1,r.count=0,this.add(r),r}),this.piles=new Map,this.dirty=!0,this.tray(t)}tray(e){let t=[1,1,2,2,3,3],n=23,s=new Be,r=new Je().setFromAxisAngle(new D(1,0,0),Math.PI/2),o=new Je,a=new D(0,1,0),l=new D(1,1,1);for(let c of[1,2,3]){let u=t.map((f,p)=>f===c?p:-1).filter(f=>f>=0),h=new bi(this.meshes[c].geometry,e,u.length*n),d=0;for(let f of u)for(let p=0;p<n;p+=1)h.setMatrixAt(d++,s.compose(new D(.315+(f-2.5)*.0415,ft+.0165,-.585+p*(yo+5e-5)),r.clone().multiply(o.setFromAxisAngle(a,Jc(f*31+p)*6.283)),l));h.castShadow=h.receiveShadow=!0,h.frustumCulled=!1,this.add(h)}}pile(e,t,n,s=1){return this.piles.has(e)||this.piles.set(e,{amount:0,at:new D(t,ft,n),flip:s,seed:this.piles.size*17+3}),this.piles.get(e)}set(e,t){this.piles.get(e).amount=Math.max(0,t),this.dirty=!0}drop(e){this.piles.delete(e),this.dirty=!0}layout(e){let t=qb(e.amount),n=[];Gp.forEach((l,c)=>{for(let u=t[l];u>0;u-=12)n.push([c,Math.min(12,u)])});let s=Math.max(1,Math.ceil(n.length/2)),r=n.map(([l,c],u)=>{let h=u%2,d=Math.floor(u/2);return{kind:l,n:c,x:(d-(s-1)/2)*.0415+h*.0205,z:h*.0362}}),o=r.reduce((l,c)=>l+c.x,0)/(r.length||1),a=r.reduce((l,c)=>l+c.z,0)/(r.length||1);for(let l of r)l.x=e.flip*(l.x-o),l.z=e.flip*(l.z-a);return r}feel(e){let t=this.piles.get(e);return{at:t.at,columns:this.layout(t).map(n=>({x:n.x,z:n.z,r:or+6e-4,h:n.n*yo}))}}draw(){if(!this.dirty)return;this.dirty=!1;let e=[0,0,0,0,0],t=new Be,n=new Je,s=new D(0,1,0),r=new D,o=new D(1,1,1);for(let a of this.piles.values())this.layout(a).forEach(({kind:l,n:c,x:u,z:h},d)=>{for(let f=0;f<c&&e[l]<Wp;f+=1){let p=a.seed*31+d*13+f;r.set(a.at.x+u+(Jc(p)-.5)*.0016,a.at.y+f*yo,a.at.z+h+(Jc(p+.5)-.5)*.0016),this.meshes[l].setMatrixAt(e[l]++,t.compose(r,n.setFromAxisAngle(s,Jc(p+.25)*6.283),o))}});this.meshes.forEach((a,l)=>{a.count=e[l],a.instanceMatrix.needsUpdate=!0})}};var Ct={io:i=>i*i*(3-2*i),out:i=>1-(1-i)**3,in:i=>i*i,line:i=>i},zd=new Set;function Qt(i,e,t=Ct.io){return new Promise(n=>{if(i<=0){e(1),n();return}zd.add({t:0,seconds:i,step:e,curve:t,done:n})})}var Ie=i=>Qt(i,()=>{},Ct.line);function qp(i){for(let e of[...zd])e.t=Math.min(1,e.t+i/e.seconds),e.step(e.curve(e.t)),e.t>=1&&(zd.delete(e),e.done())}var Ss=(i,e,t)=>new D(i,e,t),Yb={curl:[70,74,77,78],spread:0},Kb={curl:[8,9,11,14],thumb:4,spread:.7},Hd={curl:[14,17,21,26],thumb:6,spread:.35},tu=null;function jb(){if(!tu){let i=(e,t)=>new vt(new fs(e.map(([n,s])=>new ve(n,s)),32),new bt(t));tu=new qt,tu.add(i([[0,.002],[.029,.002],[.031,.008],[.0325,.033],[0,.033]],{color:new Te().setRGB(.55,.2,.03),roughness:.1,transparent:!0,opacity:.86}),i([[0,0],[.031,0],[.033,.004],[.0365,.08],[.0345,.08],[.0325,.01]],{color:16777215,roughness:.04,metalness:.1,envMapIntensity:2.2,transparent:!0,opacity:.24,side:on,depthWrite:!1}))}return tu.clone()}var Qn=class{constructor(e,t){this.p=e,this.sides=t,this.tokens={};for(let n of t)this.tokens[n]=e.hands[n].token}mine(e){return this.p.hands[e].token===this.tokens[e]}get on(){return this.sides.every(e=>this.mine(e))}async to(e,t,n=0,s=Ct.io){if(!this.on)return!1;let r=Object.keys(e).filter(a=>this.p.resting(a)&&e[a].at.z>-.75);if(r.length&&!await this.to(Object.fromEntries(r.map(a=>[a,{...this.p.edge(a),pace:24}])),.3,0,Ct.in))return!1;let o=Object.entries(e).map(([a,l])=>{let c=this.p.hand(a,l,t,n,s);return this.tokens[a]=this.p.hands[a].token,c});return(await Promise.all(o)).every(Boolean)}async hold(e){return await Ie(e),this.on}home(e=.6){for(let t of this.sides)this.mine(t)&&this.p.goHome(t,e)}},nu=i=>i==="L"?1:-1,Ca=(i,e)=>i.rootPos(i.bones["upper"+e],Ss(0,0,0)),ar=(i,e,[t,n,s],r,o)=>{let a=Ca(i,e).add(Ss(t*nu(e),n,s));return{at:a,aim:a.clone().add(Ss(r[0]*nu(e),r[1],r[2]).normalize().multiplyScalar(.14)),tip:0,pace:17,...o,roll:(o.roll||0)*nu(e)}},iu={async wave(i,e){let t=new Qn(i,["R"]),n=e?[-.07,-.01,.42]:[.09,.03,.27],s=r=>({R:ar(i,"R",[n[0]+r*.035,n[1],n[2]],[r*.42,1,.16],{...Kb,tip:82})});if(await t.to(s(0),.5,.02)){for(let r of[.9,-.7,.9,-.7,0])if(!await t.to(s(r),.19))break}t.home()},async thumb(i,e){let t=new Qn(i,["R"]),n=e?[-.05,-.13,.44]:[0,-.08,.33],s=r=>({R:ar(i,"R",[n[0],n[1]+r,n[2]],[-.3,.5,1],{...Yb,spread:2.3,thumb:-34,roll:84})});await t.to(s(0),.5,.02)&&await t.to(s(.025),.14)&&await t.to(s(0),.18)&&await t.hold(.9),t.home()},async clap(i,e,{clap:t}){let n=new Qn(i,["L","R"]),s=Ca(i,"L").x+Ca(i,"R").x,r=e?-.16:-.11,o=e?.4:.29,a=l=>Object.fromEntries(["L","R"].map(c=>{let u=ar(i,c,[0,r+(c==="L"?-.012:.012),o],[-.1,.62,.8],{curl:[4,5,6,8],thumb:4,spread:.1,roll:90,pace:60}),h=s/2+nu(c)*l-u.at.x;return u.at.x+=h,u.aim.x+=h,[c,u]}));if(await n.to(a(.085),.5,.02))for(let l=0;l<6&&!(!await n.to(a(.019),.11,0,Ct.in)||(t(),!await n.to(a(.07),.15,0,Ct.out)));l+=1);n.home()},async chin(i,e,t){if(e)return iu.drum(i,e,t);let n=new Qn(i,["R"]),s=i.rootPos(i.bones.head,Ss(0,0,0)),r=Ss(s.x-.035,s.y+i.chin,s.z+.135);await n.to({R:{at:r,aim:r.clone().add(Ss(.05,.13,-.02)),tip:-78,roll:-14,curl:[44,62,68,72],thumb:14,spread:0,pace:13}},.65,.01)&&await n.hold(1.8),n.home(.7)},async point(i,e){let t=new Qn(i,["R"]),n=e?[-.05,-.12,.44]:[0,-.06,.32],s=r=>({R:ar(i,"R",[n[0],n[1]+r*.02,n[2]+r*.03],[-.12,.16+r*.1,1],{curl:[5,70,75,78],thumb:20,spread:0,roll:40})});if(await t.to(s(0),.5,.02)){for(let r of[1,0,1,0])if(!await t.to(s(r),.17))break}t.on&&await t.hold(.4),t.home()},async shrug(i,e){let t=new Qn(i,["L","R"]),n=e?[-.03,-.15,.4]:[.1,-.13,.26],s=r=>Object.fromEntries(["L","R"].map(o=>[o,ar(i,o,[n[0],n[1]+r*.03,n[2]],[.45,.3,1],{...Hd,spread:.6,roll:150})]));await t.to(s(0),.5,.01)&&(Qt(.25,r=>{i.shoulders=r}),await t.to(s(1),.25)&&await t.hold(.7),Qt(.35,r=>{i.shoulders=1-r})),t.home()},async heart(i,e){if(e)return iu.thumb(i,e);let t=new Qn(i,["R"]),n=Ca(i,"R");n.set((n.x+Ca(i,"L").x)/2-.035,n.y-.14,n.z+.2),await t.to({R:{at:n,aim:n.clone().add(Ss(.13,.05,-.015)),tip:-88,roll:0,...Hd,spread:.15,pace:14}},.55,0)&&await t.hold(1.1),t.home()},async offer(i,e){let t=new Qn(i,["R"]),n=e?[-.06,-.15,.43]:[.03,-.12,.31];await t.to({R:ar(i,"R",n,[-.05,.14,1],{...Hd,roll:150})},.55,.02)&&await t.hold(.9),t.home()},async toast(i,e){let t=new Qn(i,["R"]),n=i.palms.R,s=jb(),r=e?[-.05,-.15,.42]:[.02,-.12,.28],o=new Je;s.userData.gone=!1,i.root.add(s),i.keep=()=>{if(!t.on){a();return}s.position.copy(Ss(.004,.088,-.043)).applyQuaternion(n.group.quaternion).add(n.group.position),s.quaternion.copy(o),s.position.y-=.022};let a=()=>{s.removeFromParent(),i.keep=null},l=c=>({R:ar(i,"R",[r[0],r[1]+c*.13,r[2]+c*.03],[-.42,.12,1],{curl:[44,46,48,52],thumb:30,spread:.1,roll:84})});await t.to(l(0),.55,.02)&&await t.to(l(1),.4)&&await t.hold(.9),t.on&&await t.to(l(0),.35),t.on&&(i.goHome("R",.6),t.tokens.R=i.hands.R.token,await Ie(.55)),a()},async drum(i,e,{tap:t}){let n=new Qn(i,["R"]),s=i.desk.R,r=o=>({R:{...i.copy(s),tip:0,curl:s.curl.map((a,l)=>a-(l===o?26:0)),pace:34}});if(await n.to(r(-1),.4,.02))e:for(let o=0;o<3;o+=1){for(let a of[3,2,1,0]){if(!await n.to(r(a),.055))break e;t()}if(!await n.to(r(-1),.2))break}n.home()}},Yp={hello:["wave",{smile:1,browUp:.4},"nod"],nice_hand:["thumb",{smile:.9,browUp:.3},"nod"],well_played:["clap",{smile:.9,browUp:.2}],thinking:["chin",{frown:.4,browUp:.3}],haha:[null,{smile:1,browUp:.5},"laugh"],wow:["shrug",{smile:.3,browUp:1}],bad_beat:[null,{frown:.9},"shake"],nice_bluff:["point",{smile:.9,browUp:.5},"nod"],good_luck:["offer",{smile:.8,browUp:.2},"nod"],thanks:["heart",{smile:1,browUp:.2},"nod"],cheers:["toast",{smile:1,browUp:.3},"nod"],gg:["clap",{smile:1,browUp:.3},"nod"],hurry_up:["drum",{frown:.6}],you_are_bluffing:["point",{smile:.4,browUp:.8}],i_was_bluffing:[null,{smile:1,browUp:.7},"nod"],lucky:["shrug",{smile:.5,browUp:.8}],congrats:["clap",{smile:.9,browUp:.3}],not_this_time:[null,{smile:.3,frown:.3},"shake"],all_in_oh_no:[null,{frown:1},"shake"],all_in_that_hurts:["heart",{frown:1},"shake"],all_in_no_way:["shrug",{frown:.8,browUp:.6},"shake"],all_in_come_on:["shrug",{frown:1}]},$b={nod:i=>Qt(1.1,e=>{i.gesture.pitch=Math.sin(e*Math.PI*4)*.075*Math.sin(e*Math.PI)},Ct.line),shake:i=>Qt(1.7,e=>{i.gesture.yaw=Math.sin(e*Math.PI*5)*.17*Math.sin(e*Math.PI),i.gesture.pitch=.1*Math.sin(e*Math.PI)},Ct.line),laugh:i=>Qt(1.9,e=>{let t=Math.sin(e*Math.PI);i.gesture.pitch=-.12*t,i.gesture.heave=Math.abs(Math.sin(e*Math.PI*8))*t,i.shoulders=i.gesture.heave*.55},Ct.line)};async function Kp(i,e,t,n){let[s,r,o]=Yp[e]||[];if(!r)return;let a=i.mood,l=i.mood={smile:(r.smile||0)*2.4,frown:(r.frown||0)*2.4,browUp:(r.browUp||0)*1.5},c=["L","R"].every(h=>!i.films[h]&&i.resting(h))&&!i.carrying;o&&!t&&$b[o](i);let u=c&&iu[s||""]?iu[s](i,t,n):null;if(t&&u){let h=i.upright={},d=()=>{i.upright===h&&(i.upright=!1)};u.then(d,d)}await Promise.all([u,Ie(2.2)]),i.mood===l&&(i.mood=a)}var Vd=Object.keys(Yp);var $e=(i,e,t)=>new D(i,e,t),jp={you:{stack:[-.2,-.43],bet:[-.14,-.28],cards:[[.067,-.385],[.02,-.388]],show:[.02,-.27]},other:{stack:[-.195,-.44],bet:[-.135,-.28],cards:[[.09,-.39],[.043,-.393]],show:[.14,-.3]}},hi=["p1","p2","p3","p4","p5"],lr=["you",...hi],en=i=>jp[i]||jp.other,Yt=[0,-.458],su={x:-.142,step:.071,z:.045},cr=[.17,-.165],Ia={curl:[24,24,27,32],thumb:6,spread:.6,pace:22},ru={curl:[38,40,45,52],thumb:34,spread:.25,pace:22},$p={curl:[40,46,54,60],thumb:34,spread:0},xo={curl:[10,12,14,18],thumb:0,spread:.12},ou=class{constructor({scene:e,chips:t,materials:n,people:s,camera:r,sound:o}){Object.assign(this,{scene:e,chips:t,materials:n,people:s,cam:r,sound:o}),this.hole=Object.fromEntries(lr.map(a=>[a,[]])),this.board=[],this.actor=null,this.pool=[],this.moves=0,this.recorded=!0,this.time=0,this.until=Object.fromEntries([...hi,"dealer"].map(a=>[a,0]));for(let a of lr){let l=this.at(a,...en(a).stack),c=this.at(a,...en(a).bet),u=a==="you"?-1:1;t.pile("stack-"+a,l.x,l.z,u),t.pile("bet-"+a,c.x,c.z,u),t.set("stack-"+a,500)}t.pile("pot",...cr),this.deckAt=this.at("dealer",...Yt),this.deckYaw=s.dealer.yawOfSeat()+.1,s.dealer.floor=(a,l)=>ft+.0185*Math.min(1,Math.max(0,Math.min((.041-Math.abs(a-this.deckAt.x))/.013,(.054-Math.abs(l-this.deckAt.z))/.013)));for(let a=0;a<11;a+=1){let l=this.card();l.position.copy(this.deckAt).setY(ft+a*.0015),l.rotation.set(0,this.deckYaw,Math.PI)}}at(e,t,n,s=ft){return this.people[e].root.localToWorld($e(t,s,n)).setY(s)}seat(e,t){return this.people[e].root.worldToLocal(t.clone())}card(e){let t=this.pool.pop()||new Qc(this.materials);return e&&t.set(e),t.bend(0),t.visible=!0,this.scene.add(t),t}recycle(e){e.visible=!1,this.scene.remove(e),this.pool.push(e)}watch(e,t,n=1.6){this.people[e].look.copy(this.seat(e,t)),this.until[e]=this.time+n}eyes(e){if(e==="you")return this.cam.position().clone();let t=this.people[e],n=$e(0,0,0);return t.bones.head.getWorldPosition(n),n.add($e(0,.1,.05))}tick(e){this.time=e;let{dealer:t}=this.people;hi.forEach((n,s)=>{if(e<this.until[n])return;let r=Math.sin(e*(.23+s*.031)+s*2.1),o=this.actor&&this.actor!==n&&r>-.35?this.actor:null;this.people[n].look.copy(this.seat(n,o?this.eyes(o):r<-.7?$e(0,ft,0):this.cam.position()))}),e>this.until.dealer&&t.look.copy(this.seat("dealer",this.actor&&this.actor!=="you"&&Math.sin(e*.31)>-.3?this.eyes(this.actor):this.cam.position())),this.chips.draw(),this.sound.moving("you",this.people.you.speed),this.sound.moving("bot",Math.max(t.speed,...hi.map(n=>this.people[n].speed)))}say(e){let t=this.sound.voice("dealer_"+e,.12,-.5);t&&(this.people.dealer.talkUntil=this.time+t)}async slide(e,t,n,{flip:s=null,lift:r=.012,yaw:o=null,curve:a=Ct.io}={}){let l=e.position.clone(),c=e.rotation.y,u=e.rotation.z,h=o===null?c:o,d=s===null?u:s;await Qt(n,f=>{e.position.lerpVectors(l,t,f),e.position.y+=Math.sin(f*Math.PI)*(u===d?r:Math.max(r,.045)),e.rotation.y=c+(h-c)*f,e.rotation.z=u+(d-u)*f},a)}take(e,t,n,s){let r=this.chips.piles.get(e),o="move-"+(this.moves+=1),a=this.chips.pile(o,n,s,r.flip);return this.chips.set(e,r.amount-t),this.chips.set(o,t),a.at.y=ft,{id:o,m:a}}join(e,t,n){this.chips.drop(e),this.chips.set(t,this.chips.piles.get(t).amount+n)}async glide({id:e,m:t},n,s,r){let o=t.at.clone(),a=this.chips.piles.get(n).at;await Qt(r,l=>{t.at.lerpVectors(o,a,l),this.chips.dirty=!0},l=>1-(1-l)**2.2),this.join(e,n,s)}async chipsTo(e,t,n,s){if(n<=0)return;let r=this.chips.piles.get(e).at;await this.glide(this.take(e,n,r.x,r.z),t,n,s)}async carry(e,t,n,s,r,{side:o="R",seconds:a=.6,into:l=null,slide:c=0,haste:u=1}={}){let h=this.people[e],d=this.at(e,...s),f=o==="L"?-1:1;await h.hand(o,this.over(h,o,s[0],s[1],.858,Ia),.42*u,.045),await h.settle(o,.012);let p=this.take(t,n,d.x,d.z);h.hold(o,this.chips.feel(p.id)),await h.hand(o,this.over(h,o,s[0],s[1],.824,ru),.17,0),await h.settle(o),this.sound.play(["chips_bet_1","chips_bet_2"],d.x,d.z,.3);let _=h.inHand(o,p.m.at),m=!0,g=()=>{if(!m)return;let S=h.fromHand(o,_);p.m.at.set(S.x,ft,S.z),this.chips.dirty=!0};g.side=o,h.carrying=g,await h.hand(o,this.over(h,o,r[0],r[1],.824,ru),a,0),c||await Ie(.1),m=!1,h.carrying=null,h.letGo(o);let x=c?[r[0],r[1]]:[r[0]-.012*f,r[1]-.02];if(h.hand(o,this.over(h,o,x[0],x[1],.862,Ia),.2,.012).then(S=>S&&h.goHome(o,.55)),c)await this.glide(p,l,n,c);else{let S=this.chips.piles.get(l).at,M=p.m.at.clone();await Qt(.12,E=>{p.m.at.lerpVectors(M,S,E),this.chips.dirty=!0}),this.join(p.id,l,n)}}over(e,t,n,s,r,o){let a=t==="L"?-1:1;return{at:$e(n-.021*a,r,s-e.grip),aim:$e(n-.013*a,r-.024,s),roll:-4*a,...o}}async push(e,t,n){let{stack:s,bet:r}=en(e),o=this.at(e,...r),a=this.chips.piles.get("stack-"+e).amount;if(await this.people[e].ready(...t>=a?["R","L"]:["R"]),Ie(n?1.1:.95).then(()=>this.sound.play(n?"chips_allin":["chips_bet_1","chips_bet_2"],o.x,o.z,n?.95:.7)),this.recorded){let l=t>=a;await this.pushFilm(e,"stack-"+e,t,l?s:[s[0],s[1]+.055],r,{both:l,into:"bet-"+e}),await Ie(.12);return}await this.carry(e,"stack-"+e,t,t>=a?s:[s[0],s[1]+.055],r,{seconds:n?.72:.55,into:"bet-"+e}),await Ie(.12)}async pushFilm(e,t,n,s,r,{both:o=!1,into:a,slide:l=0,rate:c=.94+Math.random()*.14}={}){let u=this.people[e],h=o?.05:0,d=[];await u.ready(...o?["R","L"]:["R"]);for(let[E,b]of o?[["R",-1],["L",1]]:[["R",-1]])d.push(u.film(E,"push",[{f:13,to:[s[0]+h*b,s[1]]},{f:26,to:[r[0]+h*b,r[1]]}],{from:1,till:34,rate:c,blend:.4}));this.ground(u,[t]);let f=d[0];f.done.then(E=>E&&this.ground(u,[]));for(let[E,b]of(o?["R","L"]:["R"]).entries())d[E].done.then(y=>y&&u.goHome(b,.6));await Ie(f.until(12.5));let p=this.at(e,...s),_=this.chips.piles.get(t).amount,m=this.take(t,n,p.x,p.z),g=f.now().grip;this.ground(u,n<_?[t,m.id]:[m.id]),this.sound.play(["chips_bet_1","chips_bet_2"],p.x,p.z,.3);let x=()=>{let E=f.now().grip;m.m.at.copy(this.at(e,s[0]+E.x-g.x,s[1]+E.z-g.z)),this.chips.dirty=!0};if(x.side="R",u.carrying=x,await Ie(f.until(l?23:26)),u.carrying===x&&(u.carrying=null),l){await this.glide(m,a,n,l);return}let S=this.chips.piles.get(a).at,M=m.m.at.clone();await Qt(.14,E=>{m.m.at.lerpVectors(M,S,E),this.chips.dirty=!0},Ct.out),this.join(m.id,a,n)}ground(e,t){let n=e.flat||(e.flat=e.floor),s=t.map(r=>this.chips.feel(r));e.floor=s.length?(r,o)=>{let a=n(r,o);for(let l of s)for(let c of l.columns)a=Math.max(a,ft+c.h*Math.min(1,Math.max(0,(c.r+.007-Math.hypot(r-l.at.x-c.x,o-l.at.z-c.z))/.013)));return a}:n}async rakeFilm(e,t,n,s,r,o,a=["R","L"]){let l=this.people[e];await l.ready(...a);let c=a.map(x=>l.film(x,"rake",[{f:7,to:s},{f:26,to:r},{f:47,to:[r[0]+(x==="R"?-.05:.05),r[1]-.03]}],{from:1,till:27,rate:x==="R"?.95:.93,blend:.45})),u=c[0];if(c.forEach((x,S)=>{x.run(38,3.2),x.run(45,1.1),x.done.then(M=>M&&l.goHome(a[S],.6))}),await Ie(u.until(7.5)),!t)return;let h=this.take(t,n,0,0),d=u.now().grip,f=this.chips.piles.get(t).at.clone(),p=this.seat(e,f),_=()=>{let x=u.now().grip;h.m.at.copy(this.at(e,p.x+x.x-d.x,p.z+x.z-d.z)),this.chips.dirty=!0};_(),_.side="R",l.carrying=_,await Ie(u.until(26)),l.carrying===_&&(l.carrying=null);let m=this.chips.piles.get(o).at,g=h.m.at.clone();await Qt(.2,x=>{h.m.at.lerpVectors(g,m,x),this.chips.dirty=!0},Ct.out),this.join(h.id,o,n),await u.done}async gather(){let e=lr.filter(r=>this.chips.piles.get("bet-"+r).amount>0);if(!e.length)return;let t=$e(cr[0],ft,cr[1]),n=this.people.dealer;this.watch("dealer",t,2),await Promise.all(e.map((r,o)=>Ie(o*.09).then(()=>this.people[r].ready("R")).then(()=>{let a=en(r).bet,l=this.seat(r,t),c=l.x-a[0],u=l.z-a[1],h=Math.hypot(c,u)||1,d=Math.min(.075,h*.4);return Ie(.75).then(()=>this.sound.play(["chips_pot_1","chips_pot_2"],cr[0],cr[1],.4,.2)),this.recorded?this.pushFilm(r,"bet-"+r,this.chips.piles.get("bet-"+r).amount,a,[a[0]+c/h*d,a[1]+u/h*d],{into:"pot",slide:.5,rate:1.15}):this.carry(r,"bet-"+r,this.chips.piles.get("bet-"+r).amount,a,[a[0]+c/h*d,a[1]+u/h*d],{seconds:.3,into:"pot",slide:.5,haste:.9})})));let s=this.seat("dealer",t);if(this.recorded){this.ground(n,["pot"]);let r=n.film("R","push",[{f:13,to:[s.x,s.z-.012]},{f:26,to:[s.x,s.z+.004]}],{from:1,till:32,rate:1.2,blend:.4});r.done.then(o=>{o&&(this.ground(n,[]),n.goHome("R",.55))}),await r.done;return}await n.hand("R",this.over(n,"R",s.x,s.z,.858,Ia),.4,.045),n.hold("R",this.chips.feel("pot")),await n.hand("R",this.over(n,"R",s.x,s.z,.838,ru),.2,0),await Ie(.12),n.letGo("R"),n.hand("R",this.over(n,"R",s.x,s.z-.02,.87,Ia),.2,.01).then(r=>r&&n.goHome("R",.5))}async lift(e,{rate:t=1,top:n=72,till:s=40}={}){let r=this.people[e],o=this.hole[e],a=en(e).cards,l=[a[1][0]-.026,a[1][1]-.012];await r.ready("R");let c=r.film("R","peek",[{f:14,to:l},{f:40,to:[l[0]-.012,l[1]+.012]}],{from:1,till:s,rate:t,blend:.4,stay:!0});await Ie(c.until(17));let u=c.now().grip,h=$e(1,0,0).applyQuaternion(r.root.getWorldQuaternion(new Je)),d=new Je,f=o.map(m=>({at:m.position.clone(),turn:m.quaternion.clone(),off:m.position.clone().sub(this.at(e,u.x,u.z)).setY(0)})),p={film:c,angle:null},_=()=>{let m=r.films.R;m&&(p.film=m);let g=p.film.now().grip,x=Math.min(1,Math.max(0,(p.film.frame-17)/19)),S=p.angle===null?n*x*x*(3-2*x):p.angle,M=this.at(e,g.x,g.z);d.setFromAxisAngle(h,S*Math.PI/180);let E=.0445*Math.sin(S*Math.PI/180);f.forEach((b,y)=>{let v=b.off.clone().applyQuaternion(d);o[y].position.set(M.x+v.x,Math.max(b.at.y+E,b.at.y+(g.y-u.y)*.85+v.y),M.z+v.z),o[y].quaternion.copy(d).multiply(b.turn)})};return _.side="R",r.carrying=_,p.drop=m=>{r.carrying===_&&(r.carrying=null),m&&f.forEach((g,x)=>{o[x].position.copy(g.at),o[x].quaternion.copy(g.turn)})},p}async peekFilm(e,t){let n=e==="you",s=this.people[e],r=en(e).cards,o=this.at(e,...r[0]);n||(this.watch(e,o,t+2.4),s.leanTo(.05,.5));let a=await this.lift(e,{rate:n?1.25:1+Math.random()*.2,top:n?112:80}),l=a.film;this.sound.flex(o.x,o.z),l.run(37.5,.12+2.5/24/Math.max(.6,t));let c=l.run(14,1.5);l.run(4,1.2),await c,a.drop(!0),this.sound.snap(o.x,o.z),l.stay=!1,n||s.leanTo(0,.5),l.done.then(u=>u&&s.goHome("R",.55)),await Ie(.2)}async peek(e,t=1.5){if(this.recorded){await this.peekFilm(e,t);return}let n=this.people[e],s=this.hole[e],r=en(e).cards[0][0]-.0235,o=this.at(e,r,-.4),a={curl:[26,32,44,52],thumb:8,spread:.1},l=n.root,c=[n.hand("L",{at:$e(r+.116,.797,-.527),aim:$e(r+.08,.774,-.4),roll:4,...a},.45),n.hand("R",{at:$e(r-.116,.797,-.527),aim:$e(r-.08,.774,-.4),roll:-4,...a},.45)],u=0,h=f=>({tips:(p,_,m,g)=>p>2?null:l.localToWorld(p?$e(r+f*(p===1?.044:.058),ft+.0016+g,-.372-(p===1?0:.012)):$e(r+f*.05,ft+.002+g*.4+u*.011,-.4345+u*.012))});Ie(.28).then(()=>{n.hold("L",h(1)),n.hold("R",h(-1))}),e!=="you"&&(this.watch(e,o,t+1),n.leanTo(.07,.4)),await Promise.all(c),await Ie(.08),this.sound.flex(o.x,o.z);let d=e==="you"?1:.62;await Qt(.42,f=>{u=f*d,s.forEach((p,_)=>p.bend(d*f*(_?.95:1)))}),await Ie(t),await Qt(.22,f=>{u=d*(1-f),s.forEach(p=>p.bend(d*(1-f)))},Ct.in),n.letGo("L"),n.letGo("R"),this.sound.snap(o.x,o.z),e!=="you"&&n.leanTo(0,.5),n.goHome("L",.5),n.goHome("R",.5)}onCard(e,t=0){return{tips:(n,s,r,o)=>{if(n===4)return null;let[a,l,c]=n?[(n-2)*.0165+t,.014-(n===3?.006:0),8e-4]:[-.037,-.016,0];return e.position.clone().addScaledVector(r,a).addScaledVector(s,l).setY(e.position.y+c+o)}}}async send(e,t,{step:n=.1,seconds:s=.14,slide:r=.34,yaw:o=null,flip:a=null,lift:l=.003,pace:c=34}={}){let u=this.people.dealer,h=$e(Yt[0],0,Yt[1]),d=this.seat("dealer",t).sub(h).setY(0),f=d.length()||1,p=Math.min(n,f*.7),_=$e(0,0,0),m=e.position.y;d.normalize(),u.hold("R",this.onCard(e));let g=u.held("R",$e(0,0,0)).setY(0),x=e.position.clone().setY(0).sub(g),S=!0,M=()=>{if(!S)return;u.held("R",_),e.position.x=_.x+x.x,e.position.z=_.z+x.z;let E=Math.hypot(e.position.x-this.deckAt.x,e.position.z-this.deckAt.z);e.position.y=Math.max(ft+.0012,m-Math.max(0,E-.05)*.5)};return M.side="R",u.carrying=M,this.sound.play(["card_deal_1","card_deal_2"],this.deckAt.x,this.deckAt.z,.5),await u.hand("R",{...this.over(u,"R",h.x+d.x*p,h.z+d.z*p,.826,xo),pace:c},s,n>.15?.02:0),S=!1,u.carrying=null,u.letGo("R"),u.hand("R",{...this.over(u,"R",Yt[0],Yt[1],.838,$p),pace:26},.15,.012),this.slide(e,t,r,{yaw:o,flip:a,lift:l})}async dealFilm(e,t,{go:n=.2,rate:s=1.6,slide:r=.4,yaw:o=null,flip:a=null,lift:l=.003,first:c=!1}={}){let u=this.people.dealer,h=this.seat("dealer",t),d=h.x-Yt[0],f=h.z-Yt[1],p=Math.hypot(d,f)||1,_=Math.min(n,p),m=Math.atan2(d,f)*.45,g=[Yt[0]-.016,Yt[1]+.012],x=[g[0]+d/p*_,g[1]+f/p*_],S=u.film("R","deal",[{f:24,to:g,high:.006},{f:32,to:x,yaw:m},{f:40,to:g,high:.006}],{from:c?20:22,till:40,rate:s,blend:c?.3:.12});await Ie(S.until(24.5)),this.sound.play(["card_deal_1","card_deal_2"],this.deckAt.x,this.deckAt.z,.5);let M=S.now().grip,E=e.position.clone(),b=e.rotation.y,y=$e(0,0,0),v=()=>{let I=S.now().grip,A=Math.min(1,Math.max(0,(S.frame-24.5)/7)),P=this.at("dealer",Yt[0]+I.x-M.x,Yt[1]+I.z-M.z),B=u.palms.R.digits[1];y.copy(B.pts[2]).applyMatrix4(u.palms.R.root.matrixWorld),e.position.set(P.x,E.y+(Math.max(ft+.0012,y.y-B.r-.001)-E.y)*Math.min(1,A*3),P.z),e.rotation.y=b+m*A};v.side="R",u.carrying=v,await Ie(S.until(31.6)),u.carrying===v&&(u.carrying=null),this.slide(e,t,r,{yaw:o,flip:a,lift:l,curve:Ct.out}),await S.done}holdDeck(){let e=this.people.dealer;return Promise.all([e.hand("L",{at:$e(Yt[0]+.108,.794,Yt[1]-.105),aim:$e(Yt[0]+.03,.772,Yt[1]+.015),roll:14,curl:[24,28,34,40],thumb:16,spread:.1},.42),this.recorded?null:e.hand("R",this.over(e,"R",Yt[0],Yt[1],.838,$p),.42)])}rest(){let e=this.people.dealer;e.goHome("L",.55),e.goHome("R",.55)}fromDeck(e){let t=this.card(e);return t.position.copy(this.deckAt).setY(ft+.017),t.rotation.set(0,this.deckYaw,Math.PI),t}async deal(e,t){await this.holdDeck();for(let n=0;n<2;n+=1)for(let s of t){let r=en(s).cards[n],o=this.at(s,r[0],r[1],ft+n*7e-4),a=this.fromDeck(s==="you"?e[n]:"AS");this.hole[s].push(a),this.watch("dealer",o,.5);let l=s==="you"?0:Math.PI+this.people[s].yawOfSeat(),c={yaw:Math.atan2(Math.sin(l-this.deckYaw),Math.cos(l-this.deckYaw))+this.deckYaw+(n?-.07:.06)};this.recorded?await this.dealFilm(a,o,{...c,go:.17,first:!n&&s===t[0]}):(this.send(a,o,c),await Ie(.29))}await Ie(.3),this.rest()}async street(e,t){let n=this.people.dealer;await this.gather(),this.say(t.toLowerCase()),await this.holdDeck();for(let s of e){let r=$e(su.x+this.board.length*su.step,ft,su.z),o=this.fromDeck(s);this.board.push(o),this.watch("dealer",r,.9);for(let a of hi)this.watch(a,r,1+Math.random()*.8);Ie(.62).then(()=>this.sound.play(["card_board_1","card_board_2"],r.x,r.z,.7)),this.recorded?await this.dealFilm(o,r,{go:.3,rate:1.05,slide:.4,flip:0,lift:.03,yaw:(Math.random()-.5)*.03,first:s===e[0]}):await this.send(o,r,{step:.24,seconds:.36,slide:.36,flip:0,lift:.03,yaw:(Math.random()-.5)*.03,pace:22}),await Ie(.2)}this.rest(),await Ie(.2)}async clear(){let e=[...this.board,...lr.flatMap(s=>this.hole[s])];if(this.hole=Object.fromEntries(lr.map(s=>[s,[]])),this.board=[],!e.length)return;let t=this.people.dealer,n=this.seat("dealer",$e(-.02,ft,0));this.recorded?this.rakeFilm("dealer",null,0,[n.x*.85,-.3],[Yt[0]-.03,Yt[1]+.02],null,["R"]):t.hand("R",{at:$e(n.x-.1,.81,-.36),aim:$e(n.x-.16,.772,-.2),roll:-8,...xo},.5,.04).then(()=>t.hand("R",this.over(t,"R",Yt[0]-.02,Yt[1],.806,ru),.55,.01)).then(s=>s&&t.goHome("R",.5)),this.sound.play("card_shuffle",this.deckAt.x,this.deckAt.z,.5,.75),await Ie(.35),await Promise.all(e.map((s,r)=>Ie(r*.025).then(()=>this.slide(s,this.deckAt.clone().setY(ft+.017),.45,{flip:Math.PI,yaw:this.deckYaw})).then(()=>this.recycle(s))))}async show(e,t){let n=this.people[e],s=this.hole[e],r=en(e).cards[0][0]-.0235,o=this.at(e,...en(e).show);if(this.recorded){s.forEach((p,_)=>p.set(t[_]));let a=await this.lift(e,{rate:1.5,top:80,till:34});await Ie(a.film.until(33.5));let l=a.film.now().grip,c=en(e).show,u=a.angle=80*.97,h=n.film("R","deal",[{f:28,to:[l.x,l.z],high:.05},{f:33,to:[c[0]-.05,c[1]-.02]},{f:40,to:[c[0]-.09,c[1]-.08]}],{from:28,till:38,rate:.62,blend:.2}),d=h.until(32.5);this.sound.play(["card_board_1","card_board_2"],o.x,o.z,.8,d),await Qt(d,p=>{a.angle=u+(180-u)*p},Ct.line),a.drop(),h.done.then(p=>p&&n.goHome("R",.55));let f=new Je;await Promise.all(s.map((p,_)=>{let m=p.position.clone(),g=$e(o.x+(_?.036:-.036),ft,o.z),x=p.quaternion.clone();return Qt(.3,S=>{p.position.lerpVectors(m,g,S),p.quaternion.copy(x).slerp(f,S)},Ct.out).then(()=>p.rotation.set(0,0,0))}));return}await n.hand("R",{at:$e(r-.045,.8,-.535),aim:$e(r,.765,-.385),roll:-6,...xo},.32),s.forEach((a,l)=>a.set(t[l])),this.sound.play(["card_board_1","card_board_2"],o.x,o.z,.8,.28),n.hand("R",{at:$e(-.045,.804,-.44),aim:$e(0,.768,-.29),...xo},.42,.035).then(a=>a&&n.goHome("R",.55)),await Promise.all(s.map((a,l)=>this.slide(a,$e(o.x+(l?.036:-.036),ft,o.z),.46,{flip:0,yaw:0})))}sync(e){if(e.stacks)for(let t of lr)this.chips.set("stack-"+t,e.stacks[t])}async play(e){switch(e.type){case"hand":{this.actor=null,this.folded=new Set;for(let t of hi)this.people[t].mood={smile:0,frown:0,browUp:0};this.cam.shot("gracz"),this.say(e.handNo===1?"welcome":"next_hand"),await this.clear();for(let t of[...lr.map(n=>"bet-"+n),"pot"])this.chips.set(t,0);this.sync(e);break}case"rebuy":this.chips.set("stack-"+e.who,e.stacks[e.who]);break;case"blind":{let t=this.at(e.who,...en(e.who).bet);this.sound.play(["chips_bet_1","chips_bet_2"],t.x,t.z,.45,.9),await this.push(e.who,e.amount,!1);break}case"deal":this.cam.shot("caly"),await this.deal(e.you,e.order),hi.forEach(t=>{Ie(.2+Math.random()*2.4).then(()=>this.peek(t,.7+Math.random()*.8))}),await this.look();break;case"turn":this.actor=e.who,this.cam.shot(e.who==="you"?"gracz":e.who);break;case"think":{let t=Math.random(),n=this.people[e.who];n.mood={smile:0,frown:t<.5?.45:0,browUp:t>=.5?.4:0},this.watch(e.who,t<.4&&this.board.length?$e(0,ft,su.z):t<.75?this.at(e.who,...en(e.who).stack):this.cam.position(),e.ms/1e3),this.watch("dealer",this.eyes(e.who),e.ms/1e3+.6),await Ie(e.ms/1e3);break}case"action":await this.action(e);break;case"refund":await this.chipsTo(this.chips.piles.get("bet-"+e.who).amount>=e.amount?"bet-"+e.who:"pot","stack-"+e.who,e.amount,.45);break;case"street":this.actor=null,this.cam.shot("stol"),await this.street(e.cards,e.street||"FLOP");break;case"showdown":this.actor=null,this.cam.shot("caly"),await this.gather(),await Promise.all(Object.keys(e.hands).map((t,n)=>Ie(n*.3).then(()=>this.show(t,e.hands[t])))),await Ie(1.4);break;case"award":await this.award(e);break;default:break}}react(e,t){let n=this.people[e],s=this.at(e,0,-.45),r=this.eyes(e);e!=="you"&&this.watch(e,this.actor&&this.actor!==e&&Math.random()<.4?this.eyes(this.actor):this.cam.position(),2.2);for(let o of hi)o!==e&&this.time>=this.until[o]&&Math.random()<.7&&this.watch(o,r,1.2+Math.random());return Kp(n,t,e==="you",{clap:()=>this.sound.clap(s.x,s.z),tap:()=>this.sound.burst(900,1.4,.035,.1,s.x,s.z,.001)})}async look(){this.peeking||!this.hole.you.length||(this.peeking=!0,this.cam.shot("karty"),await Ie(.25),await this.peek("you",1.9),this.cam.shot("gracz"),this.peeking=!1)}async action(e){let t=this.people[e.who],n=e.who==="you";if(n||(t.mood={smile:0,frown:0,browUp:0}),e.action==="CHECK"){await t.ready("R");let s={fist:1,curl:[68,72,75,76],thumb:36,roll:-10,spread:0},r=-.075,o=n?-.05:.005,a=this.at(e.who,r+.02,-.36),l={at:$e(r-.03,.832,-.485),aim:$e(r+o,.812,-.345),...s},c={at:$e(r-.03,.806,-.475),aim:$e(r+o,.748,-.345),...s};await t.hand("R",{...l,pace:20},.36,.03),await t.settle("R",.012);for(let u=0;u<2;u+=1)await t.hand("R",{...c,pace:40},.09,0,Ct.in),await Ie(.03),this.sound.knock(a.x,a.z,u?.36:.46),await t.hand("R",{...l,pace:28},.15,0,Ct.out);t.goHome("R",.45),await Ie(.15)}else if(e.action==="FOLD"&&this.recorded){this.folded.add(e.who);let s=this.hole[e.who],r=en(e.who).cards[1],o=[r[0]-.02,r[1]+.01],a=this.at(e.who,0,-.25);await t.ready("R");let l=t.film("R","deal",[{f:24,to:o,high:-.012},{f:32,to:[o[0]+.02,o[1]+.13]},{f:40,to:[o[0]-.05,o[1]-.03]}],{from:20,till:38,rate:1.05,blend:.35});l.done.then(d=>d&&t.goHome("R",.5)),await Ie(l.until(24.5));let c=l.now().grip,u=s.map(d=>d.position.clone()),h=()=>{let d=l.now().grip,f=this.at(e.who,d.x,d.z).sub(this.at(e.who,c.x,c.z)),p=Math.sin(Math.min(1,Math.max(0,(l.frame-24.5)/6.5))*Math.PI)*.018;s.forEach((_,m)=>_.position.set(u[m].x+f.x,u[m].y+p,u[m].z+f.z))};h.side="R",t.carrying=h,this.sound.play("card_fold",a.x,a.z,.7,.2),await Ie(l.until(31)),t.carrying===h&&(t.carrying=null),await Promise.all(s.map((d,f)=>this.slide(d,$e(.4+f*.012+Math.random()*.03,ft+f*6e-4+this.folded.size*.001,-.25+Math.random()*.03),.5,{yaw:d.rotation.y+.5+f*.4,lift:.002,curve:Ct.out}))),n||(t.mood={smile:0,frown:.5,browUp:0})}else if(e.action==="FOLD"){this.folded.add(e.who);let s=en(e.who).cards[0][0]-.0235,r=this.at(e.who,0,-.25),o=this.hole[e.who],a=en(e.who).cards[0],l=$e(0,0,0),c=t.desk.L;t.hand("L",{at:c.at.clone().add($e(.035,0,0)),aim:c.aim.clone().add($e(.045,0,0))},.35,.01).then(p=>p&&Ie(.7)).then(()=>t.goHome("L",.6)),await t.hand("R",this.over(t,"R",s,a[1],.83,xo),.36),t.hold("R",this.onCard(o[1])),await Ie(.08);let u=t.held("R",$e(0,0,0)),h=o.map(p=>p.position.clone().sub(u).setY(0)),d=!0,f=()=>{d&&(t.held("R",l),o.forEach((p,_)=>{p.position.x=l.x+h[_].x,p.position.z=l.z+h[_].z}))};f.side="R",t.carrying=f,this.sound.play("card_fold",r.x,r.z,.7,.08),await t.hand("R",this.over(t,"R",s+.02,a[1]+.1,.83,xo),.3,0),d=!1,t.carrying=null,t.letGo("R"),t.hand("R",this.over(t,"R",s+.02,a[1]+.09,.865,Ia),.2,.01).then(p=>p&&t.goHome("R",.55)),await Promise.all(o.map((p,_)=>this.slide(p,$e(.4+_*.012+Math.random()*.03,ft+_*6e-4+this.folded.size*.001,-.25+Math.random()*.03),.42,{yaw:p.rotation.y+.5+_*.4,lift:.002}))),n||(t.mood={smile:0,frown:.5,browUp:0})}else{!n&&e.allIn&&(t.mood={smile:0,frown:.35,browUp:.3});let s=this.at(e.who,...en(e.who).bet);for(let r of hi)r!==e.who&&Math.random()<.6&&this.watch(r,s,1.2);this.watch("dealer",s,1.6),e.allIn&&Ie(.9).then(()=>this.say("all_in")),await this.push(e.who,e.amount,e.allIn)}}async award(e){let{dealer:t}=this.people;this.actor=null,await this.gather();let n=this.chips.piles.get("pot").amount;for(let r of hi)this.people[r].mood=e.winners.includes(r)?{smile:2,frown:0,browUp:.4}:this.folded.has(r)?{smile:0,frown:0,browUp:.2}:{smile:0,frown:1.5,browUp:0};t.mood={smile:.6,frown:0,browUp:.2},n>150&&this.say("winner");for(let r of e.pots){let o=r.winners[0],a=this.seat("dealer",$e(cr[0],ft,cr[1]));this.watch("dealer",this.eyes(o),2.4);for(let l of hi)this.watch(l,l===o?this.at(l,...en(l).bet):this.eyes(o),2);for(let l of r.winners){let c=this.seat("dealer",this.at(l,...en(l).bet)),u=c.x-a.x,h=c.z-a.z,d=Math.hypot(u,h)||1,f=Math.min(.1,d*.4);this.recorded?await this.pushFilm("dealer","pot",r.shares[l],[a.x,a.z],[a.x+u/d*f,a.z+h/d*f],{into:"bet-"+l,slide:.55,rate:1.1}):await this.carry("dealer","pot",r.shares[l],[a.x,a.z],[a.x+u/d*f,a.z+h/d*f],{seconds:.36,into:"bet-"+l,slide:.55})}this.sound.play(r.amount>150?"chips_win":"chips_payout",0,o==="you"?.25:-.25,.85,.45),await Promise.all(r.winners.map(l=>this.rake(l,r.shares[l])))}this.sync(e);let s=e.winners.find(r=>r!=="you");s&&!e.winners.includes("you")&&(this.cam.shot(s),await Ie(1.6)),this.cam.shot("gracz"),await Ie(.4),t.mood={smile:.25,frown:0,browUp:0}}async rake(e,t){let{stack:n,bet:s}=en(e);if(this.recorded){await this.rakeFilm(e,"bet-"+e,t,s,n,"stack-"+e);return}await this.carry(e,"bet-"+e,t,s,n,{seconds:.75,into:"stack-"+e})}};var Gd=new Map;async function Zp(i){let e=await globalThis.crypto.subtle.digest("SHA-256",new TextEncoder().encode(i));Gd.clear(),Gd.set(i,new DataView(e))}function Jp(i){if(i!=="sha256")throw new Error("Unsupported offline digest");let e;return{update(t){return e=t,this},digest(){let t=Gd.get(e);if(!t)throw new Error("Offline seed must be prepared before dealing");return{readUInt32BE(n){return t.getUint32(n,!1)}}}}}var Qp={createHash:Jp};var Zb=["S","H","D","C"],Jb=[2,3,4,5,6,7,8,9,10,11,12,13,14],em=new Set(["PREFLOP","FLOP","TURN","RIVER"]),Qb={14:"A",13:"K",12:"Q",11:"J",10:"T",9:"9",8:"8",7:"7",6:"6",5:"5",4:"4",3:"3",2:"2"};function eM(){let i=[];for(let e of Zb)for(let t of Jb)i.push({r:t,s:e});return i}function tM(i){return typeof i=="string"&&i.trim()?i.trim():"ws-default-seed"}function au(i){let e=eM(),t=Qp.createHash("sha256").update(tM(i)).digest(),n=t.readUInt32BE(0)^t.readUInt32BE(4)^t.readUInt32BE(8)^t.readUInt32BE(12);n===0&&(n=2654435769);let s=()=>(n^=n<<13,n^=n>>>17,n^=n<<5,(n>>>0)/4294967296);for(let r=e.length-1;r>0;r-=1){let o=Math.floor(s()*(r+1)),a=e[r];e[r]=e[o],e[o]=a}return e}function lu(i,e){let t=e.length*2;if(i.length<t)throw new Error("not_enough_cards");let n={},s=0;for(let r of e)n[r]=[];for(let r=0;r<2;r+=1)for(let o of e)n[o].push(i[s]),s+=1;return{deck:i.slice(s),holeCardsByUserId:n}}function nM(i){if(typeof i=="string")return i;if(!i||typeof i!="object"||Array.isArray(i))return null;let e=Qb[i.r],t=typeof i.s=="string"?i.s.trim().toUpperCase():"";return!e||!t?null:`${e}${t}`}function hr(i){return Array.isArray(i)?i.map(nM).filter(e=>typeof e=="string"&&e.length>0):[]}function tm(i){if(!i||typeof i!="object"||Array.isArray(i))return{};let e={};for(let[t,n]of Object.entries(i))e[t]=hr(n);return e}function ur(i,e=0){let t=Number(i);return Number.isFinite(t)?Math.trunc(t):e}function iM(i){if(!i||typeof i!="object")return 0;let e=Object.values(i).map(t=>ur(t,0)).filter(t=>t>0);return e.length===0?0:Math.max(...e)}function nm(i){let e=ur(i.currentBet,null);return e==null||e<0?iM(i.betThisRoundByUserId):e}function sM(i,e){let t=ur(i.lastRaiseSize,null);return t==null||t<=0?e>0?e:0:t}function Wd(i){let e=ur(i?.bigBlind,0);return e>0?e:1}function rM(i,e,t,n){return!i?.actedThisRoundByUserId?.[e]||t>=n}function oM(i,e){if(!i||!e||i.leftTableByUserId&&i.leftTableByUserId[e]||i.sitOutByUserId&&i.sitOutByUserId[e])return!1;let t=!!(i.foldedByUserId&&i.foldedByUserId[e]),n=!!(i.allInByUserId&&i.allInByUserId[e]);return!t&&!n}function aM(i,e){if(!i||!e)return!1;let t=typeof i?.phase=="string"?i.phase:"",n=em.has(t)&&Array.isArray(i?.handSeats)&&i.handSeats.length>0?i.handSeats:i?.seats;return Array.isArray(n)?n.some(s=>s&&s.userId===e):!!(i.stacks&&typeof i.stacks=="object"&&Object.prototype.hasOwnProperty.call(i.stacks,e))}function lM(i,e){let t=ur(i.stacks?.[e],0),n=ur(i.betThisRoundByUserId?.[e],0),s=nm(i),r=sM(i,s),o=Math.max(0,s-n);if(t<=0)return{actions:[],toCall:o,minRaiseTo:null,maxRaiseTo:null,maxBetAmount:null,minBetAmount:null};if(o>0){let c=["FOLD","CALL"],u=t+n,h=s+r,d=u>0?Math.min(h,u):h,f=rM(i,e,o,r)&&u>s;return f&&c.push("RAISE"),{actions:c,toCall:o,minRaiseTo:f?d:null,maxRaiseTo:u,maxBetAmount:null,minBetAmount:null}}let a=["FOLD","CHECK"];t>0&&a.push("BET");let l=Math.min(Wd(i),t);return{actions:a,toCall:o,minRaiseTo:null,maxRaiseTo:null,maxBetAmount:t,minBetAmount:l}}function dr({statePublic:i,userId:e}={}){let t=i||{};if(!t||typeof t!="object"||Array.isArray(t))return{actions:[],toCall:null,minRaiseTo:null,maxRaiseTo:null,maxBetAmount:null,minBetAmount:null};let n=typeof t.phase=="string"?t.phase:"";if(!em.has(n))return{actions:[],toCall:null,minRaiseTo:null,maxRaiseTo:null,maxBetAmount:null,minBetAmount:null};if(!e||typeof e!="string")return{actions:[],toCall:null,minRaiseTo:null,maxRaiseTo:null,maxBetAmount:null,minBetAmount:null};if(!aM(t,e)||!oM(t,e))return{actions:[],toCall:null,minRaiseTo:null,maxRaiseTo:null,maxBetAmount:null,minBetAmount:null};let s=typeof t.turnUserId=="string"?t.turnUserId:"";if(!s)return{actions:[],toCall:null,minRaiseTo:null,maxRaiseTo:null,maxBetAmount:null,minBetAmount:null};if(s!==e){let r=Math.max(0,nm(t)-ur(t.betThisRoundByUserId?.[e],0));return{actions:["FOLD"],toCall:r,minRaiseTo:null,maxRaiseTo:null,maxBetAmount:null,minBetAmount:null}}return lM(t,e)}function im({state:i,winnerUserId:e,potAmount:t,stacks:n,buildSidePots:s}){let r=i.contributionsByUserId??{},o=i.handSeats?.length?i.handSeats.map(d=>d.userId):Object.keys(r),a=s({contributionsByUserId:r,participantUserIds:o,eligibleUserIds:[e]}),l=a.find(d=>d.returnUserId&&d.returnUserId!==e),c=t-(l?.amount??0),u=[{amount:c,winners:[e],eligibleUserIds:[e]}],h={[e]:c};if(l){let d=l.returnUserId;if(!Object.hasOwn(n,d)||a.reduce((f,p)=>f+p.amount,0)!==t)throw new Error("showdown_invalid_uncalled_return");u.push({amount:l.amount,winners:[d],eligibleUserIds:[d],returnUserId:d}),h[d]=l.amount}return{potsAwarded:u,payouts:h}}var cM=i=>{let e=Number(i);return!Number.isFinite(e)||e<=0?0:Math.floor(e)},uM=({contributionsByUserId:i,participantUserIds:e,eligibleUserIds:t})=>{let n=Array.isArray(e)?e:t;if(!Array.isArray(n)||n.length===0)return[];let s=i&&typeof i=="object"?i:{};return n.map(r=>({userId:r,contribution:cM(s[r])}))},hM=i=>{if(!Array.isArray(i)||i.length<2)return null;let e=i.slice().sort((s,r)=>r.contribution-s.contribution),t=e[0],n=e[1].contribution;return t.contribution<=n?null:{userId:t.userId,amount:t.contribution-n,minContribution:n,maxContribution:t.contribution}},cu=({contributionsByUserId:i,participantUserIds:e,eligibleUserIds:t})=>{if(!Array.isArray(t)||t.length===0)return[];let n=uM({contributionsByUserId:i,participantUserIds:e,eligibleUserIds:t}),s=new Set(t),r=hM(n),o=n.map(({userId:u,contribution:h})=>({userId:u,contribution:r?.userId===u?r.minContribution:h})),a=[...new Set(o.map(({contribution:u})=>u).filter(u=>u>0))].sort((u,h)=>u-h),l=[],c=0;return a.forEach(u=>{let h=o.filter(({contribution:p})=>p>=u).map(({userId:p})=>p),f=(u-c)*h.length;if(f>0){let p=h.filter(_=>s.has(_));if(p.length>0)l.push({amount:f,eligibleUserIds:p,minContribution:c,maxContribution:u});else if(l.length>0){let _=l[l.length-1];_.amount+=f,_.maxContribution=u}else l.push({amount:f,eligibleUserIds:t.slice(),minContribution:c,maxContribution:u})}c=u}),r&&l.push({amount:r.amount,eligibleUserIds:[r.userId],minContribution:r.minContribution,maxContribution:r.maxContribution,returnUserId:r.userId}),l};var dM=i=>typeof i?.handId=="string"&&i.handId.trim()?i.handId.trim():"",es=(i,e)=>{let t=Number(e??0);if(!Number.isFinite(t)||t<0||Math.floor(t)!==t)throw new Error(`showdown_invalid_${i}`);return t},fM=(i,e)=>{if(Array.isArray(i)&&i.length>0){let r=new Set,o=[];for(let a of i){if(typeof a!="string")throw new Error("showdown_invalid_seats");let l=a.trim();if(!l||r.has(l))throw new Error("showdown_invalid_seats");r.add(l),o.push(l)}return o}if(!Array.isArray(e?.seats))return[];let t=e.seats.slice().sort((r,o)=>Number(r?.seatNo??0)-Number(o?.seatNo??0)),n=[],s=new Set;for(let r of t){if(typeof r?.userId!="string")continue;let o=r.userId.trim();if(o){if(s.has(o))throw new Error("showdown_invalid_seats");s.add(o),n.push(o)}}return n},pM=({state:i,seatUserIdsInOrder:e})=>{let t=fM(e,i);if(t.length===0)throw new Error("showdown_invalid_seats");let n=i.stacks||{},s=[];for(let r of t)i.foldedByUserId?.[r]||i.leftTableByUserId?.[r]||i.sitOutByUserId?.[r]||Object.prototype.hasOwnProperty.call(n,r)&&(es("stack",n[r]),s.push(r));return{eligibleUserIds:s,seatOrder:t}},mM=i=>{if(!Array.isArray(i.community))throw new Error("showdown_incomplete_community");if(i.community.length>5)throw new Error("showdown_invalid_community");if(i.community.length!==5)throw new Error("showdown_incomplete_community");return i.community.slice()},Xd=i=>{let e=i&&typeof i=="object"&&!Array.isArray(i)?i:{},t={};for(let[n,s]of Object.entries(e))typeof n!="string"||!n.trim()||(t[n]=es("stack",s));return t},gM=(i,e)=>{let t={},n=new Set([...Object.keys(i||{}),...Object.keys(e||{})]);for(let s of n){let r=es("stack",i?.[s]??0),a=es("stack",e?.[s]??0)-r;if(a<0)throw new Error("showdown_invalid_stack_delta");a>0&&(t[s]=a)}return t},_M=i=>{if(!Array.isArray(i))return[];let e=[],t=new Set;for(let n of i){if(typeof n!="string")continue;let s=n.trim();!s||t.has(s)||(t.add(s),e.push(s))}return e},yM=i=>{let e={};if(!Array.isArray(i))return e;for(let t of i){let n=es("pot",t?.amount??0),s=_M(t?.winners);if(s.length===0||n===0)continue;let r=Math.floor(n/s.length),o=n-r*s.length,a=0;for(let l of s){let c=o>0?1:0;o>0&&(o-=1);let u=r+c;e[l]=(e[l]||0)+u,a+=u}if(a!==n)throw new Error("showdown_invalid_pot_distribution")}return e},sm=({state:i,handId:e})=>{let t=typeof i?.handSettlement?.handId=="string"&&i.handSettlement.handId.trim()?i.handSettlement.handId.trim():"";if(!t||t!==e)throw new Error("showdown_settlement_hand_mismatch")},qd=({state:i,handId:e,payouts:t,nowIso:n,klog:s})=>{if(i?.handSettlement)return sm({state:i,handId:e}),i;let r=typeof n=="string"?n:new Date().toISOString(),o={...i,phase:"SETTLED",turnUserId:null,turnStartedAt:null,turnDeadlineAt:null,handSettlement:{handId:e,settledAt:r,payouts:t}};return typeof s=="function"&&s("poker_hand_settled",{tableId:i?.tableId??null,handId:e,payouts:t}),o},rm=({state:i,seatUserIdsInOrder:e,holeCardsByUserId:t,computeShowdown:n,awardPotsAtShowdown:s,klog:r,nowIso:o})=>{if(!i||typeof i!="object"||Array.isArray(i))return{nextState:i};let a=dM(i),l=typeof i.showdown?.handId=="string"&&i.showdown.handId.trim()?i.showdown.handId.trim():"";if(i.showdown){if(!a)return{nextState:i};if(!l||l!==a)throw new Error("showdown_hand_mismatch");if(es("pot",i.pot)>0)throw new Error("showdown_pot_not_zero");if(i.handSettlement)return sm({state:i,handId:a}),{nextState:i};let m=yM(i.showdown?.potsAwarded),g=Object.values(m).reduce((S,M)=>S+es("pot",M),0),x=es("pot",i.showdown?.potAwardedTotal??i.showdown?.potAwarded??0);if(g!==x)throw new Error("showdown_invalid_settlement_total");return typeof r=="function"&&r("poker_settlement_backfilled",{tableId:i?.tableId??null,handId:a,reason:"missing_handSettlement"}),{nextState:qd({state:i,handId:a,payouts:m,nowIso:o,klog:r})}}if(!a)throw new Error("showdown_missing_hand_id");let{eligibleUserIds:c,seatOrder:u}=pM({state:i,seatUserIdsInOrder:e});if(c.length===0)return typeof r=="function"&&r("poker_showdown_no_eligible",{handId:i.handId??null}),{nextState:i};if(c.length===1){let m=c[0],g=es("pot",i.pot),x={...Xd(i.stacks)},{potsAwarded:S,payouts:M}=im({state:i,winnerUserId:m,potAmount:g,stacks:x,buildSidePots:cu});for(let[y,v]of Object.entries(M))x[y]+=v;let E=typeof o=="string"?o:new Date().toISOString(),b={...i,stacks:x,pot:0,showdown:{winners:[m],potsAwarded:S,potAwardedTotal:g,potAwarded:g,reason:"all_folded",awardedAt:E,handId:a}};return{nextState:qd({state:b,handId:a,payouts:M,nowIso:o,klog:r})}}if(typeof s!="function")throw new Error("showdown_invalid_compute");if(typeof n!="function")throw new Error("showdown_invalid_compute");let h=mM(i),d=Xd(i.stacks),f=s({state:{...i,community:h,communityDealt:h.length,holeCardsByUserId:t},seatUserIdsInOrder:u,computeShowdown:n,nowIso:o});if(!f?.nextState?.showdown||!Array.isArray(f.nextState.showdown.winners))throw new Error("showdown_missing_result");let p=Xd(f.nextState.stacks),_=gM(d,p);return{nextState:qd({state:{...f.nextState,stacks:p,pot:0,showdown:{...f.nextState.showdown,handId:a}},handId:a,payouts:_,nowIso:o,klog:r})}};var Yd=i=>i!==null&&typeof i=="object"&&!Array.isArray(i)&&Object.getPrototypeOf(i)===Object.prototype,xM=["2","3","4","5","6","7","8","9","T","J","Q","K","A"],vM=["S","H","D","C"],UA=new Set(xM);var DA=new Set(vM);var uu=i=>{let e=Number(i??0);if(!Number.isFinite(e)||e<0)throw new Error("showdown_invalid_pot");return Math.floor(e)},bM=i=>!Array.isArray(i)||i.length===0?null:i.map(e=>{if(!Yd(e)||!Array.isArray(e.eligibleUserIds))throw new Error("showdown_invalid_side_pots");return{amount:uu(e.amount),eligibleUserIds:e.eligibleUserIds.slice(),...typeof e.returnUserId=="string"&&e.returnUserId?{returnUserId:e.returnUserId}:{}}}),MM=(i,e)=>e.filter(t=>typeof t=="string"&&!i.foldedByUserId?.[t]&&!i.leftTableByUserId?.[t]&&!i.sitOutByUserId?.[t]&&!i.pendingAutoSitOutByUserId?.[t]),om=({holeCardsByUserId:i,userId:e})=>{let t=i?.[e];if(!Array.isArray(t)||t.length!==2)throw new Error("showdown_missing_hole_cards");return t},am=({state:i,seatUserIdsInOrder:e,computeShowdown:t,nowIso:n})=>{if(!i||typeof i!="object"||Array.isArray(i))throw new Error("showdown_invalid_state");if(!Array.isArray(e)||e.length===0)throw new Error("showdown_no_players");if(typeof t!="function")throw new Error("showdown_invalid_compute");let s=MM(i,e);if(s.length===0)throw new Error("showdown_no_players");let r=Array.isArray(i.community)?i.community.slice():[];if(r.length!==5)throw new Error("showdown_invalid_community");let o=i.holeCardsByUserId||{},a=new Set(s);for(let x of s)om({holeCardsByUserId:o,userId:x});let l=bM(i.sidePots);!l&&Yd(i.contributionsByUserId)&&(l=cu({contributionsByUserId:i.contributionsByUserId,participantUserIds:e,eligibleUserIds:s}).map(x=>({amount:uu(x.amount),eligibleUserIds:x.eligibleUserIds.slice(),...x.returnUserId?{returnUserId:x.returnUserId}:{}})),l.length===0&&(l=null)),l||(l=[{amount:uu(i.pot??0),eligibleUserIds:s.slice()}]);let c={...i.stacks},u=[],h={},d=new Set,f=new Set(e),p=0;for(let x of l){let S=uu(x.amount),M=typeof x.returnUserId=="string"?x.returnUserId:"";if(M){if(!f.has(M)||x.eligibleUserIds.length!==1||x.eligibleUserIds[0]!==M)throw new Error("showdown_invalid_return");let N=Number(c[M]??0);if(!Number.isFinite(N))throw new Error("showdown_invalid_stack");c[M]=N+S,p+=S,u.push({amount:S,winners:[M],eligibleUserIds:[M],returnUserId:M});continue}let E=new Set(Array.isArray(x.eligibleUserIds)?x.eligibleUserIds:[]),b=e.filter(N=>a.has(N)&&E.has(N));if(b.length===0)throw new Error("showdown_pot_without_eligible_player");let y=b.map(N=>({userId:N,holeCards:om({holeCardsByUserId:o,userId:N})})),v=t({community:r,players:y}),I=Array.isArray(v?.winners)?v.winners:[];if(v?.handsByUserId&&typeof v.handsByUserId=="object"&&!Array.isArray(v.handsByUserId))for(let[N,F]of Object.entries(v.handsByUserId))typeof N!="string"||!N||!F||typeof F!="object"||Array.isArray(F)||(h[N]={category:F.category??null,name:F.name??null,ranks:Array.isArray(F.ranks)?F.ranks.slice():[],best5:Array.isArray(F.best5)?F.best5.slice():[]});if(I.length===0)throw new Error("showdown_no_winners");if(!I.every(N=>E.has(N)))throw new Error("showdown_winners_invalid");let P=e.filter(N=>I.includes(N));if(P.length===0)throw new Error("showdown_winners_invalid");let B=Math.floor(S/P.length),L=S-B*P.length;for(let N of P){let F=Number(c[N]??0);if(!Number.isFinite(F))throw new Error("showdown_invalid_stack");let k=L>0?1:0;L>0&&(L-=1),c[N]=F+B+k,d.add(N)}p+=S,u.push({amount:S,winners:P,eligibleUserIds:b})}let _=e.filter(x=>d.has(x)),m=typeof n=="string"?n:new Date().toISOString(),g={winners:_,potsAwarded:u,potAwardedTotal:p,potAwarded:p,reason:"computed",awardedAt:m};return Object.keys(h).length>0&&(g.handsByUserId=h),{nextState:{...i,stacks:c,pot:0,showdown:g},payout:{winners:_,potsAwarded:u,potAwardedTotal:p}}};var Mt={HIGH_CARD:1,PAIR:2,TWO_PAIR:3,TRIPS:4,STRAIGHT:5,FLUSH:6,FULL_HOUSE:7,QUADS:8,STRAIGHT_FLUSH:9},ts={1:"HIGH_CARD",2:"PAIR",3:"TWO_PAIR",4:"TRIPS",5:"STRAIGHT",6:"FLUSH",7:"FULL_HOUSE",8:"QUADS",9:"STRAIGHT_FLUSH"},SM=i=>{if(typeof i=="number"&&Number.isInteger(i))return i>=2&&i<=14?i:null;if(typeof i!="string")return null;let e=i.trim().toUpperCase();if(e==="A")return 14;if(e==="K")return 13;if(e==="Q")return 12;if(e==="J")return 11;if(e==="T")return 10;if(/^\d+$/.test(e)){let t=Number(e);if(t>=2&&t<=10)return t}return null},wM=i=>{if(typeof i!="string")return null;let e=i.trim();return e?e.toUpperCase():null},TM=i=>`${i.rank}-${i.suit}`,EM=i=>{if(!Array.isArray(i))throw new Error("invalid_card");if(i.length<5)throw new Error("insufficient_cards");let e=new Set;return i.map(t=>{if(!t||typeof t!="object")throw new Error("invalid_card");if(!("r"in t)||!("s"in t))throw new Error("invalid_card");let n=SM(t.r),s=wM(t.s);if(!n||!s)throw new Error("invalid_card");let r={rank:n,suit:s,raw:t},o=TM(r);if(e.has(o))throw new Error("duplicate_card");return e.add(o),r})},hm=(i,e)=>{let t=Math.max(i.length,e.length);for(let n=0;n<t;n+=1){let s=(i[n]||0)-(e[n]||0);if(s!==0)return s>0?1:-1}return 0},lm=(i,e)=>i.rank!==e.rank?e.rank-i.rank:i.suit.localeCompare(e.suit),cm=i=>{let e=new Set(i);e.has(14)&&e.add(1);for(let t=14;t>=5;t-=1){let n=!0;for(let s=0;s<5;s+=1)if(!e.has(t-s)){n=!1;break}if(n){let s=[];for(let r=0;r<5;r+=1)s.push(t-r);return{high:t,ranks:s}}}return null},um=(i,e)=>i.map(t=>{let n=t===1?14:t;return(e.get(n)||[])[0]}),dm=i=>{let e=EM(i),t=e.slice().sort(lm),n=new Map,s=new Map;e.forEach(f=>{n.has(f.rank)||n.set(f.rank,[]),n.get(f.rank).push(f),s.has(f.suit)||s.set(f.suit,[]),s.get(f.suit).push(f)}),n.forEach(f=>f.sort((p,_)=>p.suit.localeCompare(_.suit))),s.forEach(f=>f.sort(lm));let r=Array.from(n.keys()).sort((f,p)=>p-f),o={4:[],3:[],2:[],1:[]};r.forEach(f=>{let p=n.get(f).length;o[p]||(o[p]=[]),o[p].push(f)});let a=null,l=Array.from(s.keys()).sort();if(l.forEach(f=>{let p=s.get(f);if(p.length<5)return;let _=Array.from(new Set(p.map(S=>S.rank))).sort((S,M)=>M-S),m=cm(_);if(!m)return;let g=new Map;p.forEach(S=>{g.has(S.rank)||g.set(S.rank,[]),g.get(S.rank).push(S)}),g.forEach(S=>S.sort((M,E)=>M.suit.localeCompare(E.suit)));let x={high:m.high===1?5:m.high,ranks:m.ranks,suit:f,cards:um(m.ranks,g)};if(!a){a=x;return}if(x.high>a.high){a=x;return}x.high===a.high&&f.localeCompare(a.suit)<0&&(a=x)}),a){let f=[a.high===1?5:a.high];return{category:Mt.STRAIGHT_FLUSH,name:ts[Mt.STRAIGHT_FLUSH],ranks:f,best5:a.cards.map(p=>p.raw),key:`${Mt.STRAIGHT_FLUSH}:${f.join(",")}`}}if(o[4].length){let f=o[4][0],p=n.get(f).slice(0,4),_=t.find(g=>g.rank!==f),m=[f,_.rank];return{category:Mt.QUADS,name:ts[Mt.QUADS],ranks:m,best5:[...p,_].map(g=>g.raw),key:`${Mt.QUADS}:${m.join(",")}`}}if(o[3].length){let f=o[3][0],p=o[2].find(_=>_!==f)||o[3][1];if(p){let _=n.get(f).slice(0,3),m=n.get(p).slice(0,2),g=[f,p];return{category:Mt.FULL_HOUSE,name:ts[Mt.FULL_HOUSE],ranks:g,best5:[..._,...m].map(x=>x.raw),key:`${Mt.FULL_HOUSE}:${g.join(",")}`}}}let c=null;if(l.forEach(f=>{let p=s.get(f);if(p.length<5)return;let _=p.slice(0,5),m=_.map(x=>x.rank);if(!c){c={suit:f,ranks:m,cards:_};return}let g=hm(m,c.ranks);if(g>0){c={suit:f,ranks:m,cards:_};return}g===0&&f.localeCompare(c.suit)<0&&(c={suit:f,ranks:m,cards:_})}),c)return{category:Mt.FLUSH,name:ts[Mt.FLUSH],ranks:c.ranks,best5:c.cards.map(f=>f.raw),key:`${Mt.FLUSH}:${c.ranks.join(",")}`};let u=cm(r);if(u){let f=[u.high===1?5:u.high],p=um(u.ranks,n);return{category:Mt.STRAIGHT,name:ts[Mt.STRAIGHT],ranks:f,best5:p.map(_=>_.raw),key:`${Mt.STRAIGHT}:${f.join(",")}`}}if(o[3].length){let f=o[3][0],p=n.get(f).slice(0,3),_=t.filter(g=>g.rank!==f).slice(0,2),m=[f,..._.map(g=>g.rank)];return{category:Mt.TRIPS,name:ts[Mt.TRIPS],ranks:m,best5:[...p,..._].map(g=>g.raw),key:`${Mt.TRIPS}:${m.join(",")}`}}if(o[2].length>=2){let f=o[2][0],p=o[2][1],_=n.get(f).slice(0,2),m=n.get(p).slice(0,2),g=t.find(S=>S.rank!==f&&S.rank!==p),x=[f,p,g.rank];return{category:Mt.TWO_PAIR,name:ts[Mt.TWO_PAIR],ranks:x,best5:[..._,...m,g].map(S=>S.raw),key:`${Mt.TWO_PAIR}:${x.join(",")}`}}if(o[2].length){let f=o[2][0],p=n.get(f).slice(0,2),_=t.filter(g=>g.rank!==f).slice(0,3),m=[f,..._.map(g=>g.rank)];return{category:Mt.PAIR,name:ts[Mt.PAIR],ranks:m,best5:[...p,..._].map(g=>g.raw),key:`${Mt.PAIR}:${m.join(",")}`}}let h=t.slice(0,5),d=h.map(f=>f.rank);return{category:Mt.HIGH_CARD,name:ts[Mt.HIGH_CARD],ranks:d,best5:h.map(f=>f.raw),key:`${Mt.HIGH_CARD}:${d.join(",")}`}},fm=(i,e)=>i.category!==e.category?i.category>e.category?1:-1:hm(i.ranks,e.ranks);var pm=i=>i!==null&&typeof i=="object"&&!Array.isArray(i)&&Object.getPrototypeOf(i)===Object.prototype,AM=i=>{if(typeof i=="number"&&Number.isInteger(i))return i>=2&&i<=14?i:null;if(typeof i!="string")return null;let e=i.trim().toUpperCase();if(e==="A")return 14;if(e==="K")return 13;if(e==="Q")return 12;if(e==="J")return 11;if(e==="T")return 10;if(/^\d+$/.test(e)){let t=Number(e);return t>=2&&t<=10?t:null}return null},RM=new Set(["H","D","C","S"]),CM=i=>{if(typeof i!="string")return null;let e=i.trim().toUpperCase();return RM.has(e)?e:null},IM=i=>{let e=AM(i?.r),t=CM(i?.s);return!e||!t?"":`${e}-${t}`},mm=(i,e)=>{if(!Array.isArray(i))return{ok:!1};for(let t of i){if(!pm(t))return{ok:!1};let n=IM(t);if(!n||e.has(n))return{ok:!1};e.add(n)}return{ok:!0}},PM=(i,e)=>{if(!Array.isArray(i)||i.length===0)return{ok:!1};let t=new Set;for(let n of i){if(!pm(n))return{ok:!1};if(typeof n.userId!="string"||!n.userId.trim())return{ok:!1};if(t.has(n.userId))return{ok:!1};if(t.add(n.userId),!Array.isArray(n.holeCards)||n.holeCards.length!==2)return{ok:!1};if(!mm(n.holeCards,e).ok)return{ok:!1}}return{ok:!0}},gm=({community:i,players:e})=>{try{if(!Array.isArray(i)||i.length!==5)throw new Error("invalid_state");let t=new Set;if(!mm(i,t).ok)throw new Error("invalid_state");if(!PM(e,t).ok)throw new Error("invalid_state");let n={},s=null,r=[];for(let o of e){let a=o.holeCards.slice(),l=i.concat(a),c=dm(l);if(n[o.userId]={category:c.category,name:c.name,ranks:c.ranks,best5:c.best5,key:c.key},!s){s=c,r.push(o.userId);continue}let u=fm(c,s);u>0?(s=c,r.length=0,r.push(o.userId)):u===0&&r.push(o.userId)}if(!r.length)throw new Error("invalid_state");return{winners:r,handsByUserId:n}}catch(t){throw t?.message==="invalid_state"?t:new Error("invalid_state")}};var LM=new Set(["FOLD","CHECK","CALL","BET","RAISE"]),NM={PREFLOP:"FLOP",FLOP:"TURN",TURN:"RIVER"},UM=new Set(["PREFLOP","FLOP","TURN","RIVER"]);function _m(i){return Number.isFinite(i)?Math.trunc(i):null}function DM(i){if(typeof i!="string")return null;let e=i.trim().toUpperCase();return LM.has(e)?e:null}function xm(i){return{...i,stacks:{...i.stacks||{}},toCallByUserId:{...i.toCallByUserId||{}},betThisRoundByUserId:{...i.betThisRoundByUserId||{}},actedThisRoundByUserId:{...i.actedThisRoundByUserId||{}},lastBettingRoundActionByUserId:{...i.lastBettingRoundActionByUserId||{}},foldedByUserId:{...i.foldedByUserId||{}},contributionsByUserId:{...i.contributionsByUserId||{}},sidePots:Array.isArray(i.sidePots)?i.sidePots.slice():[],community:Array.isArray(i.community)?i.community.slice():[],deck:Array.isArray(i.deck)?i.deck.slice():[]}}function vm(i){if(typeof i!="string")return null;let e=i.trim().toUpperCase();if(!/^(10|[2-9TJQKA])[CDHS]$/.test(e))return null;let t=e.slice(-1),n=e.slice(0,-1),s=n==="A"?14:n==="K"?13:n==="Q"?12:n==="J"?11:n==="T"?10:Number(n);return!Number.isInteger(s)||s<2||s>14?null:{r:s,s:t}}function OM(i){let e=Object.entries(i||{}),t={};for(let[n,s]of e){if(typeof n!="string"||!Array.isArray(s))continue;let r=s.map(vm);r.length===2&&r.every(Boolean)&&(t[n]=r)}return t}function jd(i){return vo(i).map(e=>e.userId)}function bm(i,e){let t=typeof i?.handSeed=="string"?i.handSeed.trim():"",n=jd(i);if(!t||n.length===0||!Number.isInteger(e)||e<0||e>5)return null;try{let s=lu(au(t),n),r=hr(s.deck);return{community:r.slice(0,e),deck:r.slice(e)}}catch{return null}}function BM(i){let e=Array.isArray(i?.community)?i.community.slice():[];if(e.length===5)return e;let t=bm(i,5);return Array.isArray(t?.community)&&t.community.length===5?t.community:e}function FM(i){return jd(i).filter(e=>!i.foldedByUserId?.[e]&&!i.leftTableByUserId?.[e]&&!i.sitOutByUserId?.[e])}function Kd(i,e){if(!(typeof i.handId=="string"?i.handId:""))return i;let n=BM(i),s=rm({state:{...i,pot:Number(i.potTotal??i.pot??0),community:n.map(vm).filter(Boolean)},seatUserIdsInOrder:jd(i),holeCardsByUserId:OM(i.holeCardsByUserId),computeShowdown:gm,awardPotsAtShowdown:am,nowIso:e});return!s?.nextState||s.nextState===i?i:{...i,...s.nextState,phase:"SETTLED",turnUserId:null,turnStartedAt:null,turnDeadlineAt:null,community:n,communityDealt:n.length,holeCardsByUserId:{...i.holeCardsByUserId||{}},deck:Array.isArray(i.deck)?i.deck.slice():[],potTotal:Number(s.nextState.pot??i.potTotal??0),sidePots:[]}}function kM(i){return FM(i).length<=1}function zM(i){return i.phase==="RIVER"&&du(i)}function vo(i){let e=typeof i?.phase=="string"?i.phase:"",t=UM.has(e)&&Array.isArray(i?.handSeats)&&i.handSeats.length>0?i.handSeats:i?.seats;return(Array.isArray(t)?t:[]).filter(n=>typeof n?.userId=="string"&&Number.isInteger(n?.seatNo)).slice().sort((n,s)=>n.seatNo-s.seatNo||n.userId.localeCompare(s.userId))}function hu(i,e){return i.foldedByUserId?.[e]||i.leftTableByUserId?.[e]||i.sitOutByUserId?.[e]?!1:Number(i.stacks?.[e]??0)>0}function HM(i,e){let t=vo(i);if(t.length===0)return null;let n=t.map(r=>r.userId).filter(r=>hu(i,r));if(n.length===0)return null;if(n.length===1){let r=n[0];return Number(i.toCallByUserId?.[r]??0)>0?r:null}let s=t.findIndex(r=>r.userId===e);if(s===-1)return n[0];for(let r=1;r<=t.length;r+=1){let o=t[(s+r)%t.length];if(hu(i,o.userId))return o.userId}return null}function VM(i){let e=Number(i.currentBet??0);for(let t of vo(i)){let n=t.userId,s=Number(i.betThisRoundByUserId?.[n]??0);i.toCallByUserId[n]=Math.max(0,e-s)}}function du(i){let t=vo(i).filter(s=>hu(i,s.userId));return t.length===0?!0:t.length===1?Number(i.toCallByUserId?.[t[0].userId]??0)===0:t.every(s=>Number(i.toCallByUserId?.[s.userId]??0)===0)?Number(i.currentBet??0)>0?!0:t.every(s=>i.actedThisRoundByUserId?.[s.userId]===!0):!1}function GM(i){return typeof i=="string"?NM[i]??null:null}function ym(i,e){let t=Number.isInteger(e)&&e>0?e:0;if(t===0)return;let n=Array.isArray(i.deck)?i.deck:[],s=Array.isArray(i.community)?i.community:[],r=Number.isInteger(i.communityDealt)?Math.max(s.length,Math.min(5,i.communityDealt)):s.length,o=Math.min(5,r+t),a=Math.max(0,o-s.length),l=n.slice(0,a);if(l.length===a){i.community=s.concat(l),i.deck=n.slice(l.length),i.communityDealt=o;return}let c=bm(i,o);if(Array.isArray(c?.community)&&c.community.length===o){i.community=c.community,i.deck=Array.isArray(c.deck)?c.deck:[],i.communityDealt=o;return}i.community=s.concat(l),i.deck=n.slice(l.length),i.communityDealt=Math.max(r,i.community.length)}function WM(i){i.currentBet=0;for(let e of vo(i)){let t=e.userId;i.betThisRoundByUserId[t]=0,i.toCallByUserId[t]=0,i.actedThisRoundByUserId[t]=!1,i.lastBettingRoundActionByUserId[t]=null}}function XM({action:i,stackAfterAction:e}){return i==="FOLD"?"fold":i==="CHECK"?"check":e<=0?"all_in":i==="CALL"?"call":i==="BET"||i==="RAISE"?"raise":null}function qM(i){let e=vo(i);if(e.length===0)return null;let t=Number(i.dealerSeatNo??0),n=e.findIndex(r=>r.seatNo===t),s=n===-1?0:(n+1)%e.length;for(let r=0;r<e.length;r+=1){let o=e[(s+r)%e.length];if(hu(i,o.userId))return o.userId}return null}function YM(i){if(!du(i))return!1;let e=GM(i.phase);return e?(i.phase=e,e==="FLOP"?ym(i,3):ym(i,1),WM(i),i.turnUserId=qM(i),!0):(i.turnUserId=null,!0)}function Mm(i,e){let t=!1;for(;du(i);){if(i.phase==="RIVER")return{advanced:!0,settled:!0,state:Kd(i,e)};if(!YM(i))break;t=!0}return{advanced:t,settled:!1,state:i}}function KM(i,e=null){if(i?.phase!=="PREFLOP"||!Array.isArray(i.handSeats)||i.handSeats.length!==2||typeof i.handId!="string"||!i.handId.trim()||i.handSettlement||i.showdown||i.communityDealt!==0||!Array.isArray(i.community)||i.community.length||i.sidePots!=null&&(!Array.isArray(i.sidePots)||i.sidePots.length)||!Number.isSafeInteger(i.potTotal)||!Number.isSafeInteger(i.currentBet)||!Number.isSafeInteger(i.bigBlind)||i.bigBlind<=0)return!1;let[t,n]=i.handSeats;if(!t?.userId||!n?.userId||t.userId===n.userId||t.seatNo===n.seatNo)return!1;let{stacks:s,contributionsByUserId:r}=i,o=i.handSeats.find(a=>a.seatNo===i.dealerSeatNo);if(!o||i.turnUserId!=null&&i.turnUserId!==o.userId||Object.keys(r??{}).length!==2||Object.keys(i.handStartStacksByUserId??{}).length!==2)return!1;for(let{userId:a,seatNo:l}of i.handSeats){let c=l===o.seatNo?e:i.bigBlind,u=i.handStartStacksByUserId?.[a],h=r?.[a];if(typeof a!="string"||!a.trim()||!Number.isInteger(l)||l<1||i.actedThisRoundByUserId?.[a]!==!1||i.foldedByUserId?.[a]!==!1||i.lastBettingRoundActionByUserId?.[a]!=null||i.leftTableByUserId?.[a]||i.sitOutByUserId?.[a]||i.pendingAutoSitOutByUserId?.[a]||!Number.isSafeInteger(s?.[a])||s[a]<0||!Number.isSafeInteger(u)||u<=0||!Number.isSafeInteger(h)||h+s[a]!==u||h!==i.betThisRoundByUserId?.[a]||i.toCallByUserId?.[a]!==i.currentBet-h||(c===null?h<=0||h>=i.bigBlind:h!==Math.min(c,u)))return!1}return r[t.userId]+r[n.userId]===i.potTotal&&Math.max(r[t.userId],r[n.userId])===i.currentBet}function Pa(i){return i?.phase==="PREFLOP"&&Array.isArray(i.handSeats)&&i.handSeats.length===2&&i.handSeats.some(e=>i.stacks?.[e?.userId]===0)&&KM(i)&&du(i)}function Sm(i,e){if(!Pa(i))throw new Error("invalid_blind_runout");return Mm(xm(i),e).state}function $d({pokerState:i,userId:e,action:t,amount:n,nowIso:s="1970-01-01T00:00:00.000Z"}){if(!i||typeof i!="object"||Array.isArray(i))return{ok:!1,reason:"invalid_state"};if(typeof i.phase!="string"||!["PREFLOP","FLOP","TURN","RIVER"].includes(i.phase))return{ok:!1,reason:"unsupported_phase"};if(typeof e!="string"||e.trim()==="")return{ok:!1,reason:"invalid_actor"};let r=DM(t);if(!r)return{ok:!1,reason:"unsupported_action"};let o=dr({statePublic:i,userId:e});if(!o.actions.includes(r))return{ok:!1,reason:"illegal_action"};let a=xm(i),l=r==="FOLD"&&a.turnUserId!==e,c=Number(a.stacks?.[e]??0),u=Number(a.betThisRoundByUserId?.[e]??0),h=Math.max(0,Number(o.toCall??0)),d=0;if(r==="FOLD")a.foldedByUserId[e]=!0,a.actedThisRoundByUserId[e]=!0;else if(r==="CHECK")a.actedThisRoundByUserId[e]=!0;else if(r==="CALL")d=Math.max(0,Math.min(c,h)),a.stacks[e]=c-d,a.betThisRoundByUserId[e]=u+d,a.contributionsByUserId[e]=Number(a.contributionsByUserId[e]??0)+d,a.potTotal=Number(a.potTotal??0)+d,a.actedThisRoundByUserId[e]=!0;else if(r==="BET"){let p=_m(n),_=Number(o.minBetAmount??1);if(!Number.isInteger(p)||p<_||p>c)return{ok:!1,reason:"invalid_amount"};d=p;let m=u+d;a.stacks[e]=c-d,a.betThisRoundByUserId[e]=m,a.currentBet=Math.max(Number(a.currentBet??0),m),a.lastRaiseSize=Math.max(Wd(a),d),a.contributionsByUserId[e]=Number(a.contributionsByUserId[e]??0)+d,a.potTotal=Number(a.potTotal??0)+d,a.actedThisRoundByUserId[e]=!0}else if(r==="RAISE"){let p=_m(n),_=Number(o.minRaiseTo??0),m=Number(o.maxRaiseTo??0);if(!Number.isInteger(p)||p<_||p>m||p<=u)return{ok:!1,reason:"invalid_amount"};d=p-u,a.stacks[e]=c-d,a.betThisRoundByUserId[e]=p;let g=Number(a.currentBet??0);a.currentBet=Math.max(g,p);let x=p-g,S=Number(a.lastRaiseSize??0);x>=S&&(a.lastRaiseSize=x),a.contributionsByUserId[e]=Number(a.contributionsByUserId[e]??0)+d,a.potTotal=Number(a.potTotal??0)+d,a.actedThisRoundByUserId[e]=!0}if(a.lastBettingRoundActionByUserId[e]=XM({action:r,stackAfterAction:Number(a.stacks?.[e]??0)}),VM(a),kM(a))return{ok:!0,action:r,state:Kd(a,s)};if(l)return a.turnUserId=i.turnUserId,{ok:!0,action:r,state:a};if(zM(a))return{ok:!0,action:r,state:Kd(a,s)};let f=Mm(a,s);return f.settled?{ok:!0,action:r,state:f.state}:(f.advanced||(a.turnUserId=HM(a,e)),{ok:!0,action:r,state:a})}var jM=2e4;function $M(i){let e=Number(i);return!Number.isFinite(e)||e<=0?jM:Math.trunc(e)}var jA=$M(void 0);var wm="POKER_BOT_BANKROLL";var Zd=Object.freeze([100,500,1e3,5e3,1e4,5e4,1e5,5e5,1e6,5e6,1e7]);function Tm(i,e={}){let t=Number(i),n=Object.prototype.hasOwnProperty.call(e,"poolClass"),s=typeof e.poolClass=="string"?e.poolClass.trim().toUpperCase():"";if(n)return s!=="NORMAL"&&s!=="SLOW"||!Zd.includes(t)?null:s==="SLOW"?`POKER_BOT_SLOW_BANKROLL_${t}`:t===500?wm:`POKER_BOT_BANKROLL_${t}`;let{legacySystemKey:r="TREASURY"}=e;return t===100?(typeof r=="string"?r.trim():"")||"TREASURY":t===500?wm:null}var ZA=Object.freeze((()=>{let i=[];for(let e of Zd){let t=Tm(e,{poolClass:"NORMAL"}),n=Tm(e,{poolClass:"SLOW"});t&&i.push(t),n&&i.push(n)}return[...new Set(i)]})());var ZM=2;var JM=2;function QM(i,e,t){return`ws_hand_${i}_${e}_${t}`}function eS(i,e,t){return`ws_seed_${i}_${e}_${t}`}function tS(i){return(Array.isArray(i?.members)?i.members:[]).filter(t=>typeof t?.userId=="string"&&Number.isInteger(t?.seat)).slice().sort((t,n)=>t.seat-n.seat||t.userId.localeCompare(n.userId))}function Em(i,e,{isBot:t=!1}={}){let n=Number(e?.[i]??0),s=t?JM:1;return Number.isFinite(n)&&n>=s}function Am(i,e=null){let t=tS(i).filter(n=>!i?.pokerState?.inactivityEjectionByUserId?.[n.userId]&&!i?.pokerState?.sitOutByUserId?.[n.userId]&&!i?.pokerState?.leftTableByUserId?.[n.userId]);return!e||typeof e!="object"||Array.isArray(e)?t:t.filter(n=>Em(n.userId,e,{isBot:i?.seatDetailsByUserId?.[n.userId]?.isBot===!0}))}function nS(i){let e=Number(i?.sb),t=Number(i?.bb);return Number.isInteger(e)&&e>0&&Number.isInteger(t)&&t>e?{smallBlind:e,bigBlind:t}:{smallBlind:1,bigBlind:2}}function Jd({tableId:i,coreState:e,dealerSeatNo:t=null,startingStacks:n=null,handVersion:s=null,stakes:r=null}){let o=Am(e,n);if(o.length<ZM)return null;let a={inactivityEjectionByUserId:{...e.pokerState?.inactivityEjectionByUserId||{}},missedTurnsByUserId:{},pendingAutoSitOutByUserId:{},sitOutByUserId:{}};for(let $ of Object.keys(e.seats||{})){if(!Number.isInteger(e.seats[$])||e.seats[$]<1||e.pokerState?.leftTableByUserId?.[$])continue;let ie=e.pokerState?.missedTurnsByUserId?.[$];Number.isInteger(ie)&&ie>=0&&(a.missedTurnsByUserId[$]=ie);for(let me of["pendingAutoSitOutByUserId","sitOutByUserId"])e.pokerState?.[me]?.[$]===!0&&(a[me][$]=!0)}let l=o.map($=>$.userId),c=Number.isInteger(t)?Math.max(0,o.findIndex($=>$.seat===t)):0,u=o.length===2,h=u?c:(c+1)%o.length,d=(h+1)%o.length,f=u?c:(d+1)%o.length,p=o[h]?.userId??null,_=o[d]?.userId??null,m=o[f]?.userId??o[c]?.userId??null,g=Number.isInteger(s)?s:e.version,x=eS(i,g,o.length),S=au(x),M=lu(S,l),E=Object.fromEntries(l.map($=>{let ie=Number(n?.[$]);return[$,Number.isSafeInteger(ie)&&ie>=0?ie:null]}));if(Object.values(E).some($=>$===null))return null;let b={...E},y=Object.fromEntries(l.map($=>[$,0])),v=Object.fromEntries(l.map($=>[$,0])),I=Object.fromEntries(l.map($=>[$,!1])),A=Object.fromEntries(l.map($=>[$,null])),P=Object.fromEntries(l.map($=>[$,!1])),B=Object.fromEntries(l.map($=>[$,0])),L=($,ie)=>{if(!$||!Number.isFinite(ie)||ie<=0)return 0;let me=Number(E[$]??0),Y=Math.max(0,Math.min(me,Math.trunc(ie)));return E[$]=me-Y,y[$]=Y,B[$]=Y,Y},{smallBlind:N,bigBlind:F}=nS(r),k=L(p,N),H=L(_,F),X=Math.max(k,H);for(let $ of l)v[$]=Math.max(0,X-Number(y[$]??0));let V=o.map($=>({userId:$.userId,seatNo:$.seat})),j={...a,roomId:e.roomId||i,handId:QM(i,g,o.length),handSeed:x,phase:"PREFLOP",dealerSeatNo:o[c]?.seat??null,turnUserId:m,seats:V.map($=>({...$})),handSeats:V,community:[],communityDealt:0,potTotal:k+H,sidePots:[],currentBet:X,bigBlind:F,lastRaiseSize:F,stacks:E,handStartStacksByUserId:b,toCallByUserId:v,betThisRoundByUserId:y,actedThisRoundByUserId:I,lastBettingRoundActionByUserId:A,foldedByUserId:P,contributionsByUserId:B,holeCardsByUserId:tm(M.holeCardsByUserId),deck:hr(M.deck),turnStartedAt:null,turnDeadlineAt:null};return Pa(j)&&(j.turnUserId=null),j}function iS({members:i,settledState:e,coreState:t=null}){if(!Array.isArray(i)||i.length===0)return null;let n=i.filter(a=>Em(a.userId,e?.stacks,{isBot:t?.seatDetailsByUserId?.[a.userId]?.isBot===!0}));if(n.length===0)return null;let s=Number(e?.dealerSeatNo),r=n.findIndex(a=>a.seat===s);if(r===-1)return n[0].seat;let o=(r+1)%n.length;return n[o]?.seat??n[0].seat}function Rm({tableId:i,coreState:e,settledState:t,nextVersion:n,stakes:s=null}){let r={...t?.sitOutByUserId||{}};for(let[d,f]of Object.entries(t?.pendingAutoSitOutByUserId||{}))f===!0&&(r[d]=!0);e={...e,pokerState:{...t,sitOutByUserId:r,pendingAutoSitOutByUserId:{}}};let o=Am(e,t?.stacks),a=iS({members:o,settledState:t,coreState:e}),l=Jd({tableId:i,coreState:e,dealerSeatNo:a,startingStacks:t?.stacks,handVersion:n,stakes:s});if(!l)return null;let c={...l.stacks},u=t?.stacks&&typeof t.stacks=="object"&&!Array.isArray(t.stacks)?t.stacks:{};for(let[d,f]of Object.entries(u)){if(Object.prototype.hasOwnProperty.call(c,d))continue;let p=Number(f);Number.isInteger(p)&&p>=0&&(c[d]=p)}let h=t?.waitingForNextHandByUserId&&typeof t.waitingForNextHandByUserId=="object"&&!Array.isArray(t.waitingForNextHandByUserId)?{...t.waitingForNextHandByUserId}:{};for(let d of l.handSeats)delete h[d.userId];return{...l,stacks:c,waitingForNextHandByUserId:h}}function fr(i){return String(i??"").trim()}function ef(i=Math.random){let e=Number(typeof i=="function"?i():i);return Number.isFinite(e)?Math.max(0,Math.min(.999999,e)):0}function sS(i){if(!i||typeof i!="object")return null;for(let e of["min","minimum","minAmount","amountMin","amount"]){let t=Number(i[e]);if(Number.isFinite(t))return t}return null}function rS(i,e){let t=fr(e).toUpperCase();for(let n of Array.isArray(i)?i:[]){if(typeof n=="string"&&n.toUpperCase()===t)return{type:t};if(fr(n?.type||n?.action).toUpperCase()===t)return n}return null}function oS(i={}){let e=typeof i?.userId=="string"?i.userId:"",t=i?.privateState?.holeCardsByUserId?.[e],n=i?.state?.holeCardsByUserId?.[e];return Array.isArray(t)?t:Array.isArray(n)?n:[]}function Cm(i){let e=typeof i=="string"?i.trim().slice(0,-1).toUpperCase():i?.r;if(typeof e=="number"&&Number.isInteger(e))return e;if(e==="A")return 14;if(e==="K")return 13;if(e==="Q")return 12;if(e==="J")return 11;if(e==="T"||e==="10")return 10;let t=Number(e);return Number.isInteger(t)&&t>=2&&t<=14?t:0}function pu(i){return typeof i=="string"?i.trim().slice(-1).toUpperCase():fr(i?.s).toUpperCase()}function Qd(i){if(!Array.isArray(i)||i.length<2)return .45;let e=i.map(Cm).sort((a,l)=>l-a),t=pu(i[0])&&pu(i[0])===pu(i[1]),n=e[0]===e[1],s=e[0]||0,r=e[1]||0;if(n)return s>=11?.95:s>=8?.78:.62;let o=(s+r)/28;return t&&(o+=.1),s>=14&&r>=10?o+=.2:s>=13&&r>=10&&(o+=.12),Math.abs(s-r)<=2&&(o+=.05),Math.max(.05,Math.min(.98,o))}function aS(i,e){let t=[...Array.isArray(i)?i:[],...Array.isArray(e)?e:[]];if(t.length<3)return Qd(i);let n=new Map,s=new Map;for(let a of t){let l=Cm(a),c=pu(a);l&&n.set(l,(n.get(l)||0)+1),c&&s.set(c,(s.get(c)||0)+1)}let r=[...n.values()].sort((a,l)=>l-a),o=Math.max(0,...s.values());return r[0]>=4?.98:r[0]>=3&&r[1]>=2?.94:o>=5?.9:r[0]>=3?.82:r[0]>=2&&r[1]>=2?.72:r[0]>=2?.58:Math.max(.1,Math.min(.55,Qd(i)-.12+(o===4?.12:0)))}function lS(i){return i==="TIGHT"?{bet:.78,call:.55,bluff:.06,aggression:.28}:i==="LOOSE"?{bet:.62,call:.32,bluff:.18,aggression:.55}:{bet:.7,call:.43,bluff:.11,aggression:.38}}function Im(i={}){let e=Array.isArray(i?.actions)?i.actions:[],t=Number(i?.minRaiseTo),n=Number(i?.maxRaiseTo),s=Number(i?.maxBetAmount),r=Number(i?.minBetAmount),o=Number.isFinite(t)?Math.trunc(t):null,a=Number.isFinite(n)?Math.trunc(n):null,l=Number.isFinite(s)?Math.trunc(s):null,c=Number.isFinite(r)?Math.trunc(r):null,u=c>0?c:1;return e.map(h=>{let d=typeof h=="string"?h.toUpperCase():fr(h?.type||h?.action).toUpperCase();return d==="BET"&&l>0?{type:"BET",min:u,minAmount:u,amount:u,max:l,maxAmount:l}:d==="RAISE"&&o>0?{type:"RAISE",min:o,minAmount:o,amount:o,max:a,maxAmount:a}:h})}function fu(i,e){for(let t of e){let n=rS(i,t);if(!n)continue;let s=sS(n);if(t==="BET"||t==="RAISE"){if(s==null)continue;let r=Math.trunc(s);if(r<=0)continue;return{type:t,amount:r}}return{type:t}}return null}function cS(i={}){let e=typeof i?.userId=="string"?i.userId:"",t=fr(i?.state?.lastBettingRoundActionByUserId?.[e]).toUpperCase();return t==="BET"||t==="RAISE"}function Pm(i,e={}){let t=Array.isArray(e?.state?.seats)?e.state.seats.find(h=>h?.userId===e?.userId)?.botProfile:null,n=fr(e?.profile??e?.botProfile??t).toUpperCase()||"NORMAL",s=oS(e),o=fr(e?.state?.phase).toUpperCase()==="PREFLOP"?Qd(s):aS(s,e?.state?.community),a=lS(n),l=ef(e?.random),c=Number(e?.state?.toCallByUserId?.[e?.userId]??0),u=cS(e)?["BET","CALL","CHECK","FOLD"]:["BET","RAISE","CALL","CHECK","FOLD"];return o>=a.bet&&l<a.aggression||l<a.bluff?fu(i,u):c<=0&&o>=a.call-.15?fu(i,["CHECK","BET","CALL","FOLD"]):o>=a.call||l<a.call*.35?fu(i,["CALL","CHECK","FOLD"]):fu(i,["CHECK","FOLD","CALL"])}var mr=["you","p1","p2","p3","p4","p5"],tf={p1:"TIGHT",p2:"LOOSE",p3:"NORMAL",p4:"TIGHT",p5:"LOOSE"},nf=500,uS=2;function pr(i,e=0){let t={};for(let n of mr)t[n]=Number(i?.[n]??e);return t}function hS(i){return i?{name:i.name==="STRAIGHT_FLUSH"&&i.ranks?.[0]===14?"ROYAL_FLUSH":i.name,cards:hr(i.best5)}:{name:"HIGH_CARD",cards:[]}}function dS(i,e,t){let n=ef(t),s=900+Math.floor(n*650);i.phase==="TURN"?s+=140:i.phase==="RIVER"&&(s+=280);let r=Math.max(0,Number(i.toCallByUserId?.[e]??0)),o=Math.max(0,Number(i.stacks?.[e]??0)),a=Math.max(1,Number(i.potTotal??1));if(r>0){let h=Math.min(1,r/Math.max(1,Math.min(a,o)));s+=240+Math.round(h*520)}(o<=Number(i.bigBlind??2)*5||r>0&&r>=o)&&(s+=180);let l=Math.max(900,Math.min(2600,Math.round(s))),[c,u]=i.foldedByUserId?.you?[450,900]:[700,1900];return Math.round(c+(l-900)/1700*(u-c))}function Lm(i){if(!i||i.phase==="SETTLED"||i.turnUserId!=="you")return{canFold:!1,canCheck:!1,call:0,minRaise:null,maxRaise:null,raiseKind:null,allIn:null};let e=dr({statePublic:i,userId:"you"}),t=Array.isArray(e.actions)?e.actions:[],n=Math.max(0,Number(i.stacks?.you??0)),s=t.includes("FOLD"),r=t.includes("CHECK"),o=t.includes("CALL")?Math.min(n,Math.max(0,Number(e.toCall??0))):0;return t.includes("BET")?{canFold:s,canCheck:r,call:o,minRaise:e.minBetAmount,maxRaise:e.maxBetAmount,raiseKind:"BET",allIn:e.maxBetAmount}:t.includes("RAISE")?{canFold:s,canCheck:r,call:o,minRaise:e.minRaiseTo,maxRaise:e.maxRaiseTo,raiseKind:"RAISE",allIn:e.maxRaiseTo}:{canFold:s,canCheck:r,call:o,minRaise:null,maxRaise:null,raiseKind:null,allIn:null}}function fS(i,e){let t={};if(!Array.isArray(e)||e.length===0)return t;let n=Math.floor(i/e.length),s=i-n*e.length;for(let r of e){let o=s>0?1:0;s>0&&(s-=1),t[r]=n+o}return t}function Nm({emit:i=async()=>{},random:e=Math.random,uuid:t=()=>globalThis.crypto.randomUUID(),now:n=Date.now,prepare:s=Zp}={}){let r=`table-${t()}`,o=0,a=null,l=!1,c=()=>new Date(n()).toISOString();function u(_,m=null){let g=mr.map((M,E)=>({userId:M,seat:E+1})),x={},S={};for(let{userId:M,seat:E}of g)x[M]=E,S[M]=M==="you"?{isBot:!1,botProfile:"NORMAL"}:{isBot:!0,botProfile:tf[M]};return{version:_,roomId:r,members:g,seats:x,seatDetailsByUserId:S,pokerState:m}}async function h(_){let m=Array.isArray(_.handSeats)&&_.handSeats.length>0?_.handSeats:mr.map((N,F)=>({userId:N,seatNo:F+1})),g=Math.max(0,m.findIndex(N=>N.seatNo===_.dealerSeatNo)),x=m[g].userId,S=[];for(let N=1;N<=m.length;N+=1)S.push(m[(g+N)%m.length].userId);let M=pr(_.handStartStacksByUserId);await i({type:"hand",handNo:o,button:x,order:S.slice(),stacks:{...M}});let E=S.filter(N=>Number(_.contributionsByUserId?.[N]??0)>0),b=m.length===2?x:E[0],y=m.length===2?S.find(N=>N!==x):E[1],v=Number(_.contributionsByUserId?.[b]??0),I=Number(_.contributionsByUserId?.[y]??0),A=pr(null,0);A[b]=v;let P={...M,[b]:M[b]-v};await i({type:"blind",who:b,amount:v,bets:A,stacks:P,pot:v});let B={...A,[y]:I},L={...P,[y]:P[y]-I};await i({type:"blind",who:y,amount:I,bets:B,stacks:L,pot:v+I}),await i({type:"deal",order:S.slice(),you:_.holeCardsByUserId.you.slice()})}async function d(_,m,g){if(!(m.showdown?.reason==="all_folded")){let P=Array.isArray(_.community)?_.community.length:0,B=Array.isArray(m.community)?m.community:[];P<3&&B.length>=3&&await i({type:"street",street:"FLOP",cards:B.slice(0,3),board:B.slice(0,3),pot:g}),P<4&&B.length>=4&&await i({type:"street",street:"TURN",cards:B.slice(3,4),board:B.slice(0,4),pot:g}),P<5&&B.length>=5&&await i({type:"street",street:"RIVER",cards:B.slice(4,5),board:B.slice(0,5),pot:g});let L=m.showdown?.handsByUserId||{},N={},F={};for(let k of mr)m.foldedByUserId?.[k]||(N[k]=m.holeCardsByUserId[k].slice(),F[k]=hS(L[k]));await i({type:"showdown",hands:N,best:F})}let S=Array.isArray(m.showdown?.potsAwarded)?m.showdown.potsAwarded:[],M=S.find(P=>typeof P?.returnUserId=="string"&&P.returnUserId),E=M?M.returnUserId:null,b=M?Number(M.amount??0):0;E&&b>0&&await i({type:"refund",who:E,amount:b});let y=[],v={};for(let P of S){if(typeof P?.returnUserId=="string"&&P.returnUserId)continue;let B=Number(P?.amount??0),L=Array.isArray(P?.winners)?P.winners.slice():[],N=fS(B,L),F=y[y.length-1];if(F&&F.winners.join()===L.join()){F.amount+=B;for(let k of L)F.shares[k]+=N[k]}else y.push({amount:B,winners:L,shares:N});for(let[k,H]of Object.entries(N))v[k]=(v[k]||0)+H}let I=Array.isArray(m.showdown?.winners)?m.showdown.winners.slice():[],A=pr(m.stacks);await i({type:"award",pots:y,winners:I,amounts:v,stacks:{...A}}),await i({type:"end",handNo:o,stacks:{...A}})}async function f(_,m){let g=a,x=typeof m?.type=="string"?m.type.trim().toUpperCase():"",S=m?.amount,M=S==null?void 0:Number(S),E=$d({pokerState:g,userId:_,action:x,amount:M,nowIso:c()});if(!E.ok)return!1;let b=E.state;a=b;let y=Number(g.stacks[_]??0),v=Number(g.betThisRoundByUserId[_]??0),I=Math.max(0,Number(g.toCallByUserId[_]??0)),A=0;E.action==="CALL"?A=Math.max(0,Math.min(y,I)):E.action==="BET"?A=Math.trunc(M):E.action==="RAISE"&&(A=Math.trunc(M)-v);let P=pr(g.stacks);P[_]=y-A;let B=pr(g.betThisRoundByUserId);B[_]=v+A;let L=Number(g.potTotal??0)+A,N=A>0&&P[_]===0;if(await i({type:"action",who:_,action:E.action,allIn:N,amount:A,bets:B,stacks:P,pot:L}),b.phase==="SETTLED")return await d(g,b,L),!0;if(b.phase!==g.phase){let F=Array.isArray(g.community)?g.community.length:0;await i({type:"street",street:b.phase,cards:b.community.slice(F),board:b.community.slice(),pot:L})}return!0}async function p(){for(;a&&a.phase!=="SETTLED";){let _=a.turnUserId;if(_==="you"){await i({type:"turn",who:"you",legal:Lm(a)});return}if(!_||!tf[_]){let M=a;if(!Pa(M))throw new Error(`Unexpected turnUserId: ${_}`);let E=Sm(M,c());a=E,await d(M,E,M.potTotal);return}await i({type:"turn",who:_});let m=dS(a,_,e);await i({type:"think",who:_,ms:m});let g=dr({statePublic:a,userId:_}),x={...a,holeCardsByUserId:{[_]:a.holeCardsByUserId?.[_]}},S=Pm(Im(g),{userId:_,profile:tf[_],state:x,random:e});if(!S)throw new Error(`No legal bot decision for ${_}`);await f(_,S)}}return{async start(){if(l||a!==null)return!1;l=!0;try{o=1,await s(`ws_seed_${r}_${o}_${mr.length}`);let _=Jd({tableId:r,coreState:u(o),startingStacks:pr(null,nf)});if(!_)throw new Error("Table start deal failed");return a=_,await h(_),await p(),!0}finally{l=!1}},async act(_){if(l||!a||a.phase==="SETTLED"||a.turnUserId!=="you")return!1;l=!0;try{return await f("you",_)?(a.phase!=="SETTLED"&&await p(),!0):!1}finally{l=!1}},async next(){if(l||!a||a.phase!=="SETTLED")return!1;l=!0;try{let _=pr(a.stacks);for(let g of mr){let x=Number(_[g]??0);if(x<uS){let S=nf-x;_[g]=nf,await i({type:"rebuy",who:g,amount:S,stacks:{..._}})}}a={...a,stacks:_},o+=1,await s(`ws_seed_${r}_${o}_${mr.length}`);let m=Rm({tableId:r,coreState:u(o,a),settledState:a,nextVersion:o});if(!m)throw new Error("Table next hand failed");return a=m,await h(m),await p(),!0}finally{l=!1}},legal(){return Lm(a)}}}var pS=["card_board_1","card_board_2","card_deal_1","card_deal_2","card_fold","card_shuffle","chips_allin","chips_bet_1","chips_bet_2","chips_payout","chips_pot_1","chips_pot_2","chips_win","dealer_flop","dealer_turn","dealer_river","dealer_all_in","dealer_winner","dealer_next_hand","dealer_welcome"],mS=i=>i[Math.floor(Math.random()*i.length)],mu=class{constructor(){this.buffers={},this.on=!0,this.ctx=null}async start(){let e=window.AudioContext||window.webkitAudioContext;if(!e||this.ctx)return;let t=this.ctx=new e;this.master=t.createGain(),this.master.gain.value=this.on?1:0;let n=t.createDynamicsCompressor();n.threshold.value=-14,n.ratio.value=4,this.master.connect(n).connect(t.destination);let s=Math.floor(t.sampleRate*.42),r=t.createBuffer(2,s,t.sampleRate);for(let l=0;l<2;l+=1){let c=r.getChannelData(l),u=0;for(let h=0;h<s;h+=1)u+=(Math.random()*2-1-u)*.35,c[h]=u*Math.exp(-h/s*6.5)*(h<200?h/200:1)}this.room=t.createConvolver(),this.room.buffer=r;let o=t.createGain();o.gain.value=.32,this.room.connect(o).connect(this.master),this.noise=t.createBuffer(1,t.sampleRate*2,t.sampleRate);let a=this.noise.getChannelData(0);for(let l=0;l<a.length;l+=1)a[l]=Math.random()*2-1;this.air=this.bed("lowpass",170,.02),this.sleeve={bot:this.bed("bandpass",1500,0),you:this.bed("bandpass",1150,0)},window.addEventListener("blur",()=>t.suspend()),window.addEventListener("focus",()=>t.resume()),await t.resume(),await Promise.all(pS.map(async l=>{try{this.buffers[l]=await t.decodeAudioData(await(await fetch("assets/snd/"+l+".wav")).arrayBuffer())}catch{}}))}bed(e,t,n){let s=this.ctx,r=s.createBufferSource(),o=s.createBiquadFilter(),a=s.createGain();return r.buffer=this.noise,r.loop=!0,o.type=e,o.frequency.value=t,o.Q.value=.7,a.gain.value=n,r.connect(o).connect(a).connect(this.master),r.start(0,Math.random()),a.gain}toggle(){return this.on=!this.on,this.ctx&&this.master.gain.setTargetAtTime(this.on?1:0,this.ctx.currentTime,.03),this.on}out(e,t,n){let s=this.ctx,r=s.createGain(),o=s.createStereoPanner?s.createStereoPanner():s.createGain();return r.gain.value=n*1.35*(.62+.75*Math.max(0,t+.45)),o.pan&&(o.pan.value=Math.max(-.8,Math.min(.8,e*2.1))),r.connect(o),o.connect(this.master),o.connect(this.room),r}play(e,t=0,n=0,s=.6,r=0){let o=this.ctx&&this.buffers[Array.isArray(e)?mS(e):e];if(!o)return;let a=this.ctx.createBufferSource();a.buffer=o,a.playbackRate.value=.94+Math.random()*.12,a.connect(this.out(t,n,s)),a.start(this.ctx.currentTime+r)}voice(e,t,n){let s=this.ctx&&this.buffers[e];if(!s)return 0;let r=this.ctx.createBufferSource();return r.buffer=s,r.connect(this.out(t,n,.62)),r.start(),s.duration}burst(e,t,n,s,r,o,a=.004){if(!this.ctx)return;let l=this.ctx,c=l.currentTime,u=l.createBufferSource(),h=l.createBiquadFilter(),d=l.createGain();u.buffer=this.noise,h.type="bandpass",h.frequency.value=e,h.Q.value=t,d.gain.setValueAtTime(0,c),d.gain.linearRampToValueAtTime(s,c+a),d.gain.exponentialRampToValueAtTime(1e-4,c+n),u.connect(h).connect(d).connect(this.out(r,o,1)),u.start(c,Math.random()),u.stop(c+n+.02)}knock(e,t,n=.8){if(!this.ctx)return;let s=this.ctx,r=s.currentTime,o=s.createOscillator(),a=s.createGain();o.frequency.setValueAtTime(165,r),o.frequency.exponentialRampToValueAtTime(72,r+.07),a.gain.setValueAtTime(n,r),a.gain.exponentialRampToValueAtTime(1e-4,r+.13),o.connect(a).connect(this.out(e,t,1)),o.start(r),o.stop(r+.15),this.burst(620,1.2,.05,n*.5,e,t,.001)}clap(e,t){let n=1050+Math.random()*350;this.burst(n,1.1,.07,.34,e,t,.001),this.burst(n*2.4,.8,.035,.16,e,t,.001)}tick(e){if(!this.ctx)return;let t=this.ctx,n=t.currentTime,s=t.createOscillator(),r=t.createGain();s.type="triangle",s.frequency.value=e?1180:880,r.gain.setValueAtTime(.09,n),r.gain.exponentialRampToValueAtTime(1e-4,n+.07),s.connect(r).connect(this.out(0,.3,1)),s.start(n),s.stop(n+.09)}flex(e,t){this.burst(2600,.9,.22,.05,e,t,.09),this.burst(5200,1.4,.03,.05,e,t)}snap(e,t){this.burst(3100,.8,.05,.16,e,t,.001)}moving(e,t){let n=this.sleeve&&this.sleeve[e];n&&n.setTargetAtTime(Math.min(.03,t*.028)*(e==="you"?1.15:.8),this.ctx.currentTime,.05)}};var Um={push:{fps:24,first:0,R:{at:[[-.1427,.1051,-.8145],[-.1438,.1015,-.8166],[-.146,.0959,-.8196],[-.1497,.0895,-.8228],[-.1549,.0824,-.826],[-.1611,.0749,-.829],[-.1674,.0671,-.8317],[-.1731,.0597,-.834],[-.1776,.0534,-.8358],[-.1806,.0489,-.8366],[-.1817,.0465,-.8359],[-.1801,.0455,-.8324],[-.175,.0444,-.8246],[-.1663,.0417,-.8113],[-.155,.037,-.7925],[-.1448,.0323,-.7692],[-.1396,.0307,-.7443],[-.138,.0324,-.7203],[-.1359,.036,-.6983],[-.1325,.0406,-.6779],[-.1301,.0461,-.6599],[-.1299,.0519,-.6469],[-.1311,.0572,-.64],[-.1329,.0603,-.6378],[-.134,.0603,-.6368],[-.1328,.0582,-.6318],[-.1306,.0573,-.6198],[-.1288,.0622,-.6043],[-.1249,.0735,-.5908],[-.1199,.0865,-.5795],[-.1174,.0968,-.5719],[-.1181,.1031,-.5708],[-.1216,.1056,-.5783],[-.128,.1028,-.5952],[-.135,.0938,-.6189],[-.1397,.0815,-.6463],[-.1395,.0703,-.6739],[-.1364,.0634,-.6934]],turn:[[.065,-.7424,-.6434,.175],[.057,-.7337,-.6466,.2008],[.046,-.72,-.6511,.2357],[.0358,-.7046,-.6564,.2672],[.0271,-.6893,-.6625,.292],[.0181,-.6751,-.669,.3105],[.0066,-.6628,-.6748,.3245],[-.0082,-.6525,-.6792,.3359],[-.0239,-.6429,-.6829,.3461],[-.0365,-.6329,-.6865,.3562],[-.0434,-.6247,-.6881,.3667],[-.0447,-.6243,-.6835,.3755],[-.0417,-.6369,-.6708,.3777],[-.0355,-.6628,-.6518,.3669],[-.0274,-.6947,-.6326,.3412],[-.022,-.7195,-.6184,.3152],[-.0237,-.7304,-.6085,.3092],[-.0302,-.7305,-.6055,.3143],[-.0368,-.7265,-.6096,.315],[-.0385,-.7214,-.6178,.3106],[-.0335,-.7124,-.631,.3052],[-.0263,-.6976,-.6489,.3026],[-.0219,-.6805,-.6675,.3014],[-.0207,-.6676,-.68,.3024],[-.0249,-.6655,-.6797,.3073],[-.0349,-.6765,-.6662,.3119],[-.0528,-.6916,-.6465,.3177],[-.0793,-.6999,-.6333,.3206],[-.0954,-.7036,-.6362,.3017],[-.0858,-.7045,-.6478,.2771],[-.0563,-.7012,-.6574,.2701],[-.0277,-.6983,-.6615,.2722],[-.0151,-.7026,-.6578,.271],[-.0156,-.7147,-.6457,.2682],[-.0189,-.7329,-.626,.2657],[-.0038,-.7485,-.6065,.2682],[.0208,-.7585,-.5937,.2679],[.0305,-.7639,-.5901,.2594]],digits:[[.768,.696,.001,-.039,-.149,.075,.065,-.022,.135,.238,.116,.243,.361,.214,.279],[.777,.72,.002,-.038,-.161,.065,.075,-.047,.12,.266,.091,.219,.339,.157,.241],[.785,.748,.005,-.041,-.178,.051,.083,-.08,.101,.306,.056,.187,.318,.082,.191],[.778,.755,.014,-.056,-.19,.041,.078,-.107,.085,.342,.025,.161,.327,.025,.152],[.751,.733,.037,-.084,-.19,.039,.058,-.121,.079,.369,.007,.149,.374,-.002,.133],[.707,.687,.075,-.124,-.174,.048,.028,-.123,.081,.389,.002,.151,.444,-.008,.127],[.659,.628,.121,-.168,-.143,.067,-0,-.117,.088,.406,.01,.165,.511,-.009,.123],[.616,.569,.165,-.209,-.102,.091,-.001,-.108,.098,.422,.03,.185,.552,-.014,.114],[.585,.519,.2,-.238,-.059,.115,-.001,-.096,.106,.425,.057,.203,.552,-.013,.105],[.566,.484,.222,-.238,-.026,.135,-.001,-.082,.111,.425,.088,.212,.552,.01,.109],[.557,.468,.231,-.238,-.005,.145,-.001,-.061,.113,.425,.123,.208,.524,.068,.133],[.553,.473,.23,-.238,.012,.143,-.001,-.026,.113,.425,.171,.195,.476,.157,.177],[.545,.497,.223,-.238,.045,.13,.003,.032,.115,.425,.242,.184,.431,.271,.238],[.525,.538,.216,-.227,.119,.115,.031,.123,.128,.409,.336,.183,.394,.397,.311],[.483,.591,.216,-.191,.259,.108,.094,.244,.164,.343,.438,.199,.355,.525,.393],[.418,.646,.226,-.169,.45,.113,.157,.37,.224,.267,.526,.241,.316,.635,.475],[.349,.689,.247,-.187,.633,.115,.164,.458,.287,.221,.577,.316,.307,.712,.536],[.306,.711,.272,-.224,.757,.104,.131,.488,.33,.21,.58,.418,.307,.764,.56],[.304,.726,.291,-.238,.819,.087,.125,.479,.345,.207,.555,.532,.307,.824,.543],[.327,.745,.295,-.238,.833,.077,.157,.458,.331,.199,.537,.645,.307,.906,.509],[.336,.757,.286,-.238,.808,.078,.182,.447,.286,.192,.542,.74,.307,.996,.497],[.315,.759,.267,-.238,.745,.083,.186,.458,.211,.194,.567,.809,.307,1.081,.533],[.286,.767,.236,-.237,.666,.087,.196,.488,.124,.206,.601,.853,.307,1.156,.599],[.258,.789,.211,-.218,.613,.095,.215,.523,.056,.218,.636,.882,.307,1.212,.644],[.233,.812,.22,-.176,.588,.107,.233,.542,.025,.213,.675,.903,.307,1.234,.632],[.243,.796,.235,-.139,.545,.119,.234,.53,.029,.208,.71,.9,.334,1.206,.565],[.293,.714,.227,-.149,.453,.129,.196,.475,.057,.238,.714,.831,.414,1.128,.457],[.341,.616,.205,-.194,.339,.135,.135,.384,.089,.288,.66,.666,.504,1.02,.327],[.376,.565,.182,-.221,.238,.134,.091,.289,.105,.324,.566,.438,.552,.914,.199],[.421,.55,.148,-.209,.158,.133,.069,.229,.103,.335,.482,.229,.552,.829,.097],[.463,.531,.103,-.176,.106,.141,.062,.204,.1,.321,.436,.103,.552,.775,.036],[.479,.509,.063,-.142,.084,.157,.067,.189,.109,.305,.416,.06,.552,.755,.01],[.458,.483,.044,-.12,.076,.174,.077,.172,.135,.318,.415,.06,.552,.76,.004],[.407,.443,.06,-.112,.073,.185,.093,.157,.164,.356,.427,.071,.552,.765,.007],[.363,.41,.1,-.096,.065,.192,.113,.156,.172,.394,.44,.071,.552,.748,.013],[.364,.387,.141,-.053,.056,.199,.132,.18,.15,.414,.449,.055,.552,.704,.017],[.425,.366,.165,-.002,.054,.208,.146,.217,.111,.411,.457,.031,.552,.641,.02],[.501,.36,.171,.006,.055,.211,.153,.244,.082,.403,.465,.015,.552,.589,.023]],grip:[[-.1002,.104,-.6645],[-.0959,.1008,-.6693],[-.0906,.0958,-.6761],[-.0869,.0894,-.6829],[-.0855,.0817,-.6886],[-.0856,.0726,-.6932],[-.0862,.0628,-.6973],[-.0862,.0531,-.7015],[-.0854,.0443,-.7058],[-.0837,.0372,-.7095],[-.081,.033,-.7115],[-.0771,.0323,-.7098],[-.0719,.0335,-.7021],[-.0663,.0332,-.6868],[-.0622,.028,-.664],[-.0594,.0192,-.638],[-.0557,.014,-.6147],[-.0521,.0137,-.5941],[-.0494,.0146,-.5746],[-.0473,.0154,-.5561],[-.0468,.0163,-.5397],[-.0479,.0166,-.5286],[-.0498,.0156,-.5245],[-.0518,.0137,-.5255],[-.0533,.0124,-.5268],[-.0514,.0148,-.5224],[-.0438,.024,-.5093],[-.0349,.039,-.49],[-.0315,.0547,-.4676],[-.032,.0692,-.4475],[-.0339,.0818,-.435],[-.0375,.0905,-.4314],[-.0443,.0954,-.437],[-.0543,.0973,-.4511],[-.0657,.0952,-.4722],[-.0759,.0906,-.4974],[-.0807,.0856,-.5237],[-.0792,.0807,-.5436]]},L:{at:[[.1679,.0805,-.8792],[.1623,.0729,-.8717],[.1541,.0651,-.859],[.1454,.0617,-.8433],[.1377,.061,-.8277],[.1324,.0598,-.8159],[.1284,.0569,-.8091],[.1237,.0534,-.8054],[.1183,.051,-.8015],[.1139,.05,-.7957],[.112,.0493,-.7885],[.1123,.0484,-.7818],[.1147,.0475,-.7763],[.119,.0464,-.7717],[.125,.0456,-.7668],[.1329,.0474,-.7607],[.143,.0534,-.7526],[.154,.0624,-.742],[.1636,.0708,-.7298],[.1705,.0762,-.7171],[.1745,.0784,-.7048],[.1767,.0785,-.6938],[.1777,.0775,-.6848],[.1778,.076,-.6783],[.1768,.074,-.6743],[.1742,.0715,-.6717],[.1702,.0686,-.6675],[.1651,.0666,-.6583],[.1594,.0684,-.6425],[.1535,.0763,-.6213],[.1475,.0888,-.5975],[.1419,.1018,-.5757],[.1369,.112,-.5632],[.1332,.1177,-.5688],[.1311,.1175,-.5967],[.1311,.1101,-.6436],[.1325,.0981,-.6968],[.134,.0886,-.7341]],turn:[[-.0273,.7868,.5523,.274],[-.0448,.7918,.5547,.2518],[-.0621,.7888,.5656,.2326],[-.0565,.77,.5887,.2395],[-.0282,.742,.6152,.2651],[.0019,.7171,.6339,.2896],[.0167,.7028,.6434,.303],[.0104,.701,.6471,.2997],[-.0174,.7085,.6459,.2838],[-.0602,.7188,.639,.2672],[-.0987,.7285,.629,.253],[-.1177,.7365,.6206,.2421],[-.1129,.7404,.6183,.2383],[-.0817,.7372,.6251,.2431],[-.0304,.7244,.6406,.2528],[.0156,.7018,.6623,.2617],[.0295,.675,.6874,.2663],[.007,.6506,.7115,.2652],[-.0374,.6325,.7296,.2575],[-.0865,.6226,.7386,.2436],[-.1301,.6209,.7392,.2261],[-.1638,.6239,.7349,.2093],[-.1851,.6279,.7299,.1969],[-.1919,.633,.725,.1918],[-.1823,.6404,.72,.1953],[-.1551,.6512,.7143,.2041],[-.1119,.6671,.7064,.2087],[-.0594,.6862,.6964,.2016],[-.0111,.7008,.6878,.189],[.0211,.7042,.6846,.187],[.0338,.6985,.6861,.2006],[.0286,.6922,.6865,.2208],[.0163,.6918,.6815,.2382],[.0126,.6956,.6743,.2476],[.0211,.6999,.6681,.2515],[.0315,.7043,.6618,.2551],[.0319,.7092,.6548,.2595],[.0248,.7128,.6499,.2627]],digits:[[.603,.572,.101,.006,-.179,.412,.226,.044,.353,.382,.444,.115,.514,.782,.014],[.49,.543,.154,-.009,-.153,.374,.225,.032,.341,.336,.379,.116,.474,.705,.017],[.364,.506,.2,-.045,-.116,.312,.208,.015,.307,.285,.291,.105,.441,.589,.018],[.322,.477,.185,-.098,-.085,.243,.163,.001,.252,.268,.228,.077,.455,.482,.015],[.358,.459,.12,-.135,-.059,.182,.102,-.003,.19,.279,.205,.045,.505,.409,.011],[.388,.437,.06,-.127,-.019,.142,.051,.013,.143,.29,.215,.02,.547,.376,.006],[.375,.393,.038,-.089,.037,.125,.036,.048,.123,.297,.245,.01,.552,.385,.003],[.347,.335,.052,-.074,.086,.128,.06,.081,.132,.321,.289,.015,.552,.44,.002],[.343,.29,.084,-.111,.11,.148,.094,.09,.167,.364,.344,.037,.552,.541,.002],[.374,.273,.118,-.178,.109,.183,.104,.071,.218,.406,.403,.072,.552,.665,.006],[.432,.279,.135,-.235,.089,.223,.095,.049,.268,.425,.454,.109,.552,.779,.015],[.511,.304,.128,-.238,.065,.254,.089,.046,.297,.425,.491,.131,.552,.852,.027],[.601,.348,.099,-.238,.045,.271,.086,.066,.298,.425,.509,.131,.552,.861,.038],[.685,.405,.068,-.223,.029,.27,.075,.093,.27,.4,.501,.11,.552,.807,.042],[.743,.462,.056,-.155,.012,.26,.049,.11,.224,.357,.47,.083,.529,.714,.038],[.764,.506,.071,-.077,-.008,.243,.016,.108,.173,.324,.43,.066,.497,.622,.032],[.749,.526,.104,-.032,-.031,.221,-.001,.091,.132,.329,.402,.064,.488,.565,.033],[.71,.528,.143,-.038,-.054,.191,-.001,.066,.11,.369,.394,.075,.511,.56,.043],[.657,.516,.179,-.085,-.077,.155,-.001,.041,.108,.414,.403,.089,.546,.598,.059],[.598,.497,.207,-.146,-.097,.116,.032,.021,.122,.425,.423,.103,.552,.66,.072],[.539,.472,.225,-.203,-.112,.082,.078,.008,.144,.425,.447,.116,.552,.727,.078],[.482,.446,.231,-.238,-.117,.058,.119,-0,.168,.425,.469,.129,.552,.785,.08],[.431,.421,.226,-.238,-.11,.047,.139,-.003,.187,.425,.486,.142,.552,.826,.08],[.387,.398,.209,-.238,-.089,.052,.129,.002,.198,.425,.495,.158,.552,.842,.081],[.352,.38,.184,-.238,-.054,.07,.095,.017,.2,.425,.493,.177,.552,.831,.085],[.328,.37,.155,-.217,-.007,.096,.057,.045,.192,.425,.476,.193,.552,.79,.091],[.314,.369,.126,-.183,.053,.121,.048,.088,.176,.425,.439,.196,.552,.716,.094],[.311,.378,.103,-.156,.123,.134,.083,.144,.15,.425,.383,.176,.552,.616,.088],[.318,.394,.084,-.145,.194,.13,.141,.197,.116,.388,.321,.135,.552,.508,.07],[.335,.412,.068,-.143,.251,.109,.179,.228,.079,.343,.267,.085,.534,.418,.045],[.367,.428,.052,-.143,.272,.081,.176,.225,.045,.307,.229,.041,.511,.363,.022],[.425,.444,.039,-.142,.249,.054,.146,.202,.025,.299,.213,.015,.513,.338,.008],[.516,.459,.03,-.127,.202,.036,.121,.179,.019,.326,.216,.004,.539,.328,.002],[.615,.461,.02,-.089,.158,.031,.124,.163,.022,.371,.222,.001,.552,.318,.001],[.663,.443,.012,-.049,.128,.036,.144,.154,.024,.409,.219,0,.552,.3,.002],[.632,.415,.01,-.03,.11,.047,.161,.155,.022,.424,.212,0,.552,.279,.005],[.559,.395,.011,-.033,.107,.064,.168,.161,.022,.419,.21,0,.552,.265,.012],[.506,.387,.011,-.04,.113,.079,.168,.168,.024,.411,.212,0,.552,.261,.018]],grip:[[.0967,.1031,-.7434],[.0962,.0973,-.7309],[.092,.0894,-.7129],[.0817,.0828,-.6955],[.0691,.0773,-.6811],[.0598,.0718,-.6705],[.0542,.0656,-.6634],[.0506,.0589,-.6585],[.0456,.0532,-.655],[.0374,.0501,-.6523],[.0302,.0487,-.6493],[.0276,.0473,-.646],[.0295,.0456,-.6429],[.0357,.0435,-.6388],[.0454,.0407,-.6321],[.0569,.0376,-.6238],[.0676,.035,-.6156],[.0763,.033,-.6079],[.0832,.0309,-.5994],[.0887,.0282,-.5893],[.0934,.0256,-.5777],[.0971,.0236,-.5659],[.0994,.0222,-.5557],[.0998,.022,-.5481],[.0981,.0234,-.5429],[.0959,.0262,-.5381],[.0968,.0305,-.5293],[.103,.0362,-.513],[.1102,.044,-.4904],[.1106,.0556,-.4655],[.1021,.0707,-.4418],[.0886,.0863,-.4229],[.0755,.0997,-.415],[.0684,.109,-.4241],[.0683,.1124,-.4524],[.0716,.1086,-.4968],[.074,.0994,-.5476],[.0741,.0914,-.5841]]}},deal:{fps:24,first:20,R:{at:[[-.1702,.0945,-.6435],[-.1548,.0912,-.6617],[-.1392,.0879,-.68],[-.1287,.0862,-.6862],[-.1223,.0861,-.6798],[-.1173,.0854,-.6632],[-.1128,.083,-.6368],[-.1093,.0839,-.599],[-.1067,.0886,-.5499],[-.1022,.0908,-.4974],[-.0971,.0901,-.4525],[-.094,.0883,-.424],[-.0936,.086,-.4141],[-.096,.0849,-.42],[-.1005,.0853,-.4377],[-.105,.0885,-.4627],[-.1071,.0949,-.4917],[-.105,.1,-.5255],[-.098,.1,-.5651],[-.0876,.0988,-.6078],[-.0786,.0986,-.6453],[-.0738,.0992,-.6702],[-.0693,.0999,-.6827],[-.0602,.1016,-.6868],[-.0462,.102,-.686],[-.0347,.102,-.6841]],turn:[[.3383,-.274,-.7783,.4524],[.344,-.2555,-.7819,.4528],[.346,-.262,-.7842,.4435],[.3426,-.2759,-.7869,.4328],[.3447,-.2762,-.7892,.4268],[.3572,-.2814,-.7829,.4246],[.3625,-.3251,-.7662,.4193],[.3397,-.4143,-.7481,.3914],[.2769,-.5146,-.7397,.3338],[.2149,-.5888,-.7364,.2545],[.1692,-.6314,-.7341,.1839],[.1373,-.6488,-.7342,.1452],[.1204,-.6475,-.7408,.1326],[.1177,-.6426,-.7442,.1394],[.1264,-.6385,-.7428,.1571],[.145,-.6271,-.7389,.1994],[.1688,-.5992,-.7326,.2752],[.1842,-.553,-.7316,.3536],[.1912,-.4936,-.7481,.4001],[.2105,-.4293,-.777,.4095],[.2148,-.3839,-.8013,.4054],[.2132,-.3599,-.8124,.4063],[.2139,-.3548,-.8141,.4069],[.204,-.371,-.8148,.396],[.1701,-.4026,-.8119,.387],[.1322,-.4256,-.8031,.3954]],digits:[[.07,1.08,.108,.006,.597,.299,.1,.629,.782,.181,.813,.68,.307,1.27,.242],[.071,1.058,.257,.006,.582,.426,.152,.708,.803,.181,.848,.715,.307,1.296,.284],[.07,1.001,.396,.006,.57,.552,.212,.811,.865,.181,.914,.791,.307,1.332,.357],[.07,.935,.441,.006,.565,.612,.243,.882,.93,.181,.974,.858,.307,1.348,.432],[.07,.879,.423,.006,.571,.634,.243,.926,.951,.181,1.014,.861,.307,1.335,.467],[.072,.809,.359,.006,.606,.655,.221,.963,.903,.181,1.052,.792,.307,1.314,.445],[.075,.704,.239,.006,.669,.645,.139,1.004,.802,.181,1.107,.675,.307,1.327,.397],[.076,.578,.112,.006,.756,.577,.044,1.035,.696,.181,1.17,.55,.307,1.35,.342],[.083,.465,.046,.006,.898,.506,-.001,1.038,.675,.181,1.226,.474,.307,1.353,.292],[.095,.381,.045,.006,1.087,.488,-.001,1.002,.777,.181,1.27,.461,.307,1.338,.251],[.106,.329,.083,.006,1.252,.507,.007,.913,.938,.199,1.302,.492,.329,1.317,.219],[.108,.311,.137,.006,1.337,.517,.016,.751,1.082,.216,1.322,.544,.357,1.297,.196],[.102,.332,.189,.006,1.355,.49,.032,.522,1.201,.228,1.327,.596,.386,1.283,.183],[.091,.396,.225,.006,1.343,.431,.038,.293,1.318,.233,1.311,.629,.415,1.276,.179],[.083,.501,.237,.006,1.312,.348,.011,.143,1.409,.229,1.271,.635,.443,1.277,.187],[.09,.634,.223,.006,1.264,.255,-.001,.11,1.39,.218,1.211,.622,.465,1.286,.211],[.12,.774,.189,.006,1.194,.175,-.001,.196,1.221,.202,1.144,.612,.476,1.3,.258],[.184,.903,.137,.006,1.089,.147,-.001,.378,1.001,.186,1.085,.632,.468,1.32,.34],[.287,1.001,.074,.006,.944,.212,.003,.598,.867,.181,1.049,.709,.437,1.34,.467],[.392,1.057,.028,.006,.786,.388,.081,.787,.875,.181,1.053,.86,.384,1.355,.647],[.412,1.075,.07,.006,.686,.668,.154,.935,.989,.181,1.092,1.054,.325,1.36,.86],[.321,1.075,.244,.006,.683,.975,.2,1.044,1.139,.181,1.122,1.206,.307,1.357,1.032],[.229,1.065,.46,.006,.735,1.154,.211,1.087,1.237,.181,1.123,1.279,.307,1.348,1.115],[.242,1.019,.598,.006,.767,1.07,.193,1.101,1.275,.181,1.121,1.313,.307,1.346,1.153],[.342,.945,.673,.006,.818,.831,.159,1.04,1.214,.181,1.108,1.335,.314,1.355,1.177],[.426,.893,.739,.006,.943,.701,.123,.893,1.067,.194,1.071,1.339,.369,1.361,1.179]],grip:[[-.0424,.0525,-.5954],[-.0293,.0458,-.6202],[-.0189,.0371,-.6384],[-.0118,.0315,-.6416],[-.0058,.03,-.6332],[-.0016,.0316,-.6117],[-9e-4,.0346,-.5707],[-.0076,.0395,-.5117],[-.0188,.0446,-.4487],[-.0309,.0437,-.3914],[-.0405,.0399,-.3465],[-.0456,.0353,-.3194],[-.0478,.0277,-.3111],[-.0487,.0218,-.3182],[-.0487,.0189,-.3363],[-.0419,.0223,-.3632],[-.0243,.0356,-.3989],[-.0017,.0501,-.4453],[.0192,.055,-.5012],[.0351,.0539,-.558],[.0421,.0505,-.6089],[.0376,.0476,-.6439],[.0305,.0458,-.6595],[.0361,.042,-.6591],[.0539,.0366,-.6513],[.0661,.0381,-.651]]}},rake:{fps:24,first:0,R:{at:[[-.1137,.0719,-.3596],[-.1152,.0694,-.3619],[-.1169,.0657,-.3653],[-.1173,.0621,-.37],[-.1163,.0593,-.3764],[-.1161,.0577,-.383],[-.1177,.0571,-.3884],[-.1201,.0571,-.3927],[-.1218,.0574,-.3993],[-.1223,.0576,-.4104],[-.1212,.057,-.4245],[-.1191,.0558,-.4396],[-.1174,.0549,-.4547],[-.1167,.055,-.4696],[-.116,.0546,-.4846],[-.1149,.053,-.501],[-.1134,.0501,-.5196],[-.1118,.0464,-.5393],[-.1105,.0433,-.5582],[-.1098,.0414,-.5754],[-.1088,.04,-.5908],[-.1071,.0381,-.6047],[-.1054,.0359,-.6171],[-.1039,.0339,-.6278],[-.1026,.0323,-.6367],[-.1018,.0309,-.6437],[-.1016,.0301,-.6485],[-.1025,.03,-.6509],[-.1038,.0306,-.6507],[-.1056,.0317,-.6489],[-.1078,.0334,-.6462],[-.1102,.0354,-.6432],[-.1123,.0374,-.6401],[-.1141,.0391,-.6373],[-.1151,.0395,-.6352],[-.115,.038,-.6348],[-.114,.0361,-.636],[-.1128,.035,-.6385],[-.1116,.0351,-.6422],[-.111,.0355,-.6473],[-.1116,.0362,-.6533],[-.1147,.0377,-.6599],[-.1212,.0411,-.6667],[-.1303,.0463,-.6748],[-.1404,.0521,-.6865],[-.1519,.0575,-.7026],[-.1657,.0625,-.7226],[-.1811,.0671,-.7458],[-.1966,.0709,-.7734],[-.2114,.0724,-.8064],[-.2246,.0712,-.844],[-.2371,.0687,-.8831],[-.2514,.067,-.9199]],turn:[[.2587,-.6192,-.5649,.4801],[.2273,-.603,-.575,.5041],[.183,-.5791,-.5878,.5344],[.1485,-.5591,-.5978,.5549],[.1353,-.5484,-.6039,.5625],[.1336,-.5397,-.608,.5668],[.1315,-.5281,-.6134,.5724],[.1262,-.5155,-.6212,.5765],[.1207,-.5054,-.6298,.5774],[.1167,-.5008,-.6359,.5755],[.1177,-.5048,-.6375,.5701],[.1248,-.5124,-.6356,.5638],[.1333,-.5164,-.6348,.5591],[.1378,-.5153,-.6385,.5548],[.1402,-.5131,-.6428,.5513],[.1422,-.5152,-.643,.5485],[.1452,-.524,-.6364,.5471],[.1496,-.5351,-.6259,.5473],[.1565,-.54,-.6198,.5475],[.1677,-.5369,-.6189,.5482],[.1798,-.534,-.6178,.5485],[.1891,-.5368,-.6127,.5483],[.1932,-.5426,-.6056,.549],[.1935,-.5479,-.6003,.5495],[.1935,-.5517,-.5968,.5495],[.1937,-.5551,-.5935,.5496],[.1919,-.5586,-.5914,.549],[.1852,-.5605,-.5917,.549],[.1736,-.5594,-.5942,.5512],[.163,-.5542,-.5987,.5548],[.1572,-.5449,-.6048,.5591],[.1579,-.5325,-.6112,.5638],[.165,-.5187,-.6172,.5682],[.174,-.5069,-.6219,.571],[.1805,-.5028,-.6215,.573],[.1812,-.5098,-.615,.5736],[.1746,-.5242,-.6069,.5713],[.1638,-.5397,-.6016,.5656],[.1555,-.5551,-.5981,.5568],[.1546,-.5692,-.5936,.5475],[.1614,-.5795,-.5884,.5402],[.1718,-.5876,-.5851,.5318],[.1795,-.5933,-.5865,.5213],[.1851,-.5956,-.5907,.512],[.1918,-.5986,-.5938,.5023],[.1982,-.6055,-.5947,.4903],[.1998,-.6117,-.5982,.4776],[.1983,-.6117,-.607,.467],[.194,-.6096,-.6186,.4561],[.1821,-.614,-.6286,.4412],[.1657,-.6275,-.6344,.4199],[.1518,-.6409,-.6398,.396],[.1399,-.6466,-.6512,.3718]],digits:[[.364,.033,.334,.004,1.191,.547,.052,1.001,.067,.278,1.25,.04,.321,1.268,.033],[.417,.038,.412,.006,1.212,.52,.081,1.039,.147,.321,1.232,.087,.309,1.265,.03],[.495,.042,.525,.006,1.24,.484,.123,1.088,.287,.379,1.197,.173,.307,1.252,.031],[.564,.038,.627,.006,1.264,.46,.157,1.118,.447,.421,1.155,.282,.307,1.228,.045],[.604,.019,.697,.006,1.284,.446,.17,1.11,.582,.425,1.119,.38,.307,1.205,.074],[.618,.003,.739,.006,1.294,.429,.168,1.064,.672,.416,1.095,.445,.307,1.194,.108],[.622,.008,.761,.006,1.286,.408,.154,.995,.733,.384,1.075,.471,.307,1.183,.125],[.628,.025,.766,.006,1.259,.388,.125,.907,.775,.341,1.054,.463,.307,1.155,.113],[.628,.043,.759,.006,1.23,.367,.09,.817,.809,.287,1.035,.439,.307,1.117,.085],[.619,.057,.747,.006,1.22,.35,.067,.746,.846,.236,1.029,.425,.307,1.09,.065],[.604,.067,.734,.006,1.24,.34,.059,.706,.884,.207,1.035,.426,.307,1.082,.058],[.59,.072,.722,.006,1.27,.334,.059,.693,.905,.197,1.043,.429,.307,1.09,.057],[.578,.074,.71,.006,1.285,.326,.063,.698,.898,.192,1.046,.428,.307,1.112,.061],[.572,.074,.704,.006,1.283,.324,.066,.716,.872,.191,1.044,.433,.307,1.141,.065],[.574,.07,.704,.006,1.275,.335,.068,.747,.851,.197,1.042,.451,.307,1.167,.068],[.578,.068,.71,.006,1.28,.355,.073,.784,.846,.209,1.043,.476,.307,1.187,.066],[.575,.07,.715,.006,1.297,.374,.084,.82,.848,.217,1.053,.495,.307,1.204,.063],[.566,.076,.716,.006,1.311,.394,.098,.856,.844,.213,1.071,.501,.307,1.221,.062],[.559,.083,.71,.006,1.313,.425,.102,.893,.825,.201,1.089,.49,.307,1.232,.06],[.555,.098,.695,.006,1.301,.467,.091,.932,.794,.19,1.102,.468,.307,1.235,.055],[.552,.122,.677,.006,1.284,.508,.079,.968,.761,.183,1.115,.446,.307,1.236,.047],[.545,.149,.661,.006,1.272,.539,.078,.997,.74,.182,1.127,.431,.307,1.244,.04],[.535,.168,.652,.006,1.272,.553,.087,1.014,.736,.185,1.139,.429,.307,1.262,.036],[.527,.172,.65,.006,1.281,.55,.1,1.021,.749,.19,1.149,.442,.307,1.284,.037],[.525,.165,.654,.006,1.29,.545,.116,1.018,.768,.193,1.156,.461,.307,1.301,.041],[.526,.156,.663,.006,1.297,.543,.136,1.006,.784,.194,1.156,.476,.307,1.311,.049],[.525,.15,.673,.006,1.301,.538,.159,.987,.796,.198,1.149,.487,.307,1.314,.057],[.517,.149,.679,.006,1.309,.516,.183,.965,.809,.206,1.14,.501,.307,1.309,.064],[.499,.153,.678,.006,1.322,.476,.203,.942,.824,.212,1.128,.517,.307,1.298,.07],[.477,.164,.666,.006,1.336,.432,.211,.913,.837,.211,1.113,.525,.307,1.28,.072],[.457,.178,.647,.006,1.341,.392,.201,.872,.842,.204,1.097,.518,.307,1.26,.069],[.44,.188,.626,.006,1.331,.355,.174,.824,.841,.194,1.082,.502,.307,1.244,.064],[.427,.193,.613,.006,1.307,.323,.137,.783,.839,.188,1.07,.48,.307,1.231,.059],[.419,.204,.609,.006,1.287,.302,.105,.755,.836,.195,1.063,.456,.307,1.223,.055],[.413,.227,.61,.006,1.286,.296,.091,.746,.837,.212,1.064,.435,.307,1.218,.054],[.399,.27,.606,.006,1.309,.304,.098,.748,.849,.231,1.075,.421,.307,1.217,.057],[.374,.328,.59,.006,1.336,.32,.118,.755,.871,.244,1.096,.413,.307,1.217,.061],[.344,.384,.563,.006,1.35,.345,.135,.765,.889,.252,1.123,.403,.307,1.218,.063],[.32,.418,.529,.006,1.347,.378,.137,.784,.883,.258,1.154,.385,.307,1.219,.059],[.297,.423,.488,.006,1.335,.408,.118,.817,.833,.264,1.184,.352,.307,1.22,.052],[.27,.416,.441,.006,1.319,.414,.08,.861,.723,.271,1.209,.31,.345,1.217,.045],[.254,.413,.399,.006,1.304,.393,.037,.911,.562,.276,1.23,.276,.401,1.211,.043],[.273,.417,.371,.006,1.294,.367,.004,.962,.392,.276,1.253,.261,.446,1.211,.05],[.308,.424,.359,.006,1.293,.358,-.001,1.01,.262,.272,1.275,.26,.465,1.231,.063],[.323,.434,.354,.006,1.295,.378,-.001,1.044,.192,.266,1.29,.265,.465,1.264,.076],[.31,.46,.345,.006,1.295,.418,-.001,1.059,.173,.259,1.296,.276,.464,1.29,.086],[.295,.506,.34,.006,1.284,.461,-.001,1.057,.187,.251,1.29,.297,.472,1.301,.095],[.294,.555,.344,.006,1.257,.495,-.001,1.042,.219,.247,1.271,.319,.493,1.302,.103],[.305,.587,.349,.006,1.216,.531,-.001,1.02,.258,.248,1.245,.341,.518,1.299,.111],[.309,.593,.347,.006,1.16,.574,-.001,.996,.295,.25,1.22,.366,.537,1.298,.119],[.301,.585,.344,.006,1.085,.611,-.001,.965,.32,.246,1.198,.388,.542,1.302,.132],[.292,.582,.353,.006,.984,.61,.003,.923,.326,.233,1.17,.385,.538,1.306,.148],[.297,.59,.372,.006,.875,.552,.016,.88,.314,.214,1.123,.343,.535,1.29,.158]],grip:[[-.0174,.1304,-.2708],[-.0087,.1267,-.2901],[-5e-4,.1208,-.319],[.0023,.1151,-.346],[.0021,.1111,-.3631],[.0019,.108,-.3725],[.0015,.1048,-.3786],[.0019,.1021,-.3822],[.0032,.0999,-.3867],[.0038,.0974,-.396],[.0033,.0951,-.408],[.0029,.0935,-.4203],[.0036,.0923,-.433],[.0048,.0909,-.4469],[.0052,.0895,-.4629],[.0048,.088,-.4809],[.004,.0859,-.4997],[.0036,.0839,-.5187],[.0037,.082,-.5375],[.0043,.0804,-.5551],[.0053,.0789,-.5705],[.0062,.0772,-.5835],[.0067,.0755,-.5953],[.007,.0744,-.606],[.007,.0738,-.6149],[.0072,.0734,-.6211],[.0072,.0729,-.6245],[.0068,.0719,-.6264],[.0064,.0704,-.6275],[.0063,.0691,-.6269],[.0066,.0685,-.6244],[.0072,.0687,-.6205],[.0074,.0691,-.6165],[.0072,.069,-.6128],[.0065,.068,-.6102],[.0052,.0653,-.6091],[.0038,.0608,-.61],[.0029,.0565,-.612],[.0022,.0551,-.6145],[.0019,.0568,-.6169],[.0021,.0597,-.6175],[.0011,.0629,-.6156],[-.0038,.0679,-.6138],[-.0125,.0744,-.6163],[-.0242,.0793,-.6244],[-.0387,.0812,-.6377],[-.0552,.08,-.6561],[-.0721,.0773,-.6794],[-.0887,.075,-.7077],[-.1054,.0724,-.7408],[-.1223,.0676,-.7756],[-.1396,.0602,-.8088],[-.1584,.0507,-.8395]]}},peek:{fps:24,first:0,R:{at:[[-.1354,.0824,.5317],[-.1327,.0688,.5445],[-.1287,.049,.5634],[-.1246,.0305,.5813],[-.1212,.018,.5935],[-.1193,.013,.5993],[-.1184,.0142,.6003],[-.1169,.0197,.597],[-.1136,.0268,.5908],[-.1088,.0324,.5836],[-.1044,.0345,.5767],[-.1013,.0339,.5716],[-.0988,.0317,.5695],[-.097,.0284,.57],[-.0959,.0236,.5726],[-.0952,.0178,.5769],[-.0941,.0123,.5824],[-.0924,.0088,.5881],[-.0899,.0084,.5935],[-.0875,.0112,.5976],[-.0862,.0162,.5988],[-.0864,.0217,.5981],[-.0875,.0256,.5983],[-.0888,.027,.6016],[-.0894,.0259,.6073],[-.0885,.0235,.6131],[-.0863,.0216,.6165],[-.0843,.0215,.6163],[-.0841,.0234,.6116],[-.0853,.0272,.6044],[-.0867,.0328,.5981],[-.0876,.0384,.5941],[-.088,.0428,.593],[-.0874,.045,.5942],[-.0864,.0447,.596],[-.0864,.0435,.5976],[-.0873,.0425,.5985],[-.0884,.0417,.599],[-.0896,.0409,.5994],[-.0904,.0402,.6004],[-.0906,.0397,.6015]],turn:[[-.0507,-.8339,-.5198,.1783],[-.0593,-.8297,-.5227,.1868],[-.0753,-.8223,-.5263,.203],[-.095,-.8143,-.5281,.2214],[-.1128,-.809,-.5264,.2358],[-.1262,-.8039,-.5246,.2502],[-.1381,-.7953,-.5263,.2672],[-.1487,-.7847,-.5361,.2735],[-.159,-.7752,-.5514,.264],[-.1679,-.7709,-.5623,.2477],[-.1742,-.7729,-.5635,.234],[-.1804,-.778,-.5574,.2269],[-.1852,-.7835,-.5496,.2229],[-.1878,-.79,-.5395,.2226],[-.1903,-.7996,-.5229,.2256],[-.1948,-.8122,-.5003,.2283],[-.2055,-.8235,-.4772,.2279],[-.2223,-.8303,-.4606,.2215],[-.2327,-.8337,-.4525,.2144],[-.221,-.8338,-.4573,.2165],[-.1857,-.8278,-.4771,.2293],[-.1447,-.8173,-.5007,.2456],[-.1138,-.8086,-.5176,.2555],[-.0947,-.8072,-.5219,.259],[-.0802,-.8143,-.5108,.2638],[-.0642,-.8264,-.4874,.2744],[-.0452,-.8382,-.4639,.2832],[-.0317,-.8488,-.446,.2821],[-.0301,-.86,-.4275,.277],[-.0347,-.8698,-.4026,.2832],[-.0356,-.8739,-.3771,.3047],[-.0214,-.8721,-.3646,.3256],[.0122,-.8641,-.3676,.3435],[.0589,-.8487,-.3769,.3662],[.1034,-.832,-.3837,.3872],[.1265,-.8204,-.3833,.405],[.128,-.8117,-.3781,.4263],[.1261,-.8009,-.37,.4536],[.1296,-.7903,-.3634,.476],[.1348,-.7854,-.3584,.4863],[.1377,-.7854,-.3547,.4882]],digits:[[.648,.751,.222,-.176,.391,.756,.06,.551,.753,.343,.552,.733,.389,.709,.637],[.683,.749,.193,-.187,.353,.728,.039,.518,.732,.347,.505,.725,.426,.674,.637],[.725,.741,.155,-.193,.31,.674,.017,.484,.69,.343,.453,.697,.464,.613,.623],[.752,.718,.128,-.184,.292,.611,.009,.471,.632,.324,.43,.642,.482,.546,.589],[.757,.687,.119,-.161,.31,.566,.018,.483,.58,.303,.444,.572,.475,.502,.541],[.744,.668,.123,-.116,.356,.564,.048,.513,.559,.287,.49,.515,.438,.503,.493],[.722,.668,.134,-.064,.417,.611,.087,.551,.578,.276,.548,.489,.38,.542,.455],[.701,.67,.149,-.034,.477,.685,.111,.586,.617,.269,.598,.492,.339,.589,.436],[.681,.662,.17,-.038,.521,.75,.109,.612,.651,.261,.63,.508,.334,.613,.437],[.658,.647,.196,-.062,.538,.783,.092,.626,.667,.249,.641,.52,.349,.604,.449],[.63,.627,.224,-.084,.539,.787,.075,.63,.668,.237,.64,.525,.362,.577,.466],[.603,.608,.25,-.096,.542,.789,.065,.634,.664,.231,.641,.531,.363,.561,.485],[.586,.594,.272,-.102,.562,.804,.064,.644,.665,.237,.651,.544,.353,.58,.507],[.583,.588,.291,-.111,.595,.828,.065,.655,.67,.249,.668,.563,.339,.625,.528],[.594,.587,.313,-.124,.629,.846,.062,.657,.671,.262,.687,.581,.326,.682,.547],[.609,.578,.343,-.139,.653,.847,.051,.645,.669,.272,.708,.598,.319,.748,.572],[.608,.541,.381,-.152,.668,.84,.035,.643,.682,.275,.74,.618,.321,.822,.611],[.58,.479,.421,-.166,.677,.836,.023,.675,.724,.274,.788,.645,.329,.89,.654],[.537,.415,.44,-.185,.666,.834,.019,.733,.779,.273,.847,.677,.34,.944,.692],[.5,.369,.423,-.207,.622,.821,.014,.791,.823,.273,.914,.707,.35,.996,.731],[.476,.334,.377,-.225,.551,.79,.004,.838,.841,.271,.979,.726,.353,1.045,.77],[.454,.301,.331,-.238,.472,.746,-.001,.866,.838,.271,1.02,.728,.354,1.068,.799],[.423,.274,.309,-.238,.402,.696,-.001,.87,.824,.275,1.023,.719,.352,1.053,.81],[.371,.26,.326,-.238,.341,.648,-.001,.842,.805,.28,.997,.717,.343,1.015,.805],[.293,.269,.383,-.237,.287,.606,-.001,.78,.782,.279,.956,.736,.324,.981,.796],[.222,.3,.453,-.206,.251,.584,.001,.688,.754,.272,.92,.775,.307,.967,.792],[.205,.343,.504,-.174,.24,.591,.001,.593,.733,.263,.892,.816,.307,.972,.793],[.254,.397,.534,-.147,.248,.624,.004,.527,.733,.258,.863,.839,.307,.98,.788],[.338,.469,.57,-.12,.263,.672,.014,.494,.75,.256,.82,.832,.307,.976,.768],[.408,.546,.623,-.096,.283,.725,.026,.484,.771,.252,.764,.803,.315,.957,.73],[.437,.604,.676,-.088,.306,.773,.038,.494,.791,.252,.71,.768,.325,.928,.681],[.439,.63,.705,-.103,.311,.797,.053,.515,.8,.274,.681,.743,.329,.903,.628],[.442,.628,.699,-.133,.28,.782,.08,.539,.791,.32,.682,.723,.328,.888,.577],[.463,.616,.663,-.159,.23,.736,.118,.562,.764,.373,.693,.696,.323,.88,.531],[.497,.61,.605,-.174,.212,.689,.147,.582,.731,.407,.7,.667,.318,.87,.497],[.521,.618,.538,-.186,.269,.665,.147,.604,.707,.407,.704,.657,.313,.851,.481],[.519,.634,.479,-.2,.377,.659,.123,.631,.702,.377,.709,.671,.308,.822,.482],[.502,.653,.436,-.211,.472,.651,.093,.649,.706,.34,.714,.694,.307,.794,.495],[.487,.671,.409,-.217,.524,.639,.07,.651,.709,.312,.714,.71,.307,.771,.513],[.486,.682,.389,-.22,.541,.631,.056,.644,.712,.299,.706,.719,.307,.753,.527],[.49,.685,.378,-.221,.544,.627,.051,.637,.714,.296,.697,.723,.307,.742,.535]],grip:[[-.0477,.081,.6453],[-.0395,.0678,.6549],[-.0272,.0487,.6687],[-.015,.0311,.6809],[-.0062,.0195,.6885],[-.0017,.0134,.6904],[0,.0101,.6865],[2e-4,.008,.6792],[6e-4,.0068,.6719],[.0022,.0069,.6667],[.0044,.008,.6633],[.0063,.0088,.6609],[.0073,.008,.6596],[.008,.0064,.6594],[.0089,.0048,.6606],[.0102,.0039,.6639],[.0122,.0039,.6688],[.0139,.0049,.6747],[.0158,.0084,.6814],[.0186,.0155,.6875],[.0214,.0256,.6918],[.0224,.0362,.6945],[.0208,.0447,.6988],[.0167,.051,.7066],[.01,.0566,.7168],[.0034,.0623,.7253],[0,.067,.7295],[-6e-4,.0698,.7288],[-5e-4,.0721,.7219],[-.0011,.0767,.7101],[-.0019,.0843,.6976],[-.0038,.0929,.6905],[-.0064,.1018,.6904],[-.0083,.1105,.6938],[-.009,.116,.6972],[-.0074,.1168,.697],[-.0034,.1151,.6925],[1e-4,.1148,.6866],[.0011,.1157,.6828],[6e-4,.1169,.6818],[2e-4,.118,.6822]]}}};var gr=(i=0,e=0,t=0)=>new D(i,e,t),sf=gr(0,1,0),_S=i=>{let e=Math.min(1,Math.max(0,i));return e*e*(3-2*e)},yS=i=>i.other||(i.other={at:i.at.map(([e,t,n])=>[-e,t,n]),grip:i.grip.map(([e,t,n])=>[-e,t,n]),turn:i.turn.map(([e,t,n,s])=>[e,-t,-n,s]),digits:i.digits}),gu=class{constructor(e,t,n,{from:s,till:r,rate:o=1,blend:a=.22,stay:l=!1}={}){let c=Um[e];this.first=c.first,this.fps=c.fps,this.data=c[t]||yS(c.R),this.stay=l,this.next=[],this.speed=0,this.frame=s,this.till=r,this.rate=o,this.blend=a,this.age=0,this.keys=n.map(u=>{let h=this.read("at",u.f,gr()),d=this.read("grip",u.f,gr()).sub(h).applyAxisAngle(sf,u.yaw||0);return{f:u.f,yaw:u.yaw||0,off:gr(u.to[0]-h.x-d.x,u.high||0,u.to[1]-h.z-d.z)}}),this.done=new Promise(u=>{this.finish=h=>{this.over=!0,u(h);for(let d of[this,...this.next])d.there&&d.there();this.there=null,this.next=[]}})}row(e,t){let n=this.data[e],s=Math.min(n.length-1,Math.max(0,t-this.first)),r=Math.min(n.length-2,Math.floor(s));return[n[r],n[r+1],s-r]}read(e,t,n){let[s,r,o]=this.row(e,t);return n.set(s[0]+(r[0]-s[0])*o,s[1]+(r[1]-s[1])*o,s[2]+(r[2]-s[2])*o)}now(){let e=this.frame,t=this.keys,n=0;for(;n<t.length-2&&e>t[n+1].f;)n+=1;let s=t[n],r=t[n+1]||s,o=s===r?0:_S((e-s.f)/(r.f-s.f)),a=s.yaw+(r.yaw-s.yaw)*o,l=this.read("at",e,gr()).add(s.off.clone().lerp(r.off,o)),c=this.read("grip",e,gr()).sub(this.read("at",e,gr())).applyAxisAngle(sf,a).add(l),[u,h,d]=this.row("turn",e),f=new Je(...u).slerp(new Je(...h),d).premultiply(new Je().setFromAxisAngle(sf,a)),[p,_,m]=this.row("digits",e),g=[0,1,2,3,4].map(x=>[0,1,2].map(S=>p[x*3+S]+(_[x*3+S]-p[x*3+S])*m));return{at:l,turn:f,digits:g,grip:c}}until(e){return Math.max(0,(e-this.frame)/this.fps/this.rate)}run(e,t=1){return new Promise(n=>{this.over?n():this.next.push({till:e,rate:t,there:n})})}step(e){this.age+=e;let t=Math.sign(this.till-this.frame)||1;if(this.speed+=(t*this.rate-this.speed)*(this.age<.03?1:1-Math.exp(-e*22)),this.frame+=e*this.fps*this.speed,(this.till-this.frame)*t>0)return!1;this.there&&(this.there(),this.there=null);let n=this.next.shift();return n?(this.till=n.till,this.rate=n.rate,this.there=n.there,!1):(this.frame=this.till,this.stay?(this.speed=0,!1):!0)}};function yu(i,e){let t=new bt({map:i.map,normalMap:i.normalMap,normalScale:i.normalScale.clone().multiplyScalar(e[0]>.2?.55:.8),roughnessMap:i.roughnessMap,roughness:1,metalness:0,envMapIntensity:1.7});return t.onBeforeCompile=n=>{n.uniforms.wrap={value:new D(...e)};let s=We.lights_physical_pars_fragment.replace("reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );",`vec3 softIrradiance = clamp( ( vec3( dot( geometryNormal, directLight.direction ) ) + wrap ) / ( 1. + wrap ), 0., 1. ) * directLight.color;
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
`+s))},t}var Dm=i=>Math.min(1,Math.max(0,i)),La=i=>{let e=Math.min(1,Math.max(0,i));return e*e*(3-2*e)},Li=(i,e)=>Math.sin(i*.61+e)*.5+Math.sin(i*1.13+e*2.3)*.3+Math.sin(i*2.17+e*4.1)*.2;function ws(i,e,t,n,s){let r=n*s,o=1/(1+r+.48*r*r+.235*r*r*r),a=i-t,l=(e+n*a)*s;return[t+(a+l)*o,(e-n*l)*o]}var Om=.22,Na=.7415,Ni={near:-.735,far:-.59,top:.806},pt=(i,e,t)=>new D(i,e,t),Pn=()=>new Je,Bm=(i,e)=>{let t=i.clone().normalize(),n=t.clone().cross(e).normalize(),s=n.clone().cross(t).normalize();return new Be().makeBasis(n,t,s)},_u=class{constructor(e,t,{home:n,lap:s=!1}={}){this.lap=s,this.root=e,this.bones={},this.bind={},e.updateMatrixWorld(!0),e.traverse(a=>{a.isBone&&(this.bones[a.name]=a),a.morphTargetInfluences&&(this.head=a)});for(let[a,l]of Object.entries(this.bones))this.bind[a]={q:l.getWorldQuaternion(Pn()),p:l.getWorldPosition(pt()),local:l.quaternion.clone()};let r=new ua(e);for(let a of t)r.clipAction(a).play();r.setTime(0),this.rest={};for(let[a,l]of Object.entries(this.bones))this.rest[a]=l.quaternion.clone();this.arms={};for(let a of["L","R"]){let l=f=>this.bind[f+a].p,c=f=>l(f+"c").clone().lerp(l(f+"b"),-.85),u=l("hand"),h=c("f2").add(c("f3")).multiplyScalar(.5).sub(u),d=c("f1").sub(u).cross(c("f4").sub(u)).normalize();d.z<0&&d.negate(),this.arms[a]={upper:l("upper").distanceTo(l("lower")),lower:l("lower").distanceTo(u),dUpper:l("lower").clone().sub(l("upper")).normalize(),dLower:u.clone().sub(l("lower")).normalize(),back:d,frame:Bm(h,d)}}this.grip=.105,this.floor=()=>Na,this.touch={L:null,R:null},this.firm={L:0,R:0};let o=(a,l,c,u,h,d)=>({at:pt(a,.806,l),aim:pt(c,.752,u),roll:h,tip:0,curl:d,thumb:8,spread:.25,pace:15,elbow:pt(Math.sign(a)*.3,.5,-.9)});this.home=n?n(o):{L:o(.215,-.55,.17,-.385,6,[20,23,27,32]),R:o(-.1,-.56,-.078,-.41,-5,[17,21,26,32])},this.desk=this.home,s&&(this.home=Object.fromEntries([["L",1],["R",-1]].map(([a,l])=>[a,{...this.copy(this.desk[a]),at:pt(l*.13,.63,-.83),aim:pt(l*.1,.5,-.78),roll:0,elbow:pt(l*.28,.72,-1.15)}]))),this.hands={L:this.copy(this.home.L),R:this.copy(this.home.R)},this.live={};for(let a of["L","R"])this.live[a]={...this.copy(this.home[a]),v:{at:pt(0,0,0),aim:pt(0,0,0),elbow:pt(0,0,0),roll:0,tip:0,thumb:0,spread:0,curl:[0,0,0,0]}};this.films={L:null,R:null},this.speed=0,this.reach=0,this.extra=0,this.lack=0,this.sway=0,this.body={bend:2.6,turn:.45,most:.14,back:0,wrist:46},this.drum=0,this.face={smile:0,frown:0,browUp:0},this.mood={smile:0,frown:0,browUp:0},this.talkUntil=0,this.lean=0,this.gesture={yaw:0,pitch:0,heave:0},this.shoulders=0,this.upright=!1,this.look=pt(0,1.2,.8),this.yaw=this.pitch=0,this.seed=Math.random()*20}copy(e){return{at:e.at.clone(),aim:e.aim.clone(),roll:e.roll,tip:e.tip,curl:[...e.curl],thumb:e.thumb,spread:e.spread,pace:e.pace,elbow:e.elbow.clone()}}hand(e,t,n,s=.03,r=Ct.io){let o=this.hands[e],a=this.copy(o),l={...this.copy(o),tip:0,...t};o.token={},o.pace=t.pace||15,o.fist=t.fist||0;let c=o.token;return Qt(n,u=>{o.token===c&&(o.at.lerpVectors(a.at,l.at,u),o.at.y+=Math.sin(u*Math.PI)*s,o.aim.lerpVectors(a.aim,l.aim,u),o.aim.y+=Math.sin(u*Math.PI)*s*.8,o.elbow.lerpVectors(a.elbow,l.elbow,u),o.roll=a.roll+(l.roll-a.roll)*u,o.tip=a.tip+(l.tip-a.tip)*u,o.thumb=a.thumb+(l.thumb-a.thumb)*u,o.spread=a.spread+(l.spread-a.spread)*u,o.curl=a.curl.map((h,d)=>h+(l.curl[d]-h)*u))},r).then(()=>o.token===c)}yawOfSeat(){return this.root.updateWorldMatrix(!0,!1),new $n().setFromQuaternion(this.root.getWorldQuaternion(Pn()),"YXZ").y}held(e,t=pt()){let n=this.rootPos(this.bones["hand"+e],pt()),s=this.live[e].aim.clone().sub(n).setY(0).normalize();return this.root.localToWorld(t.copy(n).addScaledVector(s,this.grip))}inHand(e,t){let n=this.held(e),s=this.root.localToWorld(this.rootPos(this.bones["hand"+e],pt())),r=n.clone().sub(s).setY(0).normalize(),o=t.clone().sub(n);return[o.x*r.x+o.z*r.z,o.x*r.z-o.z*r.x]}fromHand(e,[t,n]){let s=this.held(e),r=this.root.localToWorld(this.rootPos(this.bones["hand"+e],pt())),o=s.clone().sub(r).setY(0).normalize();return s.set(s.x+o.x*t+o.z*n,s.y,s.z+o.z*t-o.x*n)}async settle(e,t=.006,n=.3){let s=this.hands[e],r=s.token;for(let o=0;o<n&&s.token===r&&this.live[e].at.distanceTo(s.at)>t;o+=.03)await Ie(.03)}film(e,t,n,s){let r=this.hands[e],o=this.live[e],a=new gu(t,e,n,s),l=a.now(),c=this.palms[e].digits;return r.token={},a.token=r.token,a.offAt=o.at.clone().sub(pt(l.at.x,l.at.y+Na,l.at.z)),a.offTurn=(o.drawn||l.turn).clone().multiply(l.turn.clone().invert()),a.offDigits=l.digits.map((u,h)=>u.map((d,f)=>c[h].q[f]-d)),this.films[e]&&this.films[e].finish(!1),this.films[e]=a,a}project(e,t){let n=this.films[e],s=this.hands[e],r=this.live[e];if(!n)return r.taken=Math.max(0,(r.taken||0)-t/.3),!1;if(s.token!==n.token)return this.films[e]=null,n.finish(!1),!1;let o=n.step(t),a=n.now(),l=1-La(n.age/n.blend),c=r.at.clone(),u=r.aim.clone();this.clock=(this.clock||this.seed)+t*.5,r.at.set(a.at.x+Li(this.clock,5)*.0012,a.at.y+Na+Li(this.clock,8)*8e-4,a.at.z+Li(this.clock,2)*.0012).addScaledVector(n.offAt,l),r.turn=Pn().slerp(n.offTurn,l).multiply(a.turn),r.digits=a.digits.map((p,_)=>p.map((m,g)=>m+n.offDigits[_][g]*l)),r.taken=1;let h=pt(0,1,0).applyQuaternion(r.turn),d=pt(0,0,1).applyQuaternion(r.turn),f=d.multiplyScalar(h.z).addScaledVector(h,-d.z/(h.z||1));return r.aim.copy(r.at).addScaledVector(h,.14),r.roll=Rt.radToDeg(Math.atan2(f.x,f.y)),t>0&&(r.v.at.copy(r.at).sub(c).divideScalar(t),r.v.aim.copy(r.aim).sub(u).divideScalar(t),r.v.roll=0),r.curl=r.digits.slice(1).map(p=>Rt.clamp(Rt.radToDeg(p[1]+p[2])/1.75,0,70)),r.tip=s.tip=r.v.tip=0,s.at.copy(r.at),s.aim.copy(r.aim),s.roll=r.roll,s.curl=[...r.curl],o&&(this.films[e]=null,n.finish(!0)),!0}goHome(e,t=.5){let n=this.copy(this.home[e]),s=r=>(Math.random()-.5)*r;return n.at.x+=s(.03),n.at.z+=s(.024),n.aim.x+=s(.04),n.aim.z+=s(.02),n.roll+=s(8),n.curl=n.curl.map(r=>r+s(9)),this.lap?this.resting(e)?this.hand(e,n,.4,0):this.hand(e,this.edge(e),t*.8,.03,Ct.in).then(r=>r&&this.hand(e,n,.4,0,Ct.out)):this.hand(e,n,t,.045)}edge(e){let t=e==="L"?1:-1,n=this.desk[e];return{...this.copy(n),at:pt(t*.15,.89,-.785),aim:pt(t*.12,.85,-.65),roll:0}}resting(e){let t=this.live[e].at;return t.y<.83&&t.z<Ni.near}async ready(...e){this.lap&&await Promise.all(e.filter(t=>this.resting(t)).map(t=>this.hand(t,{...this.edge(t),pace:24},.3,0,Ct.in)))}ease(e,t){let n=0;for(let o of["L","R"]){let a=this.hands[o],l=this.live[o],c=l.v,u=a.pace,h=o==="L"?3:9;if(this.project(o,t)){this.squeeze(o,t);for(let d of["x","y","z"])[l.elbow[d],c.elbow[d]]=ws(l.elbow[d],c.elbow[d],a.elbow[d],u*.6,t);n=Math.max(n,c.at.length());continue}for(let[d,f,p]of[["at",u,.0016],["aim",u*.8,.003],["elbow",u*.6,.012]])for(let[_,m]of["x","y","z"].entries()){let g=a[d][m]+Li(e*1.3,h+_*5+this.seed)*p*(m==="y"&&d!=="elbow"?.3:1);[l[d][m],c[d][m]]=ws(l[d][m],c[d][m],g,f,t)}[l.roll,c.roll]=ws(l.roll,c.roll,a.roll+Li(e,h+2)*1.5,u*.8,t),[l.tip,c.tip]=ws(l.tip,c.tip,a.tip,u*.8,t),[l.thumb,c.thumb]=ws(l.thumb,c.thumb,a.thumb,u,t),[l.spread,c.spread]=ws(l.spread,c.spread,a.spread,u,t),l.fist=(l.fist||0)+((a.fist||0)-(l.fist||0))*(1-Math.exp(-t*40));for(let d=0;d<4;d+=1){let f=a.curl[d]+Li(e*.9,h*2+d*3+this.seed)*2.2;if(o==="L"&&this.drum>e){let p=(e*1.55-(3-d)*.13)%1;p>0&&p<.34&&(f-=Math.sin(p/.34*Math.PI)*15)}[l.curl[d],c.curl[d]]=ws(l.curl[d],c.curl[d],f,u*(1.25-d*.1),t)}this.squeeze(o,t),n=Math.max(n,c.at.length())}this.speed=n;let s=Math.max(this.live.L.at.z,this.live.R.at.z),r=1-Math.exp(-t*6);this.extra=Rt.clamp(this.extra+(this.upright?-1.2*t:this.lack>.003?this.lack*28*t:s<-.47?-1.2*t:-this.body.back*t),0,.42),this.lack=0,this.reach+=((this.upright?0:Rt.clamp((s+.52)*this.body.bend,0,.5))+this.extra-this.reach)*(1-Math.exp(-t*9)),this.sway+=(Rt.clamp((this.live.L.at.z-this.live.R.at.z)*this.body.turn,-this.body.most,this.body.most)-this.sway)*r}squeeze(e,t){let n=this.closing&&this.closing[e];this.firm[e]+=((n?1:0)-this.firm[e])*(1-Math.exp(-t*16)),this.firm[e]<.01&&!n&&(this.touch[e]=null)}leanTo(e,t=.5){let n=this.lean;return Qt(t,s=>{this.lean=n+(e-n)*s})}rootQuat(e,t){return e.getWorldQuaternion(t),t.premultiply(this.inv)}rootPos(e,t){return e.getWorldPosition(t),this.root.worldToLocal(t)}setQuat(e,t){e.quaternion.copy(this.rootQuat(e.parent,Pn()).invert().multiply(t)),e.updateWorldMatrix(!1,!0)}turn(e,t,n){let s=this.bones[e];if(!s||!n)return;let r=Pn().setFromAxisAngle(t,n).multiply(this.rootQuat(s,Pn()));this.setQuat(s,r)}arm(e){let t=this.live[e],n=this.arms[e],s=this.bones["upper"+e],r=this.bones["lower"+e],o=this.bones["hand"+e],a=this.rootPos(s,pt()),l=t.at.clone();l.y=Math.max(l.y,Na+.034,l.z<Ni.far?Ni.top+.034:0),l.z<Ni.near&&(l.y=Math.max(t.at.y,Ni.top+.034-(Ni.near-l.z)*6)),l.y+=t.rise||0;let c=n.upper+n.lower,u=e==="L"?1:-1,h=(k,H)=>{let X=k.clone().sub(a),V=X.length()-c*.99,j=Math.min(X.length(),c*.995);X.normalize();let $=a.clone().addScaledVector(X,j),ie=(n.upper**2+j**2-n.lower**2)/(2*n.upper*j),me=pt(0,-.6,-.8);me.addScaledVector(X,-me.dot(X)).normalize();let Y=me.clone().cross(X).multiplyScalar(u).normalize();Y.x*u<0&&Y.negate();let oe=a.clone().addScaledVector(X,n.upper*ie).addScaledVector(me.multiplyScalar(Math.cos(H)).addScaledVector(Y,Math.sin(H)),n.upper*Math.sqrt(Math.max(0,1-ie*ie)));return{T:$,E:oe,need:V}},d=({T:k,E:H})=>{if(k.z<=Ni.near)return .02;let X=Dm((-.665-k.z)/Math.min(-.001,H.z-k.z)),V=Dm((H.z+.64)/.14);return k.y+(H.y-k.y)*X-Ni.top-.046+V*V*(3-2*V)*(Ni.top-Na)},f=Om,p=d(h(l,Om));for(;p<0&&f<1.7;){let k=d(h(l,f+.15));if(k>=0){f+=.15*p/(p-k);break}f+=.15,p=k}[t.wing,t.wingV]=t.wing===void 0?[f,0]:ws(t.wing,t.wingV,f,f>t.wing?12:7,this.dt);let{T:_,E:m,need:g}=h(l,t.wing);this.lack=Math.max(this.lack,g);let x=Rt.degToRad(t.roll),S=Rt.degToRad(t.tip),M=Pn().setFromRotationMatrix(Bm(t.aim.clone().sub(_),pt(Math.sin(x),Math.cos(x)*Math.cos(S),-Math.cos(x)*Math.sin(S))));t.taken>0&&t.turn&&M.slerp(t.turn,La(t.taken)),t.drawn=M.clone();for(let k=0;k<2;k+=1){let H=_.clone().sub(m).normalize(),X=pt(0,1,0).applyQuaternion(M),V=H.angleTo(X),j=this.body.wrist*Math.PI/180,$=j*.7,ie=j-$;if(V<=$)break;let me=V-$,Y=Pn().setFromAxisAngle(X.clone().cross(H).normalize(),me-ie*(1-Math.exp(-me/ie))),oe=_.clone().addScaledVector(X,.13);M.premultiply(Y),{T:_,E:m}=h(oe.addScaledVector(X.applyQuaternion(Y),-.13),t.wing)}let E=(k,H,X,V,j)=>{let $=this.rootQuat(k.parent,Pn()).multiply(Pn().copy(this.bindParent(H)).invert()).multiply(this.bind[H].q),ie=X.clone().applyQuaternion($.clone().multiply(this.bind[H].q.clone().invert())),me=Pn().setFromUnitVectors(ie,j.clone().sub(V).normalize()).multiply($);return this.setQuat(k,me),me};E(s,"upper"+e,n.dUpper,a,m);let b=E(r,"lower"+e,n.dLower,m,_),y=M.clone().multiply(Pn().setFromRotationMatrix(n.frame).invert()),v=_.clone().sub(m).normalize(),I=k=>k.addScaledVector(v,-k.dot(v)).normalize(),A=I(n.back.clone().applyQuaternion(b.clone().multiply(this.bind["lower"+e].q.clone().invert()))),P=I(n.back.clone().applyQuaternion(y)),B=Math.atan2(v.dot(A.clone().cross(P)),A.dot(P));if(b=Pn().setFromAxisAngle(v,B*.55).multiply(b),this.setQuat(r,b),this.setQuat(o,y.multiply(this.bind["hand"+e].q)),!this.palms)return;this.carrying&&this.carrying.side===e&&this.carrying();let L=this.palms[e],N=this.touch[e];L.group.position.copy(_),L.group.quaternion.copy(M),L.group.updateWorldMatrix(!0,!0),L.update({curl:t.curl,thumb:t.thumb,spread:t.spread,fist:t.fist,film:t.taken>0?{q:t.digits,w:La(t.taken)}:null},L.ground=_.z<Ni.near?()=>-9:this.floor,N,this.firm[e],this.root.localToWorld(m.clone()).sub(this.root.localToWorld(_.clone())));let F=L.group.position.y-_.y;t.rise=Rt.clamp((t.rise||0)+(F>4e-4?F*.8:-.0012),0,.04)}giveHands(e,t){this.palms={L:e,R:t},this.root.add(e.group,t.group)}hold(e,t){this.touch[e]=t,this.closing={...this.closing,[e]:!0}}letGo(e){this.closing={...this.closing,[e]:!1}}bindParent(e){let t=this.bones[e].parent;return this.bind[t.name]?this.bind[t.name].q:Pn()}blink(e){let t=(e+this.seed)%9.7,n=0;for(let s of[1.3,4.9,5.25,8.4]){let r=t-s;r>0&&r<.24&&(n=Math.max(n,r<.08?La(r/.08):1-La((r-.08)/.16)))}return n}update(e,t){this.inv=this.root.getWorldQuaternion(Pn()).invert();for(let[c,u]of Object.entries(this.bones))u.quaternion.copy(/^(hips|spine|chest|head|clav|root|rig)/.test(c)?this.rest[c]:this.bind[c].local);this.root.updateMatrixWorld(!0),this.dt=t,this.ease(e,t);let n=this.lean+this.reach,s=pt(1,0,0),r=pt(0,1,0),o=pt(0,0,1),a=Math.sin(e*1.45+this.seed);this.turn("spine",s,a*.006+Li(e*.5,1+this.seed)*.006+n*.5),this.turn("chest",s,-a*.009+n*.5+this.gesture.heave*.03),this.turn("chest",r,-this.sway),this.turn("clavL",o,a*.012+this.shoulders*.16),this.turn("clavR",o,-a*.012-this.shoulders*.16);let l=this.bones.head;if(l){let c=this.look.clone().sub(this.rootPos(l,pt())),u=1-Math.exp(-t*5);this.yaw+=(Rt.clamp(Math.atan2(c.x,c.z),-.8,.8)*.85-this.yaw)*u,this.pitch+=(Rt.clamp(-Math.atan2(c.y-.1,Math.hypot(c.x,c.z)),-.3,.52)*.8-n-this.pitch)*u,this.turn("chest",r,this.yaw*.12),this.turn("head",r,this.yaw*.88+this.sway*.8+this.gesture.yaw+Li(e,3+this.seed)*.018),this.turn("head",pt(Math.cos(this.yaw),0,-Math.sin(this.yaw)),this.pitch+this.gesture.pitch+Li(e,7+this.seed)*.014),this.turn("head",o,Li(e*.8,11+this.seed)*.02)}if(this.arm("L"),this.arm("R"),this.keep&&this.keep(),this.head){let c=1-Math.exp(-t*4),u=this.head.morphTargetInfluences,h=this.head.morphTargetDictionary||{};for(let d of Object.keys(this.face))this.face[d]+=(this.mood[d]-this.face[d])*c,h[d]!==void 0&&(u[h[d]]=this.face[d]);h.talk!==void 0&&(u[h.talk]=e<this.talkUntil?.35+.65*Math.abs(Math.sin(e*13)*Math.sin(e*7.3+1)):u[h.talk]*.7),u[h.blink===void 0?0:h.blink]=Math.max(this.blink(e),Rt.clamp((this.pitch+n-.12)*1.1,0,.42))}}};var Kt=(i=0,e=0,t=0)=>new D(i,e,t),xS=["t","f1","f2","f3","f4"],vS=Kt(.62,0,-.78).normalize(),bS=[-86,0,24,54,88].map(i=>i*Math.PI/180),rf=(i,e)=>{let t=i.clone().normalize(),n=e.clone().addScaledVector(t,-e.dot(t)).normalize();return new Be().makeBasis(n,t,n.clone().cross(t))},_r=Rt.clamp,Fm=i=>{let e=_r(i,0,1);return e*e*(3-2*e)},Ts=Math.PI/180,bo=[[4,46,-4,62,0,48],...[1,2,3,4].map(()=>[-7,7,-10,78,4,96])].map(i=>i.map(e=>e*Ts)),MS=[0,.05,-.02,-.12,-.22],SS=i=>[_r(i*.75*Ts,bo[1][2],bo[1][3]),_r(i*(.82+.0062*Math.max(0,i))*Ts,bo[1][4],bo[1][5])],xu=class{constructor(e,t,n){let{joints:s,thick:r,thumb:o}=e.data;this.group=new qt,this.root=e.copy(),t==="L"&&(this.root.scale.x=-1),this.group.add(this.root),this.mirror=t==="L"?-1:1,this.bones={},this.root.traverse(l=>{l.isBone&&(this.bones[l.name]=l),l.isMesh&&(this.mesh=l,l.material=l.material.clone(),l.material.color.setRGB(...n))}),this.root.updateMatrixWorld(!0),this.rest={};for(let[l,c]of Object.entries(this.bones)){let u=c.quaternion.clone();for(let h=c.parent;h&&h!==this.root;h=h.parent)u.premultiply(h.quaternion);this.rest[l]=u}let a=s.map(l=>Kt(...l));this.digits=xS.map((l,c)=>{let u=1+4*c,h=[a[u],a[u+1],a[u+2],a[u+3]],d=[0,1,2].map(m=>h[m+1].clone().sub(h[m])),f=h[3].clone().sub(h[0]).normalize(),p=c?Kt(MS[c],0,-1).normalize():Kt(...o).lerp(vS,.3).normalize(),_=f.clone().cross(p).normalize();return{name:l,i:c,at:h[0],l:d.map(m=>m.length()),palm:p,tilt:Math.atan2(f.x,f.y),inverse:d.map(m=>rf(m,_).invert()),r:Math.min(.0085,Math.max(.0055,r[u+3]/2)),q:[0,0,0],d:Kt(),p:Kt(),pts:[Kt(),Kt(),Kt()],turn:[0,0,0]}}),this.foreInverse=rf(Kt(0,-1,0),Kt(1,0,0)).invert(),this.wrist=r[0],this.palmSpots=[0,1,2,5,9,13,17].map(l=>({at:Kt(...s[l]),r:r[l]/2+.002})),this.palmSpots.push({at:Kt(...s[0]).lerp(Kt(...s[17]),.4),r:r[17]/2+.006}),this.tmp=Kt(),this.bones.fore.scale.set(.8,.6,.8)}wear(e){this.worn=e,this.bones.fore.scale.set(.88,.6,.88),this.root.add(e)}aim(e,t,n,s){let r=new Je().setFromRotationMatrix(rf(n,s).multiply(t)).multiply(this.rest[e]),o=this.bones[e];o.userData.abs=r;let a=o.parent.userData.abs||this.rest[o.parent.name]||new Je;o.quaternion.copy(a.clone().invert().multiply(r))}bendTo(e,[t,n,s]){e.i?(e.d.set(Math.sin(t),Math.cos(t),0),e.turn[0]=n,e.turn[1]=n+s,e.turn[2]=n+s*1.55):(e.d.set(-Math.sin(t)*Math.cos(n),Math.cos(t)*Math.cos(n),-Math.sin(n)),e.turn[0]=0,e.turn[1]=s*.6,e.turn[2]=s*1.5),e.p.copy(e.palm).addScaledVector(e.d,-e.palm.dot(e.d)).normalize();for(let r=0;r<3;r+=1)e.pts[r].copy(r?e.pts[r-1]:e.at).addScaledVector(e.d,Math.cos(e.turn[r])*e.l[r]).addScaledVector(e.p,Math.sin(e.turn[r])*e.l[r]);return e.pts[2]}room(e,t,n){this.bendTo(e,t);let s=1;for(let r=0;r<3;r+=1){let o=this.tmp.copy(e.pts[r]).applyMatrix4(this.root.matrixWorld);s=Math.min(s,o.y-n(o.x,o.z)-e.r-(r<2?.0015:0))}return s}lay(e,t,n,s=0){let r=this.room(e,t,n),o=bo[e.i],a=r<0?1:(1-Fm((r-.022)/.02))*(1-s);if(a<=0)return t;let l=s>.5?Math.max(o[2],t[1]-14*Ts):o[2],c=Math.min(o[3],t[1]+(e.i?38:45)*Ts);r<0?c=t[1]:l=t[1];let u=p=>this.room(e,[t[0],p,t[2]],n),h=r<0?u(l):r,d=r<0?r:u(c);if(d>0)l=c;else for(let p=0;p<5&&h>4e-4;p+=1){let _=l+(c-l)*_r(h/(h-d),.05,.95),m=u(_);m>0?(l=_,h=m):(c=_,d=m)}let f=[t[0],t[1]+(l-t[1])*a,t[2]];for(let p=0;p<6&&s<=.5&&this.room(e,f,n)<-8e-4;p+=1)f[2]=Math.max(o[4],f[2]*.75);return f}touch(e,t,n){let s=bo[e.i],r=[...t],o=[e.i?.02:.008,.005,.005],a=.004;for(let l=0;l<9;l+=1){let c=this.bendTo(e,r).clone().sub(n),u=[0,1,2].map(p=>{let _=[...r];return _[p]+=a,this.bendTo(e,_).clone().sub(n).sub(c).divideScalar(a)}),h=new Ke,d=Kt(),f=[];for(let p=0;p<3;p+=1){for(let _=0;_<3;_+=1)f.push(u[p].dot(u[_])+(p===_?o[p]**2+2e-6:0));d.setComponent(p,-(u[p].dot(c)+o[p]**2*(r[p]-t[p])))}d.applyMatrix3(h.set(...f).invert());for(let p=0;p<3;p+=1)r[p]=_r(r[p]+_r(d.getComponent(p),-.5,.5),s[2*p]+(p?0:e.i?e.tilt:0),s[2*p+1]+(p?0:e.i?e.tilt:0))}return e.miss=this.bendTo(e,r).distanceTo(n),r}update(e,t,n,s,r){this.group.updateMatrixWorld(!0);let o=0;for(let _ of this.palmSpots){let m=this.tmp.copy(_.at).applyMatrix4(this.root.matrixWorld);o=Math.max(o,t(m.x,m.z)+_.r-m.y)}o>0&&(this.group.position.y+=o,this.group.updateMatrixWorld(!0));let a=_=>{let[m,g]=SS(e.curl[_-1]);return[this.digits[_].tilt*(.25+.75*e.spread),m,g]},l=(e.fist||0)*(1-(e.film?e.film.w:0));if(l>0){let _=0;for(let m=1;m<5;m+=1)_=Math.max(_,-this.room(this.digits[m],a(m),t));_>0&&(this.group.position.y+=(_+5e-4)*l,this.group.updateMatrixWorld(!0))}let c=this.root.matrixWorld,u=c.clone().invert(),h=Kt(0,1,0).transformDirection(c).setY(0).normalize(),d=Kt(1,0,0).transformDirection(c).setY(0).normalize(),f=(_,m)=>{let g=t(_,m);for(let x of n.columns)Math.hypot(_-n.at.x-x.x,m-n.at.z-x.z)<x.r&&(g=Math.max(g,n.at.y+x.h));return g};this.digits.forEach((_,m)=>{let g=e.thumb,x=m?a(m):[(24+e.spread*14-Math.max(0,g)*.3)*Ts,(16+g*.75)*Ts,(12+Math.max(0,g)*.4)*Ts],S=e.film;S&&(x=x.map((y,v)=>y+(S.q[m][v]-y)*S.w));let M=this.lay(_,x,s>.3&&n&&n.columns?f:t,Math.max(l,S?S.w:0)),E=null;if(s>.001&&n)if(n.tips)E=n.tips(m,h,d,_.r);else{let y=this.bendTo(_,x).clone().applyMatrix4(c),v=9;for(let I=-2;I<=2;I+=1){let A=bS[m]+I*(m?.07:.3),P=h.clone().multiplyScalar(Math.cos(A)).addScaledVector(d,Math.sin(A)),B=.012,L=.004;for(let k of n.columns){let H=k.x*P.x+k.z*P.z,X=Math.abs(k.x*P.z-k.z*P.x),V=k.r+_.r;if(X<V){let j=H+Math.sqrt(V*V-X*X);j>B&&(B=j,L=k.h)}}let N=Kt(n.at.x+P.x*B,n.at.y+_r(L*.55,_.r,.022),n.at.z+P.z*B),F=N.distanceTo(y);F<v&&(v=F,E=N)}}if(_.miss=0,E){let y=this.touch(_,x,E.applyMatrix4(u)),v=s*(1-Fm((_.miss-.012)/.02));x=M.map((I,A)=>I+(y[A]-I)*v),this.room(_,x,t)<0&&(x=this.lay(_,x,t))}else x=M;_.q=x,this.bendTo(_,x);let b=_.d.clone().cross(_.p).normalize();_.turn.forEach((y,v)=>this.aim(_.name+"abc"[v],_.inverse[v],_.d.clone().multiplyScalar(Math.cos(y)).addScaledVector(_.p,Math.sin(y)),b))});let p=0;for(let _ of this.digits)p=Math.max(p,-this.room(_,_.q,t));if(p>0&&(this.group.position.y+=Math.min(p,.03),this.group.updateMatrixWorld(!0)),r){let _=r.clone().normalize().transformDirection(u);this.aim("fore",this.foreInverse,_,Kt(1,0,0)),this.worn&&this.worn.quaternion.setFromUnitVectors(Kt(0,-1,0),_)}}};var Ui=7,vu={grandma:["#77757a","#bdbcc0"],student:["#0b0908","#2a201b"],marek:["#231a14","#6f5a48"],red:["#4a2312","#98532c"],young:["#060607","#25201f"],vegas:["#100a0a","#3d2723"]},wS=[0,1,2],Mo=null;function TS(){if(Mo)return Mo;let i=1024,e=512,t=i/4,n=document.createElement("canvas");n.width=i,n.height=e;let s=n.getContext("2d");s.fillStyle="rgb(110,0,0)",s.fillRect(0,0,i,e);let r=5,o=()=>(r=r*16807%2147483647,r/2147483647);for(let[a,l,c,u]of[[0,9,15,2.6],[1,7,10,2.4],[2,6,2,2.2],[3,12,4,3.4]]){s.save(),s.beginPath(),s.rect(a*t,0,t,e),s.clip();for(let h=0;h<l;h+=1){let d=.09+.82*((h+.5+(o()-.5)*.7)/l),f=40+150*o(),p=.5+.5*Math.sqrt(o()),_=(o()-.5)*50,m=o()*.14,g=o()*6.28;for(let x=0;x<c;x+=1){let S=(o()-.5)*(.95/l)*t,M=e*(a===3?.55+.45*o():p*(.8+.2*o())),E=e*(a===3?0:m+.06*o()),b=Math.round(Math.min(255,Math.max(0,f+90*(o()-.5)))),y=a===3?14+10*o():4,v=o()*6.28,I=a===3?10:24,A=null;for(let P=E;P<=M;P+=I){let B=P/e,L=P/M,N=[a*t+d*t+S*(1-.75*L*L)+_*B*B+Math.sin((a===3?v:g)+B*(a===3?26:5))*y,P];A&&(s.strokeStyle=`rgb(${b},255,0)`,s.lineWidth=u*Math.max(.35,1-Math.max(0,L-.6)*1.6),s.lineCap="round",s.beginPath(),s.moveTo(...A),s.lineTo(...N),s.stroke()),A=N}}}s.restore()}return Mo=new Xs(n),Mo.flipY=!1,Mo.anisotropy=8,Mo}function ES(i){let e=new bt({map:TS(),roughness:.75,metalness:0,side:on,alphaTest:.42,envMapIntensity:1.2});return e.alphaToCoverage=!0,e.userData.keep=!0,e.onBeforeCompile=t=>{t.uniforms.rootTint={value:new Te(vu[i][0])},t.uniforms.endTint={value:new Te(vu[i][1])},t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
attribute vec3 strand; attribute vec3 kind; varying vec3 vStrand; varying vec3 vKind;`).replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
 vStrand = normalMatrix * strand; vKind = kind;`),t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
uniform vec3 rootTint, endTint; varying vec3 vStrand; varying vec3 vKind; vec3 hairs = vec3( .45 );`).replace("#include <map_fragment>",`hairs = texture2D( map, vMapUv ).rgb;
        float along = vKind.x, one = vKind.y, top = vKind.z, far_ = max( 0., log2( max( length( dFdx( vMapUv * vec2( 1024., 512. ) ) ), length( dFdy( vMapUv * vec2( 1024., 512. ) ) ) ) + .001 ) );
        diffuseColor.rgb = mix( rootTint, endTint, clamp( .25 + .35 * along + .75 * ( hairs.r - .45 ) + .14 * ( one - .5 ), 0., 1. ) ) * mix( .72, 1., smoothstep( 0., .35, along ) ) * mix( .72, 1.04, top );
        diffuseColor.a = hairs.g * ( 1. + .1 * far_ );`).replace("#include <normal_fragment_begin>",`#include <normal_fragment_begin>
 normal = normalize( vNormal ); nonPerturbedNormal = normal;`).replace("#include <lights_physical_pars_fragment>",We.lights_physical_pars_fragment.replace("vec3 irradiance = dotNL * directLight.color;","vec3 irradiance = saturate( ( dot( geometryNormal, directLight.direction ) + .35 ) / 1.35 ) * directLight.color;").replace("vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );",`vec3 T_ = normalize( vStrand ), H_ = normalize( directLight.direction + geometryViewDir );
          float a_ = dot( normalize( T_ + geometryNormal * ( .10 + .04 * ( vKind.y - .5 ) + .16 * ( hairs.r - .45 ) ) ), H_ ), b_ = dot( normalize( T_ - geometryNormal * ( .16 - .04 * ( vKind.y - .5 ) - .2 * ( hairs.r - .45 ) ) ), H_ );
          float open_ = smoothstep( -.1, .5, dotNL ) * mix( .25, 1., vKind.z ) * smoothstep( .0, .35, vKind.x ) * ( .6 + .8 * hairs.r );
          vec3 specularBRDF = open_ * ( vec3( .022 ) * pow( max( 0., 1. - a_ * a_ ), 60. ) + material.diffuseColor * .75 * pow( max( 0., 1. - b_ * b_ ), 14. ) );`).replace("reflectedLight.directSpecular += irradiance *","reflectedLight.directSpecular += directLight.color *"))},e.customProgramCacheKey=()=>"hair",e}function km(i,e,t,n){let s=new DataView(t),[r,o,a,l,c]=[0,4,8,12,16].map(b=>s.getUint32(b,!0)),u=20;for(let[b,y]of[[i,r],[e,o]]){let v=new Set;for(let A=0;A<y;A+=1)v.add(s.getUint32(u,!0)),u+=4;let I=b.geometry=b.geometry.clone();y&&I.setIndex([...I.index.array].filter((A,P)=>!v.has(Math.floor(P/3))))}if(!l)return null;let h=e.geometry.attributes,d=new Float32Array(a*3),f=new Float32Array(a*3),p=new Uint16Array(a*4),_=new Float32Array(a*4),m=new Te,g=e.skeleton.bones.findIndex(b=>b.name==="head");for(let b=0;b<a;b+=1){let y=s.getUint32(u,!0);for(let I=0;I<3;I+=1)d[b*3+I]=h.position.getComponent(y,I)+s.getInt16(u+4+I*2,!0)/1e5;m.setRGB(...[10,11,12].map(I=>s.getUint8(u+I)/255),Bt).toArray(f,b*3);for(let I=0;I<4;I+=1)p[b*4+I]=h.skinIndex.getComponent(y,I),_[b*4+I]=h.skinWeight.getComponent(y,I);let v=s.getUint8(u+13)/255;if(v){for(let A=0;A<3;A+=1)_[b*4+A]*=1-v;p[b*4+3]=g,_[b*4+3]=v;let I=_[b*4]+_[b*4+1]+_[b*4+2];for(let A=0;A<3&&I;A+=1)_[b*4+A]*=(1-v)/I}u+=14}let x=new At,S=[];for(let b=0;b<l;b+=1)S.push(s.getUint16(u,!0)),u+=2;for(let[b,y,v]of[["position",d,3],["color",f,3],["skinIndex",p,4],["skinWeight",_,4]])x.setAttribute(b,new at(y,v));x.setIndex(S),x.computeVertexNormals();let M=(b,y,v)=>Object.assign(n({map:null,normalMap:null,normalScale:new ve(1,1),roughnessMap:null},b),{vertexColors:!0,side:on,roughness:y,customProgramCacheKey:()=>v});x.addGroup(0,l-c,0),x.addGroup(l-c,c,1);let E=new Gs(x,[M([.07,.06,.06],.9,"lining"),M([.3,.22,.18],.6,"neck")]);return E.name="lining",E.receiveShadow=!0,E.position.copy(e.position),E.quaternion.copy(e.quaternion),E.scale.copy(e.scale),e.parent.add(E),E.bind(e.skeleton,e.bindMatrix),E}function zm(i,e,t){let n=new DataView(e),s=n.getUint32(0,!0),r=n.getUint32(4,!0),o=i.geometry=i.geometry.clone(),a=o.attributes.position.clone(),l=o.attributes.normal,c=new Float32Array(s),u=new D,h=new D;if(s!==a.count)return;for(let v=0;v<s;v+=1){c[v]=n.getUint8(8+v)/255;let I=n.getInt8(8+s+v)/1e4;I&&a.setXYZ(v,...u.fromBufferAttribute(a,v).addScaledVector(h.fromBufferAttribute(l,v),I).toArray())}o.attributes.position=a,o.setAttribute("cover",new at(c,1));let d=i.material,f=d.onBeforeCompile;d.onBeforeCompile=v=>{f(v),v.uniforms.cushion={value:new Te(vu[t][0]).lerp(new Te(vu[t][1]),.3).multiplyScalar(.85)},v.vertexShader=v.vertexShader.replace("#include <common>",`#include <common>
attribute float cover; varying float vCover;`).replace("#include <begin_vertex>",`#include <begin_vertex>
 vCover = cover;`),v.fragmentShader=v.fragmentShader.replace("#include <common>",`#include <common>
uniform vec3 cushion; varying float vCover;`).replace("#include <color_fragment>",`#include <color_fragment>
 diffuseColor.rgb = mix( diffuseColor.rgb, cushion, smoothstep( .35, .9, vCover ) );`)},d.customProgramCacheKey=()=>"dressed";let p=new Float32Array(r*Ui*6),_=new Float32Array(p.length),m=new Float32Array(p.length),g=new Float32Array(p.length),x=new Float32Array(r*Ui*4),S=new Uint32Array(r*(Ui-1)*6),M=8+s*2,E=0;for(let v=0;v<r;v+=1){let I=[],A=[],P=[],B=M;M+=Ui*12;let L=n.getUint8(M)/1e4,N=n.getUint8(M+1)/255,F=n.getUint8(M+2);M+=4;for(let X=0;X<Ui;X+=1){let V=B+X*12,j=$=>n.getInt8(V+$)/127;I.push([0,2,4].map($=>n.getInt16(V+$,!0)/1e5)),A.push([6,7,8].map(j)),P.push([9,10,11].map(j))}let k=t==="student"?3:wS[F],H=N*97%1<.5;for(let X=0;X<Ui;X+=1){let V=X/(Ui-1),j=I[Math.max(0,X-1)],$=I[Math.min(Ui-1,X+1)],ie=L*.5*(1-.25*V*V);for(let me of[-1,1]){let Y=(v*Ui+X)*2+(me>0?1:0);for(let oe=0;oe<3;oe+=1)p[Y*3+oe]=I[X][oe]+P[X][oe]*ie*me-A[X][oe]*6e-4,_[Y*3+oe]=A[X][oe]+P[X][oe]*.18*me,m[Y*3+oe]=$[oe]-j[oe];g[Y*3]=V,g[Y*3+1]=N,g[Y*3+2]=[.1,.75,1][F],x[Y*2]=(k+(me>0!==H?.98:.02))/4,x[Y*2+1]=V}if(X){let me=(v*Ui+X)*2;S.set([me-2,me-1,me,me-1,me+1,me],E),E+=6}}}let b=new At;b.setAttribute("position",new at(p,3)),b.setAttribute("normal",new at(_,3)),b.setAttribute("strand",new at(m,3)),b.setAttribute("kind",new at(g,3)),b.setAttribute("uv",new at(x,2)),b.setIndex(new at(S,1));let y=new vt(b,ES(t));y.name="hair",y.receiveShadow=!0,i.skeleton.bones.find(v=>v.name==="head").add(y)}var Ua=[["p1","grandma",-1.375,.53,2.18],["p2","student",-1.44,-.57,.96],["p3","marek",-.37,-1,.16],["p4","red",1.44,-.57,-.96],["p5","young",1.375,.53,-2.18],["dealer","vegas",.33,-.905,-.1]],Hm=.045,of={vegas:[1.1,.8,1.235,.09],red:[1.17,.84,1.15,-.06],grandma:[1.13,.87,1.12,-.06],young:[1.06,.92,1.12,-.03]},AS={grandma:["h_old",[1,.96,.93],[1196074,.8,!1]],student:["h_dark",[1,1,1],[11895599,.85,!0,1.08,1.12]],marek:["h_man",[1,.95,.92],[2829366,.95,!0]],red:["h_lady",[1,.97,.96],[1907224,.5,!1]],young:["h_man",[1.06,.98,.92],[9348024,.9,!1]],vegas:["h_lady",[1,.93,.86],[5973104,.42,!1,.98]]},Vm=["h_man","h_lady","h_old","h_dark"];function RS(i){let e=i.geometry=i.geometry.clone(),t=i.skeleton.bones.findIndex(l=>l.name==="head"),n=e.attributes.skinIndex,s=e.attributes.skinWeight,r=[...e.index.array],o=[],a=l=>{let c=0;for(let u=0;u<4;u+=1)n.getComponent(l,u)===t&&(c+=s.getComponent(l,u));return c>.12};for(let l=0;l<r.length;l+=3)!a(r[l])&&!a(r[l+1])&&!a(r[l+2])&&o.push(r[l],r[l+1],r[l+2]);e.setIndex(o)}function CS(i,e,t,n=.13){let s=i.geometry,r=i.skeleton.bones.map(u=>u.name),o=s.attributes.skinIndex=s.attributes.skinIndex.clone(),a=s.attributes.skinWeight,l=s.attributes.position=s.attributes.position.clone(),c=new D;for(let u of["L","R"]){let h=i.skeleton.boneInverses[r.indexOf("hand"+u)],d=h.clone().invert(),f=[],p=new RegExp("^hand"+u+"$"),_=r.indexOf("lower"+u),m=c.setFromMatrixPosition(i.skeleton.boneInverses[r.indexOf("lower"+u)].clone().invert()).applyMatrix4(h).clone().normalize();for(let E=0;E<l.count;E+=1){let b=0;for(let A=0;A<4;A+=1)(p.test(r[o.getComponent(E,A)])||o.getComponent(E,A)===_)&&(b+=a.getComponent(E,A));let y=c.fromBufferAttribute(l,E).applyMatrix4(h).clone(),v=y.dot(m),I=y.lengthSq()-v*v<t*t;if(b>.5&&I&&v>0&&v<.06)for(let A=0;A<4;A+=1)p.test(r[o.getComponent(E,A)])&&o.setComponent(E,A,_);b>.5&&I&&v>-.03&&v<n&&f.push([E,y.addScaledVector(m,-v),v])}let g=new Rn;for(let[,E,b]of f)b>.034&&b<.055&&g.expandByPoint(E);let x=g.getCenter(new D);x.addScaledVector(m,-x.dot(m));let S=g.getSize(new D),M=Math.min(1,2*e/Math.max(S.x,S.z));for(let[E,b,y]of f){let v=Math.min(1,Math.max(0,1-y/n)),I=v*v*(3-2*v);b.addScaledVector(x,-I).multiplyScalar(1-(1-M)*I);let A=e*1.05+Math.max(0,y-.042)*1.2;y<.07&&b.length()>A&&b.setLength(A),b.addScaledVector(m,y).applyMatrix4(d),l.setXYZ(E,b.x,b.y,b.z)}}}function IS(i,e){let t=i.geometry,n=i.skeleton.bones.map(_=>_.name),s=Object.keys(t.attributes),r=s.map(_=>t.attributes[_].itemSize),o=t.index.array,a=s.map(()=>[]),l=new D,c=t.attributes.skinIndex,u=t.attributes.skinWeight,h=new Float32Array(c.count).fill(1),d=[];for(let _=0;_<c.count;_+=1){s.forEach((m,g)=>{for(let x=0;x<r[g];x+=1)a[g].push(t.attributes[m].getComponent(_,x))});for(let m of["L","R"]){let g=0,x=0;for(let S=0;S<4;S+=1){let M=n[c.getComponent(_,S)],E=u.getComponent(_,S);new RegExp("^(lower|hand|thumb.|f..)"+m+"$").test(M)&&(g+=E),new RegExp("^(thumb.|f..)"+m+"$").test(M)&&(x+=E)}g>.5&&(h[_]=e-l.fromBufferAttribute(t.attributes.position,_).applyMatrix4(i.skeleton.boneInverses[n.indexOf("hand"+m)]).y),x>.2&&(h[_]=Math.min(h[_],-.004))}}let f=new Map,p=(_,m)=>{let g=_<m?_*1e6+m:m*1e6+_;if(f.has(g))return f.get(g);let x=h[_]/(h[_]-h[m]),S=a[0].length/r[0];return s.forEach((M,E)=>{for(let b=0;b<r[E];b+=1){let y=a[E][_*r[E]+b];a[E].push(/^skin/.test(M)?y:y+(a[E][m*r[E]+b]-y)*x)}}),f.set(g,S),S};for(let _=0;_<o.length;_+=3){let m=[o[_],o[_+1],o[_+2]],g=[];m.forEach((x,S)=>{let M=m[(S+1)%3];h[x]>0&&g.push(x),h[x]>0!=h[M]>0&&g.push(h[x]>0?p(x,M):p(M,x))});for(let x=2;x<g.length;x+=1)d.push(g[0],g[x-1],g[x])}i.geometry=new At,s.forEach((_,m)=>i.geometry.setAttribute(_,new at(_==="skinIndex"?new Uint16Array(a[m]):new Float32Array(a[m]),r[m]))),i.geometry.setIndex(d)}function PS([i,e,t,n=1,s=1]){let r=new fs([[.024,-.058],[.0305,-.06],[.0318,-.056],[.0308,-.03],[.0298,-.012],[.0288,-.0085],[.0265,-.009],[.0255,-.016]].map(([l,c])=>new ve(l,c)),60),o=r.attributes.position;if(t)for(let l=0;l<o.count;l+=1){let c=Math.round(l/8),u=1+(c%2?.014:-.014);o.setX(l,o.getX(l)*u),o.setZ(l,o.getZ(l)*u)}r.computeVertexNormals();let a=new vt(r,new bt({color:i,roughness:e}));return a.castShadow=a.receiveShadow=!0,a.scale.set(1.07*n,s,1.02*n),a}function LS(i){let e=new fs([[.0195,-.036],[.021,-.0365],[.0218,-.035],[.0221,-.025],[.0218,-.015],[.021,-.0135],[.0195,-.014]].map(([n,s])=>new ve(n,s)),60),t=new vt(e,new bt({color:i,roughness:.42}));return t.castShadow=t.receiveShadow=!0,t.scale.set(1.17,1,1.15),t}function NS(i,e){let t=of[e],n=new qt;if(n.add(i),!t)return i.position.y+=Hm,n;let[s,,r,o=0]=t,a=i.getObjectByName("head"),l=new D;return i.updateMatrixWorld(!0),a.getWorldPosition(l),i.scale.multiplyScalar(s),i.position.set(0,r+(e==="vegas"?0:Hm)-l.y*s,l.z-l.z*s+o),n}var US=i=>{let e={L:i(.138,-.53,.066,-.395,8,[16,18,22,28]),R:i(-.15,-.555,-.085,-.415,-8,[24,27,32,38])};return e.L.elbow.set(.2,.45,-.95),e.R.elbow.set(-.21,.45,-.95),e};function Gm(i,e,t){let n={},s=(r,o,a,l,c,u)=>{let h=u?"marek":o.name,d=u?go(o.scene):NS(o.scene,o.name),f=new qt,p=[];d.traverse(S=>{S.isMesh&&p.push(S)}),!u&&o.mend&&km(p.find(S=>S.morphTargetInfluences),p.find(S=>!S.morphTargetInfluences),o.mend,yu),p.forEach(S=>{let M=!!S.morphTargetInfluences;if(M||CS(S,h==="vegas"?.0215:.0255,h==="vegas"?.05:.08),M||IS(S,-.022),u){M?S.visible=!1:RS(S);return}S.castShadow=S.receiveShadow=!0;for(let E of[S.material.map,S.material.normalMap])E&&(E.anisotropy=8);S.material=yu(S.material,M?[.3,.22,.18]:[.07,.06,.06]),M&&o.hair&&zm(S,o.hair,h)});let _=new _u(d,o.animations,r==="dealer"?{home:US}:{lap:!0});!u&&of[o.name]&&_.bones.head.scale.setScalar(of[o.name][1]);let[m,g,x]=AS[h];_.giveHands(...["L","R"].map(S=>{let M=new xu(t[m],S,g);return M.mesh.castShadow=M.mesh.receiveShadow=!0,M.mesh.material=Object.assign(yu(M.mesh.material,[.3,.22,.18]),{roughness:.55}),M.mesh.material.color.setRGB(...g),M.wear(h==="vegas"?LS(x[0]):PS(x)),M})),f.rotation.y=c,f.position.set(a+Math.sin(c),0,l+Math.cos(c)),f.add(d),i.add(f),f.updateMatrixWorld(!0),_.chin=h==="marek"||h==="red"?-.075:-.113,n[r]=_,d.traverse(S=>{S.isSkinnedMesh&&S.name!=="hand_mesh"&&(S.boundingSphere=new bn(S.worldToLocal(new D(a+Math.sin(c)*.2,.95,l+Math.cos(c)*.2)),.85/S.getWorldScale(new D).x))})};s("you",e.marek,0,1,Math.PI,!0);for(let[r,o,a,l,c]of Ua)s(r,{...e[o],name:o},a,l,c);return n.dealer.lean=.03,Object.assign(n.dealer.body,{bend:.7,turn:1.3,most:.42,back:.5}),n.dealer.mood={smile:.25,frown:0,browUp:0},n}function Wm(i,e,t){i.forEach((n,s)=>{let r=Math.floor(e/1.3+s*.37);if(n.beat===r)return;n.beat=r;let o=a=>{let l=Math.sin((r*7+s*13+a)*12.9898)*43758.5;return l-Math.floor(l)};if(o(1)<.55){let a=o(2)<.5?"L":"R",l=a==="L"?1:-1;n.hand(a,{at:new D(l*(.05+o(3)*.16),.8,-.38-o(4)*.14),aim:new D(l*o(3)*.1,.768,-.2-o(4)*.14),curl:[30,34,38,44],thumb:20},.6,.06).then(()=>n.goHome(a,.6))}n.look.copy(n.root.worldToLocal(o(5)<.5?t.position.clone():new D((o(6)-.5)*1.6,.8,(o(7)-.5)*.6))),n.mood={smile:o(8)<.3?1:0,frown:o(8)>.8?.8:0,browUp:o(9)*.5}})}var bu=class{constructor(e,t){this.panel=e,this.setLevel=t,this.levels=["Eko","HD"],this.results=[],this.round=-1,this.wait=0,this.next()}next(){this.round+=1,this.frames=[],this.cpu=0,this.time=0,this.round<this.levels.length&&this.setLevel(this.round)}frame(e,t,n){if(!(this.round>=this.levels.length)){if(this.time+=e,this.time>2500&&(this.frames.push(e),this.cpu+=t),this.time>10500){let s=[...this.frames].sort((o,a)=>o-a),r=s.reduce((o,a)=>o+a,0)/s.length;if(this.results.push(`${this.levels[this.round]}: ${Math.round(1e3/r)} kl./s, najwolniej ${Math.round(1e3/s[Math.floor(s.length*.98)])}, ruch ${(this.cpu/s.length).toFixed(1)} ms`),this.next(),this.round>=this.levels.length){this.setLevel(0),this.show(n,"Gotowe. Zr\xF3b zrzut ekranu.");return}}(this.wait+=e)>500&&(this.wait=0,this.show(n,`Mierz\u0119: ${this.levels[this.round]}\u2026 ${Math.round(1e3/e)} kl./s`))}}show(e,t){this.panel.replaceChildren(...[t,...this.results,`Tr\xF3jk\u0105ty: ${Math.round(e.triangles/1e3)} tys., ekran ${innerWidth}\xD7${innerHeight} \xD7 ${(devicePixelRatio||1).toFixed(1)}`].map(n=>{let s=document.createElement("p");return s.textContent=n,s}))}};var wu={hello:{emoji:"\u{1F44B}",pl:"Cze\u015B\u0107",en:"Hello",human:!0},nice_hand:{emoji:"\u{1F44D}",pl:"Niez\u0142e rozdanie!",en:"Nice hand!",human:!0},well_played:{emoji:"\u{1F44F}",pl:"Dobrze zagrane!",en:"Well played!",human:!0},thinking:{emoji:"\u{1F914}",pl:"My\u015Bl\u0119...",en:"Thinking...",human:!0},haha:{emoji:"\u{1F604}",pl:"Haha",en:"Haha",human:!0},wow:{emoji:"\u{1F62E}",pl:"Wow!",en:"Wow!",human:!0},bad_beat:{emoji:"\u{1F622}",pl:"Pechowe rozdanie",en:"Bad beat",human:!0},nice_bluff:{emoji:"\u{1F60E}",pl:"Niez\u0142y blef!",en:"Nice bluff!",human:!0},good_luck:{emoji:"\u{1F91D}",pl:"Powodzenia",en:"Good luck",human:!0},thanks:{emoji:"\u2764\uFE0F",pl:"Dzi\u0119ki",en:"Thanks",human:!0},cheers:{emoji:"\u{1F942}",pl:"Na zdrowie!",en:"Cheers!",human:!0},gg:{emoji:"\u{1F3C6}",pl:"GG!",en:"GG!",human:!0},hurry_up:{emoji:"\u23F3",pl:"Prosz\u0119, szybciej!",en:"Please, hurry up!",human:!0},you_are_bluffing:{emoji:"\u{1F9D0}",pl:"Blefujesz!",en:"You are bluffing!",human:!1},i_was_bluffing:{emoji:"\u{1F60F}",pl:"To by\u0142 blef!",en:"I was bluffing!",human:!1},lucky:{emoji:"\u{1F340}",pl:"Ale szcz\u0119\u015Bcie!",en:"Lucky!",human:!1},congrats:{emoji:"\u{1F389}",pl:"Gratulacje!",en:"Congrats!",human:!1},not_this_time:{emoji:"\u{1F60C}",pl:"Tym razem nie.",en:"Not this time.",human:!1},all_in_oh_no:{emoji:"\u{1F61E}",pl:"O nie...",en:"Oh no...",human:!1},all_in_that_hurts:{emoji:"\u{1F623}",pl:"To boli.",en:"That hurts.",human:!1},all_in_no_way:{emoji:"\u{1F620}",pl:"Nie ma mowy...",en:"No way...",human:!1},all_in_come_on:{emoji:"\u{1F624}",pl:"No we\u017A!",en:"Come on!",human:!1}},qm=["p1","p2","p3","p4","p5"],yr=new Set(qm),DS=["all_in_oh_no","all_in_that_hurts","all_in_no_way","all_in_come_on"],Xm=8,OS=80,Mu=class{constructor(){this._who=null,this._left=0,this._running=!1,this._lastBeat=null}start(e){this._who=e||null,this._left=20,this._running=!!this._who,this._lastBeat=null}stop(){this._running=!1,this._who=null,this._left=0,this._lastBeat=null}tick(e){if(!this._running)return null;let t=Number.isFinite(e)&&e>0?e:0;this._left=Math.max(0,this._left-t);let n=this._left,s=Math.max(0,Math.min(1,n/20)),r=n<=5,o=Math.ceil(n),a=!1;r&&o>=1&&o<=5&&o!==this._lastBeat&&(this._lastBeat=o,a=!0);let l=n<=0,c=this._who;return l&&(this._running=!1),{who:c,left:n,ratio:s,warn:r,beat:a,expired:l}}};function Ym(i){return i?.canCheck?{type:"CHECK"}:{type:"FOLD"}}var Su=class{constructor({random:e=Math.random}={}){this._rand=typeof e=="function"?e:Math.random,this._time=0,this._lastUnpromptedAt=-Xm,this._lastGlobalKey=null,this._lastKeyByBot=new Map,this._reactedThisHand=new Set,this._handHasUnprompted=!1,this._allInBots=new Set,this._showdownBest=null,this._lastWinners=[],this._turnWho=null,this._pot=0}tick(e){Number.isFinite(e)&&e>0&&(this._time+=e)}_roll(){let e=Number(this._rand());return Number.isFinite(e)?Math.max(0,Math.min(.999999,e)):0}_delay(e=.4,t=2.5){return Math.round((e+this._roll()*(t-e))*100)/100}_pick(e){return!e||e.length===0?null:e[Math.floor(this._roll()*e.length)]}_eligibleBots(e=null){return qm.filter(t=>t!==e&&!this._reactedThisHand.has(t))}_pickKeyForBot(e,t,n=!0){let s=this._lastKeyByBot.get(e),r=t.filter(o=>o!==s&&(!n||o!==this._lastGlobalKey));return this._pick(r)}_canUnprompted(){return!this._handHasUnprompted&&this._time-this._lastUnpromptedAt>=Xm}_emitUnprompted(e,t){if(!e||!yr.has(e)||this._reactedThisHand.has(e))return[];let n=this._pickKeyForBot(e,t,!0);return n?(this._reactedThisHand.add(e),this._lastKeyByBot.set(e,n),this._lastGlobalKey=n,this._lastUnpromptedAt=this._time,this._handHasUnprompted=!0,[{who:e,key:n,delay:this._delay()}]):[]}on(e){if(!e||typeof e!="object")return[];switch(e.type){case"hand":return this._reactedThisHand.clear(),this._handHasUnprompted=!1,this._allInBots.clear(),this._showdownBest=null,this._turnWho=null,this._pot=0,[];case"blind":return this._pot=Number(e.pot??this._pot),[];case"turn":return this._turnWho=e.who||null,[];case"action":{if(this._turnWho=null,this._pot=Number(e.pot??this._pot),e.allIn&&(yr.has(e.who)&&this._allInBots.add(e.who),this._canUnprompted()&&this._roll()<.7)){let t=this._eligibleBots(e.who),n=this._pick(t);if(n)return this._emitUnprompted(n,["wow","you_are_bluffing"])}return[]}case"showdown":return this._showdownBest=e.best||null,[];case"award":{let t=Array.isArray(e.winners)?e.winners:[];this._lastWinners=t.slice();let n=Object.values(e.amounts||{}).reduce((p,_)=>p+Number(_||0),0),s=Math.max(this._pot,n);if(this._pot=0,!this._canUnprompted())return[];let r=new Set(t),o=new Set(Array.from(this._allInBots).filter(p=>!r.has(p)&&Number(e.stacks?.[p]??0)===0)),a=Array.from(o).filter(p=>!this._reactedThisHand.has(p));if(a.length>0&&this._roll()<.9){let p=this._pick(a);return this._emitUnprompted(p,DS)}let l=s>=OS,c=l?.9:.6;if(this._roll()>=c)return[];let u=t.filter(p=>yr.has(p)&&!this._reactedThisHand.has(p)),h=this._eligibleBots().filter(p=>!r.has(p)&&!o.has(p));if(u.length>0&&(h.length===0||this._roll()<.45)){let p=this._pick(u),_=l?["thanks","haha","gg"]:["thanks","haha","not_this_time"];return this._showdownBest?.[p]?.name==="HIGH_CARD"&&_.push("i_was_bluffing"),this._emitUnprompted(p,_)}let d=this._pick(h);if(!d)return[];let f=l?this._showdownBest?["nice_hand","well_played","bad_beat","congrats"]:["nice_hand","well_played","congrats"]:["nice_hand","well_played","congrats","lucky"];return this._emitUnprompted(d,f)}case"end":return this._turnWho=null,[];default:return[]}}heard(e,t){if(!e||yr.has(e)||!wu[t])return[];let n=(u,h,d,f,p)=>{if(!h||!yr.has(h)||this._reactedThisHand.has(h))return!1;let _=this._pickKeyForBot(h,d,!1);return _?(this._reactedThisHand.add(h),this._lastKeyByBot.set(h,_),u.push({who:h,key:_,delay:this._delay(f,p)}),!0):!1},s=[];if(t==="nice_hand"||t==="well_played"){let u=this._pick(this._lastWinners.filter(h=>yr.has(h)&&!this._reactedThisHand.has(h)));return u&&this._roll()<.85&&n(s,u,["thanks"],.4,1.8),s}if(t==="hurry_up")return yr.has(this._turnWho)&&this._roll()<.85&&n(s,this._turnWho,["thinking"],.4,1.5),s;let o={hello:["hello"],cheers:["cheers"],good_luck:["thanks","good_luck"],gg:["gg"],haha:["haha"]}[t];if(!o)return[];let a=this._roll(),l=a<.12?0:a<.78?1:2;if(l===0)return[];let c=this._eligibleBots(e);for(let u=0;u<l&&c.length>0;u+=1){let h=Math.floor(this._roll()*c.length),d=c.splice(h,1)[0];n(s,d,o,u===0?.4:1.1,u===0?1.4:2.5)}return s}};var $m={p1:"Halina",p2:"Leon",p3:"Marek",p4:"Ruta",p5:"Kai"},Es=["p1","p2","p3","p4","p5"],D2=["you",...Es],Zm={pl:{you:"Ty",pot:"Pula",min:"Min",halfPot:"1/2 puli",fullPot:"Pula",allIn:"All in",nextHand:"Nast\u0119pne rozdanie",handNo:i=>`Rozdanie #${i}`,dealt:"Rozdano karty",yourTurn:"Tw\xF3j ruch",thinking:i=>`${i} my\u015Bli\u2026`,rebuy:i=>`${i}: dokupiono do 500`,blind:(i,e)=>`${i}: blind ${e}`,winSingle:(i,e,t)=>`${i==="you"?"Wygrywasz":`${i} wygrywa`} ${e}${t?`: ${t}`:""}`,splitPot:(i,e)=>`Podzia\u0142 puli: ${i}${e?` (${e})`:""}`,sidePot:(i,e,t)=>`${e>1?`Boczna ${i}`:"Pula boczna"}: ${t}`,peekAria:i=>`Twoje karty: ${i}`,amountAria:"Kwota zak\u0142adu",hudAria:"Interfejs gry",reactionsAria:"Reakcje",timedOut:i=>`Czas min\u0105\u0142: ${i}`,hands:{HIGH_CARD:"wysoka karta",PAIR:"para",TWO_PAIR:"dwie pary",TRIPS:"tr\xF3jka",STRAIGHT:"strit",FLUSH:"kolor",FULL_HOUSE:"ful",QUADS:"kareta",STRAIGHT_FLUSH:"poker",ROYAL_FLUSH:"poker kr\xF3lewski"}},en:{you:"You",pot:"Pot",min:"Min",halfPot:"1/2 pot",fullPot:"Pot",allIn:"All in",nextHand:"Next hand",handNo:i=>`Hand #${i}`,dealt:"Cards dealt",yourTurn:"Your turn",thinking:i=>`${i} thinking\u2026`,rebuy:i=>`${i}: rebuy to 500`,blind:(i,e)=>`${i}: blind ${e}`,winSingle:(i,e,t)=>`${i==="you"?"You win":`${i} wins`} ${e}${t?`: ${t}`:""}`,splitPot:(i,e)=>`Split pot: ${i}${e?` (${e})`:""}`,sidePot:(i,e,t)=>`${e>1?`Side ${i}`:"Side pot"}: ${t}`,peekAria:i=>`Your cards: ${i}`,amountAria:"Bet amount",hudAria:"Game HUD",reactionsAria:"Reactions",timedOut:i=>`Time is up: ${i}`,hands:{HIGH_CARD:"high card",PAIR:"pair",TWO_PAIR:"two pair",TRIPS:"three of a kind",STRAIGHT:"straight",FLUSH:"flush",FULL_HOUSE:"full house",QUADS:"four of a kind",STRAIGHT_FLUSH:"straight flush",ROYAL_FLUSH:"royal flush"}}},BS={S:"\u2660",H:"\u2665",D:"\u2666",C:"\u2663"},FS=new Set(["H","D"]);function Se(i,e,t){let n=document.createElement(i);return e&&(n.className=e),t!==void 0&&(n.textContent=t),n}function af(i,e,t){return Math.max(e,Math.min(t,Math.round(i)))}function Tu(){return{you:0,p1:0,p2:0,p3:0,p4:0,p5:0}}function kS(){return{you:500,p1:500,p2:500,p3:500,p4:500,p5:500}}function zS(i){let e=i.slice(0,-1);return e==="T"?"10":e}function HS(i){let e=i.slice(-1),t=Se("span",FS.has(e)?"duel-card is-red":"duel-card");t.dataset.card=i;let n=Se("span","duel-card__rank",zS(i)),s=Se("span","duel-card__suit",BS[e]||e);return t.append(n,s),t}function Jm(i,{lang:e,onAct:t,onNext:n,onPeek:s,onReact:r}={}){let o=e==="en"?Zm.en:Zm.pl,a=e==="en"?"en":"pl",l=Se("div","duel-hud hud6");l.setAttribute("aria-label",o.hudAria);let c=Se("div","hud6-plates"),u=new Map;for(let z of Es){let J=Se("div","duel-plate hud6-plate");J.dataset.seat=z,J.hidden=!0;let ye=Se("div","duel-plate__head"),Ze=Se("span","duel-plate__name",$m[z]||z),Le=Se("span","duel-dealer","D");Le.hidden=!0,ye.append(Ze,Le);let rt=Se("div","duel-plate__meta"),Zt=Se("strong","duel-plate__stack","500"),Wt=Se("span","duel-plate__bet hud6-plate__act");Wt.hidden=!0,rt.append(Zt,Wt);let fn=Se("span","hud6-clock-sec");fn.hidden=!0;let Xt=Se("div","hud6-clock-track");Xt.hidden=!0;let ss=Se("div","hud6-clock-fill");Xt.append(ss),J.append(ye,rt,fn,Xt);let Cs=Se("div","hud6-bubble hud6-bubble--opp");Cs.hidden=!0;let T=Se("span","hud6-bubble__emoji"),O=Se("span","hud6-bubble__text");Cs.append(T,O),c.append(J,Cs),u.set(z,{plate:J,dealer:Le,stack:Zt,action:Wt,clockSec:fn,clockTrack:Xt,clockFill:ss,bubble:Cs,bubbleEmoji:T,bubbleText:O,bubbleActive:!1,folded:!1,allIn:!1,lastAction:"",x:null,y:null,visible:!1})}let h=Se("div","duel-hud__top hud6__top"),d=Se("div","duel-hud__spacer"),f=Se("div","duel-pot"),p=Se("span","duel-pot__label",o.pot),_=Se("strong","duel-pot__value","0");f.append(p,_);let m=Se("div","duel-hud__spacer");h.append(d,f,m);let g=Se("div","duel-hud__bottom"),x=Se("div","duel-msg hud6-msg");x.setAttribute("aria-live","polite"),x.hidden=!0;let S=Se("span","hud6-msg__main"),M=Se("span","hud6-msg__sub");M.hidden=!0,x.append(S,M);let E=Se("div","duel-hud__grid"),b=Se("div","duel-self hud6-self"),y=Se("button","duel-cards");y.type="button",y.hidden=!0;let v=Se("div","hud6-self-wrap"),I=Se("div","duel-plate duel-plate--you hud6-plate--you"),A=Se("div","duel-plate__head"),P=Se("span","duel-plate__name",o.you),B=Se("span","duel-dealer","D");B.hidden=!0,A.append(P,B);let L=Se("div","duel-plate__meta"),N=Se("strong","duel-plate__stack","500"),F=Se("span","duel-plate__bet");F.hidden=!0,L.append(N,F);let k=Se("span","hud6-clock-sec");k.hidden=!0;let H=Se("div","hud6-clock-track");H.hidden=!0;let X=Se("div","hud6-clock-fill");H.append(X),I.append(A,L,k,H);let V=Se("div","hud6-bubble hud6-bubble--you");V.hidden=!0;let j=Se("span","hud6-bubble__emoji"),$=Se("span","hud6-bubble__text");V.append(j,$),v.append(I,V);let ie=Se("button","hud6-react-btn");ie.type="button",ie.setAttribute("aria-label",o.reactionsAria),ie.setAttribute("aria-expanded","false");let me=Se("span","hud6-react-btn__icon","\u{1F642}"),Y=Se("span","hud6-react-btn__cd");Y.hidden=!0,ie.append(me,Y);let oe=Se("div","hud6-react-panel");oe.hidden=!0,oe.setAttribute("role","group"),oe.setAttribute("aria-label",o.reactionsAria);for(let[z,J]of Object.entries(wu)){if(!J.human)continue;let ye=Se("button","hud6-react-item");ye.type="button",ye.dataset.reaction=z;let Ze=Se("span","hud6-react-item__emoji",J.emoji),Le=Se("span","hud6-react-item__text",J[a]);ye.append(Ze,Le),oe.append(ye)}b.append(y,v,ie,oe);let Ee=Se("div","duel-controls"),Ue=Se("div","duel-sizing"),xe=Se("div","duel-chips"),Xe=Se("button","duel-chip",o.min),St=Se("button","duel-chip",o.halfPot),De=Se("button","duel-chip",o.fullPot),st=Se("button","duel-chip",o.allIn);[Xe,St,De,st].forEach(z=>{z.type="button"}),xe.append(Xe,St,De,st);let _t=Se("div","duel-slider-wrap"),Fe=document.createElement("input");Fe.type="range",Fe.className="duel-slider",Fe.setAttribute("aria-label",o.amountAria),_t.append(Fe),Ue.append(xe,_t);let wt=Se("div","hud6-own-clock");wt.hidden=!0;let It=Se("div","hud6-own-clock__track"),gn=Se("div","hud6-own-clock__fill");It.append(gn);let yt=Se("span","hud6-own-clock__sec");wt.append(It,yt);let wn=Se("div","duel-actions"),Ut=Se("button","duel-btn duel-btn--fold","Fold"),Ht=Se("button","duel-btn duel-btn--call","Check"),jt=Se("button","duel-btn duel-btn--raise","Bet");[Ut,Ht,jt].forEach(z=>{z.type="button"}),wn.append(Ut,Ht,jt);let $t=Se("button","duel-btn duel-btn--next",o.nextHand);$t.type="button",$t.hidden=!0,Ee.append(Ue,wt,wn,$t),E.append(b,Ee),g.append(x,E),l.append(c,h,g),i.append(l);let C={busy:!1,yourTurn:!1,ended:!1,pot:0,bets:Tu(),stacks:kS(),legal:null,sliderAmount:0,sizing:!1,showdownHands:null};function Dt(z){return z==="you"?o.you:$m[z]||z}function mt(z){return o.hands[z]||z||""}function nt(z,J=""){let ye=z||"",Ze=J||"";S.textContent=ye,M.textContent=Ze,M.hidden=!Ze,x.hidden=!ye&&!Ze}function ue(z,J){let ye=z.lastAction||(C.bets[J]>0?String(C.bets[J]):"");ye?(z.action.textContent=ye,z.action.hidden=!1):(z.action.textContent="",z.action.hidden=!0)}function dt(){N.textContent=String(C.stacks.you??0),_.textContent=String(C.pot),C.bets.you>0?(F.textContent=String(C.bets.you),F.hidden=!1):F.hidden=!0;for(let z of Es){let J=u.get(z);J.stack.textContent=String(C.stacks[z]??0),ue(J,z)}}function ze(){let z=C.legal,J=z?.raiseKind==="RAISE"?"Raise":"Bet";z&&z.raiseKind?jt.textContent=C.sizing?`${J} ${C.sliderAmount}`:J:jt.textContent=J}function ke(){let z=C.yourTurn&&!C.ended&&!C.busy,J=C.legal;z||(C.sizing=!1),Ue.hidden=!z||!C.sizing,wn.hidden=!z,$t.hidden=!C.ended,$t.disabled=C.busy||!C.ended,Ut.disabled=!z||!J?.canFold,J?.call>0?(Ht.textContent=`Call ${J.call}`,Ht.disabled=!z):(Ht.textContent="Check",Ht.disabled=!z||!J?.canCheck);let ye=z&&!!J?.raiseKind&&J.minRaise!=null&&J.maxRaise!=null;ye?(Fe.min=String(J.minRaise),Fe.max=String(J.maxRaise),Fe.step="1",C.sliderAmount=af(C.sliderAmount||J.minRaise,J.minRaise,J.maxRaise),Fe.value=String(C.sliderAmount)):(Fe.min="0",Fe.max="0",Fe.value="0"),Fe.disabled=!ye,jt.disabled=!ye,[Xe,St,De,st].forEach(Ze=>{Ze.disabled=!ye}),ze()}function R(z){let J=C.legal;!J||J.minRaise==null||J.maxRaise==null||(C.sliderAmount=af(z,J.minRaise,J.maxRaise),Fe.value=String(C.sliderAmount),ze())}function w(z){I.classList.toggle("is-turn",z==="you");for(let J of Es){let ye=u.get(J),Ze=J===z;ye.plate.classList.toggle("is-turn",Ze),ye.plate.classList.toggle("is-thinking",Ze)}}function G(z){let J=new Set(Array.isArray(z)?z:[]);I.classList.toggle("is-winner",J.has("you"));for(let ye of Es)u.get(ye).plate.classList.toggle("is-winner",J.has(ye))}function re(){I.classList.remove("is-winner");for(let z of Es)u.get(z).plate.classList.remove("is-winner")}function ne(z){let J=Array.isArray(z?.winners)?z.winners:[];if(J.length===0)return"";let ye=mt(C.showdownHands?.[J[0]]?.name);if(J.length===1){let Le=J[0],rt=z.shares?.[Le]??z.amount??0;return o.winSingle(Le==="you"?"you":Dt(Le),rt,ye)}let Ze=J.map(Le=>`${Dt(Le)} ${z.shares?.[Le]??0}`).join(", ");return o.splitPot(Ze,ye)}function le(z){let J=Array.isArray(z?.winners)?z.winners:[];if(J.length===0)return"";let ye=mt(C.showdownHands?.[J[0]]?.name);if(J.length===1){let Le=J[0],rt=z.shares?.[Le]??z.amount??0;return`${Dt(Le)} ${rt}${ye?` (${ye})`:""}`}return`${J.map(Le=>`${Dt(Le)} ${z.shares?.[Le]??0}`).join(", ")}${ye?` (${ye})`:""}`}function he(z){let J=z.action;return J==="FOLD"?"Fold":z.allIn?"All in":J==="CHECK"?"Check":J==="CALL"?`Call ${z.amount}`:J==="BET"?`Bet ${z.amount}`:J==="RAISE"?`Raise ${z.bets?.[z.who]??z.amount}`:""}function Q(){typeof s=="function"&&s()}function ee(){C.busy||!C.ended||typeof n=="function"&&n()}function ce(){!C.yourTurn||C.busy||!C.legal?.canFold||typeof t=="function"&&t({type:"FOLD"})}function we(){!C.yourTurn||C.busy||!C.legal||(C.legal.call>0?typeof t=="function"&&t({type:"CALL"}):C.legal.canCheck&&typeof t=="function"&&t({type:"CHECK"}))}function U(){if(!(!C.yourTurn||C.busy||!C.legal?.raiseKind)){if(!C.sizing){C.sizing=!0,ke();return}typeof t=="function"&&t({type:C.legal.raiseKind,amount:C.sliderAmount})}}function Z(){R(Number(Fe.value))}function se(z){let J=C.legal;if(!J||!J.raiseKind)return 0;if(z==="min")return J.minRaise;if(z==="allIn")return J.maxRaise;let ye=(C.bets.you||0)+(J.call||0),Ze=C.pot+(J.call||0),Le=z==="half"?ye+Ze/2:ye+Ze;return af(Le,J.minRaise,J.maxRaise)}let ae=()=>R(se("min")),de=()=>R(se("half")),_e=()=>R(se("pot")),He=()=>R(se("allIn")),te={who:null,sec:-1,scale:-1,hue:-1,warn:!1},qe=new Map,Ae=!1,ge=0,Ge=null;function Ot(z){if(z==="you")return{plate:I,secEl:k,trackEl:H,fillEl:X};let J=u.get(z);return J?{plate:J.plate,secEl:J.clockSec,trackEl:J.clockTrack,fillEl:J.clockFill}:null}function Nn(z){let J=Ot(z);J&&(J.trackEl.hidden=!0,J.secEl.hidden=!0,J.plate.classList.remove("is-clock-warn"))}function To(z){if(!z.bubbleActive||!z.visible){z.bubble.hidden=!0;return}z.bubble.hidden=!1;let J=i.clientWidth||window.innerWidth||360,ye=i.clientHeight||window.innerHeight||800,Ze=z.bubble.offsetWidth||96,Le=z.bubble.offsetHeight||28,rt=z.plate.offsetHeight||42,Zt=8,Wt=Ze/2,fn=Math.max(Zt+Wt,Math.min(J-Zt-Wt,z.x)),Xt=z.y-rt/2-Le-8,ss;Xt>=Zt?(ss=Xt,z.bubble.classList.remove("is-below")):(ss=Math.min(ye-Le-Zt,z.y+rt/2+8),z.bubble.classList.add("is-below")),z.bubble.style.transform=`translate(${Math.round(fn-Wt)}px, ${Math.round(ss)}px)`}function is(){Ae&&(Ae=!1,oe.hidden=!0,ie.setAttribute("aria-expanded","false"))}function Pu(){let z=ge-Date.now();if(z<=0){Ge&&(clearInterval(Ge),Ge=null),ge=0,ie.disabled=!1,me.hidden=!1,Y.hidden=!0,Y.textContent="";return}let J=String(Math.ceil(z/1e3));Y.textContent!==J&&(Y.textContent=J)}function za(){ge=Date.now()+4*1e3,ie.disabled=!0,me.hidden=!0,Y.hidden=!1,Y.textContent=String(4),Ge&&clearInterval(Ge),Ge=setInterval(Pu,200)}function Eo(){ie.disabled||(Ae?is():(Ae=!0,oe.hidden=!1,ie.setAttribute("aria-expanded","true")))}function pi(z){let J=z.target.closest("[data-reaction]");if(!J)return;let ye=J.dataset.reaction;is(),za(),typeof r=="function"&&r(ye)}function vr(z){z.key==="Escape"&&Ae&&(is(),ie.focus())}function Ao(z){Ae&&!oe.contains(z.target)&&!ie.contains(z.target)&&is()}return y.addEventListener("click",Q),$t.addEventListener("click",ee),Ut.addEventListener("click",ce),Ht.addEventListener("click",we),jt.addEventListener("click",U),Fe.addEventListener("input",Z),Xe.addEventListener("click",ae),St.addEventListener("click",de),De.addEventListener("click",_e),st.addEventListener("click",He),ie.addEventListener("click",Eo),oe.addEventListener("click",pi),document.addEventListener("keydown",vr),document.addEventListener("pointerdown",Ao),dt(),ke(),{plate(z,J,ye,Ze){let Le=u.get(z);if(!Le)return;let rt=!!Ze&&Number.isFinite(J)&&Number.isFinite(ye),Zt=Le.visible!==rt;if(Zt&&(Le.visible=rt,Le.plate.hidden=!rt),!rt){Zt&&Le.bubbleActive&&(Le.bubble.hidden=!0);return}let Wt=Math.round(J),fn=Math.round(ye),Xt=Le.x!==Wt||Le.y!==fn;Xt&&(Le.x=Wt,Le.y=fn,Le.plate.style.transform=`translate(${Wt}px, ${fn}px) translate(-50%, -50%)`),Le.bubbleActive&&(Xt||Zt)&&To(Le)},handle(z){if(!(!z||typeof z!="object"))switch(z.type){case"rebuy":{C.stacks={...z.stacks},dt(),nt(o.rebuy(Dt(z.who)));break}case"hand":{C.ended=!1,C.yourTurn=!1,C.legal=null,C.showdownHands=null,C.pot=0,C.bets=Tu(),C.stacks={...z.stacks},B.hidden=z.button!=="you",I.classList.remove("is-folded");for(let J of Es){let ye=u.get(J);ye.dealer.hidden=z.button!==J,ye.folded=!1,ye.allIn=!1,ye.lastAction="",ye.plate.classList.remove("is-folded")}y.hidden=!0,y.replaceChildren(),re(),w(null),dt(),ke(),nt(o.handNo(z.handNo));break}case"blind":{C.bets={...z.bets},C.stacks={...z.stacks},C.pot=z.pot;let J=u.get(z.who);J&&(C.stacks[z.who]===0?(J.allIn=!0,J.lastAction="All in"):J.lastAction=String(z.amount)),dt(),nt(o.blind(Dt(z.who),z.amount));break}case"deal":{y.replaceChildren(...(z.you||[]).map(HS)),y.setAttribute("aria-label",o.peekAria((z.you||[]).join(" "))),y.hidden=!1,nt(o.dealt);break}case"turn":{C.yourTurn=z.who==="you",C.legal=C.yourTurn?z.legal:null,C.yourTurn&&C.legal?.minRaise!=null&&(C.sliderAmount=C.legal.minRaise),w(z.who),ke(),C.yourTurn&&nt(o.yourTurn);break}case"think":{w(z.who),nt(o.thinking(Dt(z.who)));break}case"action":{C.yourTurn=!1,C.legal=null,C.bets={...z.bets},C.stacks={...z.stacks},C.pot=z.pot,w(null);let J=he(z);if(z.who==="you")z.action==="FOLD"&&I.classList.add("is-folded");else{let ye=u.get(z.who);ye&&(ye.lastAction=J,z.action==="FOLD"&&(ye.folded=!0,ye.plate.classList.add("is-folded")),z.allIn&&(ye.allIn=!0))}dt(),ke(),nt(`${Dt(z.who)}: ${J}`);break}case"street":{C.bets=Tu(),C.pot=z.pot;for(let ye of Es){let Ze=u.get(ye);!Ze.folded&&!Ze.allIn&&(Ze.lastAction="")}dt();let J=z.street==="FLOP"?"Flop":z.street==="TURN"?"Turn":"River";nt(`${J}: ${(z.cards||[]).join(" ")}`);break}case"showdown":{C.showdownHands=z.best||null;break}case"refund":{C.stacks={...C.stacks,[z.who]:Number(C.stacks[z.who]??0)+Number(z.amount??0)},C.pot=Math.max(0,C.pot-Number(z.amount??0)),dt();break}case"award":{C.stacks={...z.stacks},C.bets=Tu(),C.pot=0,dt();let J=z.winners||[];G(J);let ye=Array.isArray(z.pots)?z.pots:[];if(ye.length>0){let Ze=ne(ye[0]),Le=ye.slice(1),rt=Le.map((Zt,Wt)=>o.sidePot(Wt+1,Le.length,le(Zt))).join(" \xB7 ");nt(Ze,rt)}else if(J.length>0){let Ze=mt(C.showdownHands?.[J[0]]?.name);if(J.length===1){let Le=J[0];nt(o.winSingle(Le==="you"?"you":Dt(Le),z.amounts?.[Le]??0,Ze))}else{let Le=J.map(rt=>`${Dt(rt)} ${z.amounts?.[rt]??0}`).join(", ");nt(o.splitPot(Le,Ze))}}break}case"end":{C.ended=!0,C.yourTurn=!1,C.legal=null,C.stacks={...z.stacks},w(null),dt(),ke();break}}},setBusy(z){C.busy=!!z,ke()},setClock(z){if(!z||!z.who){if(te.who===null)return;Nn(te.who),wt.hidden=!0,wt.classList.remove("is-warn"),te.who=null,te.sec=-1,te.scale=-1,te.hue=-1,te.warn=!1;return}let J=z.who,ye=Ot(J);if(!ye){te.who!==null&&this.setClock(null);return}let Ze=Math.max(0,Math.min(1,Number(z.ratio??0))),Le=Math.max(0,Math.ceil(Number(z.left??0))),rt=Math.round(Ze*240)/240,Zt=Math.round(Ze*120),Wt=!!z.warn,fn=J!==te.who;if(fn&&(te.who!==null&&Nn(te.who),ye.trackEl.hidden=!1,ye.secEl.hidden=!1,wt.hidden=J!=="you"),fn||Le!==te.sec){let Xt=String(Le);ye.secEl.textContent=Xt,J==="you"&&(yt.textContent=Xt)}if(fn||rt!==te.scale){let Xt=`scaleX(${rt})`;ye.fillEl.style.transform=Xt,J==="you"&&(gn.style.transform=Xt)}if(fn||Zt!==te.hue){let Xt=`hsl(${Zt}, 82%, 52%)`;ye.fillEl.style.backgroundColor=Xt,J==="you"&&(gn.style.backgroundColor=Xt)}(fn||Wt!==te.warn)&&(ye.plate.classList.toggle("is-clock-warn",Wt),J==="you"?wt.classList.toggle("is-warn",Wt):wt.classList.remove("is-warn")),te.who=J,te.sec=Le,te.scale=rt,te.hue=Zt,te.warn=Wt},showReaction(z,J){let ye=wu[J];if(!ye)return;let Ze=ye[a],Le=qe.get(z);if(Le&&clearTimeout(Le),z==="you"){j.textContent=ye.emoji,$.textContent=Ze,V.hidden=!1,qe.set("you",setTimeout(()=>{qe.delete("you"),V.hidden=!0},3.5*1e3));return}let rt=u.get(z);rt&&(rt.bubbleEmoji.textContent=ye.emoji,rt.bubbleText.textContent=Ze,rt.bubbleActive=!0,To(rt),qe.set(z,setTimeout(()=>{qe.delete(z),rt.bubbleActive=!1,rt.bubble.hidden=!0},3.5*1e3)))},timedOut(z){let J=typeof z=="string"?z:z?.type,ye=String(J||"").toUpperCase()==="CHECK"?"Check":"Fold";nt(o.timedOut(ye))},destroy(){y.removeEventListener("click",Q),$t.removeEventListener("click",ee),Ut.removeEventListener("click",ce),Ht.removeEventListener("click",we),jt.removeEventListener("click",U),Fe.removeEventListener("input",Z),Xe.removeEventListener("click",ae),St.removeEventListener("click",de),De.removeEventListener("click",_e),st.removeEventListener("click",He),ie.removeEventListener("click",Eo),oe.removeEventListener("click",pi),document.removeEventListener("keydown",vr),document.removeEventListener("pointerdown",Ao),Ge&&(clearInterval(Ge),Ge=null);for(let z of qe.values())clearTimeout(z);qe.clear(),l.remove()}}}async function lf({panel:i,director:e,chips:t,go:n,tempo:s}){let r={what:"karty",film:!0,slow:!1},o=[],a=()=>{for(let[p,_]of o)p.setAttribute("aria-pressed",String(_()))},l=(...p)=>{let _=document.createElement("div");for(let[m,g,x]of p){let S=document.createElement("button");S.type="button",S.textContent=m,S.addEventListener("click",()=>{x(),a()}),o.push([S,g]),_.append(S)}i.append(_)},c=(p,_)=>()=>{r.what=p,n(_)};l(["Krupierka rozdaje",()=>r.what==="karty",c("karty","krupierka")],["Marek: \u017Cetony",()=>r.what==="zetony",c("zetony","marek")],["Marek: karty",()=>r.what==="gra",c("gra","marek")]),l(["Marek: reakcje",()=>r.what==="reakcje",c("reakcje","p3")],["Ruta: reakcje",()=>r.what==="reakcje4",c("reakcje4","p4")],["Ty: reakcje",()=>r.what==="reakcje0",c("reakcje0","gracz")]),l(["Ruch z filmu",()=>r.film,()=>{r.film=e.recorded=!0}],["Poprzedni",()=>!r.film,()=>{r.film=e.recorded=!1}],["Wolniej",()=>r.slow,()=>{r.slow=!r.slow,s(r.slow?.35:1)}]),a(),i.hidden=!1,n("krupierka",!0);let u=!1,h=0,d=p=>async()=>{await e.react(p,Vd[h++%Vd.length]),await Ie(.9)},f={reakcje:d("p3"),reakcje4:d("p4"),reakcje0:d("you"),karty:async()=>{await e.deal(["QS","9H"],["p3","you"]),await Ie(.5),r.what==="karty"&&await e.street(["QH","7C","2D"],"FLOP"),await Ie(.9),await e.clear(),await Ie(.6)},zetony:async()=>{t.set("stack-p3",500),t.set("bet-p3",0),await Ie(.5),await e.push("p3",60,!1),await Ie(1),r.what==="zetony"&&await e.push("p3",440,!0),await Ie(1.2),r.what==="zetony"&&await e.rake("p3",500),await Ie(1.4)},gra:async()=>{u=!u,e.folded=new Set,await e.deal(["QS","9H"],["p3"]),await Ie(.3),await e.peek("p3",1.6),await Ie(.7),r.what==="gra"&&await e.play({type:"action",who:"p3",action:"CHECK"}),await Ie(1),u?await e.show("p3",["QS","9H"]):await e.play({type:"action",who:"p3",action:"FOLD"}),await Ie(1.6),await e.clear(),t.set("bet-p3",0),await Ie(.8)}};for(;;)await f[r.what]()}var Qm=i=>{let e=document.createElement("canvas"),t=e.getContext("2d"),n=t.createRadialGradient(64,64,0,64,64,64);e.width=e.height=128;for(let[s,r]of i)n.addColorStop(s,`rgba(255,255,255,${r})`);return t.fillStyle=n,t.fillRect(0,0,128,128),new Xs(e)};function eg(i,e){let t=[],n=new D;e.updateMatrixWorld(!0),e.traverse(r=>{if(!r.isMesh||!r.userData.shade)return;let o=r.geometry.attributes.position;for(let a=0;a<o.count;a+=1){n.fromBufferAttribute(o,a).applyMatrix4(r.matrixWorld);let l=t.find(c=>c.sum.clone().divideScalar(c.n).distanceTo(n)<.4);l?(l.sum.add(n),l.n+=1):t.push({sum:n.clone(),n:1})}});let s=Qm([[0,.5],[.18,.26],[.45,.07],[1,0]]);for(let r of t){let o=new jo(new $r({map:s,color:new Te().setRGB(1,.62,.32),blending:da,depthWrite:!1,transparent:!0}));o.position.copy(r.sum.divideScalar(r.n)),o.position.multiplyScalar(.9).setY(r.sum.y),o.scale.setScalar(1.15),i.add(o)}return t.length}var VS=new Be,GS=new Je,WS=new D,XS=new D,Eu=new D,qS=new D(0,1,0),Au=class{constructor(e,t,n){this.palms=Object.values(t).flatMap(r=>[r.palms.L,r.palms.R]),this.chips=n;let s=new qs(1,1).rotateX(-Math.PI/2);this.mesh=new bi(s,new hn({map:Qm([[0,.85],[.35,.62],[.7,.18],[1,0]]),color:0,transparent:!0,depthWrite:!1,toneMapped:!1,polygonOffset:!0,polygonOffsetFactor:-2}),48),this.mesh.frustumCulled=!1,this.mesh.renderOrder=1,e.add(this.mesh)}put(e,t,n,s,r){this.n<48&&this.mesh.setMatrixAt(this.n++,VS.compose(WS.set(e,ft+4e-4,t),GS.setFromAxisAngle(qS,r),XS.set(n,1,s)))}update(){this.n=0;for(let e of this.palms){let t=e.digits[2].pts[2];Eu.copy(t).applyMatrix4(e.root.matrixWorld);let n=e.group.getWorldPosition(new D),s=Math.max(0,(n.y+Eu.y)/2-ft-.02),r=Math.max(0,1-s/.11),o=Eu.x-n.x,a=Eu.z-n.z;r>.05&&this.put(n.x+o*.6,n.z+a*.6,.15*(.5+.5*r),(Math.hypot(o,a)+.08)*(.5+.5*r),Math.atan2(o,a))}for(let e of this.chips.piles.values())e.amount>0&&this.put(e.at.x,e.at.z,.17,.17,0);this.mesh.count=this.n,this.mesh.instanceMatrix.needsUpdate=!0}};var Wn=new URLSearchParams(location.search),Fa=document.getElementById("note"),og=document.getElementById("view");Wn.get("ui")==="0"&&document.body.classList.add("ui-off");var Iu={gracz:{from:[-.01,1.33,.98],to:[-.02,.91,-.42],fov:38,wide:.342},karty:{from:[-.02,1.08,.76],to:[-.025,.815,.39],fov:25},stol:{from:[-.03,1.42,.6],to:[-.03,.76,-.05],fov:42,wide:.29},caly:{from:[0,1.72,.56],to:[0,.72,-.34],fov:66,wide:.72},krupierka:{from:[.16,1.2,.36],to:[.24,.79,-.28],fov:34,wide:.27},marek:{from:[-.2,1.2,.14],to:[-.42,.8,-.52],fov:34,wide:.27},p1:{from:[.12,1.36,.46],to:[-1.05,.98,.4],fov:40,wide:.42},p2:{from:[.3,1.3,.72],to:[-1.05,.95,-.36],fov:38,wide:.36},p3:{from:[.08,1.3,.72],to:[-.27,.96,-.75],fov:36,wide:.33},p4:{from:[-.3,1.3,.72],to:[1.05,.95,-.36],fov:38,wide:.36},p5:{from:[-.12,1.36,.46],to:[1.05,.98,.4],fov:40,wide:.42}},ag=Wn.get("test")==="6",ns=Wn.get("q")==="hd"?"high":"low",uf=1.75,Rs=Iu[Wn.get("shot")]?Wn.get("shot"):"gracz",lg=`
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
`;We.tonemapping_pars_fragment=We.tonemapping_pars_fragment.replace("vec3 CustomToneMapping( vec3 color ) { return color; }",lg+"vec3 CustomToneMapping( vec3 color ) { return agx( color * toneMappingExposure ); }");var cg=1.32,tn=new zc({canvas:og,antialias:!0,powerPreference:"high-performance"});tn.toneMapping=fa;tn.toneMappingExposure=cg;tn.shadowMap.enabled=!0;tn.shadowMap.type=Zs;We.shadowmap_pars_fragment=We.shadowmap_pars_fragment.replace(/float phi = interleavedGradientNoise\( gl_FragCoord\.xy \) \* PI2;\s*shadow = \([\s\S]*?\) \* 0\.2;/,"shadow = 0.; for ( int i = 0; i < 5; i ++ ) shadow += texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( i, 5, .6 ) * radius, shadowCoord.z ) ); shadow *= .2;");var ei=new Ko,zt=new sn(40,1,.05,12),Ln=new Kc(zt,og);Ln.enableDamping=!0;Ln.enablePan=!1;Ln.minDistance=.35;Ln.maxDistance=2.4;Ln.minPolarAngle=.5;Ln.maxPolarAngle=1.62;Ln.minAzimuthAngle=-1.3;Ln.maxAzimuthAngle=1.3;var Xn=new $s(new Te().setRGB(1,.82,.64),17,0,Rt.degToRad(66),.3,2);Xn.position.set(0,2.62,.12);Xn.castShadow=!0;Xn.shadow.mapSize.set(1024,1024);Xn.shadow.camera.near=.6;Xn.shadow.camera.far=3.6;Xn.shadow.radius=2.2;Xn.shadow.bias=-.0016;Xn.shadow.normalBias=.02;Xn.shadow.autoUpdate=!1;Xn.shadow.needsUpdate=!0;ei.add(Xn,Xn.target);var ug=new ms(new Te().setRGB(1,.62,.34),1.5),hg=new ms(new Te().setRGB(.86,.92,1),.3);ug.position.set(.4,1.7,-2.2);hg.position.set(-.6,1.1,2.4);ei.add(ug,hg);var cf=0,Cu=new An(4,4,{type:mn,samples:4,depthTexture:new oi(4,4)}),Oi=new Zc({uniforms:{tDiffuse:{value:null},tDepth:{value:null},size:{value:new ve},near:{value:.05},far:{value:12},focus:{value:1.6},blur:{value:1},time:{value:0},exposure:{value:1.32}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }",fragmentShader:`
    #include <common>
    varying vec2 vUv; uniform sampler2D tDiffuse, tDepth; uniform vec2 size; uniform float near, far, focus, blur, time, exposure;
    float dist(vec2 p){ float z = texture2D(tDepth, p).x; return near * far / (far - z * (far - near)); }
    float coc(float d){ return clamp((1. / focus - 1. / d) * .62 - .14, 0., 1.); }
    ${lg}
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
    }`,defines:{TAPS:18}});Oi.renderToScreen=!0;Oi.material.toneMapped=!1;function ka(){let i=innerWidth,e=innerHeight,t=Math.min(devicePixelRatio||1,ns==="high"?2.2:uf);tn.setPixelRatio(t),tn.setSize(i,e,!1),ns==="high"&&Cu.setSize(Math.round(i*t),Math.round(e*t)),Oi.uniforms.size.value.set(i*t,e*t),zt.aspect=i/e,dg()}function dg(){let i=Iu[Rs].fov,e=Iu[Rs].wide;zt.fov=zt.aspect<1&&e?Rt.radToDeg(2*Math.atan(e/zt.aspect)):zt.aspect<1?Math.min(72,Rt.radToDeg(2*Math.atan(Math.tan(Rt.degToRad(i)/2)/Math.max(.62,zt.aspect)))):i;let t=innerWidth,n=innerHeight,s=Wn.get("ui")==="0"?0:Rs==="karty"?.1:.115;zt.aspect<1?zt.setViewOffset(t,n,0,n*s,t,n):zt.setViewOffset(t,n,0,n*(Wn.get("ui")==="0"?0:.07),t,n),zt.updateProjectionMatrix()}var kt={t:1,a:new D,b:new D,ta:new D,tb:new D,fa:1.6,fb:1.6};function As(i,e){Rs=i;let t=Iu[i];kt.a.copy(zt.position),kt.b.fromArray(t.from),kt.ta.copy(Ln.target),kt.tb.fromArray(t.to),kt.fa=Oi.uniforms.focus.value,kt.fb=t.focus||kt.b.distanceTo(kt.tb),kt.t=e?.999:0,dg()}var xr=new to,YS=new Promise(i=>{xr.onLoad=i});xr.onProgress=(i,e,t)=>{Gn||(Fa.textContent="Wczytywanie\u2026 "+Math.round(e/t*100)+"%")};var KS=new js(xr),Di=(i,e,t)=>{let n=KS.load("assets/"+i,void 0,void 0,()=>{Fa.textContent="Nie uda\u0142o si\u0119 wczyta\u0107 tekstury."});return n.colorSpace=e?Bt:ui,n.flipY=!1,n.anisotropy=8,t&&(n.wrapS=n.wrapT=xi,n.repeat.set(t,t)),n},di=(i,e,t)=>new Te().setRGB(i,e,t),tg=(i,e,t,n)=>new bt({map:Di(i+"_diff.webp",!0,e),normalMap:Di(i+"_nor.webp",!1,e),roughnessMap:n&&n.roughness?null:Di(i+"_rough.webp",!1,e),color:di(...t),...n});function jS(i){return i.name="wall",i}var $S=i=>{i.fragmentShader=i.fragmentShader.replace("#include <opaque_fragment>",`outgoingLight = mix( vec3( dot( outgoingLight, vec3( .3, .55, .15 ) ) ) * vec3( 1.16, .94, .66 ), outgoingLight, .38 ) * .72 + vec3( .0030, .0023, .0017 );
#include <opaque_fragment>`)};function ZS(i){let e=i.materials;return{felt:new ia({name:"pool",map:Di("scuba_suede_diff.webp",!0,e.felt.scale),normalMap:Di("scuba_suede_nor.webp",!1,e.felt.scale),normalScale:new ve(1.6,1.6),color:di(.045,.25,.12)}),leather:tg("brown_leather",e.leather.scale,e.leather.tint,{normalScale:new ve(1.5,1.5)}),wood:tg("sapele_veneer",e.wood.scale,e.wood.tint,{roughness:.28}),wall:jS(new hn({map:Di("sapele_veneer_diff.webp",!0,e.wall.scale),color:di(...e.wall.tint)})),floor:new hn({map:Di("herringbone_parquet_diff.webp",!0,e.floor.scale),color:di(...e.floor.tint)}),brass:new bt({color:di(.78,.53,.24),metalness:1,roughness:.24}),lampin:new bt({color:di(.9,.85,.75),roughness:.5,side:on}),bulb:new hn({color:di(30,21.6,12.6)}),shade:new hn({color:di(3.2,2,1)}),line:new bt({color:di(.62,.52,.3),roughness:.8}),thread:new bt({color:di(.55,.42,.3),roughness:.8}),dark:new bt({color:di(.02,.02,.02),roughness:.5}),cards:new hn}}function JS(i){let e=i.clone();return e.onBeforeCompile=t=>{t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vN, vE;`).replace("#include <project_vertex>",`#include <project_vertex>
vN = normalMatrix * normal; vE = -mvPosition.xyz;`),t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vN, vE;`).replace("#include <opaque_fragment>",`float mid = pow( abs( dot( normalize( vN ), normalize( vE ) ) ), 1.6 ); outgoingLight *= mix( vec3( .30, .17, .09 ), vec3( .85, .74, .55 ), mid );
#include <opaque_fragment>`)},e}function QS(i){i.vertexShader=i.vertexShader.replace("#include <common>",`#include <common>
varying vec2 onTable;`).replace("#include <project_vertex>",`#include <project_vertex>
onTable = ( modelMatrix * vec4( transformed, 1. ) ).xz;`),i.fragmentShader=i.fragmentShader.replace("#include <common>",`#include <common>
varying vec2 onTable;`).replace("#include <map_fragment>",`#include <map_fragment>
{ float d = length( onTable * vec2( .72, 1.15 ) ); diffuseColor.rgb *= mix( 1.3, .3, smoothstep( .0, 1.0, d ) ); }`)}function ew(i,e,t){if(i.isMeshBasicMaterial&&!i.map)return i;let n=i.clone();return n.lightMap=e,n.lightMapIntensity=t*Math.PI,n.isMeshBasicMaterial?(n.onBeforeCompile=$S,n):(n.onBeforeCompile=s=>{i.name==="pool"&&QS(s),s.fragmentShader=s.fragmentShader.replace("#include <lights_fragment_maps>",We.lights_fragment_maps.replace("irradiance += getIBLIrradiance( geometryNormal );","")+`
#if defined(USE_LIGHTMAP) && defined(RE_IndirectSpecular)
 float lmL = clamp(dot(lightMapIrradiance, vec3(.33)) * 14., .06, 1.); radiance *= lmL;
 #ifdef USE_CLEARCOAT
 clearcoatRadiance *= lmL;
 #endif
#endif`)},n)}var fi=null,Gn=null,Ba=new mu,wo=null,hf=null,Vn=null,Oa=null,df=null;async function tw(){xr.itemStart("scene");let i=new Gc(xr),e=await(await fetch("assets/scene.json")).json(),[t,n,...s]=await Promise.all([new qc(xr).loadAsync("assets/env.hdr"),i.loadAsync("assets/scene.glb"),...Ua.map(async([,c])=>{let[u,h,d]=await Promise.all([i.loadAsync("assets/crew/"+c+".gltf"),...["hair","mend"].map(f=>fetch("assets/crew/"+c+"_"+f+".bin").then(p=>p.arrayBuffer()))]);return Object.assign(u,{hair:h,mend:d})})]),r=Object.fromEntries(await Promise.all(Vm.map(async c=>{let[u,h]=await Promise.all([i.loadAsync("assets/hands/"+c+".gltf"),fetch("assets/hands/"+c+".json").then(d=>d.json())]);return[c,{data:h,copy:()=>go(u.scene)}]})));t.mapping=er;let o=new fo(tn);ei.environment=o.fromEquirectangular(t).texture,t.dispose();let a=ZS(e),l=[];n.scene.traverse(c=>{var d;if(!c.isMesh)return;let u=["props",...Object.keys(e.lightmaps)].find(f=>c.name.startsWith(f)||c.parent&&c.parent.name.startsWith(f));if(u==="props"){l.push(c);return}let h=a[d="lm_"+u]||(a[d]=Object.assign(Di("lm_"+u+".webp",!0),{channel:1}));c.userData.shade=c.material.name==="shade"||c.material.name==="lampshade",c.material=ew(a[c.material.name]||a.dark,h,e.lightmaps[u]),c.receiveShadow=!0,c.castShadow=u==="table"&&c.material.name!=="felt"}),n.scene.traverse(c=>{c.isMesh&&c.userData.shade&&(c.material=JS(c.material))});for(let c of l)c.removeFromParent();ei.add(n.scene),eg(ei,n.scene),fi=Gm(ei,Object.fromEntries(Ua.map(([,c],u)=>[c,s[u]])),r),wo=new eu(Di),ei.add(wo),hf=new Au(ei,fi,wo),ag||(Gn=new ou({scene:ei,chips:wo,materials:Xp(Di),people:fi,sound:Ba,camera:{position:()=>zt.position,name:()=>Rs,shot:c=>{gf&&As(c)}}})),xr.itemEnd("scene"),await YS,tn.compile(ei,zt),Fa.textContent=""}function ng(){let i=null,e=new Mu,t=new Su,n=(a,l)=>{pf=performance.now(),Vn.showReaction(a,l),Gn.react(a,l).catch(()=>{})},s=a=>{for(let l of a)Ie(l.delay).then(()=>n(l.who,l.key))},r=async a=>{Vn.setBusy(!0);try{await a()}finally{Vn.setBusy(!1)}};Vn=Jm(document.getElementById("hud"),{lang:Wn.get("lang")==="en"?"en":"pl",onAct:a=>{r(()=>i.act(a))},onNext:()=>{r(()=>i.next())},onPeek:()=>{Gn.look()},onReact:a=>{n("you",a),s(t.heard("you",a))}});let o=new Set(["hand","think","action","rebuy","turn"]);i=Nm({emit:async a=>{ff=a.type==="end"||a.type==="turn"&&a.who==="you",pf=performance.now(),a.type==="turn"&&ff&&Vn.setBusy(!1),a.type==="turn"?e.start(a.who):a.type!=="think"&&(e.stop(),Vn.setClock(null)),o.has(a.type)&&(Vn.handle(a),s(t.on(a))),await Gn.play(a),o.has(a.type)||(Vn.handle(a),s(t.on(a)))}}),df=a=>{t.tick(a);let l=e.tick(a);if(!l||(Vn.setClock(l),l.who!=="you")||(l.beat&&Ba.tick(l.left<1.5),!l.expired))return;let c=i.legal();if(!c)return;let u=Ym(c);r(()=>i.act(u)),Vn.timedOut(u.type)},window.__real.table={legal:()=>i.legal(),hud:Vn,clock:e,react:n},i.start().catch(()=>{Fa.textContent="Nie uda\u0142o si\u0119 rozpocz\u0105\u0107 gry. Od\u015Bwie\u017C stron\u0119."})}var So=new D;function nw(){if(!Vn)return;let i=innerWidth,e=innerHeight,t=Rs==="karty";for(let[n]of Ua){if(n==="dealer")continue;fi[n].bones.head.getWorldPosition(So),So.y+=.33,So.project(zt);let s=(So.x*.5+.5)*i,r=(.5-So.y*.5)*e;Vn.plate(n,Math.min(i-52,Math.max(52,s)),Math.max(i<520?110:74,r),!t&&So.z<1&&s>-30&&s<i+30&&r<e*.62)}}var ff=!1,gf=!0,_f=Wn.get("still")==="1";Ln.addEventListener("start",()=>{gf=!1,document.body.classList.add("free-camera")});var ig=0,yf=!1,fg=1,pg=0,pf=0;Ln.addEventListener("start",()=>{yf=!0});Ln.addEventListener("end",()=>{yf=!1,pg=performance.now()});var mg=0,mf={triangles:0},Da=0,sg=0,rg=new Mi,iw=new Be;function gg(i){if(Da+=i,kt.t<1){kt.t=Math.min(1,kt.t+i/1.1);let e=kt.t*kt.t*(3-2*kt.t);zt.position.lerpVectors(kt.a,kt.b,e),Ln.target.lerpVectors(kt.ta,kt.tb,e),Oi.uniforms.focus.value=kt.fa+(kt.fb-kt.fa)*e,tn.toneMappingExposure+=((Rs==="karty"?1.75:1)*cg-tn.toneMappingExposure)*e,Oi.uniforms.exposure.value=tn.toneMappingExposure}Ln.update(),qp(i),df&&df(i),Gn?Gn.tick(Da):fi&&Wm(Object.values(fi),Da,zt),fi&&(sg+=1,zt.updateMatrixWorld(),rg.setFromProjectionMatrix(iw.multiplyMatrices(zt.projectionMatrix,zt.matrixWorldInverse)),Object.values(fi).forEach((e,t)=>{e.late=(e.late||0)+i,!(!_f&&!rg.intersectsObject(e.head)&&(sg+t)%4)&&(e.update(Da,e.late),e.late=0)})),hf&&hf.update(),Oi.uniforms.time.value=Da}function _g(i){let e=performance.now();gg(i),mg=performance.now()-e,cf+=1;let t=fi&&Object.values(fi).some(n=>n.speed>.12);(_f||cf>=(t?2:8))&&(Xn.shadow.needsUpdate=!0,cf=0),ns==="high"?(Oi.uniforms.tDepth.value=Cu.depthTexture,tn.setRenderTarget(Cu),tn.render(ei,zt),mf={triangles:tn.info.render.triangles},tn.autoClear=!1,Oi.render(tn,null,Cu),tn.autoClear=!0):(tn.setRenderTarget(null),tn.render(ei,zt),mf={triangles:tn.info.render.triangles}),nw()}var Ru=0;function sw(i,e){e||(Ru=Math.max(0,Ru+(i>44?1:-.5)),Ru>45&&uf>1.25&&(uf-=.25,Ru=0,ka()))}function yg(i){if(requestAnimationFrame(yg),document.hidden)return;let e=i-ig,t=yf||i-pg<700||Oa,n=ff&&kt.t>=1&&i-pf>3e3;e<(t?13:n?46:30)||(_g(Math.min(.05,Math.max(0,e/1e3))*fg),ns==="low"&&!Oa&&e<500&&sw(e,n),ig=i,Oa&&e<1e3&&Oa.frame(e,mg,mf))}document.getElementById("camera").addEventListener("click",()=>{gf=!0,document.body.classList.remove("free-camera"),As("gracz")});document.getElementById("sound").addEventListener("click",i=>{let e=Ba.toggle();i.currentTarget.setAttribute("aria-pressed",String(e)),i.currentTarget.textContent=e?"D\u017Awi\u0119k":"Cisza"});document.getElementById("quality").addEventListener("click",i=>{ns=ns==="high"?"low":"high",i.currentTarget.textContent=ns==="high"?"HD":"Eko",ka()});addEventListener("resize",ka);document.getElementById("quality").textContent=ns==="high"?"HD":"Eko";ka();As(Rs,!0);tw().then(async()=>{if(window.__real={run:(e,t=12,n=!0)=>{let s=Math.max(1,Math.round(e*t));return(async()=>{for(let r=0;r<s;r+=1)n&&r===s-1?_g(1/t):gg(1/t),await null,await null,await null,await new Promise(o=>{let a=new MessageChannel;a.port1.onmessage=o,a.port2.postMessage(0)})})()},sound:Ba,focus:e=>{Oi.uniforms.focus.value=e},play:e=>Gn.play(e),look:()=>Gn.look(),dir:()=>Gn,shot:e=>As(e,!0),camera:zt,controls:Ln,people:fi},_f){Wn.get("gra")&&ng(),Wn.get("proba")&&lf({panel:document.getElementById("compare"),director:Gn,chips:wo,go:As,tempo:()=>{}});return}if(requestAnimationFrame(yg),ag){let e=document.getElementById("bench");e.hidden=!1,As("caly",!0),window.__real.meter=Oa=new bu(e,t=>{ns=t===1?"high":"low",ka(),As(["caly","p2"][t])});return}if(Wn.get("ruch")==="stary"&&(Gn.recorded=!1),Wn.get("proba")){lf({panel:document.getElementById("compare"),director:Gn,chips:wo,go:As,tempo:e=>{fg=e}});return}let i=document.getElementById("sit");i.hidden=!1,i.querySelector("button").addEventListener("click",()=>{i.hidden=!0,Ba.start().catch(()=>{}),ng()},{once:!0})}).catch(()=>{Fa.textContent="Nie uda\u0142o si\u0119 wczyta\u0107 sceny. Od\u015Bwie\u017C stron\u0119."});})();
