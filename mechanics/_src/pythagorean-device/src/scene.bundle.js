var SCENE3D=(()=>{var _l=Object.defineProperty;var Vd=Object.getOwnPropertyDescriptor;var Wd=Object.getOwnPropertyNames;var Xd=Object.prototype.hasOwnProperty;var vl=(i,t)=>{for(var e in t)_l(i,e,{get:t[e],enumerable:!0})},qd=(i,t,e,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let s of Wd(t))!Xd.call(i,s)&&s!==e&&_l(i,s,{get:()=>t[s],enumerable:!(n=Vd(t,s))||n.enumerable});return i};var Yd=i=>qd(_l({},"__esModule",{value:!0}),i);var Qx={};vl(Qx,{DUO:()=>sh,FREE:()=>ih,create:()=>Kx});var vo="188";var ru=0,ac=1,au=2;var Ir=1,Si=2,Is=3,dn=0,en=1,Xn=2,Gi=0,Ls=1,oc=2,lc=3,cc=4,ou=5;var ki=100,lu=101,cu=102,hu=103,uu=104,du=200,fu=201,pu=202,mu=203,hc=204,uc=205,gu=206,xu=207,_u=208,vu=209,yu=210,Mu=211,Su=212,bu=213,Eu=214,Da=0,Na=1,Ua=2,ms=3,Fa=4,Oa=5,Ba=6,za=7,dc=0,Tu=1,wu=2,qn=0,fc=1,pc=2,mc=3,gc=4,xc=5,_c=6,vc=7;var yc=300,hi=301,bi=302,Lr=303,Dr=304,gs=1e3,Fn=1001,Ha=1002,Ce=1003,yo=1004;var Mc=1005;var je=1006,Au=1007;var Vi=1008;var nn=1009,Sc=1010,bc=1011,Ds=1012,Mo=1013,Cn=1014,fn=1015,Pn=1016,So=1017,bo=1018,Wi=1020,Ec=35902,Tc=35899,wc=1021,Ac=1022,In=1023,Bn=1026,Yn=1027,Eo=1028,To=1029,Ei=1030,wo=1031;var Ao=1033,Nr=33776,Ur=33777,Fr=33778,Or=33779,Ro=35840,Co=35841,Po=35842,Io=35843,Lo=36196,Do=37492,No=37496,Uo=37488,Fo=37489,Br=37490,Oo=37491,Bo=37808,zo=37809,Ho=37810,Go=37811,ko=37812,Vo=37813,Wo=37814,Xo=37815,qo=37816,Yo=37817,Zo=37818,Jo=37819,$o=37820,Ko=37821,Qo=36492,jo=36494,tl=36495,el=36283,nl=36284,zr=36285,il=36286;var Qs=2300,Ga=2301,Pa=2302,Jl=2303,$l=2400,Kl=2401,Ql=2402;var Ru=3200;var sl=0,Cu=1,ui="",Ne="srgb",js="srgb-linear",tr="linear",ve="srgb";var Ia=7680;var Pu=519,Iu=512,Lu=513,Du=514,Rc=515,Nu=516,Uu=517,Cc=518,Pc=519,Ic=35044;var Lc="300 es",mn=2e3,xs=2001;function Zd(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}var Jd={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(Jd.Float16Array=Float16Array);function $d(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function er(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Fu(){let i=er("canvas");return i.style.display="block",i}var gh={},_s=null;function nr(...i){let t="THREE."+i.shift();_s?_s("log",t,...i):console.log(t,...i)}function Ou(i){let t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Qt(...i){i=Ou(i);let t="THREE."+i.shift();if(_s)_s("warn",t,...i);else{let e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function Kt(...i){i=Ou(i);let t="THREE."+i.shift();if(_s)_s("error",t,...i);else{let e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function On(...i){let t=i.join(" ");t in gh||(gh[t]=!0,Qt(...i))}function Bu(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var zu={[Da]:Da,[Ua]:Ba,[Fa]:Fa,[ms]:Oa,[Na]:Na,[Ba]:Ua,[za]:za,[Oa]:ms},zn=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let s=n[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}},Xe=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var La=Math.PI/180,ka=180/Math.PI;function Ti(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Xe[i&255]+Xe[i>>8&255]+Xe[i>>16&255]+Xe[i>>24&255]+"-"+Xe[t&255]+Xe[t>>8&255]+"-"+Xe[t>>16&15|64]+Xe[t>>24&255]+"-"+Xe[e&63|128]+Xe[e>>8&255]+"-"+Xe[e>>16&255]+Xe[e>>24&255]+Xe[n&255]+Xe[n>>8&255]+Xe[n>>16&255]+Xe[n>>24&255]).toLowerCase()}function ce(i,t,e){return Math.max(t,Math.min(e,i))}function Kd(i,t){return(i%t+t)%t}function yl(i,t,e){return(1-e)*i+e*t}function rl(i){return Math.pow(2,Math.floor(Math.log2(i)))}function al(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Hu(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;let e=al(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/e,-1)}function Gu(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;let e=al(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*e)}var Bc=class Bc{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=ce(this.x,t.x,e.x),this.y=ce(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=ce(this.x,t,e),this.y=ce(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ce(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(ce(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*s+t.x,this.y=r*s+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Bc.prototype.isVector2=!0;var Ut=Bc,Hn=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,a,o){let l=n[s+0],c=n[s+1],h=n[s+2],d=n[s+3],u=r[a+0],p=r[a+1],m=r[a+2],_=r[a+3];if(d!==_||l!==u||c!==p||h!==m){let f=l*u+c*p+h*m+d*_;f<0&&(u=-u,p=-p,m=-m,_=-_,f=-f);let g=1-o;if(f<.9995){let v=Math.acos(f),y=Math.sin(v);g=Math.sin(g*v)/y,o=Math.sin(o*v)/y,l=l*g+u*o,c=c*g+p*o,h=h*g+m*o,d=d*g+_*o}else{l=l*g+u*o,c=c*g+p*o,h=h*g+m*o,d=d*g+_*o;let v=1/Math.sqrt(l*l+c*c+h*h+d*d);l*=v,c*=v,h*=v,d*=v}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=d}static multiplyQuaternionsFlat(t,e,n,s,r,a){let o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],d=r[a],u=r[a+1],p=r[a+2],m=r[a+3];return t[e]=o*m+h*d+l*p-c*u,t[e+1]=l*m+h*u+c*d-o*p,t[e+2]=c*m+h*p+o*u-l*d,t[e+3]=h*m-o*d-l*u-c*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),d=o(r/2),u=l(n/2),p=l(s/2),m=l(r/2);switch(a){case"XYZ":this._x=u*h*d+c*p*m,this._y=c*p*d-u*h*m,this._z=c*h*m+u*p*d,this._w=c*h*d-u*p*m;break;case"YXZ":this._x=u*h*d+c*p*m,this._y=c*p*d-u*h*m,this._z=c*h*m-u*p*d,this._w=c*h*d+u*p*m;break;case"ZXY":this._x=u*h*d-c*p*m,this._y=c*p*d+u*h*m,this._z=c*h*m+u*p*d,this._w=c*h*d-u*p*m;break;case"ZYX":this._x=u*h*d-c*p*m,this._y=c*p*d+u*h*m,this._z=c*h*m-u*p*d,this._w=c*h*d+u*p*m;break;case"YZX":this._x=u*h*d+c*p*m,this._y=c*p*d+u*h*m,this._z=c*h*m-u*p*d,this._w=c*h*d-u*p*m;break;case"XZY":this._x=u*h*d-c*p*m,this._y=c*p*d-u*h*m,this._z=c*h*m+u*p*d,this._w=c*h*d+u*p*m;break;default:Qt("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],d=e[10],u=n+o+d;if(u>0){let p=.5/Math.sqrt(u+1);this._w=.25/p,this._x=(h-l)*p,this._y=(r-c)*p,this._z=(a-s)*p}else if(n>o&&n>d){let p=2*Math.sqrt(1+n-o-d);this._w=(h-l)/p,this._x=.25*p,this._y=(s+a)/p,this._z=(r+c)/p}else if(o>d){let p=2*Math.sqrt(1+o-n-d);this._w=(r-c)/p,this._x=(s+a)/p,this._y=.25*p,this._z=(l+h)/p}else{let p=2*Math.sqrt(1+d-n-o);this._w=(a-s)/p,this._x=(r+c)/p,this._y=(l+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(ce(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-s*o,this._w=a*h-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let l=1-e;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},zc=class zc{constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(xh.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(xh.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*s-o*n),h=2*(o*e-r*s),d=2*(r*n-a*e);return this.x=e+l*c+a*d-o*h,this.y=n+l*h+o*c-r*d,this.z=s+l*d+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=ce(this.x,t.x,e.x),this.y=ce(this.y,t.y,e.y),this.z=ce(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=ce(this.x,t,e),this.y=ce(this.y,t,e),this.z=ce(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ce(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Ml.copy(this).projectOnVector(t),this.sub(Ml)}reflect(t){return this.sub(Ml.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(ce(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};zc.prototype.isVector3=!0;var $=zc,Ml=new $,xh=new Hn,Hc=class Hc{constructor(t,e,n,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c)}set(t,e,n,s,r,a,o,l,c){let h=this.elements;return h[0]=t,h[1]=s,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],d=n[7],u=n[2],p=n[5],m=n[8],_=s[0],f=s[3],g=s[6],v=s[1],y=s[4],M=s[7],R=s[2],b=s[5],x=s[8];return r[0]=a*_+o*v+l*R,r[3]=a*f+o*y+l*b,r[6]=a*g+o*M+l*x,r[1]=c*_+h*v+d*R,r[4]=c*f+h*y+d*b,r[7]=c*g+h*M+d*x,r[2]=u*_+p*v+m*R,r[5]=u*f+p*y+m*b,r[8]=u*g+p*M+m*x,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+s*r*c-s*a*l}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],d=h*a-o*c,u=o*l-h*r,p=c*r-a*l,m=e*d+n*u+s*p;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let _=1/m;return t[0]=d*_,t[1]=(s*c-h*n)*_,t[2]=(o*n-s*a)*_,t[3]=u*_,t[4]=(h*e-s*l)*_,t[5]=(s*r-o*e)*_,t[6]=p*_,t[7]=(n*l-c*e)*_,t[8]=(a*e-n*r)*_,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-s*c,s*l,-s*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return On("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Sl.makeScale(t,e)),this}rotate(t){return On("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Sl.makeRotation(-t)),this}translate(t,e){return On("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Sl.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}};Hc.prototype.isMatrix3=!0;var ie=Hc,Sl=new ie,_h=new ie().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),vh=new ie().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Qd(){let i={enabled:!0,workingColorSpace:js,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===ve&&(s.r=ei(s.r),s.g=ei(s.g),s.b=ei(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===ve&&(s.r=ps(s.r),s.g=ps(s.g),s.b=ps(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===ui?tr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[js]:{primaries:t,whitePoint:n,transfer:tr,toXYZ:_h,fromXYZ:vh,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Ne},outputColorSpaceConfig:{drawingBufferColorSpace:Ne}},[Ne]:{primaries:t,whitePoint:n,transfer:ve,toXYZ:_h,fromXYZ:vh,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Ne}}}),i}var de=Qd();function ei(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function ps(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var $i,Va=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{$i===void 0&&($i=er("canvas")),$i.width=t.width,$i.height=t.height;let s=$i.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=$i}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=er("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=ei(r[a]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(ei(e[n]/255)*255):e[n]=ei(e[n]);return{data:e,width:t.width,height:t.height}}else return Qt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},jd=0,vs=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:jd++}),this.uuid=Ti(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(bl(s[a].image)):r.push(bl(s[a]))}else r=bl(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function bl(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Va.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Qt("Texture: Unable to serialize Texture."),{})}var tf=0,El=new $,tn=class i extends zn{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=Fn,s=Fn,r=je,a=Vi,o=In,l=nn,c=i.DEFAULT_ANISOTROPY,h=ui){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:tf++}),this.uuid=Ti(),this.name="",this.source=new vs(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new Ut(0,0),this.repeat=new Ut(1,1),this.center=new Ut(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ie,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(El).x}get height(){return this.source.getSize(El).y}get depth(){return this.source.getSize(El).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){Qt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Qt(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==yc)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case gs:t.x=t.x-Math.floor(t.x);break;case Fn:t.x=t.x<0?0:1;break;case Ha:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case gs:t.y=t.y-Math.floor(t.y);break;case Fn:t.y=t.y<0?0:1;break;case Ha:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};tn.DEFAULT_IMAGE=null;tn.DEFAULT_MAPPING=yc;tn.DEFAULT_ANISOTROPY=1;var Gc=class Gc{constructor(t=0,e=0,n=0,s=1){this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){let e=ce(t.w,-1,1);this.w=2*Math.acos(e);let n=Math.sqrt(1-e*e);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/n,this.y=t.y/n,this.z=t.z/n),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,l=t.elements,c=l[0],h=l[4],d=l[8],u=l[1],p=l[5],m=l[9],_=l[2],f=l[6],g=l[10];if(Math.abs(h-u)<.01&&Math.abs(d-_)<.01&&Math.abs(m-f)<.01){if(Math.abs(h+u)<.1&&Math.abs(d+_)<.1&&Math.abs(m+f)<.1&&Math.abs(c+p+g-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let y=(c+1)/2,M=(p+1)/2,R=(g+1)/2,b=(h+u)/4,x=(d+_)/4,E=(m+f)/4;return y>M&&y>R?y<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(y),s=b/n,r=x/n):M>R?M<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),n=b/s,r=E/s):R<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(R),n=x/r,s=E/r),this.set(n,s,r,e),this}let v=Math.sqrt((f-m)*(f-m)+(d-_)*(d-_)+(u-h)*(u-h));return Math.abs(v)<.001&&(v=1),this.x=(f-m)/v,this.y=(d-_)/v,this.z=(u-h)/v,this.w=Math.acos((c+p+g-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=ce(this.x,t.x,e.x),this.y=ce(this.y,t.y,e.y),this.z=ce(this.z,t.z,e.z),this.w=ce(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=ce(this.x,t,e),this.y=ce(this.y,t,e),this.z=ce(this.z,t,e),this.w=ce(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(ce(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Gc.prototype.isVector4=!0;var be=Gc,Wa=class extends zn{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:je,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new be(0,0,t,e),this.scissorTest=!1,this.viewport=new be(0,0,t,e),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new tn({width:t,height:e,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:je,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let r=0,a=this.textures.length;r<a;r++){let o=this.textures[r],l=o.images?o.images[0]:o.image;l.width=t,l.height=e,l.depth=n,o.isData3DTexture!==!0&&(o.isArrayTexture=l.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=t,s.image.height=e,s.image.depth=n),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new vs(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},ln=class extends Wa{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},ir=class extends tn{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Ce,this.minFilter=Ce,this.wrapR=Fn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var Xa=class extends tn{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Ce,this.minFilter=Ce,this.wrapR=Fn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var _o=class _o{constructor(t,e,n,s,r,a,o,l,c,h,d,u,p,m,_,f){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c,h,d,u,p,m,_,f)}set(t,e,n,s,r,a,o,l,c,h,d,u,p,m,_,f){let g=this.elements;return g[0]=t,g[4]=e,g[8]=n,g[12]=s,g[1]=r,g[5]=a,g[9]=o,g[13]=l,g[2]=c,g[6]=h,g[10]=d,g[14]=u,g[3]=p,g[7]=m,g[11]=_,g[15]=f,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new _o().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,s=1/Ki.setFromMatrixColumn(t,0).length(),r=1/Ki.setFromMatrixColumn(t,1).length(),a=1/Ki.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),d=Math.sin(r);if(t.order==="XYZ"){let u=a*h,p=a*d,m=o*h,_=o*d;e[0]=l*h,e[4]=-l*d,e[8]=c,e[1]=p+m*c,e[5]=u-_*c,e[9]=-o*l,e[2]=_-u*c,e[6]=m+p*c,e[10]=a*l}else if(t.order==="YXZ"){let u=l*h,p=l*d,m=c*h,_=c*d;e[0]=u+_*o,e[4]=m*o-p,e[8]=a*c,e[1]=a*d,e[5]=a*h,e[9]=-o,e[2]=p*o-m,e[6]=_+u*o,e[10]=a*l}else if(t.order==="ZXY"){let u=l*h,p=l*d,m=c*h,_=c*d;e[0]=u-_*o,e[4]=-a*d,e[8]=m+p*o,e[1]=p+m*o,e[5]=a*h,e[9]=_-u*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let u=a*h,p=a*d,m=o*h,_=o*d;e[0]=l*h,e[4]=m*c-p,e[8]=u*c+_,e[1]=l*d,e[5]=_*c+u,e[9]=p*c-m,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let u=a*l,p=a*c,m=o*l,_=o*c;e[0]=l*h,e[4]=_-u*d,e[8]=m*d+p,e[1]=d,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=p*d+m,e[10]=u-_*d}else if(t.order==="XZY"){let u=a*l,p=a*c,m=o*l,_=o*c;e[0]=l*h,e[4]=-d,e[8]=c*h,e[1]=u*d+_,e[5]=a*h,e[9]=p*d-m,e[2]=m*d-p,e[6]=o*h,e[10]=_*d+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(ef,t,nf)}lookAt(t,e,n){let s=this.elements;return an.subVectors(t,e),an.lengthSq()===0&&(an.z=1),an.normalize(),fi.crossVectors(n,an),fi.lengthSq()===0&&(Math.abs(n.z)===1?an.x+=1e-4:an.z+=1e-4,an.normalize(),fi.crossVectors(n,an)),fi.normalize(),qr.crossVectors(an,fi),s[0]=fi.x,s[4]=qr.x,s[8]=an.x,s[1]=fi.y,s[5]=qr.y,s[9]=an.y,s[2]=fi.z,s[6]=qr.z,s[10]=an.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],d=n[5],u=n[9],p=n[13],m=n[2],_=n[6],f=n[10],g=n[14],v=n[3],y=n[7],M=n[11],R=n[15],b=s[0],x=s[4],E=s[8],F=s[12],D=s[1],k=s[5],it=s[9],X=s[13],K=s[2],ht=s[6],lt=s[10],rt=s[14],_t=s[3],at=s[7],dt=s[11],xt=s[15];return r[0]=a*b+o*D+l*K+c*_t,r[4]=a*x+o*k+l*ht+c*at,r[8]=a*E+o*it+l*lt+c*dt,r[12]=a*F+o*X+l*rt+c*xt,r[1]=h*b+d*D+u*K+p*_t,r[5]=h*x+d*k+u*ht+p*at,r[9]=h*E+d*it+u*lt+p*dt,r[13]=h*F+d*X+u*rt+p*xt,r[2]=m*b+_*D+f*K+g*_t,r[6]=m*x+_*k+f*ht+g*at,r[10]=m*E+_*it+f*lt+g*dt,r[14]=m*F+_*X+f*rt+g*xt,r[3]=v*b+y*D+M*K+R*_t,r[7]=v*x+y*k+M*ht+R*at,r[11]=v*E+y*it+M*lt+R*dt,r[15]=v*F+y*X+M*rt+R*xt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],d=t[6],u=t[10],p=t[14],m=t[3],_=t[7],f=t[11],g=t[15],v=l*p-c*u,y=o*p-c*d,M=o*u-l*d,R=a*p-c*h,b=a*u-l*h,x=a*d-o*h;return e*(_*v-f*y+g*M)-n*(m*v-f*R+g*b)+s*(m*y-_*R+g*x)-r*(m*M-_*b+f*x)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[1],a=t[5],o=t[9],l=t[2],c=t[6],h=t[10];return e*(a*h-o*c)-n*(r*h-o*l)+s*(r*c-a*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],d=t[9],u=t[10],p=t[11],m=t[12],_=t[13],f=t[14],g=t[15],v=e*o-n*a,y=e*l-s*a,M=e*c-r*a,R=n*l-s*o,b=n*c-r*o,x=s*c-r*l,E=h*_-d*m,F=h*f-u*m,D=h*g-p*m,k=d*f-u*_,it=d*g-p*_,X=u*g-p*f,K=v*X-y*it+M*k+R*D-b*F+x*E;if(K===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let ht=1/K;return t[0]=(o*X-l*it+c*k)*ht,t[1]=(s*it-n*X-r*k)*ht,t[2]=(_*x-f*b+g*R)*ht,t[3]=(u*b-d*x-p*R)*ht,t[4]=(l*D-a*X-c*F)*ht,t[5]=(e*X-s*D+r*F)*ht,t[6]=(f*M-m*x-g*y)*ht,t[7]=(h*x-u*M+p*y)*ht,t[8]=(a*it-o*D+c*E)*ht,t[9]=(n*D-e*it-r*E)*ht,t[10]=(m*b-_*M+g*v)*ht,t[11]=(d*M-h*b-p*v)*ht,t[12]=(o*F-a*k-l*E)*ht,t[13]=(e*k-n*F+s*E)*ht,t[14]=(_*y-m*R-f*v)*ht,t[15]=(h*R-d*y+u*v)*ht,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,a){return this.set(1,n,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,d=o+o,u=r*c,p=r*h,m=r*d,_=a*h,f=a*d,g=o*d,v=l*c,y=l*h,M=l*d,R=n.x,b=n.y,x=n.z;return s[0]=(1-(_+g))*R,s[1]=(p+M)*R,s[2]=(m-y)*R,s[3]=0,s[4]=(p-M)*b,s[5]=(1-(u+g))*b,s[6]=(f+v)*b,s[7]=0,s[8]=(m+y)*x,s[9]=(f-v)*x,s[10]=(1-(u+_))*x,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let a=Ki.set(s[0],s[1],s[2]).length(),o=Ki.set(s[4],s[5],s[6]).length(),l=Ki.set(s[8],s[9],s[10]).length();r<0&&(a=-a),bn.copy(this);let c=1/a,h=1/o,d=1/l;return bn.elements[0]*=c,bn.elements[1]*=c,bn.elements[2]*=c,bn.elements[4]*=h,bn.elements[5]*=h,bn.elements[6]*=h,bn.elements[8]*=d,bn.elements[9]*=d,bn.elements[10]*=d,e.setFromRotationMatrix(bn),n.x=a,n.y=o,n.z=l,this}makePerspective(t,e,n,s,r,a,o=mn,l=!1){let c=this.elements,h=2*r/(e-t),d=2*r/(n-s),u=(e+t)/(e-t),p=(n+s)/(n-s),m,_;if(l)m=r/(a-r),_=a*r/(a-r);else if(o===mn)m=-(a+r)/(a-r),_=-2*a*r/(a-r);else if(o===xs)m=-a/(a-r),_=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=d,c[9]=p,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=_,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,r,a,o=mn,l=!1){let c=this.elements,h=2/(e-t),d=2/(n-s),u=-(e+t)/(e-t),p=-(n+s)/(n-s),m,_;if(l)m=1/(a-r),_=a/(a-r);else if(o===mn)m=-2/(a-r),_=-(a+r)/(a-r);else if(o===xs)m=-1/(a-r),_=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=d,c[9]=0,c[13]=p,c[2]=0,c[6]=0,c[10]=m,c[14]=_,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}};_o.prototype.isMatrix4=!0;var ee=_o,Ki=new $,bn=new ee,ef=new $(0,0,0),nf=new $(1,1,1),fi=new $,qr=new $,an=new $,yh=new ee,Mh=new Hn,gn=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],d=s[2],u=s[6],p=s[10];switch(e){case"XYZ":this._y=Math.asin(ce(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-ce(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(ce(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-d,p),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-ce(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(u,p),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(ce(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-ce(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,p),this._y=0);break;default:Qt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return yh.makeRotationFromQuaternion(t),this.setFromRotationMatrix(yh,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Mh.setFromEuler(this),this.setFromQuaternion(Mh,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};gn.DEFAULT_ORDER="XYZ";var sr=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},sf=0,Sh=new $,Qi=new Hn,$n=new ee,Yr=new $,zs=new $,rf=new $,af=new Hn,bh=new $(1,0,0),Eh=new $(0,1,0),Th=new $(0,0,1),wh={type:"added"},of={type:"removed"},ji={type:"childadded",child:null},Tl={type:"childremoved",child:null},wl=!0,Al=!0,ke=class i extends zn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:sf++}),this.uuid=Ti(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new $,e=new gn,n=new Hn,s=new $(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ee},normalMatrix:{value:new ie}}),this.matrix=new ee,this.matrixWorld=new ee,this.matrixAutoUpdate=wl,this.matrixWorldAutoUpdate=Al,this.matrixWorldNeedsUpdate=!1,this.layers=new sr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Qi.setFromAxisAngle(t,e),this.quaternion.multiply(Qi),this}rotateOnWorldAxis(t,e){return Qi.setFromAxisAngle(t,e),this.quaternion.premultiply(Qi),this}rotateX(t){return this.rotateOnAxis(bh,t)}rotateY(t){return this.rotateOnAxis(Eh,t)}rotateZ(t){return this.rotateOnAxis(Th,t)}translateOnAxis(t,e){return Sh.copy(t).applyQuaternion(this.quaternion),this.position.add(Sh.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(bh,t)}translateY(t){return this.translateOnAxis(Eh,t)}translateZ(t){return this.translateOnAxis(Th,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4($n.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Yr.copy(t):Yr.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),zs.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?$n.lookAt(zs,Yr,this.up):$n.lookAt(Yr,zs,this.up),this.quaternion.setFromRotationMatrix($n),s&&($n.extractRotation(s.matrixWorld),Qi.setFromRotationMatrix($n),this.quaternion.premultiply(Qi.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Kt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(wh),ji.child=t,this.dispatchEvent(ji),ji.child=null):Kt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(of),Tl.child=t,this.dispatchEvent(Tl),Tl.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),$n.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),$n.multiply(t.parent.matrixWorld)),t.applyMatrix4($n),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(wh),ji.child=t,this.dispatchEvent(ji),ji.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(zs,t,rf),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(zs,af,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*s,r[13]+=n-r[1]*e-r[5]*n-r[9]*s,r[14]+=s-r[2]*e-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}return n}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let d=l[c];r(t.shapes,d)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),d=a(t.shapes),u=a(t.skeletons),p=a(t.animations),m=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),d.length>0&&(n.shapes=d),u.length>0&&(n.skeletons=u),p.length>0&&(n.animations=p),m.length>0&&(n.nodes=m)}return n.object=s,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return On('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),wl}static set DEFAULT_MATRIX_AUTO_UPDATE(t){On('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),wl=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return On('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Al}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){On('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Al=t}};ke.DEFAULT_UP=new $(0,1,0);var xe=class extends ke{constructor(){super(),this.isGroup=!0,this.type="Group"}},lf={type:"move"},ys=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new xe,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new xe,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new $,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new $),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new xe,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new $,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new $,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let _ of t.hand.values()){let f=e.getJointPose(_,n),g=this._getHandJoint(c,_);f!==null&&(g.matrix.fromArray(f.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=f.radius),g.visible=f!==null}let h=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],u=h.position.distanceTo(d.position),p=.02,m=.005;c.inputState.pinching&&u>p+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&u<=p-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(lf)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new xe;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},ku={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},En={h:0,s:0,l:0},Pi={h:0,s:0,l:0};function Rl(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var ne=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ne){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,de.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=de.workingColorSpace){return this.r=t,this.g=e,this.b=n,de.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=de.workingColorSpace){if(t=Kd(t,1),e=ce(e,0,1),n=ce(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=Rl(a,r,t+1/3),this.g=Rl(a,r,t),this.b=Rl(a,r,t-1/3)}return de.colorSpaceToWorking(this,s),this}setStyle(t,e=Ne){function n(r){r!==void 0&&parseFloat(r)<1&&Qt("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Qt("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);Qt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ne){let n=ku[t.toLowerCase()];return n!==void 0?this.setHex(n,e):Qt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=ei(t.r),this.g=ei(t.g),this.b=ei(t.b),this}copyLinearToSRGB(t){return this.r=ps(t.r),this.g=ps(t.g),this.b=ps(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ne){return de.workingToColorSpace(qe.copy(this),t),Math.round(ce(qe.r*255,0,255))*65536+Math.round(ce(qe.g*255,0,255))*256+Math.round(ce(qe.b*255,0,255))}getHexString(t=Ne){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=de.workingColorSpace){de.workingToColorSpace(qe.copy(this),e);let n=qe.r,s=qe.g,r=qe.b,a=Math.max(n,s,r),o=Math.min(n,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let d=a-o;switch(c=h<=.5?d/(a+o):d/(2-a-o),a){case n:l=(s-r)/d+(s<r?6:0);break;case s:l=(r-n)/d+2;break;case r:l=(n-s)/d+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=de.workingColorSpace){return de.workingToColorSpace(qe.copy(this),e),t.r=qe.r,t.g=qe.g,t.b=qe.b,t}getStyle(t=Ne){de.workingToColorSpace(qe.copy(this),t);let e=qe.r,n=qe.g,s=qe.b;return t!==Ne?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(En),this.setHSL(En.h+t,En.s+e,En.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(En),t.getHSL(Pi),En.s===0&&(En.h=Pi.h),Pi.s===0&&(Pi.h=En.h);let n=yl(En.h,Pi.h,e),s=yl(En.s,Pi.s,e),r=yl(En.l,Pi.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},qe=new ne;ne.NAMES=ku;var Fi=class i{constructor(t,e=1,n=1e3){this.isFog=!0,this.name="",this.color=new ne(t),this.near=e,this.far=n}clone(){return new i(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},ni=class extends ke{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new gn,this.environmentIntensity=1,this.environmentRotation=new gn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},Tn=new $,Kn=new $,Cl=new $,Qn=new $,ts=new $,es=new $,Ah=new $,Pl=new $,Il=new $,Ll=new $,Dl=new be,Nl=new be,Ul=new be,Oi=class i{constructor(t=new $,e=new $,n=new $){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),Tn.subVectors(t,e),s.cross(Tn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){Tn.subVectors(s,e),Kn.subVectors(n,e),Cl.subVectors(t,e);let a=Tn.dot(Tn),o=Tn.dot(Kn),l=Tn.dot(Cl),c=Kn.dot(Kn),h=Kn.dot(Cl),d=a*c-o*o;if(d===0)return r.set(0,0,0),null;let u=1/d,p=(c*l-o*h)*u,m=(a*h-o*l)*u;return r.set(1-p-m,m,p)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,Qn)===null?!1:Qn.x>=0&&Qn.y>=0&&Qn.x+Qn.y<=1}static getInterpolation(t,e,n,s,r,a,o,l){return this.getBarycoord(t,e,n,s,Qn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Qn.x),l.addScaledVector(a,Qn.y),l.addScaledVector(o,Qn.z),l)}static getInterpolatedAttribute(t,e,n,s,r,a){return Dl.setScalar(0),Nl.setScalar(0),Ul.setScalar(0),Dl.fromBufferAttribute(t,e),Nl.fromBufferAttribute(t,n),Ul.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(Dl,r.x),a.addScaledVector(Nl,r.y),a.addScaledVector(Ul,r.z),a}static isFrontFacing(t,e,n,s){return Tn.subVectors(n,e),Kn.subVectors(t,e),Tn.cross(Kn).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Tn.subVectors(this.c,this.b),Kn.subVectors(this.a,this.b),Tn.cross(Kn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,a,o;ts.subVectors(s,n),es.subVectors(r,n),Pl.subVectors(t,n);let l=ts.dot(Pl),c=es.dot(Pl);if(l<=0&&c<=0)return e.copy(n);Il.subVectors(t,s);let h=ts.dot(Il),d=es.dot(Il);if(h>=0&&d<=h)return e.copy(s);let u=l*d-h*c;if(u<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),e.copy(n).addScaledVector(ts,a);Ll.subVectors(t,r);let p=ts.dot(Ll),m=es.dot(Ll);if(m>=0&&p<=m)return e.copy(r);let _=p*c-l*m;if(_<=0&&c>=0&&m<=0)return o=c/(c-m),e.copy(n).addScaledVector(es,o);let f=h*m-p*d;if(f<=0&&d-h>=0&&p-m>=0)return Ah.subVectors(r,s),o=(d-h)/(d-h+(p-m)),e.copy(s).addScaledVector(Ah,o);let g=1/(f+_+u);return a=_*g,o=u*g,e.copy(n).addScaledVector(ts,a).addScaledVector(es,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Gn=class{constructor(t=new $(1/0,1/0,1/0),e=new $(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(wn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(wn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=wn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,wn):wn.fromBufferAttribute(r,a),wn.applyMatrix4(t.matrixWorld),this.expandByPoint(wn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Zr.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Zr.copy(n.boundingBox)),Zr.applyMatrix4(t.matrixWorld),this.union(Zr)}let s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,wn),wn.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(Hs),Jr.subVectors(this.max,Hs),ns.subVectors(t.a,Hs),is.subVectors(t.b,Hs),ss.subVectors(t.c,Hs),!Fl(cf,ns,is,ss,Jr)))return!1;pi.subVectors(is,ns),mi.subVectors(ss,is),Ii.subVectors(ns,ss);let e=[0,-pi.z,pi.y,0,-mi.z,mi.y,0,-Ii.z,Ii.y,pi.z,0,-pi.x,mi.z,0,-mi.x,Ii.z,0,-Ii.x,-pi.y,pi.x,0,-mi.y,mi.x,0,-Ii.y,Ii.x,0];return Fl(e,ns,is,ss,Jr)?($r.crossVectors(pi,mi),e=[$r.x,$r.y,$r.z],Fl(e,ns,is,ss,Jr)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,wn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(wn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(jn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),jn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),jn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),jn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),jn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),jn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),jn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),jn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(jn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},jn=[new $,new $,new $,new $,new $,new $,new $,new $],wn=new $,Zr=new Gn,ns=new $,is=new $,ss=new $,pi=new $,mi=new $,Ii=new $,Hs=new $,Jr=new $,$r=new $,Li=new $,cf=[1,0,0,0,1,0,0,0,1];function Fl(i,t,e,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){Li.fromArray(i,r);let o=s.x*Math.abs(Li.x)+s.y*Math.abs(Li.y)+s.z*Math.abs(Li.z),l=t.dot(Li),c=e.dot(Li),h=n.dot(Li);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var De=new $,Kr=new Ut,hf=0,Me=class extends zn{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:hf++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Ic,this.updateRanges=[],this.gpuType=fn,this.version=0,this._normalizationScale=t!==void 0?al(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Kr.fromBufferAttribute(this,e),Kr.applyMatrix3(t),this.setXY(e,Kr.x,Kr.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)De.fromBufferAttribute(this,e),De.applyMatrix3(t),this.setXYZ(e,De.x,De.y,De.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)De.fromBufferAttribute(this,e),De.applyMatrix4(t),this.setXYZ(e,De.x,De.y,De.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)De.fromBufferAttribute(this,e),De.applyNormalMatrix(t),this.setXYZ(e,De.x,De.y,De.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)De.fromBufferAttribute(this,e),De.transformDirection(t),this.setXYZ(e,De.x,De.y,De.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Hu(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Gu(t,this.array)}};var rr=class extends Me{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var ar=class extends Me{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var se=class extends Me{constructor(t,e,n){super(new Float32Array(t),e,n)}},uf=new Gn,Gs=new $,Ol=new $,kn=class{constructor(t=new $,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):uf.setFromPoints(t).getCenter(n);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Gs.subVectors(t,this.center);let e=Gs.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(Gs,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Ol.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Gs.copy(t.center).add(Ol)),this.expandByPoint(Gs.copy(t.center).sub(Ol))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},df=0,pn=new ee,Bl=new ke,rs=new $,on=new Gn,ks=new Gn,Nn=new $,Qr=new $,jr=new $,me=class i extends zn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:df++}),this.uuid=Ti(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Zd(t)?ar:rr)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new ie().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return pn.makeRotationFromQuaternion(t),this.applyMatrix4(pn),this}rotateX(t){return pn.makeRotationX(t),this.applyMatrix4(pn),this}rotateY(t){return pn.makeRotationY(t),this.applyMatrix4(pn),this}rotateZ(t){return pn.makeRotationZ(t),this.applyMatrix4(pn),this}translate(t,e,n){return pn.makeTranslation(t,e,n),this.applyMatrix4(pn),this}scale(t,e,n){return pn.makeScale(t,e,n),this.applyMatrix4(pn),this}lookAt(t){return Bl.lookAt(t),Bl.updateMatrix(),this.applyMatrix4(Bl.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(rs).negate(),this.translate(rs.x,rs.y,rs.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let a=t[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new se(n,3))}else{let n=Math.min(t.length,e.count);for(let s=0;s<n;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&Qt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Gn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Kt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new $(-1/0,-1/0,-1/0),new $(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];on.setFromBufferAttribute(r),this.morphTargetsRelative?(Qr.addVectors(this.boundingBox.min,on.min),jr.addVectors(this.boundingBox.max,on.max),this.boundingBox.expandByPoint(Qr),this.boundingBox.expandByPoint(jr)):(this.boundingBox.expandByPoint(on.min),this.boundingBox.expandByPoint(on.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Kt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new kn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Kt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new $,1/0);return}if(t){let n=this.boundingSphere.center;if(on.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];ks.setFromBufferAttribute(o),this.morphTargetsRelative?(Qr.addVectors(on.min,ks.min),jr.addVectors(on.max,ks.max),on.expandByPoint(Qr),on.expandByPoint(jr)):(on.expandByPoint(ks.min),on.expandByPoint(ks.max))}on.getCenter(n);let s=0;for(let r=0,a=t.count;r<a;r++)Nn.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(Nn));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Nn.fromBufferAttribute(o,c),l&&(rs.fromBufferAttribute(t,c),Nn.add(rs)),s=Math.max(s,n.distanceToSquared(Nn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Kt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Kt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new Me(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(n.count);for(let F=0;F<n.count;F++)o[F]=new $,l[F]=new $;let h=new $,d=new $,u=new $,p=new Ut,m=new Ut,_=new Ut,f=new $,g=new $;function v(F,D,k){c[F]=c[D]=c[k]=1,h.fromBufferAttribute(n,F),d.fromBufferAttribute(n,D),u.fromBufferAttribute(n,k),p.fromBufferAttribute(r,F),m.fromBufferAttribute(r,D),_.fromBufferAttribute(r,k),d.sub(h),u.sub(h),m.sub(p),_.sub(p);let it=1/(m.x*_.y-_.x*m.y);isFinite(it)&&(f.copy(d).multiplyScalar(_.y).addScaledVector(u,-m.y).multiplyScalar(it),g.copy(u).multiplyScalar(m.x).addScaledVector(d,-_.x).multiplyScalar(it),o[F].add(f),o[D].add(f),o[k].add(f),l[F].add(g),l[D].add(g),l[k].add(g))}let y=this.groups;y.length===0&&(y=[{start:0,count:t.count}]);for(let F=0,D=y.length;F<D;++F){let k=y[F],it=k.start,X=k.count;for(let K=it,ht=Math.min(t.count,it+X);K<ht;K+=3)v(t.getX(K+0),t.getX(K+1),t.getX(K+2))}let M=new $,R=new $,b=new $,x=new $;function E(F){b.fromBufferAttribute(s,F),x.copy(b);let D=o[F];M.copy(D),M.sub(b.multiplyScalar(b.dot(D))).normalize(),M.lengthSq()===0&&(Math.abs(x.x)<.9?M.set(1,0,0):M.set(0,1,0),M.crossVectors(x,M).normalize()),R.crossVectors(x,D);let it=R.dot(l[F])<0?-1:1;a.setXYZW(F,M.x,M.y,M.z,it)}for(let F=0,D=n.count;F<D;++F)c[F]&&E(F);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new Me(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let u=0,p=n.count;u<p;u++)n.setXYZ(u,0,0,0);let s=new $,r=new $,a=new $,o=new $,l=new $,c=new $,h=new $,d=new $;if(t)for(let u=0,p=t.count;u<p;u+=3){let m=t.getX(u+0),_=t.getX(u+1),f=t.getX(u+2);s.fromBufferAttribute(e,m),r.fromBufferAttribute(e,_),a.fromBufferAttribute(e,f),h.subVectors(a,r),d.subVectors(s,r),h.cross(d),o.fromBufferAttribute(n,m),l.fromBufferAttribute(n,_),c.fromBufferAttribute(n,f),o.add(h),l.add(h),c.add(h),n.setXYZ(m,o.x,o.y,o.z),n.setXYZ(_,l.x,l.y,l.z),n.setXYZ(f,c.x,c.y,c.z)}else for(let u=0,p=e.count;u<p;u+=3)s.fromBufferAttribute(e,u+0),r.fromBufferAttribute(e,u+1),a.fromBufferAttribute(e,u+2),h.subVectors(a,r),d.subVectors(s,r),h.cross(d),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Nn.fromBufferAttribute(t,e),Nn.normalize(),t.setXYZ(e,Nn.x,Nn.y,Nn.z)}toNonIndexed(){function t(o,l){let c=o.array,h=o.itemSize,d=o.normalized,u=new c.constructor(l.length*h),p=0,m=0;for(let _=0,f=l.length;_<f;_++){o.isInterleavedBufferAttribute?p=l[_]*o.data.stride+o.offset:p=l[_]*h;for(let g=0;g<h;g++)u[m++]=c[p++]}return new Me(u,h,d)}if(this.index===null)return Qt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=t(l,n);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,d=c.length;h<d;h++){let u=c[h],p=t(u,n);l.push(p)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let d=0,u=c.length;d<u;d++){let p=c[d];h.push(p.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let s=t.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],d=r[c];for(let u=0,p=d.length;u<p;u++)h.push(d[u].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,h=a.length;c<h;c++){let d=a[c];this.addGroup(d.start,d.count,d.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},qa=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=Ic,this.updateRanges=[],this.version=0,this.uuid=Ti()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[n+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});let e=Rh(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=this.array.slice(0).buffer);let n=new this.array.constructor(t.arrayBuffers[e]),s=new this.constructor(n,this.stride);return s.setUsage(this.usage),s}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});let e=Rh(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:e,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function Rh(i){return i.buffer._uuid===void 0&&(i.buffer._uuid=Ti()),i.byteOffset===0&&i.byteLength===i.buffer.byteLength?i.buffer._uuid:i.buffer._uuid+":"+i.byteOffset+":"+i.byteLength}var Qe=new $,or=class i{constructor(t,e,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=s,this._normalizationScale=t!==void 0?al(t.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)Qe.fromBufferAttribute(this,e),Qe.applyMatrix4(t),this.setXYZ(e,Qe.x,Qe.y,Qe.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Qe.fromBufferAttribute(this,e),Qe.applyNormalMatrix(t),this.setXYZ(e,Qe.x,Qe.y,Qe.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Qe.fromBufferAttribute(this,e),Qe.transformDirection(t),this.setXYZ(e,Qe.x,Qe.y,Qe.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=this._denormalize(e)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=this._denormalize(e)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=this._denormalize(e)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=this._denormalize(e)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){nr("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new Me(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new i(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){nr("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Hu(t,this.data.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Gu(t,this.data.array)}},zl=new $,ff=new $,pf=new ie,An=class{constructor(t=new $(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=zl.subVectors(n,e).cross(ff.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let s=t.delta(zl),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(s,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||pf.getNormalMatrix(t),s=this.coplanarPoint(zl).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},mf=0,Rn=class extends zn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:mf++}),this.uuid=Ti(),this.name="",this.type="Material",this.blending=Ls,this.side=dn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=hc,this.blendDst=uc,this.blendEquation=ki,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ne(0,0,0),this.blendAlpha=0,this.depthFunc=ms,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Pu,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ia,this.stencilZFail=Ia,this.stencilZPass=Ia,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){Qt(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Qt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=s(t.textures),a=s(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new ne().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new An().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Ut().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Ut().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},Ms=class extends Rn{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new ne(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},as,Vs=new $,os=new $,ls=new $,cs=new Ut,Ws=new Ut,Vu=new ee,ta=new $,Xs=new $,ea=new $,Ch=new Ut,Hl=new Ut,Ph=new Ut,lr=class extends ke{constructor(t=new Ms){if(super(),this.isSprite=!0,this.type="Sprite",as===void 0){as=new me;let e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new qa(e,5);as.setIndex([0,1,2,0,2,3]),as.setAttribute("position",new or(n,3,0,!1)),as.setAttribute("uv",new or(n,2,3,!1))}this.geometry=as,this.material=t,this.center=new Ut(.5,.5),this.count=1}intersectsFrustum(t){return t.intersectsSprite(this)}raycast(t,e){t.camera===null&&Kt('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),os.setFromMatrixScale(this.matrixWorld),Vu.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),ls.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&os.multiplyScalar(-ls.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let a=this.center;na(ta.set(-.5,-.5,0),ls,a,os,s,r),na(Xs.set(.5,-.5,0),ls,a,os,s,r),na(ea.set(.5,.5,0),ls,a,os,s,r),Ch.set(0,0),Hl.set(1,0),Ph.set(1,1);let o=t.ray.intersectTriangle(ta,Xs,ea,!1,Vs);if(o===null&&(na(Xs.set(-.5,.5,0),ls,a,os,s,r),Hl.set(0,1),o=t.ray.intersectTriangle(ta,ea,Xs,!1,Vs),o===null))return;let l=t.ray.origin.distanceTo(Vs);l<t.near||l>t.far||e.push({distance:l,point:Vs.clone(),uv:Oi.getInterpolation(Vs,ta,Xs,ea,Ch,Hl,Ph,new Ut),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this.count=t.count,this}toJSON(t){let e=super.toJSON(t);return e.object.center=this.center.toArray(),e.object.count=this.count,e}};function na(i,t,e,n,s,r){cs.subVectors(i,e).addScalar(.5).multiply(n),s!==void 0?(Ws.x=r*cs.x-s*cs.y,Ws.y=s*cs.x+r*cs.y):Ws.copy(cs),i.copy(t),i.x+=Ws.x,i.y+=Ws.y,i.applyMatrix4(Vu)}var ti=new $,Gl=new $,ia=new $,sa=new $,Ss=class{constructor(t=new $,e=new $(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,ti)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=ti.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(ti.copy(this.origin).addScaledVector(this.direction,e),ti.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Gl.copy(t).add(e).multiplyScalar(.5),ia.copy(e).sub(t).normalize(),sa.copy(this.origin).sub(Gl);let r=t.distanceTo(e)*.5,a=-this.direction.dot(ia),o=sa.dot(this.direction),l=-sa.dot(ia),c=sa.lengthSq(),h=Math.abs(1-a*a),d,u,p,m;if(h>0)if(d=a*l-o,u=a*o-l,m=r*h,d>=0)if(u>=-m)if(u<=m){let _=1/h;d*=_,u*=_,p=d*(d+a*u+2*o)+u*(a*d+u+2*l)+c}else u=r,d=Math.max(0,-(a*u+o)),p=-d*d+u*(u+2*l)+c;else u=-r,d=Math.max(0,-(a*u+o)),p=-d*d+u*(u+2*l)+c;else u<=-m?(d=Math.max(0,-(-a*r+o)),u=d>0?-r:Math.min(Math.max(-r,-l),r),p=-d*d+u*(u+2*l)+c):u<=m?(d=0,u=Math.min(Math.max(-r,-l),r),p=u*(u+2*l)+c):(d=Math.max(0,-(a*r+o)),u=d>0?r:Math.min(Math.max(-r,-l),r),p=-d*d+u*(u+2*l)+c);else u=a>0?-r:r,d=Math.max(0,-(a*u+o)),p=-d*d+u*(u+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(Gl).addScaledVector(ia,u),p}intersectSphere(t,e){if(t.radius<0)return null;ti.subVectors(t.center,this.origin);let n=ti.dot(this.direction),s=ti.dot(ti)-n*n,r=t.radius*t.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,u=this.origin;return c>=0?(n=(t.min.x-u.x)*c,s=(t.max.x-u.x)*c):(n=(t.max.x-u.x)*c,s=(t.min.x-u.x)*c),h>=0?(r=(t.min.y-u.y)*h,a=(t.max.y-u.y)*h):(r=(t.max.y-u.y)*h,a=(t.min.y-u.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),d>=0?(o=(t.min.z-u.z)*d,l=(t.max.z-u.z)*d):(o=(t.max.z-u.z)*d,l=(t.min.z-u.z)*d),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,ti)!==null}intersectTriangle(t,e,n,s,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,d=t.x-a.x,u=t.y-a.y,p=t.z-a.z,m=e.x-a.x,_=e.y-a.y,f=e.z-a.z,g=n.x-a.x,v=n.y-a.y,y=n.z-a.z,M=Math.abs(l),R=Math.abs(c),b=Math.abs(h),x,E,F,D,k,it,X,K,ht,lt,rt,_t;if(M>=R&&M>=b?(F=l,it=d,ht=m,_t=g,l>=0?(x=c,E=h,D=u,k=p,X=_,K=f,lt=v,rt=y):(x=h,E=c,D=p,k=u,X=f,K=_,lt=y,rt=v)):R>=b?(F=c,it=u,ht=_,_t=v,c>=0?(x=h,E=l,D=p,k=d,X=f,K=m,lt=y,rt=g):(x=l,E=h,D=d,k=p,X=m,K=f,lt=g,rt=y)):(F=h,it=p,ht=f,_t=y,h>=0?(x=l,E=c,D=d,k=u,X=m,K=_,lt=g,rt=v):(x=c,E=l,D=u,k=d,X=_,K=m,lt=v,rt=g)),F===0)return null;let at=x/F,dt=E/F,xt=1/F,Ct=D-at*it,C=k-dt*it,N=X-at*ht,J=K-dt*ht,T=lt-at*_t,B=rt-dt*_t,G=T*J-B*N,z=Ct*B-C*T,nt=N*C-J*Ct;if(s){if(G<0||z<0||nt<0)return null}else if((G<0||z<0||nt<0)&&(G>0||z>0||nt>0))return null;let tt=G+z+nt;if(tt===0)return null;let Y=xt*(G*it+z*ht+nt*_t);return(tt>0?Y<0:Y>0)?null:this.at(Y/tt,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},xn=class extends Rn{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new ne(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new gn,this.combine=dc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Ih=new ee,Di=new Ss,ra=new kn,Lh=new $,aa=new $,oa=new $,la=new $,Dh=new $,Nh=new $,Uh=new $,ca=new Ut,ha=new Ut,ua=new Ut,kl=new be,da=new be,Fh=new $,fa=new $,Bt=class extends ke{constructor(t=new me,e=new xn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,n){let s=this.geometry,r=s.attributes[t],a=s.morphAttributes[t],o=s.morphTargetsRelative;n.fromBufferAttribute(r,e);let l=this.morphTargetInfluences;if(a&&l){da.setScalar(0);for(let c=0,h=a.length;c<h;c++){let d=l[c];d!==0&&(kl.fromBufferAttribute(a[c],e),o?da.addScaledVector(kl,d):da.addScaledVector(kl.sub(n),d))}n.add(da)}return n}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ra.copy(n.boundingSphere),ra.applyMatrix4(r),Di.copy(t.ray).recast(t.near),!(ra.containsPoint(Di.origin)===!1&&(Di.intersectSphere(ra,Lh)===null||Di.origin.distanceToSquared(Lh)>(t.far-t.near)**2))&&(Ih.copy(r).invert(),Di.copy(t.ray).applyMatrix4(Ih),!(n.boundingBox!==null&&Di.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Di)))}_computeIntersections(t,e,n){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,u=r.groups,p=r.drawRange;if(o!==null)if(Array.isArray(a))for(let m=0,_=u.length;m<_;m++){let f=u[m],g=a[f.materialIndex],v=Math.max(f.start,p.start),y=Math.min(o.count,Math.min(f.start+f.count,p.start+p.count));for(let M=v,R=y;M<R;M+=3){let b=o.getX(M),x=o.getX(M+1),E=o.getX(M+2);s=pa(this,g,t,n,c,h,d,b,x,E),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=f.materialIndex,e.push(s))}}else{let m=Math.max(0,p.start),_=Math.min(o.count,p.start+p.count);for(let f=m,g=_;f<g;f+=3){let v=o.getX(f),y=o.getX(f+1),M=o.getX(f+2);s=pa(this,a,t,n,c,h,d,v,y,M),s&&(s.faceIndex=Math.floor(f/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let m=0,_=u.length;m<_;m++){let f=u[m],g=a[f.materialIndex],v=Math.max(f.start,p.start),y=Math.min(l.count,Math.min(f.start+f.count,p.start+p.count));for(let M=v,R=y;M<R;M+=3){let b=M,x=M+1,E=M+2;s=pa(this,g,t,n,c,h,d,b,x,E),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=f.materialIndex,e.push(s))}}else{let m=Math.max(0,p.start),_=Math.min(l.count,p.start+p.count);for(let f=m,g=_;f<g;f+=3){let v=f,y=f+1,M=f+2;s=pa(this,a,t,n,c,h,d,v,y,M),s&&(s.faceIndex=Math.floor(f/3),e.push(s))}}}};function gf(i,t,e,n,s,r,a,o){let l;if(t.side===en?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,t.side===dn,o),l===null)return null;fa.copy(o),fa.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(fa);return c<e.near||c>e.far?null:{distance:c,point:fa.clone(),object:i}}function pa(i,t,e,n,s,r,a,o,l,c){i.getVertexAttribute("position",o,aa),i.getVertexAttribute("position",l,oa),i.getVertexAttribute("position",c,la);let h=gf(i,t,e,n,aa,oa,la,Fh);if(h){let d=new $;Oi.getBarycoord(Fh,aa,oa,la,d),s&&(i.getVertexAttribute("uv",o,ca),i.getVertexAttribute("uv",l,ha),i.getVertexAttribute("uv",c,ua),h.uv=new Ut().addScaledVector(ca,d.x).addScaledVector(ha,d.y).addScaledVector(ua,d.z)),r&&(i.getVertexAttribute("uv1",o,ca),i.getVertexAttribute("uv1",l,ha),i.getVertexAttribute("uv1",c,ua),h.uv1=new Ut().addScaledVector(ca,d.x).addScaledVector(ha,d.y).addScaledVector(ua,d.z)),a&&(i.getVertexAttribute("normal",o,Dh),i.getVertexAttribute("normal",l,Nh),i.getVertexAttribute("normal",c,Uh),h.normal=new $().addScaledVector(Dh,d.x).addScaledVector(Nh,d.y).addScaledVector(Uh,d.z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let u={a:o,b:l,c,normal:new $,materialIndex:0};Oi.getNormal(aa,oa,la,u.normal),h.face=u,h.barycoord=d}return h}var cr=class extends tn{constructor(t=null,e=1,n=1,s,r,a,o,l,c=Ce,h=Ce,d,u){super(null,a,o,l,c,h,s,r,d,u),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var hr=class extends Me{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},hs=new ee,Oh=new ee,ma=[],Bh=new Gn,xf=new ee,qs=new Bt,Ys=new kn,ii=class extends Bt{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new hr(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,xf)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Gn),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,hs),Bh.copy(t.boundingBox).applyMatrix4(hs),this.boundingBox.union(Bh)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new kn),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,hs),Ys.copy(t.boundingSphere).applyMatrix4(hs),this.boundingSphere.union(Ys)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=t*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(t,e){let n=this.matrixWorld,s=this.count;if(qs.geometry=this.geometry,qs.material=this.material,qs.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ys.copy(this.boundingSphere),Ys.applyMatrix4(n),t.ray.intersectsSphere(Ys)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,hs),Oh.multiplyMatrices(n,hs),qs.matrixWorld=Oh,qs.raycast(t,ma);for(let a=0,o=ma.length;a<o;a++){let l=ma[a];l.instanceId=r,l.object=this,e.push(l)}ma.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new hr(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new cr(new Float32Array(s*this.count),s,this.count,Eo,fn));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<n.length;c++)a+=n[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=s*t;return r[l]=o,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},Ni=new kn,_f=new Ut(.5,.5),ga=new $,xi=class{constructor(t=new An,e=new An,n=new An,s=new An,r=new An,a=new An){this.planes=[t,e,n,s,r,a]}set(t,e,n,s,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=mn,n=!1){let s=this.planes,r=t.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],d=r[5],u=r[6],p=r[7],m=r[8],_=r[9],f=r[10],g=r[11],v=r[12],y=r[13],M=r[14],R=r[15];if(s[0].setComponents(c-a,p-h,g-m,R-v).normalize(),s[1].setComponents(c+a,p+h,g+m,R+v).normalize(),s[2].setComponents(c+o,p+d,g+_,R+y).normalize(),s[3].setComponents(c-o,p-d,g-_,R-y).normalize(),n)s[4].setComponents(l,u,f,M).normalize(),s[5].setComponents(c-l,p-u,g-f,R-M).normalize();else if(s[4].setComponents(c-l,p-u,g-f,R-M).normalize(),e===mn)s[5].setComponents(c+l,p+u,g+f,R+M).normalize();else if(e===xs)s[5].setComponents(l,u,f,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Ni.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Ni.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Ni)}intersectsSprite(t){Ni.center.set(0,0,0);let e=_f.distanceTo(t.center);return Ni.radius=.7071067811865476+e,Ni.applyMatrix4(t.matrixWorld),this.intersectsSphere(Ni)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(ga.x=s.normal.x>0?t.max.x:t.min.x,ga.y=s.normal.y>0?t.max.y:t.min.y,ga.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(ga)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},zh=new ee,Ya=class i{constructor(){this.coordinateSystem=mn,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let s=0;s<e.length;s++){let r=e[s];zh.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new xi),n[s].setFromProjectionMatrix(zh,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let s=0;s<t._count;s++)e[s]===void 0&&(e[s]=new xi),e[s].copy(n[s]);return this._count=t._count,this}clone(){return new i().copy(this)}};var si=class extends Rn{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new ne(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},Za=new $,Ja=new $,Hh=new ee,Zs=new Ss,xa=new kn,Vl=new $,Gh=new $,bs=class extends ke{constructor(t=new me,e=new si){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[0];for(let s=1,r=e.count;s<r;s++)Za.fromBufferAttribute(e,s-1),Ja.fromBufferAttribute(e,s),n[s]=n[s-1],n[s]+=Za.distanceTo(Ja);t.setAttribute("lineDistance",new se(n,1))}else Qt("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),xa.copy(n.boundingSphere),xa.applyMatrix4(s),xa.radius+=r,t.ray.intersectsSphere(xa)===!1)return;Hh.copy(s).invert(),Zs.copy(t.ray).applyMatrix4(Hh);let o=r/s.getMaxScaleOnAxis(),l=o*o,c=this.isLineSegments?2:1,h=n.index,u=n.attributes.position;if(h!==null){let p=Math.max(0,a.start),m=Math.min(h.count,a.start+a.count);for(let _=p,f=m-1;_<f;_+=c){let g=h.getX(_),v=h.getX(_+1),y=_a(this,t,Zs,l,g,v,_);y&&e.push(y)}if(this.isLineLoop){let _=h.getX(m-1),f=h.getX(p),g=_a(this,t,Zs,l,_,f,m-1);g&&e.push(g)}}else{let p=Math.max(0,a.start),m=Math.min(u.count,a.start+a.count);for(let _=p,f=m-1;_<f;_+=c){let g=_a(this,t,Zs,l,_,_+1,_);g&&e.push(g)}if(this.isLineLoop){let _=_a(this,t,Zs,l,m-1,p,m-1);_&&e.push(_)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function _a(i,t,e,n,s,r,a){let o=i.geometry.attributes.position;if(Za.fromBufferAttribute(o,s),Ja.fromBufferAttribute(o,r),e.distanceSqToSegment(Za,Ja,Vl,Gh)>n)return;Vl.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(Vl);if(!(c<t.near||c>t.far))return{distance:c,point:Gh.clone().applyMatrix4(i.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:i}}var kh=new $,Vh=new $,Bi=class extends bs{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[];for(let s=0,r=e.count;s<r;s+=2)kh.fromBufferAttribute(e,s),Vh.fromBufferAttribute(e,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+kh.distanceTo(Vh);t.setAttribute("lineDistance",new se(n,1))}else Qt("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var Es=class extends Rn{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new ne(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Wh=new ee,jl=new Ss,va=new kn,ya=new $,ur=class extends ke{constructor(t=new me,e=new Es){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),va.copy(n.boundingSphere),va.applyMatrix4(s),va.radius+=r,t.ray.intersectsSphere(va)===!1)return;Wh.copy(s).invert(),jl.copy(t.ray).applyMatrix4(Wh);let o=r/s.getMaxScaleOnAxis(),l=o*o,c=n.index,d=n.attributes.position;if(c!==null){let u=Math.max(0,a.start),p=Math.min(c.count,a.start+a.count);for(let m=u,_=p;m<_;m++){let f=c.getX(m);ya.fromBufferAttribute(d,f),Xh(ya,f,l,s,t,e,this)}}else{let u=Math.max(0,a.start),p=Math.min(d.count,a.start+a.count);for(let m=u,_=p;m<_;m++)ya.fromBufferAttribute(d,m),Xh(ya,m,l,s,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Xh(i,t,e,n,s,r,a){let o=jl.distanceSqToPoint(i);if(o<e){let l=new $;jl.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}var dr=class extends tn{constructor(t=[],e=hi,n,s,r,a,o,l,c,h){super(t,e,n,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Vn=class extends tn{constructor(t,e,n,s,r,a,o,l,c){super(t,e,n,s,r,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var ri=class extends tn{constructor(t,e,n=Cn,s,r,a,o=Ce,l=Ce,c,h=Bn,d=1){if(h!==Bn&&h!==Yn)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:t,height:e,depth:d};super(u,s,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new vs(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},fr=class extends ri{constructor(t,e=Cn,n=hi,s,r,a=Ce,o=Ce,l,c=Bn){let h={width:t,height:t,depth:1},d=[h,h,h,h,h,h];super(t,t,e,n,s,r,a,o,l,c),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},pr=class extends tn{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},pe=class i extends me{constructor(t=1,e=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],d=[],u=0,p=0;m("z","y","x",-1,-1,n,e,t,a,r,0),m("z","y","x",1,-1,n,e,-t,a,r,1),m("x","z","y",1,1,t,n,e,s,a,2),m("x","z","y",1,-1,t,n,-e,s,a,3),m("x","y","z",1,-1,t,e,n,s,r,4),m("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new se(c,3)),this.setAttribute("normal",new se(h,3)),this.setAttribute("uv",new se(d,2));function m(_,f,g,v,y,M,R,b,x,E,F){let D=M/x,k=R/E,it=M/2,X=R/2,K=b/2,ht=x+1,lt=E+1,rt=0,_t=0,at=new $;for(let dt=0;dt<lt;dt++){let xt=dt*k-X;for(let Ct=0;Ct<ht;Ct++){let C=Ct*D-it;at[_]=C*v,at[f]=xt*y,at[g]=K,c.push(at.x,at.y,at.z),at[_]=0,at[f]=0,at[g]=b>0?1:-1,h.push(at.x,at.y,at.z),d.push(Ct/x),d.push(1-dt/E),rt+=1}}for(let dt=0;dt<E;dt++)for(let xt=0;xt<x;xt++){let Ct=u+xt+ht*dt,C=u+xt+ht*(dt+1),N=u+(xt+1)+ht*(dt+1),J=u+(xt+1)+ht*dt;l.push(Ct,C,J),l.push(C,N,J),_t+=6}o.addGroup(p,_t,F),p+=_t,u+=rt}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};var Ts=class i extends me{constructor(t=1,e=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:s},e=Math.max(3,e);let r=[],a=[],o=[],l=[],c=new $,h=new Ut;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let d=0,u=3;d<=e;d++,u+=3){let p=n+d/e*s;c.x=t*Math.cos(p),c.y=t*Math.sin(p),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[u]/t+1)/2,h.y=(a[u+1]/t+1)/2,l.push(h.x,h.y)}for(let d=1;d<=e;d++)r.push(d,d+1,0);this.setIndex(r),this.setAttribute("position",new se(a,3)),this.setAttribute("normal",new se(o,3)),this.setAttribute("uv",new se(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.segments,t.thetaStart,t.thetaLength)}},fe=class i extends me{constructor(t=1,e=1,n=1,s=32,r=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],d=[],u=[],p=[],m=0,_=[],f=n/2,g=0;v(),a===!1&&(t>0&&y(!0),e>0&&y(!1)),this.setIndex(h),this.setAttribute("position",new se(d,3)),this.setAttribute("normal",new se(u,3)),this.setAttribute("uv",new se(p,2));function v(){let M=new $,R=new $,b=0,x=(e-t)/n;for(let E=0;E<=r;E++){let F=[],D=E/r,k=D*(e-t)+t;for(let it=0;it<=s;it++){let X=it/s,K=X*l+o,ht=Math.sin(K),lt=Math.cos(K);R.x=k*ht,R.y=-D*n+f,R.z=k*lt,d.push(R.x,R.y,R.z),M.set(ht,x,lt).normalize(),u.push(M.x,M.y,M.z),p.push(X,1-D),F.push(m++)}_.push(F)}for(let E=0;E<s;E++)for(let F=0;F<r;F++){let D=_[F][E],k=_[F+1][E],it=_[F+1][E+1],X=_[F][E+1];(t>0||F!==0)&&(h.push(D,k,X),b+=3),(e>0||F!==r-1)&&(h.push(k,it,X),b+=3)}c.addGroup(g,b,0),g+=b}function y(M){let R=m,b=new Ut,x=new $,E=0,F=M===!0?t:e,D=M===!0?1:-1;for(let it=1;it<=s;it++)d.push(0,f*D,0),u.push(0,D,0),p.push(.5,.5),m++;let k=m;for(let it=0;it<=s;it++){let K=it/s*l+o,ht=Math.cos(K),lt=Math.sin(K);x.x=F*lt,x.y=f*D,x.z=F*ht,d.push(x.x,x.y,x.z),u.push(0,D,0),b.x=ht*.5+.5,b.y=lt*.5*D+.5,p.push(b.x,b.y),m++}for(let it=0;it<s;it++){let X=R+it,K=k+it;M===!0?h.push(K,K+1,X):h.push(K+1,K,X),E+=3}c.addGroup(g,E,M===!0?1:2),g+=E}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},mr=class i extends fe{constructor(t=1,e=1,n=32,s=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,n,s,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new i(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},$a=class i extends me{constructor(t=[],e=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:s};let r=[],a=[];o(s),c(n),h(),this.setAttribute("position",new se(r,3)),this.setAttribute("normal",new se(r.slice(),3)),this.setAttribute("uv",new se(a,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function o(v){let y=new $,M=new $,R=new $;for(let b=0;b<e.length;b+=3)p(e[b+0],y),p(e[b+1],M),p(e[b+2],R),l(y,M,R,v)}function l(v,y,M,R){let b=R+1,x=[];for(let E=0;E<=b;E++){x[E]=[];let F=v.clone().lerp(M,E/b),D=y.clone().lerp(M,E/b),k=b-E;for(let it=0;it<=k;it++)it===0&&E===b?x[E][it]=F:x[E][it]=F.clone().lerp(D,it/k)}for(let E=0;E<b;E++)for(let F=0;F<2*(b-E)-1;F++){let D=Math.floor(F/2);F%2===0?(u(x[E][D+1]),u(x[E+1][D]),u(x[E][D])):(u(x[E][D+1]),u(x[E+1][D+1]),u(x[E+1][D]))}}function c(v){let y=new $;for(let M=0;M<r.length;M+=3)y.x=r[M+0],y.y=r[M+1],y.z=r[M+2],y.normalize().multiplyScalar(v),r[M+0]=y.x,r[M+1]=y.y,r[M+2]=y.z}function h(){let v=new $;for(let y=0;y<r.length;y+=3){v.x=r[y+0],v.y=r[y+1],v.z=r[y+2];let M=f(v)/2/Math.PI+.5,R=g(v)/Math.PI+.5;a.push(M,1-R)}m(),d()}function d(){for(let v=0;v<a.length;v+=6){let y=a[v+0],M=a[v+2],R=a[v+4],b=Math.max(y,M,R),x=Math.min(y,M,R);b>.9&&x<.1&&(y<.2&&(a[v+0]+=1),M<.2&&(a[v+2]+=1),R<.2&&(a[v+4]+=1))}}function u(v){r.push(v.x,v.y,v.z)}function p(v,y){let M=v*3;y.x=t[M+0],y.y=t[M+1],y.z=t[M+2]}function m(){let v=new $,y=new $,M=new $,R=new $,b=new Ut,x=new Ut,E=new Ut;for(let F=0,D=0;F<r.length;F+=9,D+=6){v.set(r[F+0],r[F+1],r[F+2]),y.set(r[F+3],r[F+4],r[F+5]),M.set(r[F+6],r[F+7],r[F+8]),b.set(a[D+0],a[D+1]),x.set(a[D+2],a[D+3]),E.set(a[D+4],a[D+5]),R.copy(v).add(y).add(M).divideScalar(3);let k=f(R);_(b,D+0,v,k),_(x,D+2,y,k),_(E,D+4,M,k)}}function _(v,y,M,R){R<0&&v.x===1&&(a[y]=v.x-1),M.x===0&&M.z===0&&(a[y]=R/2/Math.PI+.5)}function f(v){return Math.atan2(v.z,-v.x)}function g(v){return Math.atan2(-v.y,Math.sqrt(v.x*v.x+v.z*v.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.vertices,t.indices,t.radius,t.detail)}};var Ma=new $,Sa=new $,Wl=new $,ba=new Oi,gr=class extends me{constructor(t=null,e=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:t,thresholdAngle:e},t!==null){let s=Math.pow(10,4),r=Math.cos(La*e),a=t.getIndex(),o=t.getAttribute("position"),l=a?a.count:o.count,c=[0,0,0],h=["a","b","c"],d=new Array(3),u=new Map,p=[];for(let m=0;m<l;m+=3){a?(c[0]=a.getX(m),c[1]=a.getX(m+1),c[2]=a.getX(m+2)):(c[0]=m,c[1]=m+1,c[2]=m+2);let{a:_,b:f,c:g}=ba;if(_.fromBufferAttribute(o,c[0]),f.fromBufferAttribute(o,c[1]),g.fromBufferAttribute(o,c[2]),ba.getNormal(Wl),d[0]=`${Math.round(_.x*s)},${Math.round(_.y*s)},${Math.round(_.z*s)}`,d[1]=`${Math.round(f.x*s)},${Math.round(f.y*s)},${Math.round(f.z*s)}`,d[2]=`${Math.round(g.x*s)},${Math.round(g.y*s)},${Math.round(g.z*s)}`,!(d[0]===d[1]||d[1]===d[2]||d[2]===d[0]))for(let v=0;v<3;v++){let y=(v+1)%3,M=d[v],R=d[y],b=ba[h[v]],x=ba[h[y]],E=`${M}_${R}`,F=`${R}_${M}`,D=u.get(F);D?(Wl.dot(D.normal)<=r&&(p.push(b.x,b.y,b.z),p.push(x.x,x.y,x.z)),u.set(F,null)):u.has(E)||u.set(E,{index0:c[v],index1:c[y],normal:Wl.clone()})}}for(let m of u.values())if(m){let{index0:_,index1:f}=m;Ma.fromBufferAttribute(o,_),Sa.fromBufferAttribute(o,f),p.push(Ma.x,Ma.y,Ma.z),p.push(Sa.x,Sa.y,Sa.z)}this.setAttribute("position",new se(p,3))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}},cn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Qt("Curve: .getPoint() not implemented.")}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,s=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let n=this.getLengths(),s=0,r=n.length,a;e?a=e:a=t*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=n[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===a)return s/(r-1);let h=n[s],u=n[s+1]-h,p=(a-h)/u;return(s+p)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),l=e||(a.isVector2?new Ut:new $);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){let n=new $,s=[],r=[],a=[],o=new $,l=new ee;for(let p=0;p<=t;p++){let m=p/t;s[p]=this.getTangentAt(m,new $)}r[0]=new $,a[0]=new $;let c=Number.MAX_VALUE,h=Math.abs(s[0].x),d=Math.abs(s[0].y),u=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),d<=c&&(c=d,n.set(0,1,0)),u<=c&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let p=1;p<=t;p++){if(r[p]=r[p-1].clone(),a[p]=a[p-1].clone(),o.crossVectors(s[p-1],s[p]),o.length()>Number.EPSILON){o.normalize();let m=Math.acos(ce(s[p-1].dot(s[p]),-1,1));r[p].applyMatrix4(l.makeRotationAxis(o,m))}a[p].crossVectors(s[p],r[p])}if(e===!0){let p=Math.acos(ce(r[0].dot(r[t]),-1,1));p/=t,s[0].dot(o.crossVectors(r[0],r[t]))>0&&(p=-p);for(let m=1;m<=t;m++)r[m].applyMatrix4(l.makeRotationAxis(s[m],p*m)),a[m].crossVectors(s[m],r[m])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}},ws=class extends cn{constructor(t=0,e=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new Ut){let n=e,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+t*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),d=Math.sin(this.aRotation),u=l-this.aX,p=c-this.aY;l=u*h-p*d+this.aX,c=u*d+p*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},Ka=class extends ws{constructor(t,e,n,s,r,a){super(t,e,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function Dc(){let i=0,t=0,e=0,n=0;function s(r,a,o,l){i=r,t=o,e=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,d){let u=(a-r)/c-(o-r)/(c+h)+(o-a)/h,p=(o-a)/h-(l-a)/(h+d)+(l-o)/d;u*=h,p*=h,s(a,o,u,p)},calc:function(r){let a=r*r,o=a*r;return i+t*r+e*a+n*o}}}var qh=new $,Yh=new $,Xl=new Dc,ql=new Dc,Yl=new Dc,ai=class extends cn{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new $){let n=e,s=this.points,r=s.length,a=(r-(this.closed?0:1))*t,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=s[(o-1)%r]:(Yh.subVectors(s[0],s[1]).add(s[0]),c=Yh);let d=s[o%r],u=s[(o+1)%r];if(this.closed||o+2<r?h=s[(o+2)%r]:(qh.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=qh),this.curveType==="centripetal"||this.curveType==="chordal"){let p=this.curveType==="chordal"?.5:.25,m=Math.pow(c.distanceToSquared(d),p),_=Math.pow(d.distanceToSquared(u),p),f=Math.pow(u.distanceToSquared(h),p);_<1e-4&&(_=1),m<1e-4&&(m=_),f<1e-4&&(f=_),Xl.initNonuniformCatmullRom(c.x,d.x,u.x,h.x,m,_,f),ql.initNonuniformCatmullRom(c.y,d.y,u.y,h.y,m,_,f),Yl.initNonuniformCatmullRom(c.z,d.z,u.z,h.z,m,_,f)}else this.curveType==="catmullrom"&&(Xl.initCatmullRom(c.x,d.x,u.x,h.x,this.tension),ql.initCatmullRom(c.y,d.y,u.y,h.y,this.tension),Yl.initCatmullRom(c.z,d.z,u.z,h.z,this.tension));return n.set(Xl.calc(l),ql.calc(l),Yl.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new $().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function Zh(i,t,e,n,s){let r=(n-t)*.5,a=(s-e)*.5,o=i*i,l=i*o;return(2*e-2*n+r+a)*l+(-3*e+3*n-2*r-a)*o+r*i+e}function vf(i,t){let e=1-i;return e*e*t}function yf(i,t){return 2*(1-i)*i*t}function Mf(i,t){return i*i*t}function $s(i,t,e,n){return vf(i,t)+yf(i,e)+Mf(i,n)}function Sf(i,t){let e=1-i;return e*e*e*t}function bf(i,t){let e=1-i;return 3*e*e*i*t}function Ef(i,t){return 3*(1-i)*i*i*t}function Tf(i,t){return i*i*i*t}function Ks(i,t,e,n,s){return Sf(i,t)+bf(i,e)+Ef(i,n)+Tf(i,s)}var xr=class extends cn{constructor(t=new Ut,e=new Ut,n=new Ut,s=new Ut){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new Ut){let n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Ks(t,s.x,r.x,a.x,o.x),Ks(t,s.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Qa=class extends cn{constructor(t=new $,e=new $,n=new $,s=new $){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new $){let n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Ks(t,s.x,r.x,a.x,o.x),Ks(t,s.y,r.y,a.y,o.y),Ks(t,s.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},_r=class extends cn{constructor(t=new Ut,e=new Ut){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new Ut){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new Ut){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},ja=class extends cn{constructor(t=new $,e=new $){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new $){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new $){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},vr=class extends cn{constructor(t=new Ut,e=new Ut,n=new Ut){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new Ut){let n=e,s=this.v0,r=this.v1,a=this.v2;return n.set($s(t,s.x,r.x,a.x),$s(t,s.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},yr=class extends cn{constructor(t=new $,e=new $,n=new $){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new $){let n=e,s=this.v0,r=this.v1,a=this.v2;return n.set($s(t,s.x,r.x,a.x),$s(t,s.y,r.y,a.y),$s(t,s.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Mr=class extends cn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new Ut){let n=e,s=this.points,r=(s.length-1)*t,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],h=s[a>s.length-2?s.length-1:a+1],d=s[a>s.length-3?s.length-1:a+2];return n.set(Zh(o,l.x,c.x,h.x,d.x),Zh(o,l.y,c.y,h.y,d.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new Ut().fromArray(s))}return this}},to=Object.freeze({__proto__:null,ArcCurve:Ka,CatmullRomCurve3:ai,CubicBezierCurve:xr,CubicBezierCurve3:Qa,EllipseCurve:ws,LineCurve:_r,LineCurve3:ja,QuadraticBezierCurve:vr,QuadraticBezierCurve3:yr,SplineCurve:Mr}),eo=class extends cn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new to[n](e,t))}return this}getPoint(t,e){let n=t*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let a=s[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}r++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let n=0,s=this.curves.length;n<s;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],n;for(let s=0,r=this.curves;s<r.length;s++){let a=r[s],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){let h=l[c];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this.cacheLengths=null,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){let s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(new to[s.type]().fromJSON(s))}return this.cacheLengths=null,this}},Sr=class extends eo{constructor(t){super(),this.type="Path",this.currentPoint=new Ut,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let n=new _r(this.currentPoint.clone(),new Ut(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,s){let r=new vr(this.currentPoint.clone(),new Ut(t,e),new Ut(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(t,e,n,s,r,a){let o=new xr(this.currentPoint.clone(),new Ut(t,e),new Ut(n,s),new Ut(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),n=new Mr(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,s,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,n,s,r,a),this}absarc(t,e,n,s,r,a){return this.absellipse(t,e,n,n,s,r,a),this}ellipse(t,e,n,s,r,a,o,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,n,s,r,a,o,l),this}absellipse(t,e,n,s,r,a,o,l){let c=new ws(t,e,n,s,r,a,o,l);if(this.curves.length>0){let d=c.getPoint(0);d.equals(this.currentPoint)||this.lineTo(d.x,d.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},hn=class extends Sr{constructor(t){super(t),this.uuid=Ti(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let n=0,s=this.holes.length;n<s;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){let s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(new Sr().fromJSON(s))}return this}};function wf(i,t,e=2){let n=t&&t.length,s=n?t[0]*e:i.length,r=Wu(i,0,s,e,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(n&&(r=If(i,t,r,e)),i.length>80*e){o=i[0],l=i[1];let h=o,d=l;for(let u=e;u<s;u+=e){let p=i[u],m=i[u+1];p<o&&(o=p),m<l&&(l=m),p>h&&(h=p),m>d&&(d=m)}c=Math.max(h-o,d-l),c=c!==0?32767/c:0}return br(r,a,e,o,l,c,0),a}function Wu(i,t,e,n,s){let r;if(s===kf(i,t,e,n)>0)for(let a=t;a<e;a+=n)r=Jh(a/n|0,i[a],i[a+1],r);else for(let a=e-n;a>=t;a-=n)r=Jh(a/n|0,i[a],i[a+1],r);return r&&As(r,r.next)&&(Tr(r),r=r.next),r}function zi(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(As(e,e.next)||Re(e.prev,e,e.next)===0)){if(Tr(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function br(i,t,e,n,s,r,a){if(!i)return;!a&&r&&Ff(i,n,s,r);let o=i;for(;i.prev!==i.next;){let l=i.prev,c=i.next;if(r?Rf(i,n,s,r):Af(i)){t.push(l.i,i.i,c.i),Tr(i),i=c.next,o=c.next;continue}if(i=c,i===o){a?a===1?(i=Cf(zi(i),t),br(i,t,e,n,s,r,2)):a===2&&Pf(i,t,e,n,s,r):br(zi(i),t,e,n,s,r,1);break}}}function Af(i){let t=i.prev,e=i,n=i.next;if(Re(t,e,n)>=0)return!1;let s=t.x,r=e.x,a=n.x,o=t.y,l=e.y,c=n.y,h=Math.min(s,r,a),d=Math.min(o,l,c),u=Math.max(s,r,a),p=Math.max(o,l,c),m=n.next;for(;m!==t;){if(m.x>=h&&m.x<=u&&m.y>=d&&m.y<=p&&Js(s,o,r,l,a,c,m.x,m.y)&&Re(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function Rf(i,t,e,n){let s=i.prev,r=i,a=i.next;if(Re(s,r,a)>=0)return!1;let o=s.x,l=r.x,c=a.x,h=s.y,d=r.y,u=a.y,p=Math.min(o,l,c),m=Math.min(h,d,u),_=Math.max(o,l,c),f=Math.max(h,d,u),g=tc(p,m,t,e,n),v=tc(_,f,t,e,n),y=i.prevZ,M=i.nextZ;for(;y&&y.z>=g&&M&&M.z<=v;){if(y.x>=p&&y.x<=_&&y.y>=m&&y.y<=f&&y!==s&&y!==a&&Js(o,h,l,d,c,u,y.x,y.y)&&Re(y.prev,y,y.next)>=0||(y=y.prevZ,M.x>=p&&M.x<=_&&M.y>=m&&M.y<=f&&M!==s&&M!==a&&Js(o,h,l,d,c,u,M.x,M.y)&&Re(M.prev,M,M.next)>=0))return!1;M=M.nextZ}for(;y&&y.z>=g;){if(y.x>=p&&y.x<=_&&y.y>=m&&y.y<=f&&y!==s&&y!==a&&Js(o,h,l,d,c,u,y.x,y.y)&&Re(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;M&&M.z<=v;){if(M.x>=p&&M.x<=_&&M.y>=m&&M.y<=f&&M!==s&&M!==a&&Js(o,h,l,d,c,u,M.x,M.y)&&Re(M.prev,M,M.next)>=0)return!1;M=M.nextZ}return!0}function Cf(i,t){let e=i;do{let n=e.prev,s=e.next.next;!As(n,s)&&qu(n,e,e.next,s)&&Er(n,s)&&Er(s,n)&&(t.push(n.i,e.i,s.i),Tr(e),Tr(e.next),e=i=s),e=e.next}while(e!==i);return zi(e)}function Pf(i,t,e,n,s,r){let a=i;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&zf(a,o)){let l=Yu(a,o);a=zi(a,a.next),l=zi(l,l.next),br(a,t,e,n,s,r,0),br(l,t,e,n,s,r,0);return}o=o.next}a=a.next}while(a!==i)}function If(i,t,e,n){let s=[];for(let r=0,a=t.length;r<a;r++){let o=t[r]*n,l=r<a-1?t[r+1]*n:i.length,c=Wu(i,o,l,n,!1);c===c.next&&(c.steiner=!0),s.push(Bf(c))}s.sort(Lf);for(let r=0;r<s.length;r++)e=Df(s[r],e);return e}function Lf(i,t){let e=i.x-t.x;if(e===0&&(e=i.y-t.y,e===0)){let n=(i.next.y-i.y)/(i.next.x-i.x),s=(t.next.y-t.y)/(t.next.x-t.x);e=n-s}return e}function Df(i,t){let e=Nf(i,t);if(!e)return t;let n=Yu(e,i);return zi(n,n.next),zi(e,e.next)}function Nf(i,t){let e=t,n=i.x,s=i.y,r=-1/0,a;if(As(i,e))return e;do{if(As(i,e.next))return e.next;if(s<=e.y&&s>=e.next.y&&e.next.y!==e.y){let d=e.x+(s-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(d<=n&&d>r&&(r=d,a=e.x<e.next.x?e:e.next,d===n))return a}e=e.next}while(e!==t);if(!a)return null;let o=a,l=a.x,c=a.y,h=1/0;e=a;do{if(n>=e.x&&e.x>=l&&n!==e.x&&Xu(s<c?n:r,s,l,c,s<c?r:n,s,e.x,e.y)){let d=Math.abs(s-e.y)/(n-e.x);Er(e,i)&&(d<h||d===h&&(e.x>a.x||e.x===a.x&&Uf(a,e)))&&(a=e,h=d)}e=e.next}while(e!==o);return a}function Uf(i,t){return Re(i.prev,i,t.prev)<0&&Re(t.next,i,i.next)<0}function Ff(i,t,e,n){let s=i;do s.z===0&&(s.z=tc(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,Of(s)}function Of(i){let t,e=1;do{let n=i,s;i=null;let r=null;for(t=0;n;){t++;let a=n,o=0;for(let c=0;c<e&&(o++,a=a.nextZ,!!a);c++);let l=e;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||n.z<=a.z)?(s=n,n=n.nextZ,o--):(s=a,a=a.nextZ,l--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;n=a}r.nextZ=null,e*=2}while(t>1);return i}function tc(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function Bf(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function Xu(i,t,e,n,s,r,a,o){return(s-a)*(t-o)>=(i-a)*(r-o)&&(i-a)*(n-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(s-a)*(n-o)}function Js(i,t,e,n,s,r,a,o){return!(i===a&&t===o)&&Xu(i,t,e,n,s,r,a,o)}function zf(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!Hf(i,t)&&(Er(i,t)&&Er(t,i)&&Gf(i,t)&&(Re(i.prev,i,t.prev)||Re(i,t.prev,t))||As(i,t)&&Re(i.prev,i,i.next)>0&&Re(t.prev,t,t.next)>0)}function Re(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function As(i,t){return i.x===t.x&&i.y===t.y}function qu(i,t,e,n){let s=Ta(Re(i,t,e)),r=Ta(Re(i,t,n)),a=Ta(Re(e,n,i)),o=Ta(Re(e,n,t));return!!(s!==r&&a!==o||s===0&&Ea(i,e,t)||r===0&&Ea(i,n,t)||a===0&&Ea(e,i,n)||o===0&&Ea(e,t,n))}function Ea(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function Ta(i){return i>0?1:i<0?-1:0}function Hf(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&qu(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function Er(i,t){return Re(i.prev,i,i.next)<0?Re(i,t,i.next)>=0&&Re(i,i.prev,t)>=0:Re(i,t,i.prev)<0||Re(i,i.next,t)<0}function Gf(i,t){let e=i,n=!1,s=(i.x+t.x)/2,r=(i.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function Yu(i,t){let e=ec(i.i,i.x,i.y),n=ec(t.i,t.x,t.y),s=i.next,r=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function Jh(i,t,e,n){let s=ec(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function Tr(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function ec(i,t,e){return{i,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function kf(i,t,e,n){let s=0;for(let r=t,a=e-n;r<e;r+=n)s+=(i[a]-i[r])*(i[r+1]+i[a+1]),a=r;return s}var nc=class{static triangulate(t,e,n=2){return wf(t,e,n)}},Ui=class i{static area(t){let e=t.length,n=0;for(let s=e-1,r=0;r<e;s=r++)n+=t[s].x*t[r].y-t[r].x*t[s].y;return n*.5}static isClockWise(t){return i.area(t)<0}static triangulateShape(t,e){let n=[],s=[],r=[];$h(t),Kh(n,t);let a=t.length;e.forEach($h);for(let l=0;l<e.length;l++)s.push(a),a+=e[l].length,Kh(n,e[l]);let o=nc.triangulate(n,s);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function $h(i){let t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function Kh(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}var _n=class i extends me{constructor(t=new hn([new Ut(.5,.5),new Ut(-.5,.5),new Ut(-.5,-.5),new Ut(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];let n=this,s=[],r=[];for(let o=0,l=t.length;o<l;o++){let c=t[o];a(c)}this.setAttribute("position",new se(s,3)),this.setAttribute("uv",new se(r,2)),this.computeVertexNormals();function a(o){let l=[],c=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,d=e.depth!==void 0?e.depth:1,u=e.bevelEnabled!==void 0?e.bevelEnabled:!0,p=e.bevelThickness!==void 0?e.bevelThickness:.2,m=e.bevelSize!==void 0?e.bevelSize:p-.1,_=e.bevelOffset!==void 0?e.bevelOffset:0,f=e.bevelSegments!==void 0?e.bevelSegments:3,g=e.extrudePath,v=e.UVGenerator!==void 0?e.UVGenerator:Vf,y,M=!1,R,b,x,E;if(g){y=g.getSpacedPoints(h),M=!0,u=!1;let O=g.isCatmullRomCurve3?g.closed:!1;R=g.computeFrenetFrames(h,O),b=new $,x=new $,E=new $}u||(f=0,p=0,m=0,_=0);let F=o.extractPoints(c),D=F.shape,k=F.holes;!Ui.isClockWise(D)&&(D=D.reverse());for(let O=0,H=k.length;O<H;O++){let Q=k[O];Ui.isClockWise(Q)&&(k[O]=Q.reverse())}function X(O){let Q=10000000000000001e-36,q=O[0];for(let j=1;j<=O.length;j++){let U=j%O.length,L=O[U],Z=L.x-q.x,I=L.y-q.y,W=Z*Z+I*I,A=Math.max(Math.abs(L.x),Math.abs(L.y),Math.abs(q.x),Math.abs(q.y)),wt=Q*A*A;if(W<=wt){O.splice(U,1),j--;continue}q=L}}X(D),k.forEach(X);let K=k.length,ht=D;for(let O=0;O<K;O++){let H=k[O];D=D.concat(H)}function lt(O,H,Q){return H||Kt("ExtrudeGeometry: vec does not exist"),O.clone().addScaledVector(H,Q)}let rt=D.length;function _t(O,H,Q){let q,j,U,L=O.x-H.x,Z=O.y-H.y,I=Q.x-O.x,W=Q.y-O.y,A=L*L+Z*Z,wt=L*W-Z*I;if(Math.abs(wt)>Number.EPSILON){let mt=Math.sqrt(A),Rt=Math.sqrt(I*I+W*W),et=H.x-Z/mt,Tt=H.y+L/mt,ut=Q.x-W/Rt,Pt=Q.y+I/Rt,P=((ut-et)*W-(Pt-Tt)*I)/(L*W-Z*I);q=et+L*P-O.x,j=Tt+Z*P-O.y;let S=q*q+j*j;if(S<=2)return new Ut(q,j);U=Math.sqrt(S/2)}else{let mt=!1;L>Number.EPSILON?I>Number.EPSILON&&(mt=!0):L<-Number.EPSILON?I<-Number.EPSILON&&(mt=!0):Math.sign(Z)===Math.sign(W)&&(mt=!0),mt?(q=-Z,j=L,U=Math.sqrt(A)):(q=L,j=Z,U=Math.sqrt(A/2))}return new Ut(q/U,j/U)}let at=[];for(let O=0,H=ht.length,Q=H-1,q=O+1;O<H;O++,Q++,q++)Q===H&&(Q=0),q===H&&(q=0),at[O]=_t(ht[O],ht[Q],ht[q]);let dt=[],xt,Ct=at.concat();for(let O=0,H=K;O<H;O++){let Q=k[O];xt=[];for(let q=0,j=Q.length,U=j-1,L=q+1;q<j;q++,U++,L++)U===j&&(U=0),L===j&&(L=0),xt[q]=_t(Q[q],Q[U],Q[L]);dt.push(xt),Ct=Ct.concat(xt)}let C;if(f===0)C=Ui.triangulateShape(ht,k);else{let O=[],H=[];for(let Q=0;Q<f;Q++){let q=Q/f,j=p*Math.cos(q*Math.PI/2),U=m*Math.sin(q*Math.PI/2)+_;for(let L=0,Z=ht.length;L<Z;L++){let I=lt(ht[L],at[L],U);z(I.x,I.y,-j),q===0&&O.push(I)}for(let L=0,Z=K;L<Z;L++){let I=k[L];xt=dt[L];let W=[];for(let A=0,wt=I.length;A<wt;A++){let mt=lt(I[A],xt[A],U);z(mt.x,mt.y,-j),q===0&&W.push(mt)}q===0&&H.push(W)}}C=Ui.triangulateShape(O,H)}let N=C.length,J=m+_;for(let O=0;O<rt;O++){let H=u?lt(D[O],Ct[O],J):D[O];M?(x.copy(R.normals[0]).multiplyScalar(H.x),b.copy(R.binormals[0]).multiplyScalar(H.y),E.copy(y[0]).add(x).add(b),z(E.x,E.y,E.z)):z(H.x,H.y,0)}for(let O=1;O<=h;O++)for(let H=0;H<rt;H++){let Q=u?lt(D[H],Ct[H],J):D[H];M?(x.copy(R.normals[O]).multiplyScalar(Q.x),b.copy(R.binormals[O]).multiplyScalar(Q.y),E.copy(y[O]).add(x).add(b),z(E.x,E.y,E.z)):z(Q.x,Q.y,d/h*O)}for(let O=f-1;O>=0;O--){let H=O/f,Q=p*Math.cos(H*Math.PI/2),q=m*Math.sin(H*Math.PI/2)+_;for(let j=0,U=ht.length;j<U;j++){let L=lt(ht[j],at[j],q);z(L.x,L.y,d+Q)}for(let j=0,U=k.length;j<U;j++){let L=k[j];xt=dt[j];for(let Z=0,I=L.length;Z<I;Z++){let W=lt(L[Z],xt[Z],q);M?z(W.x,W.y+y[h-1].y,y[h-1].x+Q):z(W.x,W.y,d+Q)}}}T(),B();function T(){let O=s.length/3;if(u){let H=0,Q=rt*H;for(let q=0;q<N;q++){let j=C[q];nt(j[2]+Q,j[1]+Q,j[0]+Q)}H=h+f*2,Q=rt*H;for(let q=0;q<N;q++){let j=C[q];nt(j[0]+Q,j[1]+Q,j[2]+Q)}}else{for(let H=0;H<N;H++){let Q=C[H];nt(Q[2],Q[1],Q[0])}for(let H=0;H<N;H++){let Q=C[H];nt(Q[0]+rt*h,Q[1]+rt*h,Q[2]+rt*h)}}n.addGroup(O,s.length/3-O,0)}function B(){let O=s.length/3,H=0;G(ht,H),H+=ht.length;for(let Q=0,q=k.length;Q<q;Q++){let j=k[Q];G(j,H),H+=j.length}n.addGroup(O,s.length/3-O,1)}function G(O,H){let Q=O.length;for(;--Q>=0;){let q=Q,j=Q-1;j<0&&(j=O.length-1);for(let U=0,L=h+f*2;U<L;U++){let Z=rt*U,I=rt*(U+1),W=H+q+Z,A=H+j+Z,wt=H+j+I,mt=H+q+I;tt(W,A,wt,mt)}}}function z(O,H,Q){l.push(O),l.push(H),l.push(Q)}function nt(O,H,Q){Y(O),Y(H),Y(Q);let q=s.length/3,j=v.generateTopUV(n,s,q-3,q-2,q-1);pt(j[0]),pt(j[1]),pt(j[2])}function tt(O,H,Q,q){Y(O),Y(H),Y(q),Y(H),Y(Q),Y(q);let j=s.length/3,U=v.generateSideWallUV(n,s,j-6,j-3,j-2,j-1);pt(U[0]),pt(U[1]),pt(U[3]),pt(U[1]),pt(U[2]),pt(U[3])}function Y(O){s.push(l[O*3+0]),s.push(l[O*3+1]),s.push(l[O*3+2])}function pt(O){r.push(O.x),r.push(O.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return Wf(e,n,t)}static fromJSON(t,e){let n=[];for(let r=0,a=t.shapes.length;r<a;r++){let o=e[t.shapes[r]];n.push(o)}let s=t.options.extrudePath;return s!==void 0&&(t.options.extrudePath=new to[s.type]().fromJSON(s)),new i(n,t.options)}},Vf={generateTopUV:function(i,t,e,n,s){let r=t[e*3],a=t[e*3+1],o=t[n*3],l=t[n*3+1],c=t[s*3],h=t[s*3+1];return[new Ut(r,a),new Ut(o,l),new Ut(c,h)]},generateSideWallUV:function(i,t,e,n,s,r){let a=t[e*3],o=t[e*3+1],l=t[e*3+2],c=t[n*3],h=t[n*3+1],d=t[n*3+2],u=t[s*3],p=t[s*3+1],m=t[s*3+2],_=t[r*3],f=t[r*3+1],g=t[r*3+2];return Math.abs(o-h)<Math.abs(a-c)?[new Ut(a,1-l),new Ut(c,1-d),new Ut(u,1-m),new Ut(_,1-g)]:[new Ut(o,1-l),new Ut(h,1-d),new Ut(p,1-m),new Ut(f,1-g)]}};function Wf(i,t,e){if(e.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){let r=i[n];e.shapes.push(r.uuid)}else e.shapes.push(i.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}var Hi=class i extends me{constructor(t=[new Ut(0,-.5),new Ut(.5,0),new Ut(0,.5)],e=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:s},e=Math.floor(e),s=ce(s,0,Math.PI*2);let r=[],a=[],o=[],l=[],c=[],h=1/e,d=new $,u=new Ut,p=new $,m=new $,_=new $,f=0,g=0;for(let v=0;v<=t.length-1;v++)switch(v){case 0:f=t[v+1].x-t[v].x,g=t[v+1].y-t[v].y,p.x=g*1,p.y=-f,p.z=g*0,_.copy(p),p.normalize(),l.push(p.x,p.y,p.z);break;case t.length-1:_.normalize(),l.push(_.x,_.y,_.z);break;default:f=t[v+1].x-t[v].x,g=t[v+1].y-t[v].y,p.x=g*1,p.y=-f,p.z=g*0,m.copy(p),p.x+=_.x,p.y+=_.y,p.z+=_.z,p.normalize(),l.push(p.x,p.y,p.z),_.copy(m)}for(let v=0;v<=e;v++){let y=n+v*h*s,M=Math.sin(y),R=Math.cos(y);for(let b=0;b<=t.length-1;b++){d.x=t[b].x*M,d.y=t[b].y,d.z=t[b].x*R,a.push(d.x,d.y,d.z),u.x=v/e,u.y=b/(t.length-1),o.push(u.x,u.y);let x=l[3*b+0]*M,E=l[3*b+1],F=l[3*b+0]*R;c.push(x,E,F)}}for(let v=0;v<e;v++)for(let y=0;y<t.length-1;y++){let M=y+v*t.length,R=M,b=M+t.length,x=M+t.length+1,E=M+1;r.push(R,b,E),r.push(x,E,b)}this.setIndex(r),this.setAttribute("position",new se(a,3)),this.setAttribute("uv",new se(o,2)),this.setAttribute("normal",new se(c,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.points,t.segments,t.phiStart,t.phiLength)}};var vn=class i extends me{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,d=t/o,u=e/l,p=[],m=[],_=[],f=[];for(let g=0;g<h;g++){let v=g*u-a;for(let y=0;y<c;y++){let M=y*d-r;m.push(M,-v,0),_.push(0,0,1),f.push(y/o),f.push(1-g/l)}}for(let g=0;g<l;g++)for(let v=0;v<o;v++){let y=v+c*g,M=v+c*(g+1),R=v+1+c*(g+1),b=v+1+c*g;p.push(y,M,b),p.push(M,R,b)}this.setIndex(p),this.setAttribute("position",new se(m,3)),this.setAttribute("normal",new se(_,3)),this.setAttribute("uv",new se(f,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},Rs=class i extends me{constructor(t=.5,e=1,n=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:a},n=Math.max(3,n),s=Math.max(1,s);let o=[],l=[],c=[],h=[],d=t,u=(e-t)/s,p=new $,m=new Ut;for(let _=0;_<=s;_++){for(let f=0;f<=n;f++){let g=r+f/n*a;p.x=d*Math.cos(g),p.y=d*Math.sin(g),l.push(p.x,p.y,p.z),c.push(0,0,1),m.x=(p.x/e+1)/2,m.y=(p.y/e+1)/2,h.push(m.x,m.y)}d+=u}for(let _=0;_<s;_++){let f=_*(n+1);for(let g=0;g<n;g++){let v=g+f,y=v,M=v+n+1,R=v+n+2,b=v+1;o.push(y,M,b),o.push(M,R,b)}}this.setIndex(o),this.setAttribute("position",new se(l,3)),this.setAttribute("normal",new se(c,3)),this.setAttribute("uv",new se(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}};var we=class i extends me{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let l=Math.min(a+o,Math.PI),c=0,h=[],d=new $,u=new $,p=[],m=[],_=[],f=[];for(let g=0;g<=n;g++){let v=[],y=g/n,M=a+y*o,R=t*Math.cos(M),b=Math.sqrt(t*t-R*R),x=0;g===0&&a===0?x=.5/e:g===n&&l===Math.PI&&(x=-.5/e);for(let E=0;E<=e;E++){let F=E/e,D=s+F*r;d.x=-b*Math.cos(D),d.y=R,d.z=b*Math.sin(D),m.push(d.x,d.y,d.z),u.copy(d).normalize(),_.push(u.x,u.y,u.z),f.push(F+x,1-y),v.push(c++)}h.push(v)}for(let g=0;g<n;g++)for(let v=0;v<e;v++){let y=h[g][v+1],M=h[g][v],R=h[g+1][v],b=h[g+1][v+1];(g!==0||a>0)&&p.push(y,M,b),(g!==n-1||l<Math.PI)&&p.push(M,R,b)}this.setIndex(p),this.setAttribute("position",new se(m,3)),this.setAttribute("normal",new se(_,3)),this.setAttribute("uv",new se(f,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},Cs=class i extends $a{constructor(t=1,e=0){let n=[1,1,1,-1,-1,1,-1,1,-1,1,-1,-1],s=[2,1,0,0,3,2,1,3,0,2,3,1];super(n,s,t,e),this.type="TetrahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new i(t.radius,t.detail)}},oi=class i extends me{constructor(t=1,e=.4,n=12,s=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:r,thetaStart:a,thetaLength:o},n=Math.floor(n),s=Math.floor(s);let l=[],c=[],h=[],d=[],u=new $,p=new $,m=new $;for(let _=0;_<=n;_++){let f=a+_/n*o;for(let g=0;g<=s;g++){let v=g/s*r;p.x=(t+e*Math.cos(f))*Math.cos(v),p.y=(t+e*Math.cos(f))*Math.sin(v),p.z=e*Math.sin(f),c.push(p.x,p.y,p.z),u.x=t*Math.cos(v),u.y=t*Math.sin(v),m.subVectors(p,u).normalize(),h.push(m.x,m.y,m.z),d.push(g/s),d.push(_/n)}}for(let _=1;_<=n;_++)for(let f=1;f<=s;f++){let g=(s+1)*_+f-1,v=(s+1)*(_-1)+f-1,y=(s+1)*(_-1)+f,M=(s+1)*_+f;l.push(g,v,M),l.push(v,y,M)}this.setIndex(l),this.setAttribute("position",new se(c,3)),this.setAttribute("normal",new se(h,3)),this.setAttribute("uv",new se(d,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};var _i=class i extends me{constructor(t=new yr(new $(-1,-1,0),new $(-1,1,0),new $(1,1,0)),e=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:n,radialSegments:s,closed:r};let a=t.computeFrenetFrames(e,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new $,l=new $,c=new Ut,h=new $,d=[],u=[],p=[],m=[];_(),this.setIndex(m),this.setAttribute("position",new se(d,3)),this.setAttribute("normal",new se(u,3)),this.setAttribute("uv",new se(p,2));function _(){for(let y=0;y<e;y++)f(y);f(r===!1?e:0),v(),g()}function f(y){h=t.getPointAt(y/e,h);let M=a.normals[y],R=a.binormals[y];for(let b=0;b<=s;b++){let x=b/s*Math.PI*2,E=Math.sin(x),F=-Math.cos(x);l.x=F*M.x+E*R.x,l.y=F*M.y+E*R.y,l.z=F*M.z+E*R.z,l.normalize(),u.push(l.x,l.y,l.z),o.x=h.x+n*l.x,o.y=h.y+n*l.y,o.z=h.z+n*l.z,d.push(o.x,o.y,o.z)}}function g(){for(let y=1;y<=e;y++)for(let M=1;M<=s;M++){let R=(s+1)*(y-1)+(M-1),b=(s+1)*y+(M-1),x=(s+1)*y+M,E=(s+1)*(y-1)+M;m.push(R,b,E),m.push(b,x,E)}}function v(){for(let y=0;y<=e;y++)for(let M=0;M<=s;M++)c.x=y/e,c.y=M/s,p.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this.tangents=t.tangents,this.normals=t.normals,this.binormals=t.binormals,this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new i(new to[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};function Xi(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];if(Qh(s))s.isRenderTargetTexture?(Qt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone();else if(Array.isArray(s))if(Qh(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();t[e][n]=r}else t[e][n]=s.slice();else t[e][n]=s}}return t}function Ye(i){let t={};for(let e=0;e<i.length;e++){let n=Xi(i[e]);for(let s in n)t[s]=n[s]}return t}function Qh(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function Xf(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function Nc(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:de.workingColorSpace}var Zu={clone:Xi,merge:Ye},qf=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Yf=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Wn=class extends Rn{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=qf,this.fragmentShader=Yf,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Xi(t.uniforms),this.uniformsGroups=Xf(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let s=t.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=e[s.value]||null;break;case"c":this.uniforms[n].value=new ne().setHex(s.value);break;case"v2":this.uniforms[n].value=new Ut().fromArray(s.value);break;case"v3":this.uniforms[n].value=new $().fromArray(s.value);break;case"v4":this.uniforms[n].value=new be().fromArray(s.value);break;case"m3":this.uniforms[n].value=new ie().fromArray(s.value);break;case"m4":this.uniforms[n].value=new ee().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},no=class extends Wn{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Ge=class extends Rn{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new ne(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new ne(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=sl,this.normalScale=new Ut(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new gn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};var io=class extends Rn{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Ru,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},so=class extends Rn{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};var wr=class extends si{constructor(t){super(),this.isLineDashedMaterial=!0,this.type="LineDashedMaterial",this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(t)}copy(t){return super.copy(t),this.scale=t.scale,this.dashSize=t.dashSize,this.gapSize=t.gapSize,this}};function us(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function wa(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var vi=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let a;e:{i:if(!(t<s)){for(let o=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=e[++n],t<s)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=e[--n-1],t>=r)break t}a=n,n=0;break e}break n}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let a=0;a!==s;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},ro=class extends vi{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:$l,endingEnd:$l}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,a=t+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Kl:r=t,o=2*e-n;break;case Ql:r=s.length-2,o=e+s[r]-s[r+1];break;default:r=t,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Kl:a=t,l=2*n-e;break;case Ql:a=1,l=n+s[1]-s[0];break;default:a=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,d=this._offsetNext,u=this._weightPrev,p=this._weightNext,m=(n-e)/(s-e),_=m*m,f=_*m,g=-u*f+2*u*_-u*m,v=(1+u)*f+(-1.5-2*u)*_+(-.5+u)*m+1,y=(-1-p)*f+(1.5+p)*_+.5*m,M=p*f-p*_;for(let R=0;R!==o;++R)r[R]=g*a[h+R]+v*a[c+R]+y*a[l+R]+M*a[d+R];return r}},ao=class extends vi{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(n-e)/(s-e),d=1-h;for(let u=0;u!==o;++u)r[u]=a[c+u]*d+a[l+u]*h;return r}},oo=class extends vi{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},lo=class extends vi{interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this.inTangents,d=this.outTangents;if(!h||!d){let m=(n-e)/(s-e),_=1-m;for(let f=0;f!==o;++f)r[f]=a[c+f]*_+a[l+f]*m;return r}let u=o*2,p=t-1;for(let m=0;m!==o;++m){let _=a[c+m],f=a[l+m],g=p*u+m*2,v=d[g],y=d[g+1],M=t*u+m*2,R=h[M],b=h[M+1],x=Jf(n,e,v,R,s);r[m]=Ju(x,_,y,b,f)}return r}};function Ju(i,t,e,n,s){let r=1-i;return r*r*r*t+3*r*r*i*e+3*r*i*i*n+i*i*i*s}function Zf(i,t,e,n,s){let r=1-i;return 3*r*r*(e-t)+6*r*i*(n-e)+3*i*i*(s-n)}function Jf(i,t,e,n,s){let r=(i-t)/(s-t);for(let a=0;a<8;a++){let o=Ju(r,t,e,n,s)-i;if(Math.abs(o)<1e-10)break;let l=Zf(r,t,e,n,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var un=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=us(e,this.TimeBufferType),this.values=us(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:us(t.times,Array),values:us(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s),wa(t.settings)&&(n.settings={inTangents:us(t.settings.inTangents,Array),outTangents:us(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new oo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new ao(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new ro(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new lo(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Qs:e=this.InterpolantFactoryMethodDiscrete;break;case Ga:e=this.InterpolantFactoryMethodLinear;break;case Pa:e=this.InterpolantFactoryMethodSmooth;break;case Jl:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Qt("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Qs;case this.InterpolantFactoryMethodLinear:return Ga;case this.InterpolantFactoryMethodSmooth:return Pa;case this.InterpolantFactoryMethodBezier:return Jl}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t;wa(this.settings)&&(jh(this.settings.inTangents,t),jh(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t;wa(this.settings)&&(tu(this.settings.inTangents,t),tu(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Kt("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(Kt("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){Kt("KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){Kt("KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(s!==void 0&&$d(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){Kt("KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Pa,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],h=t[o+1];if(c!==h&&(o!==1||c!==t[0]))if(s)l=!0;else{let d=o*n,u=d-n,p=d+n;for(let m=0;m!==n;++m){let _=e[d+m];if(_!==e[u+m]||_!==e[p+m]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let d=o*n,u=a*n;for(let p=0;p!==n;++p)e[u+p]=e[d+p]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,wa(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function jh(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]+=t}function tu(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]*=t}un.prototype.ValueTypeName="";un.prototype.TimeBufferType=Float32Array;un.prototype.ValueBufferType=Float32Array;un.prototype.DefaultInterpolation=Ga;var yi=class extends un{constructor(t,e,n){super(t,e,n)}};yi.prototype.ValueTypeName="bool";yi.prototype.ValueBufferType=Array;yi.prototype.DefaultInterpolation=Qs;yi.prototype.InterpolantFactoryMethodLinear=void 0;yi.prototype.InterpolantFactoryMethodSmooth=void 0;var co=class extends un{constructor(t,e,n,s){super(t,e,n,s)}};co.prototype.ValueTypeName="color";var ho=class extends un{constructor(t,e,n,s){super(t,e,n,s)}};ho.prototype.ValueTypeName="number";var uo=class extends vi{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-e)/(s-e),c=t*o;for(let h=c+o;c!==h;c+=4)Hn.slerpFlat(r,0,a,c-o,a,c,l);return r}},Ar=class extends un{constructor(t,e,n,s){super(t,e,n,s)}InterpolantFactoryMethodLinear(t){return new uo(this.times,this.values,this.getValueSize(),t)}};Ar.prototype.ValueTypeName="quaternion";Ar.prototype.InterpolantFactoryMethodSmooth=void 0;var Mi=class extends un{constructor(t,e,n){super(t,e,n)}};Mi.prototype.ValueTypeName="string";Mi.prototype.ValueBufferType=Array;Mi.prototype.DefaultInterpolation=Qs;Mi.prototype.InterpolantFactoryMethodLinear=void 0;Mi.prototype.InterpolantFactoryMethodSmooth=void 0;var fo=class extends un{constructor(t,e,n,s){super(t,e,n,s)}};fo.prototype.ValueTypeName="vector";var po=class{constructor(t,e,n){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,d){return c.push(h,d),this},this.removeHandler=function(h){let d=c.indexOf(h);return d!==-1&&c.splice(d,2),this},this.getHandler=function(h){for(let d=0,u=c.length;d<u;d+=2){let p=c[d],m=c[d+1];if(p.global&&(p.lastIndex=0),p.test(h))return m}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},$u=new po,mo=class{constructor(t){this.manager=t!==void 0?t:$u,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};mo.DEFAULT_MATERIAL_NAME="__DEFAULT";var Rr=class extends ke{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new ne(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},li=class extends Rr{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(ke.DEFAULT_UP),this.updateMatrix(),this.groundColor=new ne(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},Zl=new ee,eu=new $,nu=new $,go=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ut(512,512),this.mapType=nn,this.map=null,this.mapPass=null,this.matrix=new ee,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new xi,this._frameExtents=new Ut(1,1),this._viewportCount=1,this._viewports=[new be(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;eu.setFromMatrixPosition(t.matrixWorld),e.position.copy(eu),nu.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(nu),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,s){Zl.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(Zl,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;t.coordinateSystem===xs||t.reversedDepth?e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),e.multiply(Zl)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this.filterNode=t.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.autoUpdate=this.autoUpdate,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},Aa=new $,Ra=new Hn,Un=new $,Cr=class extends ke{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ee,this.projectionMatrix=new ee,this.projectionMatrixInverse=new ee,this.coordinateSystem=mn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(Aa,Ra,Un),Un.x===1&&Un.y===1&&Un.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Aa,Ra,Un.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){let s=super.updateWorldMatrix(t,e,n);return this.matrixWorld.decompose(Aa,Ra,Un),Un.x===1&&Un.y===1&&Un.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Aa,Ra,Un.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},gi=new $,iu=new Ut,su=new Ut,Fe=class extends Cr{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=ka*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(La*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return ka*2*Math.atan(Math.tan(La*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){gi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(gi.x,gi.y).multiplyScalar(-t/gi.z),gi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(gi.x,gi.y).multiplyScalar(-t/gi.z)}getViewSize(t,e){return this.getViewBounds(t,iu,su),e.subVectors(su,iu)}setViewOffset(t,e,n,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(La*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,e-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var Pr=class extends Cr{constructor(t=-1,e=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,a=n+t,o=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},ic=class extends go{constructor(){super(new Pr(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},ci=class extends Rr{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(ke.DEFAULT_UP),this.updateMatrix(),this.target=new ke,this.shadow=new ic}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var ds=-90,fs=1,Ps=class extends ke{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Fe(ds,fs,t,e);s.layers=this.layers,this.add(s);let r=new Fe(ds,fs,t,e);r.layers=this.layers,this.add(r);let a=new Fe(ds,fs,t,e);a.layers=this.layers,this.add(a);let o=new Fe(ds,fs,t,e);o.layers=this.layers,this.add(o);let l=new Fe(ds,fs,t,e);l.layers=this.layers,this.add(l);let c=new Fe(ds,fs,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===mn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===xs)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,d=t.getRenderTarget(),u=t.getActiveCubeFace(),p=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;let _=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let f=!1;t.isWebGLRenderer===!0?f=t.state.buffers.depth.getReversed():f=t.reversedDepthBuffer,t.setRenderTarget(n,0,s),f&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,s),f&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,2,s),f&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,3,s),f&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,4,s),f&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.mipmapsAutoUpdate=_,t.setRenderTarget(n,5,s),f&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(d,u,p),t.xr.enabled=m,n.texture.needsPMREMUpdate=!0}},xo=class extends Fe{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}};var Uc="\\[\\]\\.:\\/",$f=new RegExp("["+Uc+"]","g"),Fc="[^"+Uc+"]",Kf="[^"+Uc.replace("\\.","")+"]",Qf=/((?:WC+[\/:])*)/.source.replace("WC",Fc),jf=/(WCOD+)?/.source.replace("WCOD",Kf),tp=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Fc),ep=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Fc),np=new RegExp("^"+Qf+jf+tp+ep+"$"),ip=["material","materials","bones","map"],Ca=["__proto__","constructor","prototype"],sc=class{constructor(t,e,n){let s=n||Te.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},Te=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace($f,"")}static parseTrackName(t){let e=np.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);ip.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=n(o.children);if(l)return l}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Qt("PropertyBinding: No target node found for track: "+this.path+".");return}if(Ca.includes(n)||Ca.includes(e.objectIndex)||Ca.includes(s)||Ca.includes(r)){Kt("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){Kt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Kt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Kt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Kt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Kt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){Kt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){Kt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[s];if(a===void 0){let c=e.nodeName;Kt("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){Kt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Kt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}if(a[r]===void 0){Kt("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",t);return}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Te.Composite=sc;Te.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Te.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Te.prototype.GetterByBindingType=[Te.prototype._getValue_direct,Te.prototype._getValue_array,Te.prototype._getValue_arrayElement,Te.prototype._getValue_toArray];Te.prototype.SetterByBindingTypeAndVersioning=[[Te.prototype._setValue_direct,Te.prototype._setValue_direct_setNeedsUpdate,Te.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Te.prototype._setValue_array,Te.prototype._setValue_array_setNeedsUpdate,Te.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Te.prototype._setValue_arrayElement,Te.prototype._setValue_arrayElement_setNeedsUpdate,Te.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Te.prototype._setValue_fromArray,Te.prototype._setValue_fromArray_setNeedsUpdate,Te.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var t_=new Float32Array(1);var kc=class kc{constructor(t,e,n,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,s){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=s,this}};kc.prototype.isMatrix2=!0;var rc=kc;function Oc(i,t,e,n){let s=sp(n);switch(e){case wc:return i*t;case Eo:return i*t/s.components*s.byteLength;case To:return i*t/s.components*s.byteLength;case Ei:return i*t*2/s.components*s.byteLength;case wo:return i*t*2/s.components*s.byteLength;case Ac:return i*t*3/s.components*s.byteLength;case In:return i*t*4/s.components*s.byteLength;case Ao:return i*t*4/s.components*s.byteLength;case Nr:case Ur:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Fr:case Or:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Co:case Io:return Math.max(i,16)*Math.max(t,8)/4;case Ro:case Po:return Math.max(i,8)*Math.max(t,8)/2;case Lo:case Do:case Uo:case Fo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case No:case Br:case Oo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Bo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case zo:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case Ho:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case Go:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case ko:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case Vo:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case Wo:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case Xo:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case qo:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case Yo:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case Zo:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case Jo:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case $o:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case Ko:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case Qo:case jo:case tl:return Math.ceil(i/4)*Math.ceil(t/4)*16;case el:case nl:return Math.ceil(i/4)*Math.ceil(t/4)*8;case zr:case il:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function sp(i){switch(i){case nn:case Sc:return{byteLength:1,components:1};case Ds:case bc:case Pn:return{byteLength:2,components:1};case So:case bo:return{byteLength:2,components:4};case Cn:case Mo:case fn:return{byteLength:4,components:1};case Ec:case Tc:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:vo}}));typeof window<"u"&&(window.__THREE__?Qt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=vo);function _d(){let i=null,t=!1,e=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),e(r,a)}return{start:function(){t!==!0&&e!==null&&i!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function rp(i){let t=new WeakMap;function e(l,c){let h=l.array,d=l.usage,u=h.byteLength,p=i.createBuffer();i.bindBuffer(c,p),i.bufferData(c,h,d),l.onUploadCallback();let m;if(h instanceof Float32Array)m=i.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)m=i.HALF_FLOAT;else if(h instanceof Uint16Array)m=i.UNSIGNED_SHORT;else if(h instanceof Int16Array)m=i.SHORT;else if(h instanceof Uint32Array)m=i.UNSIGNED_INT;else if(h instanceof Int32Array)m=i.INT;else if(h instanceof Int8Array)m=i.BYTE;else if(h instanceof Uint8Array)m=i.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)m=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:p,type:m,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:u}}function n(l,c,h){let d=c.array,u=c.updateRanges;if(i.bindBuffer(h,l),u.length===0)i.bufferSubData(h,0,d);else{u.sort(s);let p=0;for(let m=1;m<u.length;m++){let _=u[p],f=u[m];f.start<=_.start+_.count+1?_.count=Math.max(_.count,f.start+f.count-_.start):(++p,u[p]=f)}u.length=p+1;for(let m=0,_=u.length;m<_;m++){let f=u[m];i.bufferSubData(h,f.start*d.BYTES_PER_ELEMENT,d,f.start,f.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),t.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);let c=t.get(l);c&&(i.deleteBuffer(c.buffer),t.delete(l))}function o(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let d=t.get(l);(!d||d.version<l.version)&&t.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let h=t.get(l);if(h===void 0)t.set(l,e(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,l,c),h.version=l.version}}return{get:r,remove:a,update:o}}var ap=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,op=`#ifdef USE_ALPHAHASH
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
#endif`,lp=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,cp=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,hp=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,up=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,dp=`#ifdef USE_AOMAP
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
#endif`,fp=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,pp=`#ifdef USE_BATCHING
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
#endif`,mp=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,gp=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,xp=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,_p=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,vp=`#ifdef USE_IRIDESCENCE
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
#endif`,yp=`#ifdef USE_BUMPMAP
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
#endif`,Mp=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Sp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,bp=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Ep=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Tp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,wp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Ap=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Rp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,Cp=`#define PI 3.141592653589793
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
} // validated`,Pp=`vec3 transformedNormal = objectNormal;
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
#endif`,Ip=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Lp=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Dp=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Np=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Up="gl_FragColor = linearToOutputTexel( gl_FragColor );",Fp=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Op=`#ifdef USE_ENVMAP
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
#endif`,Bp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,zp=`#ifdef USE_ENVMAP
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
#endif`,Hp=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Gp=`#ifdef USE_ENVMAP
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
#endif`,kp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Vp=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Wp=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Xp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,qp=`#ifdef USE_GRADIENTMAP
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
}`,Yp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Zp=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Jp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,$p=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,Kp=`#ifdef USE_ANISOTROPY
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
#endif`,Qp=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,jp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,tm=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,em=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,nm=`PhysicalMaterial material;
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
#endif`,im=`uniform sampler2D dfgLUT;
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
}`,sm=`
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
#endif`,rm=`#if defined( RE_IndirectDiffuse )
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
#endif`,am=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,om=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,lm=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,cm=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,hm=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,um=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,dm=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,fm=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,pm=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,mm=`#if defined( USE_POINTS_UV )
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
#endif`,gm=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,xm=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,_m=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,vm=`#if defined( USE_MORPHCOLORS )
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
#endif`,ym=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Mm=`#ifdef USE_MORPHTARGETS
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
#endif`,Sm=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,bm=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Em=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Tm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,wm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Am=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Rm=`#ifdef USE_NORMALMAP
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
#endif`,Cm=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Pm=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Im=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Lm=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Dm=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Nm=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Um=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Fm=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Om=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Bm=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,zm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Hm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Gm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,km=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Vm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Wm=`float getShadowMask() {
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
}`,Xm=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,qm=`#ifdef USE_SKINNING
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
#endif`,Ym=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Zm=`#ifdef USE_SKINNING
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
#endif`,Jm=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,$m=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Km=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Qm=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,jm=`#ifdef USE_TRANSMISSION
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
#endif`,t0=`#ifdef USE_TRANSMISSION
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
#endif`,e0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,n0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,i0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,s0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,r0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,a0=`uniform sampler2D t2D;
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
}`,o0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,l0=`uniform float backgroundBlurriness;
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
}`,c0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,h0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,u0=`#include <common>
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
}`,d0=`#if DEPTH_PACKING == 3200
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
}`,f0=`#define DISTANCE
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
}`,p0=`#define DISTANCE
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
}`,m0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,g0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,x0=`uniform float scale;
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
}`,_0=`uniform vec3 diffuse;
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
}`,v0=`#include <common>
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
}`,y0=`uniform vec3 diffuse;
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
}`,M0=`#define LAMBERT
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
}`,S0=`#define LAMBERT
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
}`,b0=`#define MATCAP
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
}`,E0=`#define MATCAP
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
}`,T0=`#define NORMAL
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
}`,w0=`#define NORMAL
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
}`,A0=`#define PHONG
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
}`,R0=`#define PHONG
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
}`,C0=`#define STANDARD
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
}`,P0=`#define STANDARD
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
}`,I0=`#define TOON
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
}`,L0=`#define TOON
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
}`,D0=`uniform float size;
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
}`,N0=`uniform vec3 diffuse;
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
}`,U0=`#include <common>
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
}`,F0=`uniform vec3 color;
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
}`,O0=`uniform float rotation;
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
}`,B0=`uniform vec3 diffuse;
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
}`,oe={alphahash_fragment:ap,alphahash_pars_fragment:op,alphamap_fragment:lp,alphamap_pars_fragment:cp,alphatest_fragment:hp,alphatest_pars_fragment:up,aomap_fragment:dp,aomap_pars_fragment:fp,batching_pars_vertex:pp,batching_vertex:mp,begin_vertex:gp,beginnormal_vertex:xp,bsdfs:_p,iridescence_fragment:vp,bumpmap_pars_fragment:yp,clipping_planes_fragment:Mp,clipping_planes_pars_fragment:Sp,clipping_planes_pars_vertex:bp,clipping_planes_vertex:Ep,color_fragment:Tp,color_pars_fragment:wp,color_pars_vertex:Ap,color_vertex:Rp,common:Cp,defaultnormal_vertex:Pp,displacementmap_pars_vertex:Ip,displacementmap_vertex:Lp,emissivemap_fragment:Dp,emissivemap_pars_fragment:Np,colorspace_fragment:Up,colorspace_pars_fragment:Fp,envmap_fragment:Op,envmap_common_pars_fragment:Bp,envmap_pars_fragment:zp,envmap_pars_vertex:Hp,envmap_physical_pars_fragment:Kp,envmap_vertex:Gp,fog_vertex:kp,fog_pars_vertex:Vp,fog_fragment:Wp,fog_pars_fragment:Xp,gradientmap_pars_fragment:qp,lightmap_pars_fragment:Yp,lights_lambert_fragment:Zp,lights_lambert_pars_fragment:Jp,lights_pars_begin:$p,lights_toon_fragment:Qp,lights_toon_pars_fragment:jp,lights_phong_fragment:tm,lights_phong_pars_fragment:em,lights_physical_fragment:nm,lights_physical_pars_fragment:im,lights_fragment_begin:sm,lights_fragment_maps:rm,lights_fragment_end:am,lightprobes_pars_fragment:om,logdepthbuf_fragment:lm,logdepthbuf_pars_fragment:cm,logdepthbuf_pars_vertex:hm,logdepthbuf_vertex:um,map_fragment:dm,map_pars_fragment:fm,map_particle_fragment:pm,map_particle_pars_fragment:mm,metalnessmap_fragment:gm,metalnessmap_pars_fragment:xm,morphinstance_vertex:_m,morphcolor_vertex:vm,morphnormal_vertex:ym,morphtarget_pars_vertex:Mm,morphtarget_vertex:Sm,normal_fragment_begin:bm,normal_fragment_maps:Em,normal_pars_fragment:Tm,normal_pars_vertex:wm,normal_vertex:Am,normalmap_pars_fragment:Rm,clearcoat_normal_fragment_begin:Cm,clearcoat_normal_fragment_maps:Pm,clearcoat_pars_fragment:Im,iridescence_pars_fragment:Lm,opaque_fragment:Dm,packing:Nm,premultiplied_alpha_fragment:Um,project_vertex:Fm,dithering_fragment:Om,dithering_pars_fragment:Bm,roughnessmap_fragment:zm,roughnessmap_pars_fragment:Hm,shadowmap_pars_fragment:Gm,shadowmap_pars_vertex:km,shadowmap_vertex:Vm,shadowmask_pars_fragment:Wm,skinbase_vertex:Xm,skinning_pars_vertex:qm,skinning_vertex:Ym,skinnormal_vertex:Zm,specularmap_fragment:Jm,specularmap_pars_fragment:$m,tonemapping_fragment:Km,tonemapping_pars_fragment:Qm,transmission_fragment:jm,transmission_pars_fragment:t0,uv_pars_fragment:e0,uv_pars_vertex:n0,uv_vertex:i0,worldpos_vertex:s0,background_vert:r0,background_frag:a0,backgroundCube_vert:o0,backgroundCube_frag:l0,cube_vert:c0,cube_frag:h0,depth_vert:u0,depth_frag:d0,distance_vert:f0,distance_frag:p0,equirect_vert:m0,equirect_frag:g0,linedashed_vert:x0,linedashed_frag:_0,meshbasic_vert:v0,meshbasic_frag:y0,meshlambert_vert:M0,meshlambert_frag:S0,meshmatcap_vert:b0,meshmatcap_frag:E0,meshnormal_vert:T0,meshnormal_frag:w0,meshphong_vert:A0,meshphong_frag:R0,meshphysical_vert:C0,meshphysical_frag:P0,meshtoon_vert:I0,meshtoon_frag:L0,points_vert:D0,points_frag:N0,shadow_vert:U0,shadow_frag:F0,sprite_vert:O0,sprite_frag:B0},kr=class extends ln{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new dr(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new pe(5,5,5),r=new Wn({name:"CubemapFromEquirect",uniforms:Xi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:en,blending:Gi});r.uniforms.tEquirect.value=e;let a=new Bt(s,r),o=e.minFilter;return e.minFilter===Vi&&(e.minFilter=je),new Ps(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,s);t.setRenderTarget(r)}},cl=class{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new Ps(1,10,null),this._boxMesh=new Bt(new pe(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let n;return t.mapping===hi||t.mapping===bi?(this._cubemapMaterial===null&&(this._cubemapMaterial=Qu(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Ku(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=t,this.render(e,0,n),e}render(t,e,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=t,r.activeMipmapLevel=e;let a=t.width>>e;t.viewport.set(0,0,a,a),r.update(this._renderer,s),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Qu(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Ku(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function hl(i,t,e){return new kr(i,{minFilter:Vi,generateMipmaps:t,type:Pn,colorSpace:js,depthBuffer:e})}function Us(i,t,e){return new Wn({name:i,uniforms:t,vertexShader:oe.cube_vert,fragmentShader:e,side:en,blending:Gi,depthTest:!1,depthWrite:!1})}function Ku(i){return Us(i+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function Qu(i){return Us(i+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var z0=256,ju=256,H0=512,Xc=class{constructor(t){this._cubeMapGenerator=new cl(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,n=null){let s=e*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,a=Math.min(Math.max(rl(6/r),16),z0),o=Math.min(2*a,ju),l=2/o,c=2/a,h=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=hl(a,!1,!1),n.texture.minFilter=je);let d=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=G0());let u=this._blurMaterial.uniforms;return u.envMap.value=d.texture,u.falloff.value=-.5/(h*h),u.level.value=Math.log2(d.width/o),u.sourceSize.value=o,u.radius.value=a>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){let e=t.image,s=t.mapping===hi||t.mapping===bi?e[0].width||e[0].image.width:e.width/8,r=Math.min(Math.max(rl(s),ju),H0);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=hl(r,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}};function G0(){return Us("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}var Vt={common:{diffuse:{value:new ne(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ie},alphaMap:{value:null},alphaMapTransform:{value:new ie},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ie}},envmap:{envMap:{value:null},envMapRotation:{value:new ie},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ie}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ie}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ie},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ie},normalScale:{value:new Ut(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ie},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ie}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ie}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ie}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ne(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new ne(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ie},alphaTest:{value:0},uvTransform:{value:new ie}},sprite:{diffuse:{value:new ne(16777215)},opacity:{value:1},center:{value:new Ut(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ie},alphaMap:{value:null},alphaMapTransform:{value:new ie},alphaTest:{value:0}}},Jn={basic:{uniforms:Ye([Vt.common,Vt.specularmap,Vt.envmap,Vt.aomap,Vt.lightmap,Vt.fog]),vertexShader:oe.meshbasic_vert,fragmentShader:oe.meshbasic_frag},lambert:{uniforms:Ye([Vt.common,Vt.specularmap,Vt.envmap,Vt.aomap,Vt.lightmap,Vt.emissivemap,Vt.bumpmap,Vt.normalmap,Vt.displacementmap,Vt.fog,Vt.lights,{emissive:{value:new ne(0)},envMapIntensity:{value:1}}]),vertexShader:oe.meshlambert_vert,fragmentShader:oe.meshlambert_frag},phong:{uniforms:Ye([Vt.common,Vt.specularmap,Vt.envmap,Vt.aomap,Vt.lightmap,Vt.emissivemap,Vt.bumpmap,Vt.normalmap,Vt.displacementmap,Vt.fog,Vt.lights,{emissive:{value:new ne(0)},specular:{value:new ne(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:oe.meshphong_vert,fragmentShader:oe.meshphong_frag},standard:{uniforms:Ye([Vt.common,Vt.envmap,Vt.aomap,Vt.lightmap,Vt.emissivemap,Vt.bumpmap,Vt.normalmap,Vt.displacementmap,Vt.roughnessmap,Vt.metalnessmap,Vt.fog,Vt.lights,{emissive:{value:new ne(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:oe.meshphysical_vert,fragmentShader:oe.meshphysical_frag},toon:{uniforms:Ye([Vt.common,Vt.aomap,Vt.lightmap,Vt.emissivemap,Vt.bumpmap,Vt.normalmap,Vt.displacementmap,Vt.gradientmap,Vt.fog,Vt.lights,{emissive:{value:new ne(0)}}]),vertexShader:oe.meshtoon_vert,fragmentShader:oe.meshtoon_frag},matcap:{uniforms:Ye([Vt.common,Vt.bumpmap,Vt.normalmap,Vt.displacementmap,Vt.fog,{matcap:{value:null}}]),vertexShader:oe.meshmatcap_vert,fragmentShader:oe.meshmatcap_frag},points:{uniforms:Ye([Vt.points,Vt.fog]),vertexShader:oe.points_vert,fragmentShader:oe.points_frag},dashed:{uniforms:Ye([Vt.common,Vt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:oe.linedashed_vert,fragmentShader:oe.linedashed_frag},depth:{uniforms:Ye([Vt.common,Vt.displacementmap]),vertexShader:oe.depth_vert,fragmentShader:oe.depth_frag},normal:{uniforms:Ye([Vt.common,Vt.bumpmap,Vt.normalmap,Vt.displacementmap,{opacity:{value:1}}]),vertexShader:oe.meshnormal_vert,fragmentShader:oe.meshnormal_frag},sprite:{uniforms:Ye([Vt.sprite,Vt.fog]),vertexShader:oe.sprite_vert,fragmentShader:oe.sprite_frag},background:{uniforms:{uvTransform:{value:new ie},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:oe.background_vert,fragmentShader:oe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ie}},vertexShader:oe.backgroundCube_vert,fragmentShader:oe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:oe.cube_vert,fragmentShader:oe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:oe.equirect_vert,fragmentShader:oe.equirect_frag},distance:{uniforms:Ye([Vt.common,Vt.displacementmap,{referencePosition:{value:new $},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:oe.distance_vert,fragmentShader:oe.distance_frag},shadow:{uniforms:Ye([Vt.lights,Vt.fog,{color:{value:new ne(0)},opacity:{value:1}}]),vertexShader:oe.shadow_vert,fragmentShader:oe.shadow_frag}};Jn.physical={uniforms:Ye([Jn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ie},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ie},clearcoatNormalScale:{value:new Ut(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ie},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new ie},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ie},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ie},sheen:{value:0},sheenColor:{value:new ne(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ie},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ie},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ie},transmissionSamplerSize:{value:new Ut},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ie},attenuationDistance:{value:0},attenuationColor:{value:new ne(0)},specularColor:{value:new ne(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ie},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ie},anisotropyVector:{value:new Ut},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ie}}]),vertexShader:oe.meshphysical_vert,fragmentShader:oe.meshphysical_frag};var ol={r:0,b:0,g:0},k0=new ee,vd=new ie;vd.set(-1,0,0,0,1,0,0,0,1);function V0(i,t,e,n,s,r){let a=new ne(0),o=s===!0?0:1,l,c,h=null,d=0,u=null,p=new WeakMap,m=null;function _(R){let b=R.isScene===!0?R.background:null;if(b&&b.isTexture){let x=b.mapping;(x===hi||x===bi||x===Lr||x===Dr)&&R.backgroundBlurriness>0&&b.isPMREMTexture===!1?b=f(R):b=t.get(b)}return b}function f(R){let b=R.background,x=p.get(R);x===void 0&&(x={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){x.texture.removeEventListener("dispose",x.onTextureDispose),x.texture=null,x.renderTarget.dispose(),x.renderTarget=null}},p.set(R,x));let E=R.backgroundBlurriness;if(x.texture!==b||x.version!==b.pmremVersion||x.blurriness!==E){let F=b.image;if(!(F&&(b.isCubeTexture===!0?F.length===6&&F.includes(void 0)===!1:F.height>0)))return null;m===null&&(m=new Xc(i)),x.renderTarget=m.fromTexture(b,E,x.renderTarget),x.texture!==b&&(x.texture!==null&&x.texture.removeEventListener("dispose",x.onTextureDispose),b.addEventListener("dispose",x.onTextureDispose),x.texture=b),x.version=b.pmremVersion,x.blurriness=E}return x.renderTarget.texture}function g(R){let b=!1,x=_(R);x===null?y(a,o):x&&x.isColor&&(y(x,1),b=!0);let E=i.xr.getEnvironmentBlendMode();E==="additive"?e.buffers.color.setClear(0,0,0,1,r):E==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(i.autoClear||b)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function v(R,b){let x=_(b);x&&x.isCubeTexture?(c===void 0&&(c=new Bt(new pe(1,1,1),new Wn({name:"BackgroundCubeMaterial",uniforms:Xi(Jn.backgroundCube.uniforms),vertexShader:Jn.backgroundCube.vertexShader,fragmentShader:Jn.backgroundCube.fragmentShader,side:en,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(E,F,D){this.matrixWorld.copyPosition(D.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=x,c.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(k0.makeRotationFromEuler(b.backgroundRotation)).transpose(),x.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(vd),c.material.toneMapped=de.getTransfer(x.colorSpace)!==ve,(h!==x||d!==x.version||u!==i.toneMapping)&&(c.material.needsUpdate=!0,h=x,d=x.version,u=i.toneMapping),c.layers.enableAll(),R.unshift(c,c.geometry,c.material,0,0,null)):x&&x.isTexture&&(l===void 0&&(l=new Bt(new vn(2,2),new Wn({name:"BackgroundMaterial",uniforms:Xi(Jn.background.uniforms),vertexShader:Jn.background.vertexShader,fragmentShader:Jn.background.fragmentShader,side:dn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=x,l.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,l.material.toneMapped=de.getTransfer(x.colorSpace)!==ve,x.matrixAutoUpdate===!0&&x.updateMatrix(),l.material.uniforms.uvTransform.value.copy(x.matrix),(h!==x||d!==x.version||u!==i.toneMapping)&&(l.material.needsUpdate=!0,h=x,d=x.version,u=i.toneMapping),l.layers.enableAll(),R.unshift(l,l.geometry,l.material,0,0,null))}function y(R,b){R.getRGB(ol,Nc(i)),e.buffers.color.setClear(ol.r,ol.g,ol.b,b,r)}function M(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),p=new WeakMap,m!==null&&(m.dispose(),m=null)}return{getClearColor:function(){return a},setClearColor:function(R,b=1){a.set(R),o=b,y(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(R){o=R,y(a,o)},render:g,addToRenderList:v,dispose:M}}function W0(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=u(null),r=s,a=!1;function o(k,it,X,K,ht){let lt=!1,rt=d(k,K,X,it);r!==rt&&(r=rt,c(r.object)),lt=p(k,K,X,ht),lt&&m(k,K,X,ht),ht!==null&&t.update(ht,i.ELEMENT_ARRAY_BUFFER),(lt||a)&&(a=!1,M(k,it,X,K),ht!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(ht).buffer))}function l(){return i.createVertexArray()}function c(k){return i.bindVertexArray(k)}function h(k){return i.deleteVertexArray(k)}function d(k,it,X,K){let ht=K.wireframe===!0,lt=n[it.id];lt===void 0&&(lt={},n[it.id]=lt);let rt=k.isInstancedMesh===!0?k.id:0,_t=lt[rt];_t===void 0&&(_t={},lt[rt]=_t);let at=_t[X.id];at===void 0&&(at={},_t[X.id]=at);let dt=at[ht];return dt===void 0&&(dt=u(l()),at[ht]=dt),dt}function u(k){let it=[],X=[],K=[];for(let ht=0;ht<e;ht++)it[ht]=0,X[ht]=0,K[ht]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:it,enabledAttributes:X,attributeDivisors:K,object:k,attributes:{},index:null}}function p(k,it,X,K){let ht=r.attributes,lt=it.attributes,rt=0,_t=X.getAttributes();for(let at in _t)if(_t[at].location>=0){let xt=ht[at],Ct=lt[at];if(Ct===void 0&&(at==="instanceMatrix"&&k.instanceMatrix&&(Ct=k.instanceMatrix),at==="instanceColor"&&k.instanceColor&&(Ct=k.instanceColor)),xt===void 0||xt.attribute!==Ct||Ct&&xt.data!==Ct.data)return!0;rt++}return r.attributesNum!==rt||r.index!==K}function m(k,it,X,K){let ht={},lt=it.attributes,rt=0,_t=X.getAttributes();for(let at in _t)if(_t[at].location>=0){let xt=lt[at];xt===void 0&&(at==="instanceMatrix"&&k.instanceMatrix&&(xt=k.instanceMatrix),at==="instanceColor"&&k.instanceColor&&(xt=k.instanceColor));let Ct={};Ct.attribute=xt,xt&&xt.data&&(Ct.data=xt.data),ht[at]=Ct,rt++}r.attributes=ht,r.attributesNum=rt,r.index=K}function _(){let k=r.newAttributes;for(let it=0,X=k.length;it<X;it++)k[it]=0}function f(k){g(k,0)}function g(k,it){let X=r.newAttributes,K=r.enabledAttributes,ht=r.attributeDivisors;X[k]=1,K[k]===0&&(i.enableVertexAttribArray(k),K[k]=1),ht[k]!==it&&(i.vertexAttribDivisor(k,it),ht[k]=it)}function v(){let k=r.newAttributes,it=r.enabledAttributes;for(let X=0,K=it.length;X<K;X++)it[X]!==k[X]&&(i.disableVertexAttribArray(X),it[X]=0)}function y(k,it,X,K,ht,lt,rt){rt===!0?i.vertexAttribIPointer(k,it,X,ht,lt):i.vertexAttribPointer(k,it,X,K,ht,lt)}function M(k,it,X,K){_();let ht=K.attributes,lt=X.getAttributes(),rt=it.defaultAttributeValues;for(let _t in lt){let at=lt[_t];if(at.location>=0){let dt=ht[_t];if(dt===void 0&&(_t==="instanceMatrix"&&k.instanceMatrix&&(dt=k.instanceMatrix),_t==="instanceColor"&&k.instanceColor&&(dt=k.instanceColor)),dt!==void 0){let xt=dt.normalized,Ct=dt.itemSize,C=t.get(dt);if(C===void 0)continue;let N=C.buffer,J=C.type,T=C.bytesPerElement,B=J===i.INT||J===i.UNSIGNED_INT||dt.gpuType===Mo;if(dt.isInterleavedBufferAttribute){let G=dt.data,z=G.isInterleavedBuffer===!0?G.stride:G.itemSize,nt=dt.offset;if(G.isInstancedInterleavedBuffer||G.isInstancedBufferAttribute){for(let tt=0;tt<at.locationSize;tt++)g(at.location+tt,G.meshPerAttribute);k.isInstancedMesh!==!0&&K._maxInstanceCount===void 0&&(K._maxInstanceCount=G.meshPerAttribute*G.count)}else for(let tt=0;tt<at.locationSize;tt++)f(at.location+tt);i.bindBuffer(i.ARRAY_BUFFER,N);for(let tt=0;tt<at.locationSize;tt++)y(at.location+tt,Ct/at.locationSize,J,xt,z*T,(nt+Ct/at.locationSize*tt)*T,B)}else{if(dt.isInstancedBufferAttribute){for(let G=0;G<at.locationSize;G++)g(at.location+G,dt.meshPerAttribute);k.isInstancedMesh!==!0&&K._maxInstanceCount===void 0&&(K._maxInstanceCount=dt.meshPerAttribute*dt.count)}else for(let G=0;G<at.locationSize;G++)f(at.location+G);i.bindBuffer(i.ARRAY_BUFFER,N);for(let G=0;G<at.locationSize;G++)y(at.location+G,Ct/at.locationSize,J,xt,Ct*T,Ct/at.locationSize*G*T,B)}}else if(rt!==void 0){let xt=rt[_t];if(xt!==void 0)switch(xt.length){case 2:i.vertexAttrib2fv(at.location,xt);break;case 3:i.vertexAttrib3fv(at.location,xt);break;case 4:i.vertexAttrib4fv(at.location,xt);break;default:i.vertexAttrib1fv(at.location,xt)}}}}v()}function R(){F();for(let k in n){let it=n[k];for(let X in it){let K=it[X];for(let ht in K){let lt=K[ht];for(let rt in lt)h(lt[rt].object),delete lt[rt];delete K[ht]}}delete n[k]}}function b(k){if(n[k.id]===void 0)return;let it=n[k.id];for(let X in it){let K=it[X];for(let ht in K){let lt=K[ht];for(let rt in lt)h(lt[rt].object),delete lt[rt];delete K[ht]}}delete n[k.id]}function x(k){for(let it in n){let X=n[it];for(let K in X){let ht=X[K];if(ht[k.id]===void 0)continue;let lt=ht[k.id];for(let rt in lt)h(lt[rt].object),delete lt[rt];delete ht[k.id]}}}function E(k){for(let it in n){let X=n[it],K=k.isInstancedMesh===!0?k.id:0,ht=X[K];if(ht!==void 0){for(let lt in ht){let rt=ht[lt];for(let _t in rt)h(rt[_t].object),delete rt[_t];delete ht[lt]}delete X[K],Object.keys(X).length===0&&delete n[it]}}}function F(){D(),a=!0,r!==s&&(r=s,c(r.object))}function D(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:F,resetDefaultState:D,dispose:R,releaseStatesOfGeometry:b,releaseStatesOfObject:E,releaseStatesOfProgram:x,initAttributes:_,enableAttribute:f,disableUnusedAttributes:v}}function X0(i,t,e){let n;function s(l){n=l}function r(l,c){i.drawArrays(n,l,c),e.update(c,n,1)}function a(l,c,h){h!==0&&(i.drawArraysInstanced(n,l,c,h),e.update(c,n,h))}function o(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let u=0;for(let p=0;p<h;p++)u+=c[p];e.update(u,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function q0(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let x=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(x){return!(x!==In&&n.convert(x)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(x){let E=x===Pn&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(x!==nn&&x!==fn&&!E&&n.convert(x)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(x){if(x==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";x="mediump"}return x==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(Qt("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let d=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),u=e.logarithmicDepthBuffer===!0&&d===!1;e.reversedDepthBuffer===!0&&d===!1&&Qt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&d===!0&&Qt("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let p=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),m=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_TEXTURE_SIZE),f=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),g=i.getParameter(i.MAX_VERTEX_ATTRIBS),v=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),y=i.getParameter(i.MAX_VARYING_VECTORS),M=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),R=i.getParameter(i.MAX_SAMPLES),b=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:m,maxTextureSize:_,maxCubemapSize:f,maxAttributes:g,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:M,maxSamples:R,samples:b}}function Y0(i){let t=this,e=null,n=0,s=!1,r=!1,a=new An,o=new ie,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,u){let p=d.length!==0||u||n!==0||s;return s=u,n=d.length,p},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,u){e=h(d,u,0)},this.setState=function(d,u,p){let m=d.clippingPlanes,_=d.clipIntersection,f=d.clipShadows,g=i.get(d);if(!s||m===null||m.length===0||r&&!f)r?h(null):c();else{let v=r?0:n,y=v*4,M=g.clippingState||null;l.value=M,M=h(m,u,y,p);for(let R=0;R!==y;++R)M[R]=e[R];g.clippingState=M,this.numIntersection=_?this.numPlanes:0,this.numPlanes+=v}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(d,u,p,m){let _=d!==null?d.length:0,f=null;if(_!==0){if(f=l.value,m!==!0||f===null){let g=p+_*4,v=u.matrixWorldInverse;o.getNormalMatrix(v),(f===null||f.length<g)&&(f=new Float32Array(g));for(let y=0,M=p;y!==_;++y,M+=4)a.copy(d[y]).applyMatrix4(v,o),a.normal.toArray(f,M),f[M+3]=a.constant}l.value=f,l.needsUpdate=!0}return t.numPlanes=_,t.numIntersection=0,f}}var td=256,Z0=3,J0=20,yd=256,Md=16,$0=3,K0=new $,Q0=new ne,ul=class i{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new cl(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,s=100,r={}){let{size:a=256,position:o=K0}=r,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);let d=l.autoClear,u=l.autoClearColor,p=l.autoClearDepth,m=l.autoClearStencil,_=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,_===null&&(t.background=l.getClearColor(Q0));let f=new Ps(n,s,h);return f.position.copy(o),f.update(l,t),l.autoClear=d,l.autoClearColor=u,l.autoClearDepth=p,l.autoClearStencil=m,t.background=_,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(td,rl(t))}_fromTexture(t,e){t.mapping===hi||t.mapping===bi?this._setSize(t.image.length===0?td:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let n=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let t=this._cubeSize,e=hl(t,!1,!1),n=Math.log2(t)-Z0;for(let s=0;s<=n;s++)e.texture.mipmaps.push({width:t>>s,height:t>>s});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=hl(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=j0(),this._integrationMaterial=tg());let e=this._cubeSize,n=t.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/Md);for(let a=0;a<=n;a++){let o=i.lodToRoughness(a,n);if(a>n-$0)r.roughness.value=o,this._cubeMapGenerator.render(t,a,this._integrationMaterial);else{let l=o>0?Math.log2(e)+.5*Math.log2(6/(yd*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=l,this._cubeMapGenerator.render(t,a,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=eg());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(t,0,n),s.envMap.value=t.texture,this._cubeMapGenerator.render(r,0,n)}};function j0(){return Us("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${yd}u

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
	`)}function tg(){return Us("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Md}},`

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
	`)}function eg(){return Us("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${J0}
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
	`)}function ng(i){let t=new WeakMap,e=new WeakMap,n=null;function s(u,p=!1){return u==null?null:p?a(u):r(u)}function r(u){if(u&&u.isTexture){let p=u.mapping;if(p===Lr||p===Dr)if(t.has(u)){let m=t.get(u).texture;return o(m,u.mapping)}else{let m=u.image;if(m&&m.height>0){let _=new kr(m.height);return _.fromEquirectangularTexture(i,u),t.set(u,_),u.addEventListener("dispose",c),o(_.texture,u.mapping)}else return null}}return u}function a(u){if(u&&u.isTexture&&u.isPMREMTexture!==!0){let p=u.mapping,m=p===Lr||p===Dr,_=p===hi||p===bi;if(m||_){let f=e.get(u),g=f!==void 0?f.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==g)return n===null&&(n=new ul(i)),f=m?n.fromEquirectangular(u,f):n.fromCubemap(u,f),f.texture.pmremVersion=u.pmremVersion,e.set(u,f),f.texture;if(f!==void 0)return f.texture;{let v=u.image;return m&&v&&v.height>0||_&&v&&l(v)?(n===null&&(n=new ul(i)),f=m?n.fromEquirectangular(u):n.fromCubemap(u),f.texture.pmremVersion=u.pmremVersion,e.set(u,f),u.addEventListener("dispose",h),f.texture):null}}}return u}function o(u,p){return p===Lr?u.mapping=hi:p===Dr&&(u.mapping=bi),u}function l(u){let p=0,m=6;for(let _=0;_<m;_++)u[_]!==void 0&&p++;return p===m}function c(u){let p=u.target;p.removeEventListener("dispose",c);let m=t.get(p);m!==void 0&&(t.delete(p),m.dispose())}function h(u){let p=u.target;p.removeEventListener("dispose",h);let m=e.get(p);m!==void 0&&(e.delete(p),m.dispose())}function d(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:d}}function ig(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s=i.getExtension(n);return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&On("WebGLRenderer: "+n+" extension not supported."),s}}}function sg(i,t,e,n){let s={},r=new WeakMap,a=new FinalizationRegistry(m=>delete s[m]);function o(m){l(m.target)}function l(m){m.index!==null&&t.remove(m.index);for(let f in m.attributes)t.remove(m.attributes[f]);m.removeEventListener("dispose",o),delete s[m.id],a.unregister(m);let _=r.get(m);_&&(t.remove(_),r.delete(m)),n.releaseStatesOfGeometry(m),m.isInstancedBufferGeometry===!0&&delete m._maxInstanceCount,e.memory.geometries--}function c(m,_){return s[_.id]!==void 0||(_.addEventListener("dispose",o),s[_.id]=new WeakRef(_),a.register(_,_.id,_),e.memory.geometries++),_}function h(m){let _=m.attributes;for(let f in _)t.update(_[f],i.ARRAY_BUFFER)}function d(m){let _=m.index,f=m.attributes.position,g=0;if(f===void 0)return;let v=_!==null?_.count:f.count-1,y=f.count>=65535?ar:rr,M=new y(Math.ceil(v/3)*6,1),R=M.array;if(_!==null){let x=_.array;g=_.version;for(let E=0,F=0;E<v;E+=3){let D=x[E+0],k=x[E+1],it=x[E+2];R[F++]=D,R[F++]=k,R[F++]=k,R[F++]=it,R[F++]=it,R[F++]=D}}else{g=f.version;for(let x=0,E=0;x<v;x+=3){let F=x+0,D=x+1,k=x+2;R[E++]=F,R[E++]=D,R[E++]=D,R[E++]=k,R[E++]=k,R[E++]=F}}M.version=g;let b=r.get(m);b&&t.remove(b),r.set(m,M)}function u(m){let _=r.get(m);if(_){let f=m.index;f!==null&&_.version<f.version&&d(m)}else d(m);return r.get(m)}function p(){for(let m in s){let _=s[m].deref();_!==void 0&&l(_)}}return{get:c,update:h,getWireframeAttribute:u,dispose:p}}function rg(i,t,e){let n;function s(d){n=d}let r,a;function o(d){r=d.type,a=d.bytesPerElement}function l(d,u){i.drawElements(n,u,r,d*a),e.update(u,n,1)}function c(d,u,p){p!==0&&(i.drawElementsInstanced(n,u,r,d*a,p),e.update(u,n,p))}function h(d,u,p){if(p===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,r,d,0,p);let _=0;for(let f=0;f<p;f++)_+=u[f];e.update(_,n,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function ag(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case i.TRIANGLES:e.triangles+=o*(r/3);break;case i.LINES:e.lines+=o*(r/2);break;case i.LINE_STRIP:e.lines+=o*(r-1);break;case i.LINE_LOOP:e.lines+=o*r;break;case i.POINTS:e.points+=o*r;break;default:Kt("WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function og(i,t,e){let n=new WeakMap,s=new be;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=h!==void 0?h.length:0,u=n.get(o);if(u===void 0||u.count!==d){let F=function(){x.dispose(),n.delete(o),o.removeEventListener("dispose",F)};u!==void 0&&u.texture.dispose();let p=o.morphAttributes.position!==void 0,m=o.morphAttributes.normal!==void 0,_=o.morphAttributes.color!==void 0,f=o.morphAttributes.position||[],g=o.morphAttributes.normal||[],v=o.morphAttributes.color||[],y=0;p===!0&&(y=1),m===!0&&(y=2),_===!0&&(y=3);let M=o.attributes.position.count*y,R=1;M>t.maxTextureSize&&(R=Math.ceil(M/t.maxTextureSize),M=t.maxTextureSize);let b=new Float32Array(M*R*4*d),x=new ir(b,M,R,d);x.type=fn,x.needsUpdate=!0;let E=y*4;for(let D=0;D<d;D++){let k=f[D],it=g[D],X=v[D],K=M*R*4*D;for(let ht=0;ht<k.count;ht++){let lt=ht*E;p===!0&&(s.fromBufferAttribute(k,ht),b[K+lt+0]=s.x,b[K+lt+1]=s.y,b[K+lt+2]=s.z,b[K+lt+3]=0),m===!0&&(s.fromBufferAttribute(it,ht),b[K+lt+4]=s.x,b[K+lt+5]=s.y,b[K+lt+6]=s.z,b[K+lt+7]=0),_===!0&&(s.fromBufferAttribute(X,ht),b[K+lt+8]=s.x,b[K+lt+9]=s.y,b[K+lt+10]=s.z,b[K+lt+11]=X.itemSize===4?s.w:1)}}u={count:d,texture:x,size:new Ut(M,R)},n.set(o,u),o.addEventListener("dispose",F)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,e);else{let p=0;for(let _=0;_<c.length;_++)p+=c[_];let m=o.morphTargetsRelative?1:1-p;l.getUniforms().setValue(i,"morphTargetBaseInfluence",m),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",u.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",u.size)}return{update:r}}function lg(i,t,e,n,s){let r=new WeakMap;function a(c){let h=s.render.frame,d=c.geometry,u=t.get(c,d);if(r.get(u)!==h&&(t.update(u),r.set(u,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let p=c.skeleton;r.get(p)!==h&&(p.update(),r.set(p,h))}return u}function o(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:a,dispose:o}}var cg={[fc]:"LINEAR_TONE_MAPPING",[pc]:"REINHARD_TONE_MAPPING",[mc]:"CINEON_TONE_MAPPING",[gc]:"ACES_FILMIC_TONE_MAPPING",[_c]:"AGX_TONE_MAPPING",[vc]:"NEUTRAL_TONE_MAPPING",[xc]:"CUSTOM_TONE_MAPPING"};function hg(i,t,e,n,s,r){let a=new ln(t,e,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,h=new me;h.setAttribute("position",new se([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new se([0,2,0,0,2,0],2));let d=new no({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),u=new Bt(h,d),p=new Pr(-1,1,1,-1,0,1),m=null,_=null,f=!1,g,v=null,y=[],M=!1,R=performance.now();this.setSize=function(b,x){a.setSize(b,x),o!==null&&o.setSize(b,x),l!==null&&l.setSize(b,x);for(let E=0;E<y.length;E++){let F=y[E];F.setSize&&F.setSize(b,x)}},this.setEffects=function(b){y=b,M=y.length>0&&y[0].isRenderPass===!0;let x=a.width,E=a.height;y.length>0&&o===null&&(o=new ln(x,E,{type:Pn,depthBuffer:!1,stencilBuffer:!1}),l=new ln(x,E,{type:Pn,depthBuffer:!1,stencilBuffer:!1}));let F=s===!0&&y.some(D=>D.needsDepthTexture===!0);F!==(a.depthTexture!==null)&&(F===!0&&c===null&&(c=new ri(x,E),r===!0&&(c.format=Yn,c.type=Wi)),a.dispose(),a.depthTexture=F?c:null,a.resolveDepthBuffer=F,a.storeMultisampledDepthBuffer=F);for(let D=0;D<y.length;D++){let k=y[D];k.setSize&&k.setSize(x,E),F&&k.needsDepthTexture===!0&&k.setDepthTexture&&k.setDepthTexture(c)}},this.begin=function(b,x){if(f||b.toneMapping===qn&&y.length===0)return!1;if(v=x,x!==null){let E=x.width,F=x.height;(a.width!==E||a.height!==F)&&this.setSize(E,F)}return M===!1&&b.setRenderTarget(a),g=b.toneMapping,b.toneMapping=qn,!0},this.hasRenderPass=function(){return M},this.end=function(b){b.toneMapping=g,f=!0;let x=performance.now(),E=(x-R)/1e3;R=x;let F=a,D=o;for(let k=0;k<y.length;k++){let it=y[k];it.enabled!==!1&&(it.render(b,D,F,E),it.needsSwap!==!1&&(F=D,D=D===o?l:o))}if(m!==b.outputColorSpace||_!==b.toneMapping){m=b.outputColorSpace,_=b.toneMapping,d.defines={},de.getTransfer(m)===ve&&(d.defines.SRGB_TRANSFER="");let k=cg[_];k&&(d.defines[k]=""),d.needsUpdate=!0}d.uniforms.tDiffuse.value=F.texture,b.setRenderTarget(v),b.render(u,p),v=null,f=!1},this.isCompositing=function(){return f},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),d.dispose()}}var Sd=new tn,bd=new ri(1,1),Ed=new fr(1),Td=new ir,wd=new Xa,Ad=new dr,ed=[],nd=[],id=new Float32Array(16),sd=new Float32Array(9),rd=new Float32Array(4);function Fs(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=ed[s];if(r===void 0&&(r=new Float32Array(s),ed[s]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,i[a].toArray(r,o)}return r}function Oe(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Be(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function dl(i,t){let e=nd[t];e===void 0&&(e=new Int32Array(t),nd[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function ug(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function dg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Oe(e,t))return;i.uniform2fv(this.addr,t),Be(e,t)}}function fg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Oe(e,t))return;i.uniform3fv(this.addr,t),Be(e,t)}}function pg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Oe(e,t))return;i.uniform4fv(this.addr,t),Be(e,t)}}function mg(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Oe(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Be(e,t)}else{if(Oe(e,n))return;rd.set(n),i.uniformMatrix2fv(this.addr,!1,rd),Be(e,n)}}function gg(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Oe(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Be(e,t)}else{if(Oe(e,n))return;sd.set(n),i.uniformMatrix3fv(this.addr,!1,sd),Be(e,n)}}function xg(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Oe(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Be(e,t)}else{if(Oe(e,n))return;id.set(n),i.uniformMatrix4fv(this.addr,!1,id),Be(e,n)}}function _g(i,t){let e=this.cache;t=Number(t),e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function vg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Oe(e,t))return;i.uniform2iv(this.addr,t),Be(e,t)}}function yg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Oe(e,t))return;i.uniform3iv(this.addr,t),Be(e,t)}}function Mg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Oe(e,t))return;i.uniform4iv(this.addr,t),Be(e,t)}}function Sg(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function bg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Oe(e,t))return;i.uniform2uiv(this.addr,t),Be(e,t)}}function Eg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Oe(e,t))return;i.uniform3uiv(this.addr,t),Be(e,t)}}function Tg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Oe(e,t))return;i.uniform4uiv(this.addr,t),Be(e,t)}}function fl(i){return i.version===0&&(i.compareFunction=Pc,i.needsUpdate=!0),i}function wg(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=fl(bd):r=Sd,e.setTexture2D(t||r,s)}function Ag(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||wd,s)}function Rg(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=fl(Ed):r=Ad,e.setTextureCube(t||r,s)}function Cg(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Td,s)}function Pg(i){switch(i){case 5126:return ug;case 35664:return dg;case 35665:return fg;case 35666:return pg;case 35674:return mg;case 35675:return gg;case 35676:return xg;case 5124:case 35670:return _g;case 35667:case 35671:return vg;case 35668:case 35672:return yg;case 35669:case 35673:return Mg;case 5125:return Sg;case 36294:return bg;case 36295:return Eg;case 36296:return Tg;case 35678:case 36198:case 36298:case 36306:case 35682:return wg;case 35679:case 36299:case 36307:return Ag;case 35680:case 36300:case 36308:case 36293:return Rg;case 36289:case 36303:case 36311:case 36292:return Cg}}function Ig(i,t){i.uniform1fv(this.addr,t)}function Lg(i,t){let e=Fs(t,this.size,2);i.uniform2fv(this.addr,e)}function Dg(i,t){let e=Fs(t,this.size,3);i.uniform3fv(this.addr,e)}function Ng(i,t){let e=Fs(t,this.size,4);i.uniform4fv(this.addr,e)}function Ug(i,t){let e=Fs(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function Fg(i,t){let e=Fs(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function Og(i,t){let e=Fs(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function Bg(i,t){i.uniform1iv(this.addr,t)}function zg(i,t){i.uniform2iv(this.addr,t)}function Hg(i,t){i.uniform3iv(this.addr,t)}function Gg(i,t){i.uniform4iv(this.addr,t)}function kg(i,t){i.uniform1uiv(this.addr,t)}function Vg(i,t){i.uniform2uiv(this.addr,t)}function Wg(i,t){i.uniform3uiv(this.addr,t)}function Xg(i,t){i.uniform4uiv(this.addr,t)}function qg(i,t,e){let n=this.cache,s=t.length,r=dl(e,s);Oe(n,r)||(i.uniform1iv(this.addr,r),Be(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=fl(bd):a=Sd;for(let o=0;o!==s;++o)e.setTexture2D(t[o]||a,r[o])}function Yg(i,t,e){let n=this.cache,s=t.length,r=dl(e,s);Oe(n,r)||(i.uniform1iv(this.addr,r),Be(n,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||wd,r[a])}function Zg(i,t,e){let n=this.cache,s=t.length,r=dl(e,s);Oe(n,r)||(i.uniform1iv(this.addr,r),Be(n,r));let a;this.type===i.SAMPLER_CUBE_SHADOW?a=fl(Ed):a=Ad;for(let o=0;o!==s;++o)e.setTextureCube(t[o]||a,r[o])}function Jg(i,t,e){let n=this.cache,s=t.length,r=dl(e,s);Oe(n,r)||(i.uniform1iv(this.addr,r),Be(n,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||Td,r[a])}function $g(i){switch(i){case 5126:return Ig;case 35664:return Lg;case 35665:return Dg;case 35666:return Ng;case 35674:return Ug;case 35675:return Fg;case 35676:return Og;case 5124:case 35670:return Bg;case 35667:case 35671:return zg;case 35668:case 35672:return Hg;case 35669:case 35673:return Gg;case 5125:return kg;case 36294:return Vg;case 36295:return Wg;case 36296:return Xg;case 35678:case 36198:case 36298:case 36306:case 35682:return qg;case 35679:case 36299:case 36307:return Yg;case 35680:case 36300:case 36308:case 36293:return Zg;case 36289:case 36303:case 36311:case 36292:return Jg}}var qc=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Pg(e.type)}},Yc=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=$g(e.type)}},Zc=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(t,e[o.id],n)}}},Vc=/(\w+)(\])?(\[|\.)?/g;function ad(i,t){i.seq.push(t),i.map[t.id]=t}function Kg(i,t,e){let n=i.name,s=n.length;for(Vc.lastIndex=0;;){let r=Vc.exec(n),a=Vc.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){ad(e,c===void 0?new qc(o,i,t):new Yc(o,i,t));break}else{let d=e.map[o];d===void 0&&(d=new Zc(o),ad(e,d)),e=d}}}var Ns=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=t.getActiveUniform(e,a),l=t.getUniformLocation(e,o.name);Kg(o,l,this)}let s=[],r=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let a=t[s];a.id in e&&n.push(a)}return n}};function od(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var Qg=37297,jg=0;function tx(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}var ld=new ie;function ex(i){de._getMatrix(ld,de.workingColorSpace,i);let t=`mat3( ${ld.elements.map(e=>e.toFixed(4))} )`;switch(de.getTransfer(i)){case tr:return[t,"LinearTransferOETF"];case ve:return[t,"sRGBTransferOETF"];default:return Qt("WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function cd(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),r=(i.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+tx(i.getShaderSource(t),o)}else return r}function nx(i,t){let e=ex(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var ix={[fc]:"Linear",[pc]:"Reinhard",[mc]:"Cineon",[gc]:"ACESFilmic",[_c]:"AgX",[vc]:"Neutral",[xc]:"Custom"};function sx(i,t){let e=ix[t];return e===void 0?(Qt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var ll=new $;function rx(){de.getLuminanceCoefficients(ll);let i=ll.x.toFixed(4),t=ll.y.toFixed(4),e=ll.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function ax(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Gr).join(`
`)}function ox(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function lx(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:i.getAttribLocation(t,a),locationSize:o}}return e}function Gr(i){return i!==""}function hd(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function ud(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var cx=/^[ \t]*#include +<([\w\d./]+)>/gm;function Jc(i){return i.replace(cx,hx)}function hx(i,t){let e=oe[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return Jc(e)}var ux=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function dd(i){return i.replace(ux,dx)}function dx(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function fd(i){let t=`precision ${i.precision} float;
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
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var fx={[Ir]:"SHADOWMAP_TYPE_PCF",[Is]:"SHADOWMAP_TYPE_VSM"};function px(i){return fx[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var mx={[bi]:"ENVMAP_MODE_REFRACTION"};function gx(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":mx[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var xx={[dc]:"ENVMAP_BLENDING_MULTIPLY",[Tu]:"ENVMAP_BLENDING_MIX",[wu]:"ENVMAP_BLENDING_ADD"};function _x(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":xx[i.combine]||"ENVMAP_BLENDING_NONE"}function vx(i,t,e,n){let s=i.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=px(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=gx(e),d=_x(e),u=ax(e),p=ox(r),m=s.createProgram(),_,f,g=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(_=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p].filter(Gr).join(`
`),_.length>0&&(_+=`
`),f=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p].filter(Gr).join(`
`),f.length>0&&(f+=`
`)):(_=[fd(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Gr).join(`
`),f=[fd(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+d:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==qn?"#define TONE_MAPPING":"",e.toneMapping!==qn?oe.tonemapping_pars_fragment:"",e.toneMapping!==qn?sx("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",oe.colorspace_pars_fragment,nx("linearToOutputTexel",e.outputColorSpace),rx(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Gr).join(`
`)),a=Jc(a),a=hd(a,e),a=ud(a,e),o=Jc(o),o=hd(o,e),o=ud(o,e),a=dd(a),o=dd(o),e.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,_=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+_,f=["#define varying in",e.glslVersion===Lc?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Lc?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+f);let v=g+_+a,y=g+f+o,M=od(s,s.VERTEX_SHADER,v),R=od(s,s.FRAGMENT_SHADER,y);s.attachShader(m,M),s.attachShader(m,R),e.index0AttributeName!==void 0?s.bindAttribLocation(m,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(m,0,"position"),s.linkProgram(m);function b(D){if(i.debug.checkShaderErrors){let k=s.getProgramInfoLog(m)||"",it=s.getShaderInfoLog(M)||"",X=s.getShaderInfoLog(R)||"",K=k.trim(),ht=it.trim(),lt=X.trim(),rt=!0,_t=!0;if(s.getProgramParameter(m,s.LINK_STATUS)===!1)if(rt=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,m,M,R);else{let at=cd(s,M,"vertex"),dt=cd(s,R,"fragment");Kt("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(m,s.VALIDATE_STATUS)+`

Material Name: `+D.name+`
Material Type: `+D.type+`

Program Info Log: `+K+`
`+at+`
`+dt)}else K!==""?Qt("WebGLProgram: Program Info Log:",K):(ht===""||lt==="")&&(_t=!1);_t&&(D.diagnostics={runnable:rt,programLog:K,vertexShader:{log:ht,prefix:_},fragmentShader:{log:lt,prefix:f}})}s.deleteShader(M),s.deleteShader(R),x=new Ns(s,m),E=lx(s,m)}let x;this.getUniforms=function(){return x===void 0&&b(this),x};let E;this.getAttributes=function(){return E===void 0&&b(this),E};let F=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return F===!1&&(F=s.getProgramParameter(m,Qg)),F},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(m),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=jg++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=M,this.fragmentShader=R,this}var yx=0,$c=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new Kc(t),e.set(t,n)),n}},Kc=class{constructor(t){this.id=yx++,this.code=t,this.usedTimes=0}};function Mx(i){return i===Ei||i===Br||i===zr}function Sx(i,t,e,n,s,r){let a=new sr,o=new $c,l=new Set,c=[],h=new Map,d=n.logarithmicDepthBuffer,u={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function p(x){return l.add(x),x===0?"uv":`uv${x}`}function m(x,E,F,D,k,it){let X=D.fog,K=k.geometry,ht=x.isMeshStandardMaterial||x.isMeshLambertMaterial||x.isMeshPhongMaterial?D.environment:null,lt=x.isMeshStandardMaterial||x.isMeshLambertMaterial&&!x.envMap||x.isMeshPhongMaterial&&!x.envMap,rt=t.get(x.envMap||ht,lt),_t=u[x.type],at=n.precision;x.precision!==null&&(at=n.getMaxPrecision(x.precision),at!==x.precision&&Qt("WebGLProgram.getParameters:",x.precision,"not supported, using",at,"instead."));let dt=K.morphAttributes.position||K.morphAttributes.normal||K.morphAttributes.color,xt=dt!==void 0?dt.length:0,Ct=0;K.morphAttributes.position!==void 0&&(Ct=1),K.morphAttributes.normal!==void 0&&(Ct=2),K.morphAttributes.color!==void 0&&(Ct=3);let C,N,J,T;if(_t){let kt=Jn[_t];C=kt.vertexShader,N=kt.fragmentShader}else{C=x.vertexShader,N=x.fragmentShader;let kt=o.getVertexShaderStage(x),ae=o.getFragmentShaderStage(x);o.update(x,kt,ae),J=kt.id,T=ae.id}let B=i.getRenderTarget(),G=i.state.buffers.depth.getReversed(),z=k.isInstancedMesh===!0,nt=k.isBatchedMesh===!0,tt=!!x.map,Y=!!x.matcap,pt=!!rt,O=pt&&rt.isPMREMTexture===!0,H=!!x.aoMap,Q=!!x.lightMap,q=!!x.bumpMap&&x.wireframe===!1,j=!!x.normalMap,U=!!x.displacementMap,L=!!x.emissiveMap,Z=!!x.metalnessMap,I=!!x.roughnessMap,W=x.anisotropy>0,A=x.clearcoat>0,wt=x.diffuseRoughness>0,mt=x.dispersion>0,Rt=x.retroreflectivity>0,et=x.iridescence>0,Tt=x.sheen>0,ut=x.transmission>0,Pt=W&&!!x.anisotropyMap,P=A&&!!x.clearcoatMap,S=A&&!!x.clearcoatNormalMap,ot=A&&!!x.clearcoatRoughnessMap,At=wt&&!!x.diffuseRoughnessMap,yt=et&&!!x.iridescenceMap,Lt=et&&!!x.iridescenceThicknessMap,Mt=Tt&&!!x.sheenColorMap,ct=Tt&&!!x.sheenRoughnessMap,ft=!!x.specularMap,St=!!x.specularColorMap,Ft=!!x.specularIntensityMap,V=ut&&!!x.transmissionMap,bt=ut&&!!x.thicknessMap,It=!!x.gradientMap,Dt=!!x.alphaMap,Ot=x.alphaTest>0,Gt=!!x.alphaHash,jt=!!x.extensions,Nt=qn;x.toneMapped&&(B===null||B.isXRRenderTarget===!0)&&(Nt=i.toneMapping);let re=O?rt.isCompressedCubeTexture?rt.image[0].mipmaps:rt.mipmaps:null,Jt={shaderID:_t,shaderType:x.type,shaderName:x.name,vertexShader:C,fragmentShader:N,defines:x.defines,customVertexShaderID:J,customFragmentShaderID:T,isRawShaderMaterial:x.isRawShaderMaterial===!0,glslVersion:x.glslVersion,precision:at,batching:nt,batchingColor:nt&&k._colorsTexture!==null,instancing:z,instancingColor:z&&k.instanceColor!==null,instancingMorph:z&&k.morphTexture!==null,outputColorSpace:B===null?i.outputColorSpace:B.isXRRenderTarget===!0?B.texture.colorSpace:de.workingColorSpace,alphaToCoverage:!!x.alphaToCoverage,map:tt,matcap:Y,envMap:pt,envMapMode:pt&&rt.mapping,envMapPMREM:O,envMapMaxLod:O?re.length-1:null,envMapSize:O?re[0].width:null,aoMap:H,lightMap:Q,bumpMap:q,normalMap:j,displacementMap:U,emissiveMap:L,normalMapObjectSpace:j&&x.normalMapType===Cu,normalMapTangentSpace:j&&x.normalMapType===sl,packedNormalMap:j&&x.normalMapType===sl&&Mx(x.normalMap.format),metalnessMap:Z,roughnessMap:I,anisotropy:W,anisotropyMap:Pt,clearcoat:A,clearcoatMap:P,clearcoatNormalMap:S,clearcoatRoughnessMap:ot,diffuseRoughness:wt,diffuseRoughnessMap:At,dispersion:mt,retroreflection:Rt,iridescence:et,iridescenceMap:yt,iridescenceThicknessMap:Lt,sheen:Tt,sheenColorMap:Mt,sheenRoughnessMap:ct,specularMap:ft,specularColorMap:St,specularIntensityMap:Ft,transmission:ut,transmissionMap:V,thicknessMap:bt,gradientMap:It,opaque:x.transparent===!1&&x.blending===Ls&&x.alphaToCoverage===!1,alphaMap:Dt,alphaTest:Ot,alphaHash:Gt,combine:x.combine,mapUv:tt&&p(x.map.channel),aoMapUv:H&&p(x.aoMap.channel),lightMapUv:Q&&p(x.lightMap.channel),bumpMapUv:q&&p(x.bumpMap.channel),normalMapUv:j&&p(x.normalMap.channel),displacementMapUv:U&&p(x.displacementMap.channel),emissiveMapUv:L&&p(x.emissiveMap.channel),metalnessMapUv:Z&&p(x.metalnessMap.channel),roughnessMapUv:I&&p(x.roughnessMap.channel),anisotropyMapUv:Pt&&p(x.anisotropyMap.channel),clearcoatMapUv:P&&p(x.clearcoatMap.channel),clearcoatNormalMapUv:S&&p(x.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ot&&p(x.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:At&&p(x.diffuseRoughnessMap.channel),iridescenceMapUv:yt&&p(x.iridescenceMap.channel),iridescenceThicknessMapUv:Lt&&p(x.iridescenceThicknessMap.channel),sheenColorMapUv:Mt&&p(x.sheenColorMap.channel),sheenRoughnessMapUv:ct&&p(x.sheenRoughnessMap.channel),specularMapUv:ft&&p(x.specularMap.channel),specularColorMapUv:St&&p(x.specularColorMap.channel),specularIntensityMapUv:Ft&&p(x.specularIntensityMap.channel),transmissionMapUv:V&&p(x.transmissionMap.channel),thicknessMapUv:bt&&p(x.thicknessMap.channel),alphaMapUv:Dt&&p(x.alphaMap.channel),vertexTangents:!!K.attributes.tangent&&(j||W),vertexNormals:!!K.attributes.normal,vertexColors:x.vertexColors,vertexAlphas:x.vertexColors===!0&&!!K.attributes.color&&K.attributes.color.itemSize===4,pointsUvs:k.isPoints===!0&&!!K.attributes.uv&&(tt||Dt),fog:!!X,useFog:x.fog===!0,fogExp2:!!X&&X.isFogExp2,flatShading:x.wireframe===!1&&(x.flatShading===!0||K.attributes.normal===void 0&&j===!1&&(x.isMeshLambertMaterial||x.isMeshPhongMaterial||x.isMeshStandardMaterial||x.isMeshPhysicalMaterial)),sizeAttenuation:x.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:G,skinning:k.isSkinnedMesh===!0,hasPositionAttribute:K.attributes.position!==void 0,morphTargets:K.morphAttributes.position!==void 0,morphNormals:K.morphAttributes.normal!==void 0,morphColors:K.morphAttributes.color!==void 0,morphTargetsCount:xt,morphTextureStride:Ct,numSunLights:E.sun.length,numDirLights:E.directional.length,numPointLights:E.point.length,numSpotLights:E.spot.length,numSpotLightMaps:E.spotLightMap.length,numRectAreaLights:E.rectArea.length,numHemiLights:E.hemi.length,numSunLightShadows:E.sunShadowMap.length,numDirLightShadows:E.directionalShadowMap.length,numPointLightShadows:E.pointShadowMap.length,numSpotLightShadows:E.spotShadowMap.length,numSpotLightShadowsWithMaps:E.numSpotLightShadowsWithMaps,numLightProbeGrids:it.filter(kt=>kt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:x.dithering,shadowMapEnabled:i.shadowMap.enabled&&F.length>0,shadowMapType:i.shadowMap.type,toneMapping:Nt,decodeVideoTexture:tt&&x.map.isVideoTexture===!0&&de.getTransfer(x.map.colorSpace)===ve,decodeVideoTextureEmissive:L&&x.emissiveMap.isVideoTexture===!0&&de.getTransfer(x.emissiveMap.colorSpace)===ve,premultipliedAlpha:x.premultipliedAlpha,doubleSided:x.side===Xn,flipSided:x.side===en,useDepthPacking:x.depthPacking>=0,depthPacking:x.depthPacking||0,index0AttributeName:x.index0AttributeName,extensionClipCullDistance:jt&&x.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(jt&&x.extensions.multiDraw===!0||nt)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:x.customProgramCacheKey()};return Jt.vertexUv1s=l.has(1),Jt.vertexUv2s=l.has(2),Jt.vertexUv3s=l.has(3),l.clear(),Jt}function _(x){let E=[];if(x.shaderID?E.push(x.shaderID):(E.push(x.customVertexShaderID),E.push(x.customFragmentShaderID)),x.defines!==void 0)for(let F in x.defines)E.push(F),E.push(x.defines[F]);return x.isRawShaderMaterial===!1&&(f(E,x),g(E,x)),E.push(x.customProgramCacheKey),E.join()}function f(x,E){x.push(E.precision),x.push(E.outputColorSpace),x.push(E.envMapMode),x.push(E.envMapPMREM),x.push(E.envMapMaxLod),x.push(E.envMapSize),x.push(E.mapUv),x.push(E.alphaMapUv),x.push(E.lightMapUv),x.push(E.aoMapUv),x.push(E.bumpMapUv),x.push(E.normalMapUv),x.push(E.displacementMapUv),x.push(E.emissiveMapUv),x.push(E.metalnessMapUv),x.push(E.roughnessMapUv),x.push(E.anisotropyMapUv),x.push(E.clearcoatMapUv),x.push(E.clearcoatNormalMapUv),x.push(E.clearcoatRoughnessMapUv),x.push(E.diffuseRoughnessMapUv),x.push(E.iridescenceMapUv),x.push(E.iridescenceThicknessMapUv),x.push(E.sheenColorMapUv),x.push(E.sheenRoughnessMapUv),x.push(E.specularMapUv),x.push(E.specularColorMapUv),x.push(E.specularIntensityMapUv),x.push(E.transmissionMapUv),x.push(E.thicknessMapUv),x.push(E.combine),x.push(E.fogExp2),x.push(E.sizeAttenuation),x.push(E.morphTargetsCount),x.push(E.numSunLights),x.push(E.numDirLights),x.push(E.numPointLights),x.push(E.numSpotLights),x.push(E.numSpotLightMaps),x.push(E.numHemiLights),x.push(E.numRectAreaLights),x.push(E.numSunLightShadows),x.push(E.numDirLightShadows),x.push(E.numPointLightShadows),x.push(E.numSpotLightShadows),x.push(E.numSpotLightShadowsWithMaps),x.push(E.numLightProbeGrids),x.push(E.shadowMapType),x.push(E.toneMapping),x.push(E.numClippingPlanes),x.push(E.numClipIntersection),x.push(E.depthPacking)}function g(x,E){a.disableAll(),E.instancing&&a.enable(0),E.instancingColor&&a.enable(1),E.instancingMorph&&a.enable(2),E.matcap&&a.enable(3),E.envMap&&a.enable(4),E.normalMapObjectSpace&&a.enable(5),E.normalMapTangentSpace&&a.enable(6),E.clearcoat&&a.enable(7),E.iridescence&&a.enable(8),E.alphaTest&&a.enable(9),E.vertexColors&&a.enable(10),E.vertexAlphas&&a.enable(11),E.vertexUv1s&&a.enable(12),E.vertexUv2s&&a.enable(13),E.vertexUv3s&&a.enable(14),E.vertexTangents&&a.enable(15),E.anisotropy&&a.enable(16),E.alphaHash&&a.enable(17),E.batching&&a.enable(18),E.dispersion&&a.enable(19),E.retroreflection&&a.enable(24),E.diffuseRoughness&&a.enable(25),E.batchingColor&&a.enable(20),E.gradientMap&&a.enable(21),E.packedNormalMap&&a.enable(22),E.vertexNormals&&a.enable(23),x.push(a.mask),a.disableAll(),E.fog&&a.enable(0),E.useFog&&a.enable(1),E.flatShading&&a.enable(2),E.logarithmicDepthBuffer&&a.enable(3),E.reversedDepthBuffer&&a.enable(4),E.skinning&&a.enable(5),E.morphTargets&&a.enable(6),E.morphNormals&&a.enable(7),E.morphColors&&a.enable(8),E.premultipliedAlpha&&a.enable(9),E.shadowMapEnabled&&a.enable(10),E.doubleSided&&a.enable(11),E.flipSided&&a.enable(12),E.useDepthPacking&&a.enable(13),E.dithering&&a.enable(14),E.transmission&&a.enable(15),E.sheen&&a.enable(16),E.opaque&&a.enable(17),E.pointsUvs&&a.enable(18),E.decodeVideoTexture&&a.enable(19),E.decodeVideoTextureEmissive&&a.enable(20),E.alphaToCoverage&&a.enable(21),E.numLightProbeGrids>0&&a.enable(22),E.hasPositionAttribute&&a.enable(23),x.push(a.mask)}function v(x){let E=u[x.type],F;if(E){let D=Jn[E];F=Zu.clone(D.uniforms)}else F=x.uniforms;return F}function y(x,E){let F=h.get(E);return F!==void 0?++F.usedTimes:(F=new vx(i,E,x,s),c.push(F),h.set(E,F)),F}function M(x){if(--x.usedTimes===0){let E=c.indexOf(x);c[E]=c[c.length-1],c.pop(),h.delete(x.cacheKey),x.destroy()}}function R(x){o.remove(x)}function b(){o.dispose()}return{getParameters:m,getProgramCacheKey:_,getUniforms:v,acquireProgram:y,releaseProgram:M,releaseShaderCache:R,programs:c,dispose:b}}function bx(){let i=new WeakMap;function t(a){return i.has(a)}function e(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function Ex(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.materialVariant!==t.materialVariant?i.materialVariant-t.materialVariant:i.z!==t.z?i.z-t.z:i.id-t.id}function pd(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function md(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function a(u){let p=0;return u.isInstancedMesh&&(p+=2),u.isSkinnedMesh&&(p+=1),p}function o(u,p,m,_,f,g){let v=i[t];return v===void 0?(v={id:u.id,object:u,geometry:p,material:m,materialVariant:a(u),groupOrder:_,renderOrder:u.renderOrder,z:f,group:g},i[t]=v):(v.id=u.id,v.object=u,v.geometry=p,v.material=m,v.materialVariant=a(u),v.groupOrder=_,v.renderOrder=u.renderOrder,v.z=f,v.group=g),t++,v}function l(u,p,m,_,f,g,v){v.reversedDepth===!0&&(f=-f);let y=o(u,p,m,_,f,g);m.transmission>0?n.push(y):m.transparent===!0?s.push(y):e.push(y)}function c(u,p,m,_,f,g){let v=o(u,p,m,_,f,g);m.transmission>0?n.unshift(v):m.transparent===!0?s.unshift(v):e.unshift(v)}function h(u,p){e.length>1&&e.sort(u||Ex),n.length>1&&n.sort(p||pd),s.length>1&&s.sort(p||pd)}function d(){for(let u=t,p=i.length;u<p;u++){let m=i[u];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:d,sort:h}}function Tx(){let i=new WeakMap;function t(n,s){let r=i.get(n),a;return r===void 0?(a=new md,i.set(n,[a])):s>=r.length?(a=new md,r.push(a)):a=r[s],a}function e(){i=new WeakMap}return{get:t,dispose:e}}function wx(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new $,color:new ne};break;case"SpotLight":e={position:new $,direction:new $,color:new ne,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new $,color:new ne,distance:0,decay:0};break;case"HemisphereLight":e={direction:new $,skyColor:new ne,groundColor:new ne};break;case"RectAreaLight":e={color:new ne,position:new $,halfWidth:new $,halfHeight:new $};break}return i[t.id]=e,e}}}function Ax(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ut};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ut};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ut,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var Rx=0;function Cx(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function Px(i){let t=new wx,e=Ax(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new $,r=new ee,a=new ee;function o(c){let h=0,d=0,u=0,p=0,m=0,_=0,f=0,g=0,v=0,y=0,M=0,R=0,b=0,x=0,E=0,F=0;c.sort(Cx);for(let k=0,it=c.length;k<it;k++){let X=c[k],K=X.color,ht=X.intensity,lt=X.distance,rt=null;if(X.shadow&&X.shadow.map&&(X.shadow.map.texture.format===Ei?rt=X.shadow.map.texture:rt=X.shadow.map.depthTexture||X.shadow.map.texture),X.isAmbientLight)h+=K.r*ht,d+=K.g*ht,u+=K.b*ht;else if(X.isSunLight){let _t=t.get(X);if(_t.color.copy(X.color).multiplyScalar(X.intensity),X.castShadow){let at=X.shadow,dt=e.get(X);dt.shadowIntensity=at.intensity,dt.shadowBias=at.bias,dt.shadowNormalBias=at.normalBias,dt.shadowRadius=at.radius,dt.shadowMapSize.copy(at.mapSize).multiply(at.getFrameExtents()),n.sunShadow[m]=dt,n.sunShadowMap[m]=rt;let xt=at.getViewportCount();for(let Ct=0;Ct<xt;Ct++)n.sunShadowMatrix[_+Ct]=at.getMatrix(Ct),n.sunShadowCascade[_+Ct]=at._cascadeData[Ct];_+=xt,m++}n.sun[p]=_t,p++}else if(X.isDirectionalLight){let _t=t.get(X);if(_t.color.copy(X.color).multiplyScalar(X.intensity),X.castShadow){let at=X.shadow,dt=e.get(X);dt.shadowIntensity=at.intensity,dt.shadowBias=at.bias,dt.shadowNormalBias=at.normalBias,dt.shadowRadius=at.radius,dt.shadowMapSize=at.mapSize,n.directionalShadow[f]=dt,n.directionalShadowMap[f]=rt,n.directionalShadowMatrix[f]=X.shadow.matrix,R++}n.directional[f]=_t,f++}else if(X.isSpotLight){let _t=t.get(X);_t.position.setFromMatrixPosition(X.matrixWorld),_t.color.copy(K).multiplyScalar(ht),_t.distance=lt,_t.coneCos=Math.cos(X.angle),_t.penumbraCos=Math.cos(X.angle*(1-X.penumbra)),_t.decay=X.decay,n.spot[v]=_t;let at=X.shadow;if(X.map&&(n.spotLightMap[E]=X.map,E++,at.updateMatrices(X),X.castShadow&&F++),n.spotLightMatrix[v]=at.matrix,X.castShadow){let dt=e.get(X);dt.shadowIntensity=at.intensity,dt.shadowBias=at.bias,dt.shadowNormalBias=at.normalBias,dt.shadowRadius=at.radius,dt.shadowMapSize=at.mapSize,n.spotShadow[v]=dt,n.spotShadowMap[v]=rt,x++}v++}else if(X.isRectAreaLight){let _t=t.get(X);_t.color.copy(K).multiplyScalar(ht),_t.halfWidth.set(X.width*.5,0,0),_t.halfHeight.set(0,X.height*.5,0),n.rectArea[y]=_t,y++}else if(X.isPointLight){let _t=t.get(X);if(_t.color.copy(X.color).multiplyScalar(X.intensity),_t.distance=X.distance,_t.decay=X.decay,X.castShadow){let at=X.shadow,dt=e.get(X);dt.shadowIntensity=at.intensity,dt.shadowBias=at.bias,dt.shadowNormalBias=at.normalBias,dt.shadowRadius=at.radius,dt.shadowMapSize=at.mapSize,dt.shadowCameraNear=at.camera.near,dt.shadowCameraFar=at.camera.far,n.pointShadow[g]=dt,n.pointShadowMap[g]=rt,n.pointShadowMatrix[g]=X.shadow.matrix,b++}n.point[g]=_t,g++}else if(X.isHemisphereLight){let _t=t.get(X);_t.skyColor.copy(X.color).multiplyScalar(ht),_t.groundColor.copy(X.groundColor).multiplyScalar(ht),n.hemi[M]=_t,M++}}y>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Vt.LTC_FLOAT_1,n.rectAreaLTC2=Vt.LTC_FLOAT_2):(n.rectAreaLTC1=Vt.LTC_HALF_1,n.rectAreaLTC2=Vt.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=d,n.ambient[2]=u;let D=n.hash;(D.sunLength!==p||D.directionalLength!==f||D.pointLength!==g||D.spotLength!==v||D.rectAreaLength!==y||D.hemiLength!==M||D.numSunShadows!==m||D.numDirectionalShadows!==R||D.numPointShadows!==b||D.numSpotShadows!==x||D.numSpotMaps!==E)&&(n.sun.length=p,n.directional.length=f,n.spot.length=v,n.rectArea.length=y,n.point.length=g,n.hemi.length=M,n.sunShadow.length=m,n.sunShadowMap.length=m,n.sunShadowMatrix.length=_,n.sunShadowCascade.length=_,n.directionalShadow.length=R,n.directionalShadowMap.length=R,n.directionalShadowMatrix.length=R,n.pointShadow.length=b,n.pointShadowMap.length=b,n.pointShadowMatrix.length=b,n.spotShadow.length=x,n.spotShadowMap.length=x,n.spotLightMatrix.length=x+E-F,n.spotLightMap.length=E,n.numSpotLightShadowsWithMaps=F,D.sunLength=p,D.directionalLength=f,D.pointLength=g,D.spotLength=v,D.rectAreaLength=y,D.hemiLength=M,D.numSunShadows=m,D.numDirectionalShadows=R,D.numPointShadows=b,D.numSpotShadows=x,D.numSpotMaps=E,n.version=Rx++)}function l(c,h){let d=0,u=0,p=0,m=0,_=0,f=0,g=h.matrixWorldInverse;for(let v=0,y=c.length;v<y;v++){let M=c[v];if(M.isSunLight){let R=n.sun[d];R.direction.setFromMatrixPosition(M.matrixWorld),R.direction.transformDirection(g),d++}else if(M.isDirectionalLight){let R=n.directional[u];R.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),R.direction.sub(s),R.direction.transformDirection(g),u++}else if(M.isSpotLight){let R=n.spot[m];R.position.setFromMatrixPosition(M.matrixWorld),R.position.applyMatrix4(g),R.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),R.direction.sub(s),R.direction.transformDirection(g),m++}else if(M.isRectAreaLight){let R=n.rectArea[_];R.position.setFromMatrixPosition(M.matrixWorld),R.position.applyMatrix4(g),a.identity(),r.copy(M.matrixWorld),r.premultiply(g),a.extractRotation(r),R.halfWidth.set(M.width*.5,0,0),R.halfHeight.set(0,M.height*.5,0),R.halfWidth.applyMatrix4(a),R.halfHeight.applyMatrix4(a),_++}else if(M.isPointLight){let R=n.point[p];R.position.setFromMatrixPosition(M.matrixWorld),R.position.applyMatrix4(g),p++}else if(M.isHemisphereLight){let R=n.hemi[f];R.direction.setFromMatrixPosition(M.matrixWorld),R.direction.transformDirection(g),f++}}}return{setup:o,setupView:l,state:n}}function gd(i){let t=new Px(i),e=[],n=[],s=[];function r(d){h.camera=d,e.length=0,n.length=0,s.length=0}function a(d){d.isLightProbeGrid?s.push(d):e.push(d)}function o(d){n.push(d)}function l(){t.setup(e),s.sort((d,u)=>d.priority-u.priority||d.id-u.id)}function c(d){t.setupView(e,d)}let h={lightsArray:e,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function Ix(i){let t=new WeakMap;function e(s,r=0){let a=t.get(s),o;return a===void 0?(o=new gd(i),t.set(s,[o])):r>=a.length?(o=new gd(i),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}var Lx=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Dx=`uniform sampler2D shadow_pass;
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
}`,Nx=[new $(1,0,0),new $(-1,0,0),new $(0,1,0),new $(0,-1,0),new $(0,0,1),new $(0,0,-1)],Ux=[new $(0,-1,0),new $(0,-1,0),new $(0,0,1),new $(0,0,-1),new $(0,-1,0),new $(0,-1,0)],xd=new ee,Hr=new $,Wc=new $;function Fx(i,t,e){let n=new xi,s=new Ut,r=new Ut,a=new be,o=new io,l=new so,c={},h=e.maxTextureSize,d={[dn]:en,[en]:dn,[Xn]:Xn},u=new Wn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ut},radius:{value:4}},vertexShader:Lx,fragmentShader:Dx}),p=u.clone();p.defines.HORIZONTAL_PASS=1;let m=new me;m.setAttribute("position",new Me(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let _=new Bt(m,u),f=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Ir;let g=this.type;this.render=function(b,x,E){if(f.enabled===!1||f.autoUpdate===!1&&f.needsUpdate===!1||b.length===0)return;this.type===Si&&(Qt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Ir);let F=i.getRenderTarget(),D=i.getActiveCubeFace(),k=i.getActiveMipmapLevel(),it=i.state;it.setBlending(Gi),it.buffers.depth.getReversed()===!0?it.buffers.color.setClear(0,0,0,0):it.buffers.color.setClear(1,1,1,1),it.buffers.depth.setTest(!0),it.setScissorTest(!1);let X=g!==this.type;X&&x.traverse(function(K){K.material&&(Array.isArray(K.material)?K.material.forEach(ht=>ht.needsUpdate=!0):K.material.needsUpdate=!0)});for(let K=0,ht=b.length;K<ht;K++){let lt=b[K],rt=lt.shadow;if(rt===void 0){Qt("WebGLShadowMap:",lt,"has no shadow.");continue}if(rt.autoUpdate===!1&&rt.needsUpdate===!1)continue;s.copy(rt.mapSize);let _t=rt.getFrameExtents();s.multiply(_t),r.copy(rt.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/_t.x),s.x=r.x*_t.x,rt.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/_t.y),s.y=r.y*_t.y,rt.mapSize.y=r.y));let at=i.state.buffers.depth.getReversed();if(rt.camera._reversedDepth=at,rt.map===null||X===!0){if(rt.map!==null&&(rt.map.depthTexture!==null&&(rt.map.depthTexture.dispose(),rt.map.depthTexture=null),rt.map.dispose()),this.type===Is){if(lt.isPointLight){Qt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}rt.map=new ln(s.x,s.y,{format:Ei,type:Pn,minFilter:je,magFilter:je,generateMipmaps:!1}),rt.map.texture.name=lt.name+".shadowMap",rt.map.depthTexture=new ri(s.x,s.y,fn),rt.map.depthTexture.name=lt.name+".shadowMapDepth",rt.map.depthTexture.format=Bn,rt.map.depthTexture.compareFunction=null,rt.map.depthTexture.minFilter=Ce,rt.map.depthTexture.magFilter=Ce}else lt.isPointLight?(rt.map=new kr(s.x),rt.map.depthTexture=new fr(s.x,Cn)):(rt.map=new ln(s.x,s.y),rt.map.depthTexture=new ri(s.x,s.y,Cn)),rt.map.depthTexture.name=lt.name+".shadowMap",rt.map.depthTexture.format=Bn,this.type===Ir?(rt.map.depthTexture.compareFunction=at?Cc:Rc,rt.map.depthTexture.minFilter=je,rt.map.depthTexture.magFilter=je):(rt.map.depthTexture.compareFunction=null,rt.map.depthTexture.minFilter=Ce,rt.map.depthTexture.magFilter=Ce);rt.camera.updateProjectionMatrix()}rt.map.isWebGLCubeRenderTarget!==!0&&(rt.map.width!==s.x||rt.map.height!==s.y)&&rt.map.setSize(s.x,s.y);let dt=rt.map.isWebGLCubeRenderTarget?6:rt.getViewportCount();lt.isPointLight!==!0&&rt.updateMatrices(lt,E);let xt=(rt.camera.layers.mask&4294967294)!==0?rt.camera.layers:E.layers;for(let Ct=0;Ct<dt;Ct++){let C=rt.getCamera(Ct);if(lt.isPointLight){let N=rt.camera,J=rt.matrix,T=lt.distance||N.far;T!==N.far&&(N.far=T,N.updateProjectionMatrix()),Hr.setFromMatrixPosition(lt.matrixWorld),N.position.copy(Hr),Wc.copy(N.position),Wc.add(Nx[Ct]),N.up.copy(Ux[Ct]),N.lookAt(Wc),N.updateMatrixWorld(),J.makeTranslation(-Hr.x,-Hr.y,-Hr.z),xd.multiplyMatrices(N.projectionMatrix,N.matrixWorldInverse),rt._frustum.setFromProjectionMatrix(xd,N.coordinateSystem,N.reversedDepth)}if(rt.map.isWebGLCubeRenderTarget)i.setRenderTarget(rt.map,Ct),i.clear();else{Ct===0&&(i.setRenderTarget(rt.map),i.clear());let N=rt.getViewport(Ct);a.set(r.x*N.x,r.y*N.y,r.x*N.z,r.y*N.w),it.viewport(a)}n=rt.getFrustum(Ct),M(x,E,C,lt,xt,this.type)}rt.isPointLightShadow!==!0&&this.type===Is&&v(rt,E),rt.needsUpdate=!1}g=this.type,f.needsUpdate=!1,i.setRenderTarget(F,D,k)};function v(b,x){let E=t.update(_);u.defines.VSM_SAMPLES!==b.blurSamples&&(u.defines.VSM_SAMPLES=b.blurSamples,p.defines.VSM_SAMPLES=b.blurSamples,u.needsUpdate=!0,p.needsUpdate=!0),b.mapPass===null?b.mapPass=new ln(s.x,s.y,{format:Ei,type:Pn}):(b.mapPass.width!==b.map.width||b.mapPass.height!==b.map.height)&&b.mapPass.setSize(b.map.width,b.map.height),u.uniforms.shadow_pass.value=b.map.depthTexture,u.uniforms.resolution.value.set(b.map.width,b.map.height),u.uniforms.radius.value=b.radius,i.setRenderTarget(b.mapPass),i.clear(),i.renderBufferDirect(x,null,E,u,_,null),p.uniforms.shadow_pass.value=b.mapPass.texture,p.uniforms.resolution.value.set(b.map.width,b.map.height),p.uniforms.radius.value=b.radius,i.setRenderTarget(b.map),i.clear(),i.renderBufferDirect(x,null,E,p,_,null)}function y(b,x,E,F){let D=null,k=E.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(k!==void 0)D=k;else if(D=E.isPointLight===!0?l:o,i.localClippingEnabled&&x.clipShadows===!0&&Array.isArray(x.clippingPlanes)&&x.clippingPlanes.length!==0||x.displacementMap&&x.displacementScale!==0||x.alphaMap&&x.alphaTest>0||x.map&&x.alphaTest>0||x.alphaToCoverage===!0){let it=D.uuid,X=x.uuid,K=c[it];K===void 0&&(K={},c[it]=K);let ht=K[X];ht===void 0&&(ht=D.clone(),K[X]=ht,x.addEventListener("dispose",R)),D=ht}if(D.visible=x.visible,D.wireframe=x.wireframe,F===Is?D.side=x.shadowSide!==null?x.shadowSide:x.side:D.side=x.shadowSide!==null?x.shadowSide:d[x.side],D.alphaMap=x.alphaMap,D.alphaTest=x.alphaToCoverage===!0?.5:x.alphaTest,D.map=x.map,D.clipShadows=x.clipShadows,D.clippingPlanes=x.clippingPlanes,D.clipIntersection=x.clipIntersection,D.displacementMap=x.displacementMap,D.displacementScale=x.displacementScale,D.displacementBias=x.displacementBias,D.wireframeLinewidth=x.wireframeLinewidth,D.linewidth=x.linewidth,E.isPointLight===!0&&D.isMeshDistanceMaterial===!0){let it=i.properties.get(D);it.light=E}return D}function M(b,x,E,F,D,k){if(b.visible===!1)return;if(b.layers.test(D)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&k===Is)&&(!b.frustumCulled||b.intersectsFrustum(n))){b.modelViewMatrix.multiplyMatrices(E.matrixWorldInverse,b.matrixWorld);let K=t.update(b),ht=b.material;if(Array.isArray(ht)){let lt=K.groups;for(let rt=0,_t=lt.length;rt<_t;rt++){let at=lt[rt],dt=ht[at.materialIndex];if(dt&&dt.visible){let xt=y(b,dt,F,k);b.onBeforeShadow(i,b,x,E,K,xt,at),i.renderBufferDirect(E,null,K,xt,b,at),b.onAfterShadow(i,b,x,E,K,xt,at)}}}else if(ht.visible){let lt=y(b,ht,F,k);b.onBeforeShadow(i,b,x,E,K,lt,null),i.renderBufferDirect(E,null,K,lt,b,null),b.onAfterShadow(i,b,x,E,K,lt,null)}}let X=b.children;for(let K=0,ht=X.length;K<ht;K++)M(X[K],x,E,F,D,k)}function R(b){b.target.removeEventListener("dispose",R);for(let E in c){let F=c[E],D=b.target.uuid;D in F&&(F[D].dispose(),delete F[D])}}}function Ox(i,t){function e(){let V=!1,bt=new be,It=null,Dt=new be(0,0,0,0);return{setMask:function(Ot){It!==Ot&&!V&&(i.colorMask(Ot,Ot,Ot,Ot),It=Ot)},setLocked:function(Ot){V=Ot},setClear:function(Ot,Gt,jt,Nt,re){re===!0&&(Ot*=Nt,Gt*=Nt,jt*=Nt),bt.set(Ot,Gt,jt,Nt),Dt.equals(bt)===!1&&(i.clearColor(Ot,Gt,jt,Nt),Dt.copy(bt))},reset:function(){V=!1,It=null,Dt.set(-1,0,0,0)}}}function n(){let V=!1,bt=!1,It=null,Dt=null,Ot=null;return{setReversed:function(Gt){if(bt!==Gt){let jt=t.get("EXT_clip_control");Gt?jt.clipControlEXT(jt.LOWER_LEFT_EXT,jt.ZERO_TO_ONE_EXT):jt.clipControlEXT(jt.LOWER_LEFT_EXT,jt.NEGATIVE_ONE_TO_ONE_EXT),bt=Gt;let Nt=Ot;Ot=null,this.setClear(Nt)}},getReversed:function(){return bt},setTest:function(Gt){Gt?G(i.DEPTH_TEST):z(i.DEPTH_TEST)},setMask:function(Gt){It!==Gt&&!V&&(i.depthMask(Gt),It=Gt)},setFunc:function(Gt){if(bt&&(Gt=zu[Gt]),Dt!==Gt){switch(Gt){case Da:i.depthFunc(i.NEVER);break;case Na:i.depthFunc(i.ALWAYS);break;case Ua:i.depthFunc(i.LESS);break;case ms:i.depthFunc(i.LEQUAL);break;case Fa:i.depthFunc(i.EQUAL);break;case Oa:i.depthFunc(i.GEQUAL);break;case Ba:i.depthFunc(i.GREATER);break;case za:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}Dt=Gt}},setLocked:function(Gt){V=Gt},setClear:function(Gt){Ot!==Gt&&(Ot=Gt,bt&&(Gt=1-Gt),i.clearDepth(Gt))},reset:function(){V=!1,It=null,Dt=null,Ot=null,bt=!1}}}function s(){let V=!1,bt=null,It=null,Dt=null,Ot=null,Gt=null,jt=null,Nt=null,re=null;return{setTest:function(Jt){V||(Jt?G(i.STENCIL_TEST):z(i.STENCIL_TEST))},setMask:function(Jt){bt!==Jt&&!V&&(i.stencilMask(Jt),bt=Jt)},setFunc:function(Jt,kt,ae){(It!==Jt||Dt!==kt||Ot!==ae)&&(i.stencilFunc(Jt,kt,ae),It=Jt,Dt=kt,Ot=ae)},setOp:function(Jt,kt,ae){(Gt!==Jt||jt!==kt||Nt!==ae)&&(i.stencilOp(Jt,kt,ae),Gt=Jt,jt=kt,Nt=ae)},setLocked:function(Jt){V=Jt},setClear:function(Jt){re!==Jt&&(i.clearStencil(Jt),re=Jt)},reset:function(){V=!1,bt=null,It=null,Dt=null,Ot=null,Gt=null,jt=null,Nt=null,re=null}}}let r=new e,a=new n,o=new s,l={},c=new WeakMap,h={},d={},u={},p=new WeakMap,m=[],_=null,f=!1,g=null,v=null,y=null,M=null,R=null,b=null,x=null,E=new ne(0,0,0),F=0,D=!1,k=null,it=null,X=null,K=null,ht=null,lt=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),rt=!1,_t=0,at=i.getParameter(i.VERSION);at.indexOf("WebGL")!==-1?(_t=parseFloat(/^WebGL (\d)/.exec(at)[1]),rt=_t>=1):at.indexOf("OpenGL ES")!==-1&&(_t=parseFloat(/^OpenGL ES (\d)/.exec(at)[1]),rt=_t>=2);let dt=null,xt={},Ct=i.getParameter(i.SCISSOR_BOX),C=i.getParameter(i.VIEWPORT),N=new be().fromArray(Ct),J=new be().fromArray(C);function T(V,bt,It,Dt){let Ot=new Uint8Array(4),Gt=i.createTexture();i.bindTexture(V,Gt),i.texParameteri(V,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(V,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let jt=0;jt<It;jt++)V===i.TEXTURE_3D||V===i.TEXTURE_2D_ARRAY?i.texImage3D(bt,0,i.RGBA,1,1,Dt,0,i.RGBA,i.UNSIGNED_BYTE,Ot):i.texImage2D(bt+jt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Ot);return Gt}let B={};B[i.TEXTURE_2D]=T(i.TEXTURE_2D,i.TEXTURE_2D,1),B[i.TEXTURE_CUBE_MAP]=T(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),B[i.TEXTURE_2D_ARRAY]=T(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),B[i.TEXTURE_3D]=T(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),G(i.DEPTH_TEST),a.setFunc(ms),j(!1),U(ac),G(i.CULL_FACE),Q(Gi);function G(V){h[V]!==!0&&(i.enable(V),h[V]=!0)}function z(V){h[V]!==!1&&(i.disable(V),h[V]=!1)}function nt(V,bt){return V===i.FRAMEBUFFER?u[i.DRAW_FRAMEBUFFER]===bt&&u[i.READ_FRAMEBUFFER]===bt?!1:(i.bindFramebuffer(i.FRAMEBUFFER,bt),u[i.DRAW_FRAMEBUFFER]=bt,u[i.READ_FRAMEBUFFER]=bt,!0):u[V]===bt?!1:(i.bindFramebuffer(V,bt),u[V]=bt,!0)}function tt(V){return V===i.FRAMEBUFFER&&(V=i.DRAW_FRAMEBUFFER),u[V]||null}function Y(V,bt){let It=m,Dt=!1;if(V){It=p.get(bt),It===void 0&&(It=[],p.set(bt,It));let Ot=V.textures;if(It.length!==Ot.length||It[0]!==i.COLOR_ATTACHMENT0){for(let Gt=0,jt=Ot.length;Gt<jt;Gt++)It[Gt]=i.COLOR_ATTACHMENT0+Gt;It.length=Ot.length,Dt=!0}}else It[0]!==i.BACK&&(It[0]=i.BACK,Dt=!0);Dt&&i.drawBuffers(It)}function pt(V){return _!==V?(i.useProgram(V),_=V,!0):!1}let O={[ki]:i.FUNC_ADD,[lu]:i.FUNC_SUBTRACT,[cu]:i.FUNC_REVERSE_SUBTRACT};O[hu]=i.MIN,O[uu]=i.MAX;let H={[du]:i.ZERO,[fu]:i.ONE,[pu]:i.SRC_COLOR,[hc]:i.SRC_ALPHA,[yu]:i.SRC_ALPHA_SATURATE,[_u]:i.DST_COLOR,[gu]:i.DST_ALPHA,[mu]:i.ONE_MINUS_SRC_COLOR,[uc]:i.ONE_MINUS_SRC_ALPHA,[vu]:i.ONE_MINUS_DST_COLOR,[xu]:i.ONE_MINUS_DST_ALPHA,[Mu]:i.CONSTANT_COLOR,[Su]:i.ONE_MINUS_CONSTANT_COLOR,[bu]:i.CONSTANT_ALPHA,[Eu]:i.ONE_MINUS_CONSTANT_ALPHA};function Q(V,bt,It,Dt,Ot,Gt,jt,Nt,re,Jt){if(V===Gi){f===!0&&(z(i.BLEND),f=!1);return}if(f===!1&&(G(i.BLEND),f=!0),V!==ou){if(V!==g||Jt!==D){if((v!==ki||R!==ki)&&(i.blendEquation(i.FUNC_ADD),v=ki,R=ki),Jt)switch(V){case Ls:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case oc:i.blendFunc(i.ONE,i.ONE);break;case lc:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case cc:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:Kt("WebGLState: Invalid blending: ",V);break}else switch(V){case Ls:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case oc:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case lc:Kt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case cc:Kt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Kt("WebGLState: Invalid blending: ",V);break}y=null,M=null,b=null,x=null,E.set(0,0,0),F=0,g=V,D=Jt}return}Ot=Ot||bt,Gt=Gt||It,jt=jt||Dt,(bt!==v||Ot!==R)&&(i.blendEquationSeparate(O[bt],O[Ot]),v=bt,R=Ot),(It!==y||Dt!==M||Gt!==b||jt!==x)&&(i.blendFuncSeparate(H[It],H[Dt],H[Gt],H[jt]),y=It,M=Dt,b=Gt,x=jt),(Nt.equals(E)===!1||re!==F)&&(i.blendColor(Nt.r,Nt.g,Nt.b,re),E.copy(Nt),F=re),g=V,D=!1}function q(V,bt){V.side===Xn?z(i.CULL_FACE):G(i.CULL_FACE);let It=V.side===en;bt&&(It=!It),j(It),V.blending===Ls&&V.transparent===!1?Q(Gi):Q(V.blending,V.blendEquation,V.blendSrc,V.blendDst,V.blendEquationAlpha,V.blendSrcAlpha,V.blendDstAlpha,V.blendColor,V.blendAlpha,V.premultipliedAlpha),a.setFunc(V.depthFunc),a.setTest(V.depthTest),a.setMask(V.depthWrite),r.setMask(V.colorWrite);let Dt=V.stencilWrite;o.setTest(Dt),Dt&&(o.setMask(V.stencilWriteMask),o.setFunc(V.stencilFunc,V.stencilRef,V.stencilFuncMask),o.setOp(V.stencilFail,V.stencilZFail,V.stencilZPass)),Z(V.polygonOffset,V.polygonOffsetFactor,V.polygonOffsetUnits),V.alphaToCoverage===!0?G(i.SAMPLE_ALPHA_TO_COVERAGE):z(i.SAMPLE_ALPHA_TO_COVERAGE)}function j(V){k!==V&&(V?i.frontFace(i.CW):i.frontFace(i.CCW),k=V)}function U(V){V!==ru?(G(i.CULL_FACE),V!==it&&(V===ac?i.cullFace(i.BACK):V===au?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):z(i.CULL_FACE),it=V}function L(V){V!==X&&(rt&&i.lineWidth(V),X=V)}function Z(V,bt,It){V?(G(i.POLYGON_OFFSET_FILL),(K!==bt||ht!==It)&&(K=bt,ht=It,a.getReversed()&&(bt=-bt,It=-It),i.polygonOffset(bt,It))):z(i.POLYGON_OFFSET_FILL)}function I(V){V?G(i.SCISSOR_TEST):z(i.SCISSOR_TEST)}function W(V){V===void 0&&(V=i.TEXTURE0+lt-1),dt!==V&&(i.activeTexture(V),dt=V)}function A(V,bt,It){It===void 0&&(dt===null?It=i.TEXTURE0+lt-1:It=dt);let Dt=xt[It];Dt===void 0&&(Dt={type:void 0,texture:void 0},xt[It]=Dt),(Dt.type!==V||Dt.texture!==bt)&&(dt!==It&&(i.activeTexture(It),dt=It),i.bindTexture(V,bt||B[V]),Dt.type=V,Dt.texture=bt)}function wt(){let V=xt[dt];V!==void 0&&V.type!==void 0&&(i.bindTexture(V.type,null),V.type=void 0,V.texture=void 0)}function mt(){try{i.compressedTexImage2D(...arguments)}catch(V){Kt("WebGLState:",V)}}function Rt(){try{i.compressedTexImage3D(...arguments)}catch(V){Kt("WebGLState:",V)}}function et(){try{i.texSubImage2D(...arguments)}catch(V){Kt("WebGLState:",V)}}function Tt(){try{i.texSubImage3D(...arguments)}catch(V){Kt("WebGLState:",V)}}function ut(){try{i.compressedTexSubImage2D(...arguments)}catch(V){Kt("WebGLState:",V)}}function Pt(){try{i.compressedTexSubImage3D(...arguments)}catch(V){Kt("WebGLState:",V)}}function P(){try{i.texStorage2D(...arguments)}catch(V){Kt("WebGLState:",V)}}function S(){try{i.texStorage3D(...arguments)}catch(V){Kt("WebGLState:",V)}}function ot(){try{i.texImage2D(...arguments)}catch(V){Kt("WebGLState:",V)}}function At(){try{i.texImage3D(...arguments)}catch(V){Kt("WebGLState:",V)}}function yt(V){return d[V]!==void 0?d[V]:i.getParameter(V)}function Lt(V,bt){d[V]!==bt&&(i.pixelStorei(V,bt),d[V]=bt)}function Mt(V){N.equals(V)===!1&&(i.scissor(V.x,V.y,V.z,V.w),N.copy(V))}function ct(V){J.equals(V)===!1&&(i.viewport(V.x,V.y,V.z,V.w),J.copy(V))}function ft(V,bt){let It=c.get(bt);It===void 0&&(It=new WeakMap,c.set(bt,It));let Dt=It.get(V);Dt===void 0&&(Dt=i.getUniformBlockIndex(bt,V.name),i.uniformBlockBinding(bt,Dt,Dt),It.set(V,Dt))}function St(V,bt,It){let Ot=c.get(bt).get(V);l[Ot]!==It&&(i.bindBufferBase(i.UNIFORM_BUFFER,Ot,It),l[Ot]=It)}function Ft(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},d={},dt=null,xt={},u={},l={},p=new WeakMap,m=[],_=null,f=!1,g=null,v=null,y=null,M=null,R=null,b=null,x=null,E=new ne(0,0,0),F=0,D=!1,k=null,it=null,X=null,K=null,ht=null,N.set(0,0,i.canvas.width,i.canvas.height),J.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:G,disable:z,bindFramebuffer:nt,getBoundFramebuffer:tt,drawBuffers:Y,useProgram:pt,setBlending:Q,setMaterial:q,setFlipSided:j,setCullFace:U,setLineWidth:L,setPolygonOffset:Z,setScissorTest:I,activeTexture:W,bindTexture:A,unbindTexture:wt,compressedTexImage2D:mt,compressedTexImage3D:Rt,texImage2D:ot,texImage3D:At,pixelStorei:Lt,getParameter:yt,updateUBOMapping:ft,uniformBlockBinding:St,texStorage2D:P,texStorage3D:S,texSubImage2D:et,texSubImage3D:Tt,compressedTexSubImage2D:ut,compressedTexSubImage3D:Pt,scissor:Mt,viewport:ct,reset:Ft}}function Bx(i,t,e,n,s,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Ut,h=new WeakMap,d=new Set,u,p=new WeakMap,m=new Set,_=new FinalizationRegistry(P=>m.delete(P)),f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(P,S){return f?new OffscreenCanvas(P,S):er("canvas")}function v(P,S,ot){let At=1,yt=Pt(P);if((yt.width>ot||yt.height>ot)&&(At=ot/Math.max(yt.width,yt.height)),At<1)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap||typeof VideoFrame<"u"&&P instanceof VideoFrame){let Lt=Math.floor(At*yt.width),Mt=Math.floor(At*yt.height);u===void 0&&(u=g(Lt,Mt));let ct=S?g(Lt,Mt):u;return ct.width=Lt,ct.height=Mt,ct.getContext("2d").drawImage(P,0,0,Lt,Mt),Qt("WebGLRenderer: Texture has been resized from ("+yt.width+"x"+yt.height+") to ("+Lt+"x"+Mt+")."),ct}else return"data"in P&&Qt("WebGLRenderer: Image in DataTexture is too big ("+yt.width+"x"+yt.height+")."),P;return P}function y(P){return P.type===fn&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:P.generateMipmaps}function M(P){i.generateMipmap(P)}function R(P){return P.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:P.isWebGL3DRenderTarget?i.TEXTURE_3D:P.isWebGLArrayRenderTarget||P.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function b(P,S,ot,At,yt,Lt=!1){if(P!==null){if(i[P]!==void 0)return i[P];Qt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let Mt;At&&(Mt=t.get("EXT_texture_norm16"),Mt||Qt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let ct=S;if(S===i.RED&&(ot===i.FLOAT&&(ct=i.R32F),ot===i.HALF_FLOAT&&(ct=i.R16F),ot===i.UNSIGNED_BYTE&&(ct=i.R8),ot===i.UNSIGNED_SHORT&&Mt&&(ct=Mt.R16_EXT),ot===i.SHORT&&Mt&&(ct=Mt.R16_SNORM_EXT)),S===i.RED_INTEGER&&(ot===i.UNSIGNED_BYTE&&(ct=i.R8UI),ot===i.UNSIGNED_SHORT&&(ct=i.R16UI),ot===i.UNSIGNED_INT&&(ct=i.R32UI),ot===i.BYTE&&(ct=i.R8I),ot===i.SHORT&&(ct=i.R16I),ot===i.INT&&(ct=i.R32I)),S===i.RG&&(ot===i.FLOAT&&(ct=i.RG32F),ot===i.HALF_FLOAT&&(ct=i.RG16F),ot===i.UNSIGNED_BYTE&&(ct=i.RG8),ot===i.UNSIGNED_SHORT&&Mt&&(ct=Mt.RG16_EXT),ot===i.SHORT&&Mt&&(ct=Mt.RG16_SNORM_EXT)),S===i.RG_INTEGER&&(ot===i.UNSIGNED_BYTE&&(ct=i.RG8UI),ot===i.UNSIGNED_SHORT&&(ct=i.RG16UI),ot===i.UNSIGNED_INT&&(ct=i.RG32UI),ot===i.BYTE&&(ct=i.RG8I),ot===i.SHORT&&(ct=i.RG16I),ot===i.INT&&(ct=i.RG32I)),S===i.RGB_INTEGER&&(ot===i.UNSIGNED_BYTE&&(ct=i.RGB8UI),ot===i.UNSIGNED_SHORT&&(ct=i.RGB16UI),ot===i.UNSIGNED_INT&&(ct=i.RGB32UI),ot===i.BYTE&&(ct=i.RGB8I),ot===i.SHORT&&(ct=i.RGB16I),ot===i.INT&&(ct=i.RGB32I)),S===i.RGBA_INTEGER&&(ot===i.UNSIGNED_BYTE&&(ct=i.RGBA8UI),ot===i.UNSIGNED_SHORT&&(ct=i.RGBA16UI),ot===i.UNSIGNED_INT&&(ct=i.RGBA32UI),ot===i.BYTE&&(ct=i.RGBA8I),ot===i.SHORT&&(ct=i.RGBA16I),ot===i.INT&&(ct=i.RGBA32I)),S===i.RGB&&(ot===i.UNSIGNED_SHORT&&Mt&&(ct=Mt.RGB16_EXT),ot===i.SHORT&&Mt&&(ct=Mt.RGB16_SNORM_EXT),ot===i.UNSIGNED_INT_5_9_9_9_REV&&(ct=i.RGB9_E5),ot===i.UNSIGNED_INT_10F_11F_11F_REV&&(ct=i.R11F_G11F_B10F)),S===i.RGBA){let ft=Lt?tr:de.getTransfer(yt);ot===i.FLOAT&&(ct=i.RGBA32F),ot===i.HALF_FLOAT&&(ct=i.RGBA16F),ot===i.UNSIGNED_BYTE&&(ct=ft===ve?i.SRGB8_ALPHA8:i.RGBA8),ot===i.UNSIGNED_SHORT&&Mt&&(ct=Mt.RGBA16_EXT),ot===i.SHORT&&Mt&&(ct=Mt.RGBA16_SNORM_EXT),ot===i.UNSIGNED_SHORT_4_4_4_4&&(ct=i.RGBA4),ot===i.UNSIGNED_SHORT_5_5_5_1&&(ct=i.RGB5_A1)}return(ct===i.R16F||ct===i.R32F||ct===i.RG16F||ct===i.RG32F||ct===i.RGBA16F||ct===i.RGBA32F)&&t.get("EXT_color_buffer_float"),ct}function x(P,S){let ot;return P?S===null||S===Cn||S===Wi?ot=i.DEPTH24_STENCIL8:S===fn?ot=i.DEPTH32F_STENCIL8:S===Ds&&(ot=i.DEPTH24_STENCIL8,Qt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):S===null||S===Cn||S===Wi?ot=i.DEPTH_COMPONENT24:S===fn?ot=i.DEPTH_COMPONENT32F:S===Ds&&(ot=i.DEPTH_COMPONENT16),ot}function E(P,S){return y(P)===!0||P.isFramebufferTexture&&P.minFilter!==Ce&&P.minFilter!==je?Math.log2(Math.max(S.width,S.height))+1:P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?S.mipmaps.length:1}function F(P){let S=new WeakRef(P);n.get(P).__ref=S,m.add(S),_.register(P,S,S)}function D(P){let S=n.get(P).__ref;S!==void 0&&(m.delete(S),_.unregister(S))}function k(P){X(P.target)}function it(P){K(P.target)}function X(P){P.removeEventListener("dispose",k),D(P),lt(P),P.isVideoTexture&&h.delete(P),P.isHTMLTexture&&d.delete(P)}function K(P){P.removeEventListener("dispose",it),D(P),_t(P)}function ht(){for(let P of m){let S=P.deref();S!==void 0&&(S.isRenderTarget===!0?K(S):X(S))}m.clear(),d.clear()}function lt(P){let S=n.get(P);if(S.__webglInit===void 0)return;let ot=P.source,At=p.get(ot);if(At){let yt=At[S.__cacheKey];yt.usedTimes--,yt.usedTimes===0&&rt(P),Object.keys(At).length===0&&p.delete(ot)}n.remove(P)}function rt(P){let S=n.get(P);i.deleteTexture(S.__webglTexture);let ot=P.source,At=p.get(ot);delete At[S.__cacheKey],a.memory.textures--}function _t(P){let S=n.get(P);S.__depthDisposeCallback&&S.__depthDisposeCallback();let ot=P.depthTexture;if(ot&&ot.renderTarget===P&&X(ot),P.isWebGLCubeRenderTarget)for(let yt=0;yt<6;yt++){if(Array.isArray(S.__webglFramebuffer[yt]))for(let Lt=0;Lt<S.__webglFramebuffer[yt].length;Lt++)i.deleteFramebuffer(S.__webglFramebuffer[yt][Lt]);else i.deleteFramebuffer(S.__webglFramebuffer[yt]);S.__webglDepthbuffer&&i.deleteRenderbuffer(S.__webglDepthbuffer[yt])}else{if(Array.isArray(S.__webglFramebuffer))for(let yt=0;yt<S.__webglFramebuffer.length;yt++)i.deleteFramebuffer(S.__webglFramebuffer[yt]);else i.deleteFramebuffer(S.__webglFramebuffer);if(S.__webglDepthbuffer&&i.deleteRenderbuffer(S.__webglDepthbuffer),S.__webglMultisampledFramebuffer&&i.deleteFramebuffer(S.__webglMultisampledFramebuffer),S.__webglColorRenderbuffer)for(let yt=0;yt<S.__webglColorRenderbuffer.length;yt++)S.__webglColorRenderbuffer[yt]&&i.deleteRenderbuffer(S.__webglColorRenderbuffer[yt]);S.__webglDepthRenderbuffer&&i.deleteRenderbuffer(S.__webglDepthRenderbuffer)}let At=P.textures;for(let yt=0,Lt=At.length;yt<Lt;yt++){let Mt=n.get(At[yt]);Mt.__webglTexture&&(i.deleteTexture(Mt.__webglTexture),a.memory.textures--),n.remove(At[yt])}n.remove(P)}let at=0;function dt(){at=0}function xt(){return at}function Ct(P){at=P}function C(){let P=at;return P>=s.maxTextures&&Qt("WebGLTextures: Trying to use "+(P+1)+" texture units while this GPU supports only "+s.maxTextures),at+=1,P}function N(P){let S=[];return S.push(P.wrapS),S.push(P.wrapT),S.push(P.wrapR||0),S.push(P.magFilter),S.push(P.minFilter),S.push(P.anisotropy),S.push(P.internalFormat),S.push(P.format),S.push(P.type),S.push(P.generateMipmaps),S.push(P.mipmapsAutoUpdate),S.push(P.premultiplyAlpha),S.push(P.flipY),S.push(P.unpackAlignment),S.push(P.colorSpace),S.join()}function J(P,S){let ot=n.get(P);if(P.isVideoTexture&&Tt(P),P.isRenderTargetTexture===!1&&P.isExternalTexture!==!0&&P.version>0&&ot.__version!==P.version){let At=P.image;if(At===null)Qt("WebGLRenderer: Texture marked for update but no image data found.");else if(At.complete===!1)Qt("WebGLRenderer: Texture marked for update but image is incomplete");else{Q(ot,P,S);return}}else P.isExternalTexture&&(ot.__webglTexture=P.sourceTexture?P.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,ot.__webglTexture,i.TEXTURE0+S)}function T(P,S){let ot=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&ot.__version!==P.version){Q(ot,P,S);return}else P.isExternalTexture&&(ot.__webglTexture=P.sourceTexture?P.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,ot.__webglTexture,i.TEXTURE0+S)}function B(P,S){let ot=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&ot.__version!==P.version){Q(ot,P,S);return}e.bindTexture(i.TEXTURE_3D,ot.__webglTexture,i.TEXTURE0+S)}function G(P,S){let ot=n.get(P);if(P.version>0&&ot.__version!==P.version){q(ot,P,S);return}e.bindTexture(i.TEXTURE_CUBE_MAP,ot.__webglTexture,i.TEXTURE0+S)}let z={[gs]:i.REPEAT,[Fn]:i.CLAMP_TO_EDGE,[Ha]:i.MIRRORED_REPEAT},nt={[Ce]:i.NEAREST,[yo]:i.NEAREST_MIPMAP_NEAREST,[Mc]:i.NEAREST_MIPMAP_LINEAR,[je]:i.LINEAR,[Au]:i.LINEAR_MIPMAP_NEAREST,[Vi]:i.LINEAR_MIPMAP_LINEAR},tt={[Iu]:i.NEVER,[Pc]:i.ALWAYS,[Lu]:i.LESS,[Rc]:i.LEQUAL,[Du]:i.EQUAL,[Cc]:i.GEQUAL,[Nu]:i.GREATER,[Uu]:i.NOTEQUAL};function Y(P,S){let ot=S.magFilter,At=S.minFilter;if(S.type===fn&&S.format!==Bn&&S.format!==Yn&&t.has("OES_texture_float_linear")===!1&&((ot!==Ce||At!==Ce&&At!==yo)&&On("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),ot=Ce,At=At!==Ce&&At!==je&&S.mipmaps.length>0?yo:Ce),i.texParameteri(P,i.TEXTURE_WRAP_S,z[S.wrapS]),i.texParameteri(P,i.TEXTURE_WRAP_T,z[S.wrapT]),(P===i.TEXTURE_3D||P===i.TEXTURE_2D_ARRAY)&&i.texParameteri(P,i.TEXTURE_WRAP_R,z[S.wrapR]),i.texParameteri(P,i.TEXTURE_MAG_FILTER,nt[ot]),i.texParameteri(P,i.TEXTURE_MIN_FILTER,nt[At]),S.compareFunction&&(i.texParameteri(P,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(P,i.TEXTURE_COMPARE_FUNC,tt[S.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(S.magFilter===Ce||S.minFilter!==Mc&&S.minFilter!==Vi||S.type===fn&&t.has("OES_texture_float_linear")===!1)return;if(S.anisotropy>1||n.get(S).__currentAnisotropy){let yt=t.get("EXT_texture_filter_anisotropic");i.texParameterf(P,yt.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(S.anisotropy,s.getMaxAnisotropy())),n.get(S).__currentAnisotropy=S.anisotropy}}}function pt(P,S){let ot=!1;P.__webglInit===void 0&&(P.__webglInit=!0,S.addEventListener("dispose",k),F(S));let At=S.source,yt=p.get(At);yt===void 0&&(yt={},p.set(At,yt));let Lt=N(S);if(Lt!==P.__cacheKey){yt[Lt]===void 0&&(yt[Lt]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,ot=!0),yt[Lt].usedTimes++;let Mt=yt[P.__cacheKey];Mt!==void 0&&(yt[P.__cacheKey].usedTimes--,Mt.usedTimes===0&&rt(S)),P.__cacheKey=Lt,P.__webglTexture=yt[Lt].texture}return ot}function O(P,S,ot){return Math.floor(Math.floor(P/ot)/S)}function H(P,S,ot,At){let Lt=P.updateRanges;if(Lt.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,S.width,S.height,ot,At,S.data);else{Lt.sort((Ft,V)=>Ft.start-V.start);let Mt=0;for(let Ft=1;Ft<Lt.length;Ft++){let V=Lt[Mt],bt=Lt[Ft],It=V.start+V.count,Dt=O(bt.start,S.width,4),Ot=O(V.start,S.width,4);bt.start<=It+1&&Dt===Ot&&O(bt.start+bt.count-1,S.width,4)===Dt?V.count=Math.max(V.count,bt.start+bt.count-V.start):(++Mt,Lt[Mt]=bt)}Lt.length=Mt+1;let ct=e.getParameter(i.UNPACK_ROW_LENGTH),ft=e.getParameter(i.UNPACK_SKIP_PIXELS),St=e.getParameter(i.UNPACK_SKIP_ROWS);e.pixelStorei(i.UNPACK_ROW_LENGTH,S.width);for(let Ft=0,V=Lt.length;Ft<V;Ft++){let bt=Lt[Ft],It=Math.floor(bt.start/4),Dt=Math.ceil(bt.count/4),Ot=It%S.width,Gt=Math.floor(It/S.width),jt=Dt,Nt=1;e.pixelStorei(i.UNPACK_SKIP_PIXELS,Ot),e.pixelStorei(i.UNPACK_SKIP_ROWS,Gt),e.texSubImage2D(i.TEXTURE_2D,0,Ot,Gt,jt,Nt,ot,At,S.data)}P.clearUpdateRanges(),e.pixelStorei(i.UNPACK_ROW_LENGTH,ct),e.pixelStorei(i.UNPACK_SKIP_PIXELS,ft),e.pixelStorei(i.UNPACK_SKIP_ROWS,St)}}function Q(P,S,ot){let At=i.TEXTURE_2D;(S.isDataArrayTexture||S.isCompressedArrayTexture)&&(At=i.TEXTURE_2D_ARRAY),S.isData3DTexture&&(At=i.TEXTURE_3D);let yt=pt(P,S),Lt=S.source;e.bindTexture(At,P.__webglTexture,i.TEXTURE0+ot);let Mt=n.get(Lt);if(Lt.version!==Mt.__version||yt===!0){if(e.activeTexture(i.TEXTURE0+ot),(typeof ImageBitmap<"u"&&S.image instanceof ImageBitmap)===!1){let Nt=de.getPrimaries(de.workingColorSpace),re=S.colorSpace===ui?null:de.getPrimaries(S.colorSpace),Jt=S.colorSpace===ui||Nt===re?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,S.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Jt)}e.pixelStorei(i.UNPACK_ALIGNMENT,S.unpackAlignment);let ft=v(S.image,!1,s.maxTextureSize);ft=ut(S,ft);let St=r.convert(S.format,S.colorSpace),Ft=r.convert(S.type),V=b(S.internalFormat,St,Ft,S.normalized,S.colorSpace,S.isVideoTexture);Y(At,S);let bt,It=S.mipmaps,Dt=S.isVideoTexture!==!0,Ot=Mt.__version===void 0||yt===!0,Gt=Lt.dataReady,jt=E(S,ft);if(S.isDepthTexture)V=x(S.format===Yn,S.type),Ot&&(Dt?e.texStorage2D(i.TEXTURE_2D,1,V,ft.width,ft.height):e.texImage2D(i.TEXTURE_2D,0,V,ft.width,ft.height,0,St,Ft,null));else if(S.isDataTexture)if(It.length>0){Dt&&Ot&&e.texStorage2D(i.TEXTURE_2D,jt,V,It[0].width,It[0].height);for(let Nt=0,re=It.length;Nt<re;Nt++)bt=It[Nt],Dt?Gt&&e.texSubImage2D(i.TEXTURE_2D,Nt,0,0,bt.width,bt.height,St,Ft,bt.data):e.texImage2D(i.TEXTURE_2D,Nt,V,bt.width,bt.height,0,St,Ft,bt.data);S.generateMipmaps=!1}else Dt?(Ot&&e.texStorage2D(i.TEXTURE_2D,jt,V,ft.width,ft.height),Gt&&H(S,ft,St,Ft)):e.texImage2D(i.TEXTURE_2D,0,V,ft.width,ft.height,0,St,Ft,ft.data);else if(S.isCompressedTexture)if(S.isCompressedArrayTexture){Dt&&Ot&&e.texStorage3D(i.TEXTURE_2D_ARRAY,jt,V,It[0].width,It[0].height,ft.depth);for(let Nt=0,re=It.length;Nt<re;Nt++)if(bt=It[Nt],S.format!==In)if(St!==null)if(Dt){if(Gt)if(S.layerUpdates.size>0){let Jt=Oc(bt.width,bt.height,S.format,S.type);for(let kt of S.layerUpdates){let ae=bt.data.subarray(kt*Jt/bt.data.BYTES_PER_ELEMENT,(kt+1)*Jt/bt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,Nt,0,0,kt,bt.width,bt.height,1,St,ae)}}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,Nt,0,0,0,bt.width,bt.height,ft.depth,St,bt.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,Nt,V,bt.width,bt.height,ft.depth,0,bt.data,0,0);else Qt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Dt?Gt&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,Nt,0,0,0,bt.width,bt.height,ft.depth,St,Ft,bt.data):e.texImage3D(i.TEXTURE_2D_ARRAY,Nt,V,bt.width,bt.height,ft.depth,0,St,Ft,bt.data);S.layerUpdates.size>0&&S.clearLayerUpdates()}else{Dt&&Ot&&e.texStorage2D(i.TEXTURE_2D,jt,V,It[0].width,It[0].height);for(let Nt=0,re=It.length;Nt<re;Nt++)bt=It[Nt],S.format!==In?St!==null?Dt?Gt&&e.compressedTexSubImage2D(i.TEXTURE_2D,Nt,0,0,bt.width,bt.height,St,bt.data):e.compressedTexImage2D(i.TEXTURE_2D,Nt,V,bt.width,bt.height,0,bt.data):Qt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Dt?Gt&&e.texSubImage2D(i.TEXTURE_2D,Nt,0,0,bt.width,bt.height,St,Ft,bt.data):e.texImage2D(i.TEXTURE_2D,Nt,V,bt.width,bt.height,0,St,Ft,bt.data)}else if(S.isDataArrayTexture)if(Dt){if(Ot&&e.texStorage3D(i.TEXTURE_2D_ARRAY,jt,V,ft.width,ft.height,ft.depth),Gt)if(S.layerUpdates.size>0){let Nt=Oc(ft.width,ft.height,S.format,S.type);for(let re of S.layerUpdates){let Jt=ft.data.subarray(re*Nt/ft.data.BYTES_PER_ELEMENT,(re+1)*Nt/ft.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,re,ft.width,ft.height,1,St,Ft,Jt)}S.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,ft.width,ft.height,ft.depth,St,Ft,ft.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,V,ft.width,ft.height,ft.depth,0,St,Ft,ft.data);else if(S.isData3DTexture)Dt?(Ot&&e.texStorage3D(i.TEXTURE_3D,jt,V,ft.width,ft.height,ft.depth),Gt&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,ft.width,ft.height,ft.depth,St,Ft,ft.data)):e.texImage3D(i.TEXTURE_3D,0,V,ft.width,ft.height,ft.depth,0,St,Ft,ft.data);else if(S.isFramebufferTexture){if(Ot)if(Dt)e.texStorage2D(i.TEXTURE_2D,jt,V,ft.width,ft.height);else{let Nt=ft.width,re=ft.height;for(let Jt=0;Jt<jt;Jt++)e.texImage2D(i.TEXTURE_2D,Jt,V,Nt,re,0,St,Ft,null),Nt>>=1,re>>=1}}else if(S.isHTMLTexture){if(typeof i.texElementSubImage2D=="function"){let Nt=i.canvas;if(Nt.getAttribute("content")!=="drawable"&&Nt.setAttribute("content","drawable"),ft.hasAttribute("drawable")||ft.setAttribute("drawable",""),ft.parentNode!==Nt){Nt.appendChild(ft),d.add(S),Nt.onpaint=ae=>{let Le=ae.changedElements;for(let Mn of d)Le.includes(Mn.image)&&(Mn.needsUpdate=!0)},Nt.requestPaint();return}let re;try{re=Nt.getElementImageDefaultSize(ft)}catch(ae){if(ae.name!=="InvalidStateError")throw ae;Nt.requestPaint();return}let Jt=Math.ceil(re.width),kt=Math.ceil(re.height);if(Jt===0||kt===0)return;(Ot||P.__width!==Jt||P.__height!==kt)&&(e.texImage2D(i.TEXTURE_2D,0,i.RGBA8,Jt,kt,0,i.RGBA,i.UNSIGNED_BYTE,null),P.__width=Jt,P.__height=kt),i.texElementSubImage2D(i.TEXTURE_2D,0,0,0,ft,{width:Jt,height:kt}),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(It.length>0){if(Dt&&Ot){let Nt=Pt(It[0]);e.texStorage2D(i.TEXTURE_2D,jt,V,Nt.width,Nt.height)}for(let Nt=0,re=It.length;Nt<re;Nt++)bt=It[Nt],Dt?Gt&&e.texSubImage2D(i.TEXTURE_2D,Nt,0,0,St,Ft,bt):e.texImage2D(i.TEXTURE_2D,Nt,V,St,Ft,bt);S.generateMipmaps=!1}else if(Dt){if(Ot){let Nt=Pt(ft);e.texStorage2D(i.TEXTURE_2D,jt,V,Nt.width,Nt.height)}Gt&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,St,Ft,ft)}else e.texImage2D(i.TEXTURE_2D,0,V,St,Ft,ft);y(S)&&S.mipmapsAutoUpdate===!0&&M(At),Mt.__version=Lt.version,S.onUpdate&&S.onUpdate(S)}P.__version=S.version}function q(P,S,ot){if(S.image.length!==6)return;let At=pt(P,S),yt=S.source;e.bindTexture(i.TEXTURE_CUBE_MAP,P.__webglTexture,i.TEXTURE0+ot);let Lt=n.get(yt);if(yt.version!==Lt.__version||At===!0){e.activeTexture(i.TEXTURE0+ot);let Mt=de.getPrimaries(de.workingColorSpace),ct=S.colorSpace===ui?null:de.getPrimaries(S.colorSpace),ft=S.colorSpace===ui||Mt===ct?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,S.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,S.premultiplyAlpha),e.pixelStorei(i.UNPACK_ALIGNMENT,S.unpackAlignment),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ft);let St=S.isCompressedTexture||S.image[0].isCompressedTexture,Ft=S.image[0]&&S.image[0].isDataTexture,V=[];for(let kt=0;kt<6;kt++)!St&&!Ft?V[kt]=v(S.image[kt],!0,s.maxCubemapSize):V[kt]=Ft?S.image[kt].image:S.image[kt],V[kt]=ut(S,V[kt]);let bt=V[0],It=r.convert(S.format,S.colorSpace),Dt=r.convert(S.type),Ot=b(S.internalFormat,It,Dt,S.normalized,S.colorSpace),Gt=S.isVideoTexture!==!0,jt=Lt.__version===void 0||At===!0,Nt=yt.dataReady,re=E(S,bt);Y(i.TEXTURE_CUBE_MAP,S);let Jt;if(S.isDepthTexture){if(Ot=x(S.format===Yn,S.type),jt)if(Gt)e.texStorage2D(i.TEXTURE_CUBE_MAP,1,Ot,bt.width,bt.height);else for(let kt=0;kt<6;kt++)e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+kt,0,Ot,bt.width,bt.height,0,It,Dt,null)}else if(St){Gt&&jt&&e.texStorage2D(i.TEXTURE_CUBE_MAP,re,Ot,bt.width,bt.height);for(let kt=0;kt<6;kt++){Jt=V[kt].mipmaps;for(let ae=0;ae<Jt.length;ae++){let Le=Jt[ae];S.format!==In?It!==null?Gt?Nt&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+kt,ae,0,0,Le.width,Le.height,It,Le.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+kt,ae,Ot,Le.width,Le.height,0,Le.data):Qt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Gt?Nt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+kt,ae,0,0,Le.width,Le.height,It,Dt,Le.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+kt,ae,Ot,Le.width,Le.height,0,It,Dt,Le.data)}}}else{if(Jt=S.mipmaps,Gt&&jt){Jt.length>0&&re++;let kt=Pt(V[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,re,Ot,kt.width,kt.height)}for(let kt=0;kt<6;kt++)if(Ft){Gt?Nt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+kt,0,0,0,V[kt].width,V[kt].height,It,Dt,V[kt].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+kt,0,Ot,V[kt].width,V[kt].height,0,It,Dt,V[kt].data);for(let ae=0;ae<Jt.length;ae++){let Mn=Jt[ae].image[kt].image;Gt?Nt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+kt,ae+1,0,0,Mn.width,Mn.height,It,Dt,Mn.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+kt,ae+1,Ot,Mn.width,Mn.height,0,It,Dt,Mn.data)}}else{Gt?Nt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+kt,0,0,0,It,Dt,V[kt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+kt,0,Ot,It,Dt,V[kt]);for(let ae=0;ae<Jt.length;ae++){let Le=Jt[ae];Gt?Nt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+kt,ae+1,0,0,It,Dt,Le.image[kt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+kt,ae+1,Ot,It,Dt,Le.image[kt])}}}y(S)&&S.mipmapsAutoUpdate===!0&&M(i.TEXTURE_CUBE_MAP),Lt.__version=yt.version,S.onUpdate&&S.onUpdate(S)}P.__version=S.version}function j(P,S,ot,At,yt,Lt){let Mt=r.convert(ot.format,ot.colorSpace),ct=r.convert(ot.type),ft=b(ot.internalFormat,Mt,ct,ot.normalized,ot.colorSpace),St=n.get(S),Ft=n.get(ot);if(Ft.__renderTarget=S,!St.__hasExternalTextures){let V=Math.max(1,S.width>>Lt),bt=Math.max(1,S.height>>Lt);yt===i.TEXTURE_3D||yt===i.TEXTURE_2D_ARRAY?e.texImage3D(yt,Lt,ft,V,bt,S.depth,0,Mt,ct,null):e.texImage2D(yt,Lt,ft,V,bt,0,Mt,ct,null)}e.bindFramebuffer(i.FRAMEBUFFER,P),et(S)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,At,yt,Ft.__webglTexture,0,Rt(S)):(yt===i.TEXTURE_2D||yt>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&yt<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,At,yt,Ft.__webglTexture,Lt),e.bindFramebuffer(i.FRAMEBUFFER,null)}function U(P,S,ot){if(i.bindRenderbuffer(i.RENDERBUFFER,P),S.depthBuffer){let At=S.depthTexture,yt=At&&At.isDepthTexture?At.type:null,Lt=x(S.stencilBuffer,yt),Mt=S.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;et(S)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Rt(S),Lt,S.width,S.height):ot?i.renderbufferStorageMultisample(i.RENDERBUFFER,Rt(S),Lt,S.width,S.height):i.renderbufferStorage(i.RENDERBUFFER,Lt,S.width,S.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Mt,i.RENDERBUFFER,P)}else{let At=S.textures;for(let yt=0;yt<At.length;yt++){let Lt=At[yt],Mt=r.convert(Lt.format,Lt.colorSpace),ct=r.convert(Lt.type),ft=b(Lt.internalFormat,Mt,ct,Lt.normalized,Lt.colorSpace);et(S)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Rt(S),ft,S.width,S.height):ot?i.renderbufferStorageMultisample(i.RENDERBUFFER,Rt(S),ft,S.width,S.height):i.renderbufferStorage(i.RENDERBUFFER,ft,S.width,S.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function L(P,S,ot){let At=S.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,P),!(S.depthTexture&&S.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let yt=n.get(S.depthTexture);yt.__renderTarget=S;let Lt=At?S.depthTexture.image[0]:S.depthTexture.image;(!yt.__webglTexture||Lt.width!==S.width||Lt.height!==S.height)&&(Lt.width=S.width,Lt.height=S.height,S.depthTexture.needsUpdate=!0),At?G(S.depthTexture,0):J(S.depthTexture,0);let Mt=yt.__webglTexture,ct=Rt(S),ft=At?i.TEXTURE_CUBE_MAP_POSITIVE_X+ot:i.TEXTURE_2D,St=S.depthTexture.format===Yn?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(S.depthTexture.format===Bn)et(S)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,St,ft,Mt,0,ct):i.framebufferTexture2D(i.FRAMEBUFFER,St,ft,Mt,0);else if(S.depthTexture.format===Yn)et(S)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,St,ft,Mt,0,ct):i.framebufferTexture2D(i.FRAMEBUFFER,St,ft,Mt,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Z(P){let S=n.get(P),ot=P.isWebGLCubeRenderTarget===!0;if(S.__boundDepthTexture!==P.depthTexture){let At=P.depthTexture;if(S.__depthDisposeCallback&&S.__depthDisposeCallback(),At){let yt=()=>{delete S.__boundDepthTexture,delete S.__depthDisposeCallback,At.removeEventListener("dispose",yt)};At.addEventListener("dispose",yt),S.__depthDisposeCallback=yt}S.__boundDepthTexture=At}if(P.depthTexture&&!S.__autoAllocateDepthBuffer)if(ot)for(let At=0;At<6;At++)L(S.__webglFramebuffer[At],P,At);else P.texture.mipmaps.length>0?L(S.__webglFramebuffer[0],P,0):L(S.__webglFramebuffer,P,0);else if(ot){S.__webglDepthbuffer=[];for(let At=0;At<6;At++)if(e.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer[At]),S.__webglDepthbuffer[At]===void 0)S.__webglDepthbuffer[At]=i.createRenderbuffer(),U(S.__webglDepthbuffer[At],P,!1);else{let yt=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Lt=S.__webglDepthbuffer[At];i.bindRenderbuffer(i.RENDERBUFFER,Lt),i.framebufferRenderbuffer(i.FRAMEBUFFER,yt,i.RENDERBUFFER,Lt)}}else if(P.texture.mipmaps.length>0?e.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,S.__webglFramebuffer),S.__webglDepthbuffer===void 0)S.__webglDepthbuffer=i.createRenderbuffer(),U(S.__webglDepthbuffer,P,!1);else{let yt=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Lt=S.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,Lt),i.framebufferRenderbuffer(i.FRAMEBUFFER,yt,i.RENDERBUFFER,Lt)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function I(P,S,ot){let At=n.get(P);S!==void 0&&j(At.__webglFramebuffer,P,P.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),ot!==void 0&&Z(P)}function W(P){let S=P.texture,ot=n.get(P),At=n.get(S);P.addEventListener("dispose",it),F(P);let yt=P.textures,Lt=P.isWebGLCubeRenderTarget===!0,Mt=yt.length>1;if(Mt||(At.__webglTexture===void 0&&(At.__webglTexture=i.createTexture()),At.__version=S.version,a.memory.textures++),Lt){ot.__webglFramebuffer=[];for(let ct=0;ct<6;ct++)if(S.mipmaps.length>0){ot.__webglFramebuffer[ct]=[];for(let ft=0;ft<S.mipmaps.length;ft++)ot.__webglFramebuffer[ct][ft]=i.createFramebuffer()}else ot.__webglFramebuffer[ct]=i.createFramebuffer()}else{if(S.mipmaps.length>0){ot.__webglFramebuffer=[];for(let ct=0;ct<S.mipmaps.length;ct++)ot.__webglFramebuffer[ct]=i.createFramebuffer()}else ot.__webglFramebuffer=i.createFramebuffer();if(Mt)for(let ct=0,ft=yt.length;ct<ft;ct++){let St=n.get(yt[ct]);St.__webglTexture===void 0&&(St.__webglTexture=i.createTexture(),a.memory.textures++)}if(P.samples>0&&et(P)===!1){ot.__webglMultisampledFramebuffer=i.createFramebuffer(),ot.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,ot.__webglMultisampledFramebuffer);for(let ct=0;ct<yt.length;ct++){let ft=yt[ct];ot.__webglColorRenderbuffer[ct]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,ot.__webglColorRenderbuffer[ct]);let St=r.convert(ft.format,ft.colorSpace),Ft=r.convert(ft.type),V=b(ft.internalFormat,St,Ft,ft.normalized,ft.colorSpace,P.isXRRenderTarget===!0),bt=Rt(P);i.renderbufferStorageMultisample(i.RENDERBUFFER,bt,V,P.width,P.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ct,i.RENDERBUFFER,ot.__webglColorRenderbuffer[ct])}i.bindRenderbuffer(i.RENDERBUFFER,null),P.depthBuffer&&(ot.__webglDepthRenderbuffer=i.createRenderbuffer(),U(ot.__webglDepthRenderbuffer,P,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(Lt){e.bindTexture(i.TEXTURE_CUBE_MAP,At.__webglTexture),Y(i.TEXTURE_CUBE_MAP,S);for(let ct=0;ct<6;ct++)if(S.mipmaps.length>0)for(let ft=0;ft<S.mipmaps.length;ft++)j(ot.__webglFramebuffer[ct][ft],P,S,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ct,ft);else j(ot.__webglFramebuffer[ct],P,S,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ct,0);y(S)?M(i.TEXTURE_CUBE_MAP):S.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,S.mipmaps.length-1),e.unbindTexture()}else if(Mt){for(let ct=0,ft=yt.length;ct<ft;ct++){let St=yt[ct],Ft=n.get(St),V=i.TEXTURE_2D;(P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(V=P.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(V,Ft.__webglTexture),Y(V,St),j(ot.__webglFramebuffer,P,St,i.COLOR_ATTACHMENT0+ct,V,0),y(St)&&M(V)}e.unbindTexture()}else{let ct=i.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(ct=P.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(ct,At.__webglTexture),Y(ct,S),S.mipmaps.length>0)for(let ft=0;ft<S.mipmaps.length;ft++)j(ot.__webglFramebuffer[ft],P,S,i.COLOR_ATTACHMENT0,ct,ft);else j(ot.__webglFramebuffer,P,S,i.COLOR_ATTACHMENT0,ct,0);y(S)?M(ct):S.mipmaps.length>0&&i.texParameteri(ct,i.TEXTURE_MAX_LEVEL,S.mipmaps.length-1),e.unbindTexture()}P.depthBuffer&&Z(P)}function A(P){let S=P.textures;for(let ot=0,At=S.length;ot<At;ot++){let yt=S[ot];if(y(yt)&&yt.mipmapsAutoUpdate===!0){let Lt=R(P),Mt=n.get(yt).__webglTexture;e.bindTexture(Lt,Mt),M(Lt),e.unbindTexture()}}}let wt=[];function mt(P){if(P.samples>0){if(et(P)===!1){let S=P.textures,ot=P.width,At=P.height,yt=i.COLOR_BUFFER_BIT,Lt=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Mt=n.get(P),ct=S.length>1;if(ct)for(let St=0;St<S.length;St++)e.bindFramebuffer(i.FRAMEBUFFER,Mt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+St,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,Mt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+St,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,Mt.__webglMultisampledFramebuffer),P.texture.mipmaps.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Mt.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Mt.__webglFramebuffer);for(let St=0;St<S.length;St++){if(P.resolveDepthBuffer&&(P.depthBuffer&&(yt|=i.DEPTH_BUFFER_BIT),P.stencilBuffer&&P.resolveStencilBuffer&&(yt|=i.STENCIL_BUFFER_BIT)),ct){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Mt.__webglColorRenderbuffer[St]);let Ft=n.get(S[St]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Ft,0)}i.blitFramebuffer(0,0,ot,At,0,0,ot,At,yt,i.NEAREST),l===!0&&(wt.length=0,wt.push(i.COLOR_ATTACHMENT0+St),P.depthBuffer&&P.storeMultisampledDepthBuffer===!1&&wt.push(Lt),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,wt))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ct)for(let St=0;St<S.length;St++){e.bindFramebuffer(i.FRAMEBUFFER,Mt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+St,i.RENDERBUFFER,Mt.__webglColorRenderbuffer[St]);let Ft=n.get(S[St]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,Mt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+St,i.TEXTURE_2D,Ft,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Mt.__webglMultisampledFramebuffer)}else if(P.depthBuffer&&P.storeMultisampledDepthBuffer===!1&&l){let S=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[S])}}}function Rt(P){return Math.min(s.maxSamples,P.samples)}function et(P){let S=n.get(P);return P.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&S.__useRenderToTexture!==!1}function Tt(P){let S=a.render.frame;h.get(P)!==S&&(h.set(P,S),P.update())}function ut(P,S){let ot=P.colorSpace,At=P.format,yt=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||ot!==js&&ot!==ui&&(de.getTransfer(ot)===ve?(At!==In||yt!==nn)&&Qt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Kt("WebGLTextures: Unsupported texture color space:",ot)),S}function Pt(P){return typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement?(c.width=P.naturalWidth||P.width,c.height=P.naturalHeight||P.height):typeof VideoFrame<"u"&&P instanceof VideoFrame?(c.width=P.displayWidth,c.height=P.displayHeight):(c.width=P.width,c.height=P.height),c}this.allocateTextureUnit=C,this.resetTextureUnits=dt,this.getTextureUnits=xt,this.setTextureUnits=Ct,this.setTexture2D=J,this.setTexture2DArray=T,this.setTexture3D=B,this.setTextureCube=G,this.rebindTextures=I,this.setupRenderTarget=W,this.updateRenderTargetMipmap=A,this.updateMultisampleRenderTarget=mt,this.setupDepthRenderbuffer=Z,this.setupFrameBufferTexture=j,this.useMultisampledRTT=et,this.dispose=ht}function zx(i,t){function e(n,s=ui){let r,a=de.getTransfer(s);if(n===nn)return i.UNSIGNED_BYTE;if(n===So)return i.UNSIGNED_SHORT_4_4_4_4;if(n===bo)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Ec)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Tc)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Sc)return i.BYTE;if(n===bc)return i.SHORT;if(n===Ds)return i.UNSIGNED_SHORT;if(n===Mo)return i.INT;if(n===Cn)return i.UNSIGNED_INT;if(n===fn)return i.FLOAT;if(n===Pn)return i.HALF_FLOAT;if(n===wc)return i.ALPHA;if(n===Ac)return i.RGB;if(n===In)return i.RGBA;if(n===Bn)return i.DEPTH_COMPONENT;if(n===Yn)return i.DEPTH_STENCIL;if(n===Eo)return i.RED;if(n===To)return i.RED_INTEGER;if(n===Ei)return i.RG;if(n===wo)return i.RG_INTEGER;if(n===Ao)return i.RGBA_INTEGER;if(n===Nr||n===Ur||n===Fr||n===Or)if(a===ve)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Nr)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Ur)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Fr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Or)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Nr)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Ur)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Fr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Or)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Ro||n===Co||n===Po||n===Io)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Ro)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Co)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Po)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Io)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Lo||n===Do||n===No||n===Uo||n===Fo||n===Br||n===Oo)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Lo||n===Do)return a===ve?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===No)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Uo)return r.COMPRESSED_R11_EAC;if(n===Fo)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Br)return r.COMPRESSED_RG11_EAC;if(n===Oo)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Bo||n===zo||n===Ho||n===Go||n===ko||n===Vo||n===Wo||n===Xo||n===qo||n===Yo||n===Zo||n===Jo||n===$o||n===Ko)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Bo)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===zo)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Ho)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Go)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===ko)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Vo)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Wo)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Xo)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===qo)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Yo)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Zo)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Jo)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===$o)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Ko)return a===ve?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Qo||n===jo||n===tl)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Qo)return a===ve?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===jo)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===tl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===el||n===nl||n===zr||n===il)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===el)return r.COMPRESSED_RED_RGTC1_EXT;if(n===nl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===zr)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===il)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Wi?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var Hx=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Gx=`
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

}`,Qc=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new pr(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new Wn({vertexShader:Hx,fragmentShader:Gx,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Bt(new vn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},jc=class extends zn{constructor(t,e){super();let n=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,d=null,u=null,p=null,m=null,_=typeof XRWebGLBinding<"u",f=new Qc,g={},v=e.getContextAttributes(),y=null,M=null,R=[],b=[],x=new Ut,E=null,F=null,D=new Fe;D.viewport=new be;let k=new Fe;k.viewport=new be;let it=[D,k],X=new xo,K=null,ht=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(N){let J=R[N];return J===void 0&&(J=new ys,R[N]=J),J.getTargetRaySpace()},this.getControllerGrip=function(N){let J=R[N];return J===void 0&&(J=new ys,R[N]=J),J.getGripSpace()},this.getHand=function(N){let J=R[N];return J===void 0&&(J=new ys,R[N]=J),J.getHandSpace()};function lt(N){let J=b.indexOf(N.inputSource);if(J===-1)return;let T=R[J];T!==void 0&&(T.update(N.inputSource,N.frame,c||a),T.dispatchEvent({type:N.type,data:N.inputSource}))}function rt(){s.removeEventListener("select",lt),s.removeEventListener("selectstart",lt),s.removeEventListener("selectend",lt),s.removeEventListener("squeeze",lt),s.removeEventListener("squeezestart",lt),s.removeEventListener("squeezeend",lt),s.removeEventListener("end",rt),s.removeEventListener("inputsourceschange",_t);for(let N=0;N<R.length;N++){let J=b[N];J!==null&&(b[N]=null,R[N].disconnect(J))}K=null,ht=null,f.reset();for(let N in g)delete g[N];if(t.setRenderTarget(y),p=null,u=null,d=null,s=null,M=null,C.stop(),n.isPresenting=!1,t.setPixelRatio(E),t.setSize(x.width,x.height,!1),F!==null){let N=F.camera;N.fov=F.fov,N.zoom=F.zoom,N.updateProjectionMatrix(),F=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(N){r=N,n.isPresenting===!0&&Qt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(N){o=N,n.isPresenting===!0&&Qt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(N){c=N},this.getBaseLayer=function(){return u!==null?u:p},this.getBinding=function(){return d===null&&_&&(d=new XRWebGLBinding(s,e)),d},this.getFrame=function(){return m},this.getSession=function(){return s},this.setSession=async function(N){if(s=N,s!==null){if(y=t.getRenderTarget(),s.addEventListener("select",lt),s.addEventListener("selectstart",lt),s.addEventListener("selectend",lt),s.addEventListener("squeeze",lt),s.addEventListener("squeezestart",lt),s.addEventListener("squeezeend",lt),s.addEventListener("end",rt),s.addEventListener("inputsourceschange",_t),v.xrCompatible!==!0&&await e.makeXRCompatible(),E=t.getPixelRatio(),t.getSize(x),_&&"createProjectionLayer"in XRWebGLBinding.prototype){let T=null,B=null,G=null;v.depth&&(G=v.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,T=v.stencil?Yn:Bn,B=v.stencil?Wi:Cn);let z={colorFormat:e.RGBA8,depthFormat:G,scaleFactor:r};d=this.getBinding(),u=d.createProjectionLayer(z),s.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),M=new ln(u.textureWidth,u.textureHeight,{format:In,type:nn,depthTexture:new ri(u.textureWidth,u.textureHeight,B,void 0,void 0,void 0,void 0,void 0,void 0,T),stencilBuffer:v.stencil,colorSpace:t.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{let T={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,e,T),s.updateRenderState({baseLayer:p}),t.setPixelRatio(1),t.setSize(p.framebufferWidth,p.framebufferHeight,!1),M=new ln(p.framebufferWidth,p.framebufferHeight,{format:In,type:nn,colorSpace:t.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),C.setContext(s),C.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return f.getDepthTexture()};function _t(N){for(let J=0;J<N.removed.length;J++){let T=N.removed[J],B=b.indexOf(T);B>=0&&(b[B]=null,R[B].disconnect(T))}for(let J=0;J<N.added.length;J++){let T=N.added[J],B=b.indexOf(T);if(B===-1){for(let z=0;z<R.length;z++)if(z>=b.length){b.push(T),B=z;break}else if(b[z]===null){b[z]=T,B=z;break}if(B===-1)break}let G=R[B];G&&G.connect(T)}}function at(N,J){J===null?N.matrixWorld.copy(N.matrix):N.matrixWorld.multiplyMatrices(J.matrixWorld,N.matrix),N.matrixWorldInverse.copy(N.matrixWorld).invert()}this.updateCamera=function(N){if(s===null)return;let J=N.near,T=N.far;f.texture!==null&&(f.depthNear>0&&(J=f.depthNear),f.depthFar>0&&(T=f.depthFar)),X.near=k.near=D.near=J,X.far=k.far=D.far=T,(K!==X.near||ht!==X.far)&&(s.updateRenderState({depthNear:X.near,depthFar:X.far}),K=X.near,ht=X.far),X.layers.mask=N.layers.mask|6,D.layers.mask=X.layers.mask&-5,k.layers.mask=X.layers.mask&-3;let B=N.parent,G=X.cameras;at(X,B);for(let z=0;z<G.length;z++)at(G[z],B);X.projectionMatrix.copy(D.projectionMatrix),X.projectionMatrixInverse.copy(D.projectionMatrixInverse),F===null&&N.isPerspectiveCamera&&(F={camera:N,fov:N.fov,zoom:N.zoom}),dt(N,X,B)};function dt(N,J,T){T===null?N.matrix.copy(J.matrixWorld):(N.matrix.copy(T.matrixWorld),N.matrix.invert(),N.matrix.multiply(J.matrixWorld)),N.matrix.decompose(N.position,N.quaternion,N.scale),N.updateMatrixWorld(!0),N.projectionMatrix.copy(J.projectionMatrix),N.projectionMatrixInverse.copy(J.projectionMatrixInverse),N.isPerspectiveCamera&&(N.fov=ka*2*Math.atan(1/N.projectionMatrix.elements[5]),N.zoom=1)}this.getCamera=function(){return X},this.getFoveation=function(){if(!(u===null&&p===null))return l},this.setFoveation=function(N){l=N,u!==null&&(u.fixedFoveation=N),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=N)},this.hasDepthSensing=function(){return f.texture!==null},this.getDepthSensingMesh=function(){return f.getMesh(X)},this.getCameraTexture=function(N){return g[N]};let xt=null;function Ct(N,J){if(h=J.getViewerPose(c||a),m=J,h!==null){let T=h.views;p!==null&&(t.setRenderTargetFramebuffer(M,p.framebuffer),t.setRenderTarget(M));let B=!1;T.length!==X.cameras.length&&(X.cameras.length=0,B=!0);for(let tt=0;tt<T.length;tt++){let Y=T[tt],pt=null;if(p!==null)pt=p.getViewport(Y);else{let H=d.getViewSubImage(u,Y);pt=H.viewport,tt===0&&(t.setRenderTargetTextures(M,H.colorTexture,H.depthStencilTexture),t.setRenderTarget(M))}let O=it[tt];O===void 0&&(O=new Fe,O.layers.enable(tt),O.viewport=new be,it[tt]=O),O.matrix.fromArray(Y.transform.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale),O.projectionMatrix.fromArray(Y.projectionMatrix),O.projectionMatrixInverse.copy(O.projectionMatrix).invert(),O.viewport.set(pt.x,pt.y,pt.width,pt.height),tt===0&&(X.matrix.copy(O.matrix),X.matrix.decompose(X.position,X.quaternion,X.scale)),B===!0&&X.cameras.push(O)}let G=s.enabledFeatures;if(G&&G.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&_){d=n.getBinding();let tt=d.getDepthInformation(T[0]);tt&&tt.isValid&&tt.texture&&f.init(tt,s.renderState)}if(G&&G.includes("camera-access")&&_){t.state.unbindTexture(),d=n.getBinding();for(let tt=0;tt<T.length;tt++){let Y=T[tt].camera;if(Y){let pt=g[Y];pt||(pt=new pr,g[Y]=pt);let O=d.getCameraImage(Y);pt.sourceTexture=O}}}}for(let T=0;T<R.length;T++){let B=b[T],G=R[T];B!==null&&G!==void 0&&G.update(B,J,c||a)}xt&&xt(N,J),J.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:J}),m=null}let C=new _d;C.setAnimationLoop(Ct),this.setAnimationLoop=function(N){xt=N},this.dispose=function(){}}},kx=new ee,Rd=new ie;Rd.set(-1,0,0,0,1,0,0,0,1);function Vx(i,t){function e(f,g){f.matrixAutoUpdate===!0&&f.updateMatrix(),g.value.copy(f.matrix)}function n(f,g){g.color.getRGB(f.fogColor.value,Nc(i)),g.isFog?(f.fogNear.value=g.near,f.fogFar.value=g.far):g.isFogExp2&&(f.fogDensity.value=g.density)}function s(f,g,v,y,M){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(f,g):g.isMeshLambertMaterial?(r(f,g),g.envMap&&(f.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(f,g),d(f,g)):g.isMeshPhongMaterial?(r(f,g),h(f,g),g.envMap&&(f.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(f,g),u(f,g),g.isMeshPhysicalMaterial&&p(f,g,M)):g.isMeshMatcapMaterial?(r(f,g),m(f,g)):g.isMeshDepthMaterial?r(f,g):g.isMeshDistanceMaterial?(r(f,g),_(f,g)):g.isMeshNormalMaterial?r(f,g):g.isLineBasicMaterial?(a(f,g),g.isLineDashedMaterial&&o(f,g)):g.isPointsMaterial?l(f,g,v,y):g.isSpriteMaterial?c(f,g):g.isShadowMaterial?(f.color.value.copy(g.color),f.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(f,g){f.opacity.value=g.opacity,g.color&&f.diffuse.value.copy(g.color),g.emissive&&f.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(f.map.value=g.map,e(g.map,f.mapTransform)),g.alphaMap&&(f.alphaMap.value=g.alphaMap,e(g.alphaMap,f.alphaMapTransform)),g.bumpMap&&(f.bumpMap.value=g.bumpMap,e(g.bumpMap,f.bumpMapTransform),f.bumpScale.value=g.bumpScale,g.side===en&&(f.bumpScale.value*=-1)),g.normalMap&&(f.normalMap.value=g.normalMap,e(g.normalMap,f.normalMapTransform),f.normalScale.value.copy(g.normalScale),g.side===en&&f.normalScale.value.negate()),g.displacementMap&&(f.displacementMap.value=g.displacementMap,e(g.displacementMap,f.displacementMapTransform),f.displacementScale.value=g.displacementScale,f.displacementBias.value=g.displacementBias),g.emissiveMap&&(f.emissiveMap.value=g.emissiveMap,e(g.emissiveMap,f.emissiveMapTransform)),g.specularMap&&(f.specularMap.value=g.specularMap,e(g.specularMap,f.specularMapTransform)),g.alphaTest>0&&(f.alphaTest.value=g.alphaTest);let v=t.get(g),y=v.envMap,M=v.envMapRotation;y&&(f.envMap.value=y,f.envMapRotation.value.setFromMatrix4(kx.makeRotationFromEuler(M)).transpose(),y.isCubeTexture&&y.isRenderTargetTexture===!1&&f.envMapRotation.value.premultiply(Rd),f.reflectivity.value=g.reflectivity,f.ior.value=g.ior,f.refractionRatio.value=g.refractionRatio),g.lightMap&&(f.lightMap.value=g.lightMap,f.lightMapIntensity.value=g.lightMapIntensity,e(g.lightMap,f.lightMapTransform)),g.aoMap&&(f.aoMap.value=g.aoMap,f.aoMapIntensity.value=g.aoMapIntensity,e(g.aoMap,f.aoMapTransform))}function a(f,g){f.diffuse.value.copy(g.color),f.opacity.value=g.opacity,g.map&&(f.map.value=g.map,e(g.map,f.mapTransform))}function o(f,g){f.dashSize.value=g.dashSize,f.totalSize.value=g.dashSize+g.gapSize,f.scale.value=g.scale}function l(f,g,v,y){f.diffuse.value.copy(g.color),f.opacity.value=g.opacity,f.size.value=g.size*v,f.scale.value=y*.5,g.map&&(f.map.value=g.map,e(g.map,f.uvTransform)),g.alphaMap&&(f.alphaMap.value=g.alphaMap,e(g.alphaMap,f.alphaMapTransform)),g.alphaTest>0&&(f.alphaTest.value=g.alphaTest)}function c(f,g){f.diffuse.value.copy(g.color),f.opacity.value=g.opacity,f.rotation.value=g.rotation,g.map&&(f.map.value=g.map,e(g.map,f.mapTransform)),g.alphaMap&&(f.alphaMap.value=g.alphaMap,e(g.alphaMap,f.alphaMapTransform)),g.alphaTest>0&&(f.alphaTest.value=g.alphaTest)}function h(f,g){f.specular.value.copy(g.specular),f.shininess.value=Math.max(g.shininess,1e-4)}function d(f,g){g.gradientMap&&(f.gradientMap.value=g.gradientMap)}function u(f,g){f.metalness.value=g.metalness,g.metalnessMap&&(f.metalnessMap.value=g.metalnessMap,e(g.metalnessMap,f.metalnessMapTransform)),f.roughness.value=g.roughness,g.roughnessMap&&(f.roughnessMap.value=g.roughnessMap,e(g.roughnessMap,f.roughnessMapTransform)),g.envMap&&(f.envMapIntensity.value=g.envMapIntensity)}function p(f,g,v){f.ior.value=g.ior,g.diffuseRoughness>0&&(f.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(f.diffuseRoughnessMap.value=g.diffuseRoughnessMap,e(g.diffuseRoughnessMap,f.diffuseRoughnessMapTransform))),g.sheen>0&&(f.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),f.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(f.sheenColorMap.value=g.sheenColorMap,e(g.sheenColorMap,f.sheenColorMapTransform)),g.sheenRoughnessMap&&(f.sheenRoughnessMap.value=g.sheenRoughnessMap,e(g.sheenRoughnessMap,f.sheenRoughnessMapTransform))),g.clearcoat>0&&(f.clearcoat.value=g.clearcoat,f.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(f.clearcoatMap.value=g.clearcoatMap,e(g.clearcoatMap,f.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(f.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,e(g.clearcoatRoughnessMap,f.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(f.clearcoatNormalMap.value=g.clearcoatNormalMap,e(g.clearcoatNormalMap,f.clearcoatNormalMapTransform),f.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===en&&f.clearcoatNormalScale.value.negate())),g.dispersion>0&&(f.dispersion.value=g.dispersion),g.retroreflectivity>0&&(f.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(f.iridescence.value=g.iridescence,f.iridescenceIOR.value=g.iridescenceIOR,f.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,f.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(f.iridescenceMap.value=g.iridescenceMap,e(g.iridescenceMap,f.iridescenceMapTransform)),g.iridescenceThicknessMap&&(f.iridescenceThicknessMap.value=g.iridescenceThicknessMap,e(g.iridescenceThicknessMap,f.iridescenceThicknessMapTransform))),g.transmission>0&&(f.transmission.value=g.transmission,f.transmissionSamplerMap.value=v.texture,f.transmissionSamplerSize.value.set(v.width,v.height),g.transmissionMap&&(f.transmissionMap.value=g.transmissionMap,e(g.transmissionMap,f.transmissionMapTransform)),f.thickness.value=g.thickness,g.thicknessMap&&(f.thicknessMap.value=g.thicknessMap,e(g.thicknessMap,f.thicknessMapTransform)),f.attenuationDistance.value=g.attenuationDistance,f.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(f.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(f.anisotropyMap.value=g.anisotropyMap,e(g.anisotropyMap,f.anisotropyMapTransform))),f.specularIntensity.value=g.specularIntensity,f.specularColor.value.copy(g.specularColor),g.specularColorMap&&(f.specularColorMap.value=g.specularColorMap,e(g.specularColorMap,f.specularColorMapTransform)),g.specularIntensityMap&&(f.specularIntensityMap.value=g.specularIntensityMap,e(g.specularIntensityMap,f.specularIntensityMapTransform))}function m(f,g){g.matcap&&(f.matcap.value=g.matcap)}function _(f,g){let v=t.get(g).light;f.referencePosition.value.setFromMatrixPosition(v.matrixWorld),f.nearDistance.value=v.shadow.camera.near,f.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Wx(i,t,e,n){let s={},r={};function a(v,y){let M=y.program;n.uniformBlockBinding(v,M,s[v.id])}function o(v,y){let M=s[v.id];M===void 0&&(m(v),M=l(v),s[v.id]=M,v.addEventListener("dispose",f));let R=y.program;n.updateUBOMapping(v,R);let b=t.render.frame;r[v.id]!==b&&(c(v),r[v.id]=b)}function l(v){let y=i.createBuffer(),M=v.__size,R=v.usage;return i.bindBuffer(i.UNIFORM_BUFFER,y),i.bufferData(i.UNIFORM_BUFFER,M,R),i.bindBuffer(i.UNIFORM_BUFFER,null),y}function c(v){let y=s[v.id],M=v.uniforms,R=v.__cache;i.bindBuffer(i.UNIFORM_BUFFER,y);for(let b=0,x=M.length;b<x;b++){let E=M[b];if(Array.isArray(E))for(let F=0,D=E.length;F<D;F++)h(E[F],b,F,R);else h(E,b,0,R)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(v,y,M,R){if(u(v,y,M,R)===!0){let b=v.__offset,x=v.value;if(Array.isArray(x)){let E=0;for(let F=0;F<x.length;F++){let D=x[F],k=_(D,!0);d(D,v.__data,E),E+=k.storage/Float32Array.BYTES_PER_ELEMENT}}else d(x,v.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,b,v.__data)}}function d(v,y,M){typeof v=="number"||typeof v=="boolean"?y[M]=v:v.isMatrix3?(y[M]=v.elements[0],y[M+1]=v.elements[1],y[M+2]=v.elements[2],y[M+3]=0,y[M+4]=v.elements[3],y[M+5]=v.elements[4],y[M+6]=v.elements[5],y[M+7]=0,y[M+8]=v.elements[6],y[M+9]=v.elements[7],y[M+10]=v.elements[8],y[M+11]=0):ArrayBuffer.isView(v)?y.set(v.subarray(0,y.length-M),M):v.toArray(y,M)}function u(v,y,M,R){let b=v.value,x=y+"_"+M;if(Array.isArray(b)){R[x]===void 0&&(R[x]=[]);let E=R[x],F=!1;for(let D=0;D<b.length;D++)p(b[D],E,D)===!0&&(F=!0);return F}return p(b,R,x)}function p(v,y,M){if(y[M]===void 0)return typeof v=="number"||typeof v=="boolean"?y[M]=v:ArrayBuffer.isView(v)?y[M]=v.slice():y[M]=v.clone(),!0;{let R=y[M];if(typeof v=="number"||typeof v=="boolean"){if(R!==v)return y[M]=v,!0}else{if(ArrayBuffer.isView(v))return!0;if(R.equals(v)===!1)return R.copy(v),!0}}return!1}function m(v){let y=v.uniforms,M=0,R=16;for(let x=0,E=y.length;x<E;x++){let F=Array.isArray(y[x])?y[x]:[y[x]];for(let D=0,k=F.length;D<k;D++){let it=F[D],X=Array.isArray(it.value)?it.value:[it.value],K=Array.isArray(y[x])||Array.isArray(it.value),ht=M;for(let rt=0,_t=X.length;rt<_t;rt++){let at=X[rt],dt=_(at,K),xt=M%R,Ct=xt%dt.boundary,C=xt+Ct;M+=Ct,C!==0&&R-C<dt.storage&&(M+=R-C),rt===0&&(ht=M),M+=dt.storage}let lt=it.type==="int"?Int32Array:it.type==="uint"?Uint32Array:Float32Array;it.__data=new lt((M-ht)/Float32Array.BYTES_PER_ELEMENT),it.__offset=ht}}let b=M%R;return b>0&&(M+=R-b),v.__size=M,v.__cache={},this}function _(v,y){let M={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(M.boundary=4,M.storage=4):v.isVector2?(M.boundary=8,M.storage=8):v.isVector3||v.isColor?(M.boundary=16,M.storage=12):v.isVector4?(M.boundary=16,M.storage=16):v.isMatrix3?(M.boundary=16,M.storage=48):v.isMatrix4?(M.boundary=16,M.storage=64):v.isTexture?Qt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(v)?(M.boundary=16,M.storage=v.byteLength):Qt("WebGLRenderer: Unsupported uniform value type.",v),y===!0&&(M.boundary=16,M.storage=Math.ceil(M.storage/16)*16),M}function f(v){let y=v.target;y.removeEventListener("dispose",f),i.deleteBuffer(s[y.id]),delete s[y.id],delete r[y.id]}function g(){for(let v in s)i.deleteBuffer(s[v]);s={},r={}}return{bind:a,update:o,dispose:g}}var Xx=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Zn=null;function qx(){return Zn===null&&(Zn=new cr(Xx,16,16,Ei,Pn),Zn.name="DFG_LUT",Zn.minFilter=je,Zn.magFilter=je,Zn.wrapS=Fn,Zn.wrapT=Fn,Zn.generateMipmaps=!1,Zn.needsUpdate=!0),Zn}var wi=class{constructor(t={}){let{canvas:e=Fu(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:u=!1,outputBufferType:p=nn}=t;this.isWebGLRenderer=!0;let m;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=n.getContextAttributes().alpha}else m=a;let _=p,f=new Set([Ao,wo,To]),g=new Set([nn,Cn,Ds,Wi,So,bo]),v=new Uint32Array(4),y=new Int32Array(4),M={textures:[],min:[],max:[],resolution:[],intensity:[]},R=null,b=null,x=[],E=[],F=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=qn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let D=this,k=!1,it=null,X=null,K=null,ht=null;this._outputColorSpace=Ne;let lt=0,rt=0,_t=null,at=-1,dt=null,xt=new be,Ct=new be,C=null,N=new ne(0),J=0,T=e.width,B=e.height,G=1,z=null,nt=null,tt=new be(0,0,T,B),Y=new be(0,0,T,B),pt=!1,O=new xi,H=new Ya,Q=!1,q=!1,j=new ee,U=new $,L=new be,Z={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},I=!1;function W(){return _t===null?G:1}let A=n;function wt(w,st){return e.getContext(w,st)}let mt,Rt,et,Tt,ut,Pt,P,S,ot,At,yt,Lt,Mt,ct,ft,St,Ft,V,bt,It,Dt,Ot,Gt;try{let w={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${vo}`),e.addEventListener("webglcontextlost",re,!1),e.addEventListener("webglcontextrestored",Jt,!1),e.addEventListener("webglcontextcreationerror",kt,!1),A===null){let st="webgl2";if(A=wt(st,w),A===null)throw wt(st)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}jt()}catch(w){throw e.removeEventListener("webglcontextlost",re,!1),e.removeEventListener("webglcontextrestored",Jt,!1),e.removeEventListener("webglcontextcreationerror",kt,!1),Kt("WebGLRenderer: "+w.message),w}function jt(){mt=new ig(A),mt.init(),Dt=new zx(A,mt),Rt=new q0(A,mt,t,Dt),et=new Ox(A,mt),Rt.reversedDepthBuffer&&u&&et.buffers.depth.setReversed(!0),X=A.createFramebuffer(),K=A.createFramebuffer(),ht=A.createFramebuffer(),Tt=new ag(A),ut=new bx,Pt=new Bx(A,mt,et,ut,Rt,Dt,Tt),P=new ng(D),S=new rp(A),Ot=new W0(A,S),ot=new sg(A,S,Tt,Ot),At=new lg(A,ot,S,Ot,Tt),V=new og(A,Rt,Pt),ft=new Y0(ut),yt=new Sx(D,P,mt,Rt,Ot,ft),Lt=new Vx(D,ut),Mt=new Tx,ct=new Ix(mt),Ft=new V0(D,P,et,At,m,l),St=new Fx(D,At,Rt),Gt=new Wx(A,Tt,Rt,et),bt=new X0(A,mt,Tt),It=new rg(A,mt,Tt),Tt.programs=yt.programs,D.capabilities=Rt,D.extensions=mt,D.properties=ut,D.renderLists=Mt,D.shadowMap=St,D.state=et,D.info=Tt}_!==nn&&(F=new hg(_,e.width,e.height,o,s,r));let Nt=new jc(D,A);this.xr=Nt,this.getContext=function(){return A},this.getContextAttributes=function(){return A.getContextAttributes()},this.forceContextLoss=function(){let w=mt.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){let w=mt.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return G},this.setPixelRatio=function(w){w===void 0||w===G||(G=w,this.setSize(T,B,!1))},this.getSize=function(w){return w.set(T,B)},this.setSize=function(w,st,Et=!0){if(Nt.isPresenting){Qt("WebGLRenderer: Can't change size while VR device is presenting.");return}T=w,B=st,e.width=Math.floor(w*G),e.height=Math.floor(st*G),Et===!0&&(e.style.width=w+"px",e.style.height=st+"px"),F!==null&&F.setSize(e.width,e.height),this.setViewport(0,0,w,st)},this.getDrawingBufferSize=function(w){return w.set(T*G,B*G).floor()},this.setDrawingBufferSize=function(w,st,Et){T=w,B=st,G=Et,e.width=Math.floor(w*Et),e.height=Math.floor(st*Et),F!==null&&F.setSize(e.width,e.height),this.setViewport(0,0,w,st)},this.setEffects=function(w){if(_===nn){Kt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(w){for(let st=0;st<w.length;st++)if(w[st].isOutputPass===!0){Qt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}F.setEffects(w||[])},this.getCurrentViewport=function(w){return w.copy(xt)},this.getViewport=function(w){return w.copy(tt)},this.setViewport=function(w,st,Et,gt){w.isVector4?tt.set(w.x,w.y,w.z,w.w):tt.set(w,st,Et,gt),et.viewport(xt.copy(tt).multiplyScalar(W()).round())},this.getScissor=function(w){return w.copy(Y)},this.setScissor=function(w,st,Et,gt){w.isVector4?Y.set(w.x,w.y,w.z,w.w):Y.set(w,st,Et,gt),et.scissor(Ct.copy(Y).multiplyScalar(W()).round())},this.getScissorTest=function(){return pt},this.setScissorTest=function(w){et.setScissorTest(pt=w)},this.setOpaqueSort=function(w){z=w},this.setTransparentSort=function(w){nt=w},this.getClearColor=function(w){return w.copy(Ft.getClearColor())},this.setClearColor=function(){Ft.setClearColor(...arguments)},this.getClearAlpha=function(){return Ft.getClearAlpha()},this.setClearAlpha=function(){Ft.setClearAlpha(...arguments)},this.clear=function(w=!0,st=!0,Et=!0){let gt=0;if(w){let vt=!1;if(_t!==null){let zt=_t.texture.format;vt=f.has(zt)}if(vt){let zt=_t.texture.type,qt=g.has(zt),Ht=Ft.getClearColor(),Wt=Ft.getClearAlpha(),$t=Ht.r,te=Ht.g,ue=Ht.b;qt?(v[0]=$t,v[1]=te,v[2]=ue,v[3]=Wt,A.clearBufferuiv(A.COLOR,0,v)):(y[0]=$t,y[1]=te,y[2]=ue,y[3]=Wt,A.clearBufferiv(A.COLOR,0,y))}else gt|=A.COLOR_BUFFER_BIT}st&&(gt|=A.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),Et&&(gt|=A.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),gt!==0&&A.clear(gt)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(w){w.setRenderer(this),it=w},this.dispose=function(){e.removeEventListener("webglcontextlost",re,!1),e.removeEventListener("webglcontextrestored",Jt,!1),e.removeEventListener("webglcontextcreationerror",kt,!1),F!==null&&F.dispose(),Ft.dispose(),Mt.dispose(),ct.dispose(),Pt.dispose(),ut.dispose(),P.dispose(),At.dispose(),ot.dispose(),Ot.dispose(),Gt.dispose(),yt.dispose(),Nt.dispose(),Nt.removeEventListener("sessionstart",ah),Nt.removeEventListener("sessionend",oh),Ai.stop()};function re(w){w.preventDefault(),nr("WebGLRenderer: Context Lost."),k=!0}function Jt(){nr("WebGLRenderer: Context Restored."),k=!1;let w=Tt.autoReset,st=St.enabled,Et=St.autoUpdate,gt=St.needsUpdate,vt=St.type;jt(),Tt.autoReset=w,St.enabled=st,St.autoUpdate=Et,St.needsUpdate=gt,St.type=vt}function kt(w){Kt("WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function ae(w){let st=w.target;st.removeEventListener("dispose",ae),Le(st)}function Le(w){Mn(w),ut.remove(w)}function Mn(w){let st=ut.get(w).programs;st!==void 0&&(st.forEach(function(Et){yt.releaseProgram(Et)}),(w.isShaderMaterial||w.isNodeMaterial)&&yt.releaseShaderCache(w))}this.renderBufferDirect=function(w,st,Et,gt,vt,zt){st===null&&(st=Z);let qt=vt.isMesh&&vt.matrixWorld.determinantAffine()<0,Ht=Hd(w,st,Et,gt,vt);et.setMaterial(gt,qt);let Wt=Et.index,$t=1;if(gt.wireframe===!0){if(Wt=ot.getWireframeAttribute(Et),Wt===void 0)return;$t=2}let te=Et.drawRange,ue=Et.attributes.position,Zt=te.start*$t,he=(te.start+te.count)*$t;zt!==null&&(Zt=Math.max(Zt,zt.start*$t),he=Math.min(he,(zt.start+zt.count)*$t)),Wt!==null?(Zt=Math.max(Zt,0),he=Math.min(he,Wt.count)):ue!=null&&(Zt=Math.max(Zt,0),he=Math.min(he,ue.count));let Pe=he-Zt;if(Pe<0||Pe===1/0)return;Ot.setup(vt,gt,Ht,Et,Wt);let Se,ye=bt;if(Wt!==null&&(Se=S.get(Wt),ye=It,ye.setIndex(Se)),vt.isMesh)gt.wireframe===!0?(et.setLineWidth(gt.wireframeLinewidth*W()),ye.setMode(A.LINES)):ye.setMode(A.TRIANGLES);else if(vt.isLine){let Ve=gt.linewidth;Ve===void 0&&(Ve=1),et.setLineWidth(Ve*W()),vt.isLineSegments?ye.setMode(A.LINES):vt.isLineLoop?ye.setMode(A.LINE_LOOP):ye.setMode(A.LINE_STRIP)}else vt.isPoints?ye.setMode(A.POINTS):vt.isSprite&&ye.setMode(A.TRIANGLES);if(vt.isBatchedMesh)if(mt.get("WEBGL_multi_draw"))ye.renderMultiDraw(vt._multiDrawStarts,vt._multiDrawCounts,vt._multiDrawCount);else{let Ve=vt._multiDrawStarts,Yt=vt._multiDrawCounts,Ke=vt._multiDrawCount,_e=Wt?S.get(Wt).bytesPerElement:1,Ri=ut.get(gt).currentProgram.getUniforms();for(let We=0;We<Ke;We++)Ri.setValue(A,"_gl_DrawID",We),ye.render(Ve[We]/_e,Yt[We])}else if(vt.isInstancedMesh)ye.renderInstances(Zt,Pe,vt.count);else if(Et.isInstancedBufferGeometry){let Ve=Et._maxInstanceCount!==void 0?Et._maxInstanceCount:1/0,Yt=Math.min(Et.instanceCount,Ve);ye.renderInstances(Zt,Pe,Yt)}else ye.render(Zt,Pe)};function rh(w,st,Et,gt){it!==null&&w.isNodeMaterial&&it.setObject(gt,w),Q===!0&&ft.setState(w,Et,!1),w.transparent===!0&&w.side===Xn&&w.forceSinglePass===!1?(w.side=en,w.needsUpdate=!0,Bs(w,st,gt),w.side=dn,w.needsUpdate=!0,Bs(w,st,gt),w.side=Xn):Bs(w,st,gt)}this.compile=function(w,st,Et=null){Et===null&&(Et=w),it!==null&&it.renderStart(w,st,Et),b=ct.get(Et),b.init(st),E.push(b),Et.traverseVisible(function(vt){vt.isLight&&vt.layers.test(st.layers)&&(b.pushLight(vt),vt.castShadow&&b.pushShadow(vt))}),w!==Et&&w.traverseVisible(function(vt){vt.isLight&&vt.layers.test(st.layers)&&(b.pushLight(vt),vt.castShadow&&b.pushShadow(vt))}),b.setupLights(),it!==null&&it.updateLights(b.state.lightsArray),q=this.localClippingEnabled,Q=ft.init(this.clippingPlanes,q),Q===!0&&ft.setGlobalState(this.clippingPlanes,st),it!==null&&St.render(b.state.shadowsArray,Et,st);let gt=new Set;return w.traverse(function(vt){if(!(vt.isMesh||vt.isPoints||vt.isLine||vt.isSprite))return;let zt=vt.material;if(zt)if(Array.isArray(zt))for(let qt=0;qt<zt.length;qt++){let Ht=zt[qt];rh(Ht,Et,st,vt),gt.add(Ht)}else rh(zt,Et,st,vt),gt.add(zt)}),b=E.pop(),it!==null&&it.renderEnd(),gt},this.compileAsync=function(w,st,Et=null){let gt=this.compile(w,st,Et);return new Promise(vt=>{function zt(){if(gt.forEach(function(qt){let Wt=ut.get(qt).currentProgram;(Wt===void 0||Wt.isReady())&&gt.delete(qt)}),gt.size===0){vt(w);return}setTimeout(zt,10)}mt.get("KHR_parallel_shader_compile")!==null?zt():setTimeout(zt,10)})};let gl=null;function Bd(w){gl&&gl(w)}function ah(){Ai.stop()}function oh(){Ai.start()}let Ai=new _d;Ai.setAnimationLoop(Bd),typeof self<"u"&&Ai.setContext(self),this.setAnimationLoop=function(w){gl=w,Nt.setAnimationLoop(w),w===null?Ai.stop():Ai.start()},Nt.addEventListener("sessionstart",ah),Nt.addEventListener("sessionend",oh),this.render=function(w,st){if(st!==void 0&&st.isCamera!==!0){Kt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(k===!0)return;it!==null&&it.renderStart(w,st);let Et=Nt.enabled===!0&&Nt.isPresenting===!0,gt=F!==null&&(_t===null||Et)&&F.begin(D,_t);if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),st.parent===null&&st.matrixWorldAutoUpdate===!0&&st.updateMatrixWorld(),Nt.enabled===!0&&Nt.isPresenting===!0&&(F===null||F.isCompositing()===!1)&&(Nt.cameraAutoUpdate===!0&&Nt.updateCamera(st),st=Nt.getCamera()),w.isScene===!0&&w.onBeforeRender(D,w,st,_t),b=ct.get(w,E.length),b.init(st),b.state.textureUnits=Pt.getTextureUnits(),E.push(b),j.multiplyMatrices(st.projectionMatrix,st.matrixWorldInverse),st.isArrayCamera?H.setFromArrayCamera(st):O.setFromProjectionMatrix(j,mn,st.reversedDepth),q=this.localClippingEnabled,Q=ft.init(this.clippingPlanes,q),R=Mt.get(w,x.length),R.init(),x.push(R),this.info.render.frame++,Nt.enabled===!0&&Nt.isPresenting===!0){let qt=D.xr.getDepthSensingMesh();qt!==null&&xl(qt,st,-1/0,D.sortObjects)}xl(w,st,0,D.sortObjects),R.finish(),it!==null&&it.updateLights(b.state.lightsArray),D.sortObjects===!0&&R.sort(z,nt),I=Nt.enabled===!1||Nt.isPresenting===!1||Nt.hasDepthSensing()===!1,I&&Ft.addToRenderList(R,w),this.info.autoReset===!0&&this.info.reset(),Q===!0&&ft.beginShadows();let vt=b.state.shadowsArray;if(St.render(vt,w,st),Q===!0&&ft.endShadows(),(gt&&F.hasRenderPass())===!1){let qt=R.opaque,Ht=R.transmissive;if(b.setupLights(),st.isArrayCamera){let Wt=st.cameras;if(Ht.length>0)for(let $t=0,te=Wt.length;$t<te;$t++){let ue=Wt[$t];ch(qt,Ht,w,ue)}I&&Ft.render(w);for(let $t=0,te=Wt.length;$t<te;$t++){let ue=Wt[$t];lh(R,w,ue,ue.viewport)}}else Ht.length>0&&ch(qt,Ht,w,st),I&&Ft.render(w),lh(R,w,st)}_t!==null&&rt===0&&(Pt.updateMultisampleRenderTarget(_t),Pt.updateRenderTargetMipmap(_t)),gt&&F.end(D),w.isScene===!0&&w.onAfterRender(D,w,st),Ot.resetDefaultState(),at=-1,dt=null,E.pop(),E.length>0?(b=E[E.length-1],Pt.setTextureUnits(b.state.textureUnits),Q===!0&&ft.setGlobalState(D.clippingPlanes,b.state.camera)):b=null,x.pop(),x.length>0?R=x[x.length-1]:R=null,it!==null&&it.renderEnd()};function xl(w,st,Et,gt){if(w.visible===!1)return;if(w.layers.test(st.layers)){if(w.isGroup)Et=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(st);else if(w.isLight)b.pushLight(w),w.castShadow&&b.pushShadow(w);else if(w.isSprite){let qt=st.isArrayCamera?H:O;if(!w.frustumCulled||w.intersectsFrustum(qt)){gt&&L.setFromMatrixPosition(w.matrixWorld).applyMatrix4(j);let Ht=At.update(w),Wt=w.material;Wt.visible&&R.push(w,Ht,Wt,Et,L.z,null,st)}}else if(w.isMesh||w.isLine||w.isPoints){let qt=st.isArrayCamera?H:O;if(!w.frustumCulled||w.intersectsFrustum(qt)){let Ht=At.update(w),Wt=w.material;if(gt&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),L.copy(w.boundingSphere.center)):(Ht.boundingSphere===null&&Ht.computeBoundingSphere(),L.copy(Ht.boundingSphere.center)),L.applyMatrix4(w.matrixWorld).applyMatrix4(j)),Array.isArray(Wt)){let $t=Ht.groups;for(let te=0,ue=$t.length;te<ue;te++){let Zt=$t[te],he=Wt[Zt.materialIndex];he&&he.visible&&R.push(w,Ht,he,Et,L.z,Zt,st)}}else Wt.visible&&R.push(w,Ht,Wt,Et,L.z,null,st)}}}let zt=w.children;for(let qt=0,Ht=zt.length;qt<Ht;qt++)xl(zt[qt],st,Et,gt)}function lh(w,st,Et,gt){let{opaque:vt,transmissive:zt,transparent:qt}=w;b.setupLightsView(Et),Q===!0&&ft.setGlobalState(D.clippingPlanes,Et),gt&&et.viewport(xt.copy(gt)),vt.length>0&&Wr(vt,st,Et),zt.length>0&&Wr(zt,st,Et),qt.length>0&&Wr(qt,st,Et),et.buffers.depth.setTest(!0),et.buffers.depth.setMask(!0),et.buffers.color.setMask(!0),et.setPolygonOffset(!1)}function ch(w,st,Et,gt){if((Et.isScene===!0?Et.overrideMaterial:null)!==null)return;if(b.state.transmissionRenderTarget[gt.id]===void 0){let Zt=mt.has("EXT_color_buffer_half_float")||mt.has("EXT_color_buffer_float");b.state.transmissionRenderTarget[gt.id]=new ln(1,1,{generateMipmaps:!0,type:Zt?Pn:nn,minFilter:Vi,samples:Math.max(4,Rt.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:de.workingColorSpace})}let zt=b.state.transmissionRenderTarget[gt.id],qt=gt.viewport||xt;zt.setSize(qt.z*D.transmissionResolutionScale,qt.w*D.transmissionResolutionScale);let Ht=D.getRenderTarget(),Wt=D.getActiveCubeFace(),$t=D.getActiveMipmapLevel();D.setRenderTarget(zt),D.getClearColor(N),J=D.getClearAlpha(),J<1&&D.setClearColor(16777215,.5),D.clear(),I&&Ft.render(Et);let te=D.toneMapping;D.toneMapping=qn;let ue=gt.viewport;if(gt.viewport!==void 0&&(gt.viewport=void 0),b.setupLightsView(gt),Q===!0&&ft.setGlobalState(D.clippingPlanes,gt),Wr(w,Et,gt),Pt.updateMultisampleRenderTarget(zt),Pt.updateRenderTargetMipmap(zt),mt.has("WEBGL_multisampled_render_to_texture")===!1){let Zt=!1;for(let he=0,Pe=st.length;he<Pe;he++){let Se=st[he],{object:ye,geometry:Ve,material:Yt,group:Ke}=Se;if(Yt.side===Xn&&ye.layers.test(gt.layers)){let _e=Yt.side;Yt.side=en,Yt.needsUpdate=!0,hh(ye,Et,gt,Ve,Yt,Ke),Yt.side=_e,Yt.needsUpdate=!0,Zt=!0}}Zt===!0&&(Pt.updateMultisampleRenderTarget(zt),Pt.updateRenderTargetMipmap(zt))}D.setRenderTarget(Ht,Wt,$t),D.setClearColor(N,J),ue!==void 0&&(gt.viewport=ue),D.toneMapping=te}function Wr(w,st,Et){let gt=st.isScene===!0?st.overrideMaterial:null;for(let vt=0,zt=w.length;vt<zt;vt++){let qt=w[vt],{object:Ht,geometry:Wt,group:$t}=qt,te=qt.material;te.allowOverride===!0&&gt!==null&&(te=gt),Ht.layers.test(Et.layers)&&hh(Ht,st,Et,Wt,te,$t)}}function hh(w,st,Et,gt,vt,zt){it!==null&&vt.isNodeMaterial&&it.setObject(w,vt),w.onBeforeRender(D,st,Et,gt,vt,zt),w.modelViewMatrix.multiplyMatrices(Et.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),vt.onBeforeRender(D,st,Et,gt,w,zt),vt.transparent===!0&&vt.side===Xn&&vt.forceSinglePass===!1?(vt.side=en,vt.needsUpdate=!0,D.renderBufferDirect(Et,st,gt,vt,w,zt),vt.side=dn,vt.needsUpdate=!0,D.renderBufferDirect(Et,st,gt,vt,w,zt),vt.side=Xn):D.renderBufferDirect(Et,st,gt,vt,w,zt),w.onAfterRender(D,st,Et,gt,vt,zt)}function uh(w){let st=0;for(let Et of w)Et.texture!==null&&st++;return st}function Bs(w,st,Et){st.isScene!==!0&&(st=Z);let gt=ut.get(w),vt=b.state.lights,zt=b.state.shadowsArray,qt=vt.state.version,Ht=yt.getParameters(w,vt.state,zt,st,Et,b.state.lightProbeGridArray),Wt=yt.getProgramCacheKey(Ht),$t=gt.programs;gt.environment=w.isMeshStandardMaterial||w.isMeshLambertMaterial||w.isMeshPhongMaterial?st.environment:null,gt.fog=st.fog;let te=w.isMeshStandardMaterial||w.isMeshLambertMaterial&&!w.envMap||w.isMeshPhongMaterial&&!w.envMap;gt.envMap=P.get(w.envMap||gt.environment,te),gt.envMapRotation=gt.environment!==null&&w.envMap===null?st.environmentRotation:w.envMapRotation,$t===void 0&&(w.addEventListener("dispose",ae),$t=new Map,gt.programs=$t,gt.programVariants=new Map);let ue=$t.get(Wt);if(ue!==void 0){if(gt.currentProgram===ue&&gt.lightsStateVersion===qt)return fh(w,Ht),ue}else Ht.uniforms=yt.getUniforms(w),it!==null&&w.isNodeMaterial&&it.build(w,Et,Ht),w.onBeforeCompile(Ht,D),ue=yt.acquireProgram(Ht,Wt),$t.set(Wt,ue),gt.uniforms=Ht.uniforms;let Zt=gt.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(Zt.clippingPlanes=ft.uniform),fh(w,Ht),gt.needsLights=kd(w),gt.lightsStateVersion=qt,gt.needsLights&&(Zt.ambientLightColor.value=vt.state.ambient,Zt.sunLights.value=vt.state.sun,Zt.sunLightShadows.value=vt.state.sunShadow,Zt.directionalLights.value=vt.state.directional,Zt.directionalLightShadows.value=vt.state.directionalShadow,Zt.spotLights.value=vt.state.spot,Zt.spotLightShadows.value=vt.state.spotShadow,Zt.rectAreaLights.value=vt.state.rectArea,Zt.ltc_1.value=vt.state.rectAreaLTC1,Zt.ltc_2.value=vt.state.rectAreaLTC2,Zt.pointLights.value=vt.state.point,Zt.pointLightShadows.value=vt.state.pointShadow,Zt.hemisphereLights.value=vt.state.hemi,Zt.sunShadowMatrix.value=vt.state.sunShadowMatrix,Zt.sunShadowCascade.value=vt.state.sunShadowCascade,Zt.directionalShadowMatrix.value=vt.state.directionalShadowMatrix,Zt.spotLightMatrix.value=vt.state.spotLightMatrix,Zt.spotLightMap.value=vt.state.spotLightMap,Zt.pointShadowMatrix.value=vt.state.pointShadowMatrix),gt.numLightProbeGrids=uh(b.state.lightProbeGridArray),gt.currentProgram=ue,gt.uniformsList=null,ue}function zd(w,st,Et,gt,vt){let zt=ut.get(w),qt=zt.currentProgram.id+","+gt+","+vt,Ht=zt.programVariants.get(qt);return Ht===void 0?(Ht=Bs(w,st,Et),zt.programVariants.set(qt,Ht)):(zt.currentProgram=Ht,zt.uniformsList=null,zt.outputColorSpace=gt,zt.toneMapping=vt),Ht}function dh(w){if(w.uniformsList===null){let st=w.currentProgram.getUniforms();w.uniformsList=Ns.seqWithValue(st.seq,w.uniforms)}return w.uniformsList}function fh(w,st){let Et=ut.get(w);Et.outputColorSpace=st.outputColorSpace,Et.batching=st.batching,Et.batchingColor=st.batchingColor,Et.instancing=st.instancing,Et.instancingColor=st.instancingColor,Et.instancingMorph=st.instancingMorph,Et.skinning=st.skinning,Et.morphTargets=st.morphTargets,Et.morphNormals=st.morphNormals,Et.morphColors=st.morphColors,Et.morphTargetsCount=st.morphTargetsCount,Et.numClippingPlanes=st.numClippingPlanes,Et.numIntersection=st.numClipIntersection,Et.vertexAlphas=st.vertexAlphas,Et.vertexTangents=st.vertexTangents,Et.toneMapping=st.toneMapping}function Hd(w,st,Et,gt,vt){st.isScene!==!0&&(st=Z),Pt.resetTextureUnits();let zt=st.fog,qt=gt.isMeshStandardMaterial||gt.isMeshLambertMaterial||gt.isMeshPhongMaterial?st.environment:null,Ht=_t===null?D.outputColorSpace:_t.isXRRenderTarget===!0?_t.texture.colorSpace:de.workingColorSpace,Wt=gt.isMeshStandardMaterial||gt.isMeshLambertMaterial&&!gt.envMap||gt.isMeshPhongMaterial&&!gt.envMap,$t=P.get(gt.envMap||qt,Wt),te=gt.vertexColors===!0&&!!Et.attributes.color&&Et.attributes.color.itemSize===4,ue=!!Et.attributes.tangent&&(!!gt.normalMap||gt.anisotropy>0),Zt=!!Et.morphAttributes.position,he=!!Et.morphAttributes.normal,Pe=!!Et.morphAttributes.color,Se=qn;gt.toneMapped&&(_t===null||_t.isXRRenderTarget===!0)&&(Se=D.toneMapping);let ye=Et.morphAttributes.position||Et.morphAttributes.normal||Et.morphAttributes.color,Ve=ye!==void 0?ye.length:0,Yt=ut.get(gt),Ke=b.state.lights;if(Q===!0&&(q===!0||w!==dt)){let Ee=w===dt&&gt.id===at;ft.setState(gt,w,Ee)}let _e=!1,Ri=!1;gt.version===Yt.__version?Yt.needsLights&&Yt.lightsStateVersion!==Ke.state.version||vt.isBatchedMesh&&Yt.batching===!1||!vt.isBatchedMesh&&Yt.batching===!0||vt.isBatchedMesh&&Yt.batchingColor===!0&&vt._colorsTexture===null||vt.isBatchedMesh&&Yt.batchingColor===!1&&vt._colorsTexture!==null||vt.isInstancedMesh&&Yt.instancing===!1||!vt.isInstancedMesh&&Yt.instancing===!0||vt.isSkinnedMesh&&Yt.skinning===!1||!vt.isSkinnedMesh&&Yt.skinning===!0||vt.isInstancedMesh&&Yt.instancingColor===!0&&vt.instanceColor===null||vt.isInstancedMesh&&Yt.instancingColor===!1&&vt.instanceColor!==null||vt.isInstancedMesh&&Yt.instancingMorph===!0&&vt.morphTexture===null||vt.isInstancedMesh&&Yt.instancingMorph===!1&&vt.morphTexture!==null||Yt.envMap!==$t||gt.fog===!0&&Yt.fog!==zt||Yt.numClippingPlanes!==void 0&&(Yt.numClippingPlanes!==ft.numPlanes||Yt.numIntersection!==ft.numIntersection)||Yt.vertexAlphas!==te||Yt.vertexTangents!==ue||Yt.morphTargets!==Zt||Yt.morphNormals!==he||Yt.morphColors!==Pe||Yt.morphTargetsCount!==Ve||Yt.numLightProbeGrids!==uh(b.state.lightProbeGridArray)?_e=!0:(Yt.outputColorSpace!==Ht||Yt.toneMapping!==Se)&&(Ri=!0):(_e=!0,Yt.__version=gt.version);let We=Yt.currentProgram;(_e===!0||Ri===!0)&&(We=Ri===!0?zd(gt,st,vt,Ht,Se):Bs(gt,st,vt),it&&gt.isNodeMaterial&&it.onUpdateProgram(gt,We,Yt));let Xr=!1,di=!1,Ci=!1,ge=We.getUniforms(),He=Yt.uniforms;if(et.useProgram(We.program)&&(Xr=!0,di=!0,Ci=!0),gt.id!==at&&(at=gt.id,di=!0),Xr||dt!==w){et.buffers.depth.getReversed()&&w.reversedDepth!==!0&&(w._reversedDepth=!0,w.updateProjectionMatrix()),ge.setValue(A,"projectionMatrix",w.projectionMatrix),ge.setValue(A,"viewMatrix",w.matrixWorldInverse);let Ue=ge.map.cameraPosition;Ue!==void 0&&Ue.setValue(A,U.setFromMatrixPosition(w.matrixWorld)),Rt.logarithmicDepthBuffer&&ge.setValue(A,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(gt.isMeshPhongMaterial||gt.isMeshToonMaterial||gt.isMeshLambertMaterial||gt.isMeshBasicMaterial||gt.isMeshStandardMaterial||gt.isShaderMaterial)&&ge.setValue(A,"isOrthographic",w.isOrthographicCamera===!0),dt!==w&&(dt=w,di=!0,Ci=!0)}if(Yt.needsLights&&(Ke.state.sunShadowMap.length>0&&ge.setValue(A,"sunShadowMap",Ke.state.sunShadowMap,Pt),Ke.state.directionalShadowMap.length>0&&ge.setValue(A,"directionalShadowMap",Ke.state.directionalShadowMap,Pt),Ke.state.spotShadowMap.length>0&&ge.setValue(A,"spotShadowMap",Ke.state.spotShadowMap,Pt),Ke.state.pointShadowMap.length>0&&ge.setValue(A,"pointShadowMap",Ke.state.pointShadowMap,Pt)),vt.isSkinnedMesh){ge.setOptional(A,vt,"bindMatrix"),ge.setOptional(A,vt,"bindMatrixInverse");let Ee=vt.skeleton;Ee&&(Ee.boneTexture===null&&Ee.computeBoneTexture(),ge.setValue(A,"boneTexture",Ee.boneTexture,Pt))}vt.isBatchedMesh&&(ge.setOptional(A,vt,"batchingTexture"),ge.setValue(A,"batchingTexture",vt._matricesTexture,Pt),ge.setOptional(A,vt,"batchingIdTexture"),ge.setValue(A,"batchingIdTexture",vt._indirectTexture,Pt),ge.setOptional(A,vt,"batchingColorTexture"),vt._colorsTexture!==null&&ge.setValue(A,"batchingColorTexture",vt._colorsTexture,Pt));let Sn=Et.morphAttributes;if((Sn.position!==void 0||Sn.normal!==void 0||Sn.color!==void 0)&&V.update(vt,Et,We),(di||Yt.receiveShadow!==vt.receiveShadow)&&(Yt.receiveShadow=vt.receiveShadow,ge.setValue(A,"receiveShadow",vt.receiveShadow)),(gt.isMeshStandardMaterial||gt.isMeshLambertMaterial||gt.isMeshPhongMaterial)&&gt.envMap===null&&st.environment!==null&&(He.envMapIntensity.value=st.environmentIntensity),He.dfgLUT!==void 0&&(He.dfgLUT.value=qx()),di){if(ge.setValue(A,"toneMappingExposure",D.toneMappingExposure),Yt.needsLights&&Gd(He,Ci),zt&&gt.fog===!0&&Lt.refreshFogUniforms(He,zt),Lt.refreshMaterialUniforms(He,gt,G,B,b.state.transmissionRenderTarget[w.id]),Yt.needsLights&&Yt.numLightProbeGrids>0){let Ee=M,Ue=0;for(let Dn of b.state.lightProbeGridArray)Dn.texture!==null&&(Ee.textures[Ue]=Dn.texture,Ee.min[Ue]=Dn.boundingBox.min,Ee.max[Ue]=Dn.boundingBox.max,Ee.resolution[Ue]=Dn.resolution,Ee.intensity[Ue]=Dn.intensity,Ue++);for(let Dn in Ee)Ee[Dn].length=Ue;He.probesSH.value=Ee.textures,He.probesMin.value=Ee.min,He.probesMax.value=Ee.max,He.probesResolution.value=Ee.resolution,He.probesIntensity.value=Ee.intensity}Ns.upload(A,dh(Yt),He,Pt)}if(gt.isShaderMaterial&&gt.uniformsNeedUpdate===!0&&(Ns.upload(A,dh(Yt),He,Pt),gt.uniformsNeedUpdate=!1),gt.isSpriteMaterial&&ge.setValue(A,"center",vt.center),ge.setValue(A,"modelViewMatrix",vt.modelViewMatrix),ge.setValue(A,"normalMatrix",vt.normalMatrix),ge.setValue(A,"modelMatrix",vt.matrixWorld),gt.uniformsGroups!==void 0){let Ee=gt.uniformsGroups;for(let Ue=0,Dn=Ee.length;Ue<Dn;Ue++){let mh=Ee[Ue];Gt.update(mh,We),Gt.bind(mh,We)}}return We}function Gd(w,st){w.ambientLightColor.needsUpdate=st,w.sunLights.needsUpdate=st,w.sunLightShadows.needsUpdate=st,w.directionalLights.needsUpdate=st,w.directionalLightShadows.needsUpdate=st,w.pointLights.needsUpdate=st,w.pointLightShadows.needsUpdate=st,w.spotLights.needsUpdate=st,w.spotLightShadows.needsUpdate=st,w.rectAreaLights.needsUpdate=st,w.hemisphereLights.needsUpdate=st}function kd(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return lt},this.getActiveMipmapLevel=function(){return rt},this.getRenderTarget=function(){return _t},this.setRenderTargetTextures=function(w,st,Et){let gt=ut.get(w);gt.__autoAllocateDepthBuffer=w.resolveDepthBuffer===!1,gt.__autoAllocateDepthBuffer===!1&&(gt.__useRenderToTexture=!1),ut.get(w.texture).__webglTexture=st,ut.get(w.depthTexture).__webglTexture=gt.__autoAllocateDepthBuffer?void 0:Et,gt.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(w,st){let Et=ut.get(w);Et.__webglFramebuffer=st,Et.__useDefaultFramebuffer=st===void 0},this.setRenderTarget=function(w,st=0,Et=0){_t=w,lt=st,rt=Et;let gt=null,vt=!1,zt=!1;if(w){let Ht=ut.get(w);if(Ht.__useDefaultFramebuffer!==void 0){et.bindFramebuffer(A.FRAMEBUFFER,Ht.__webglFramebuffer),xt.copy(w.viewport),Ct.copy(w.scissor),C=w.scissorTest,et.viewport(xt),et.scissor(Ct),et.setScissorTest(C),at=-1;return}else if(Ht.__webglFramebuffer===void 0)Pt.setupRenderTarget(w);else if(Ht.__hasExternalTextures)Pt.rebindTextures(w,ut.get(w.texture).__webglTexture,ut.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){let te=w.depthTexture;if(Ht.__boundDepthTexture!==te){if(te!==null&&ut.has(te)&&(w.width!==te.image.width||w.height!==te.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Pt.setupDepthRenderbuffer(w)}}let Wt=w.texture;(Wt.isData3DTexture||Wt.isDataArrayTexture||Wt.isCompressedArrayTexture)&&(zt=!0);let $t=ut.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray($t[st])?gt=$t[st][Et]:gt=$t[st],vt=!0):w.samples>0&&Pt.useMultisampledRTT(w)===!1?gt=ut.get(w).__webglMultisampledFramebuffer:Array.isArray($t)?gt=$t[Et]:gt=$t,xt.copy(w.viewport),Ct.copy(w.scissor),C=w.scissorTest}else xt.copy(tt).multiplyScalar(G).round(),Ct.copy(Y).multiplyScalar(G).round(),C=pt;if(Et!==0&&(gt=X),et.bindFramebuffer(A.FRAMEBUFFER,gt)&&et.drawBuffers(w,gt),et.viewport(xt),et.scissor(Ct),et.setScissorTest(C),vt){let Ht=ut.get(w.texture);A.framebufferTexture2D(A.FRAMEBUFFER,A.COLOR_ATTACHMENT0,A.TEXTURE_CUBE_MAP_POSITIVE_X+st,Ht.__webglTexture,Et)}else if(zt){let Ht=st;for(let Wt=0;Wt<w.textures.length;Wt++){let $t=ut.get(w.textures[Wt]);A.framebufferTextureLayer(A.FRAMEBUFFER,A.COLOR_ATTACHMENT0+Wt,$t.__webglTexture,Et,Ht)}}else if(w!==null&&Et!==0){let Ht=ut.get(w.texture);A.framebufferTexture2D(A.FRAMEBUFFER,A.COLOR_ATTACHMENT0,A.TEXTURE_2D,Ht.__webglTexture,Et)}at=-1};function ph(w){let st=ut.get(w);return(st.__readFormat!==w.format||st.__readType!==w.type)&&(st.__readFormat=w.format,st.__readType=w.type,st.__formatReadable=Rt.textureFormatReadable(w.format),st.__typeReadable=Rt.textureTypeReadable(w.type)),st}this.readRenderTargetPixels=function(w,st,Et,gt,vt,zt,qt,Ht=0){if(!(w&&w.isWebGLRenderTarget)){Kt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Wt=ut.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&qt!==void 0&&(Wt=Wt[qt]),Array.isArray(Wt)&&(Wt=Wt[0]),Wt){let $t=et.getBoundFramebuffer(A.READ_FRAMEBUFFER);et.bindFramebuffer(A.READ_FRAMEBUFFER,Wt);try{let te=w.textures[Ht],ue=te.format,Zt=te.type;w.textures.length>1&&A.readBuffer(A.COLOR_ATTACHMENT0+Ht);let he=ph(te);if(he.__formatReadable===!1){Kt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(he.__typeReadable===!1){Kt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}st>=0&&st<=w.width-gt&&Et>=0&&Et<=w.height-vt&&A.readPixels(st,Et,gt,vt,Dt.convert(ue),Dt.convert(Zt),zt)}finally{et.bindFramebuffer(A.READ_FRAMEBUFFER,$t)}}},this.readRenderTargetPixelsAsync=async function(w,st,Et,gt,vt,zt,qt,Ht=0){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Wt=ut.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&qt!==void 0&&(Wt=Wt[qt]),Array.isArray(Wt)&&(Wt=Wt[0]),Wt)if(st>=0&&st<=w.width-gt&&Et>=0&&Et<=w.height-vt){let $t=et.getBoundFramebuffer(A.READ_FRAMEBUFFER);et.bindFramebuffer(A.READ_FRAMEBUFFER,Wt);let te=w.textures[Ht],ue=te.format,Zt=te.type;w.textures.length>1&&A.readBuffer(A.COLOR_ATTACHMENT0+Ht);let he=ph(te);if(he.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(he.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Pe=A.createBuffer();A.bindBuffer(A.PIXEL_PACK_BUFFER,Pe),A.bufferData(A.PIXEL_PACK_BUFFER,zt.byteLength,A.STREAM_READ),A.readPixels(st,Et,gt,vt,Dt.convert(ue),Dt.convert(Zt),0),A.bindBuffer(A.PIXEL_PACK_BUFFER,null),et.bindFramebuffer(A.READ_FRAMEBUFFER,$t);let Se=A.fenceSync(A.SYNC_GPU_COMMANDS_COMPLETE,0);return A.flush(),await Bu(A,Se,4),A.bindBuffer(A.PIXEL_PACK_BUFFER,Pe),A.getBufferSubData(A.PIXEL_PACK_BUFFER,0,zt),A.bindBuffer(A.PIXEL_PACK_BUFFER,null),A.deleteBuffer(Pe),A.deleteSync(Se),zt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(w,st=null,Et=0){let gt=Math.pow(2,-Et),vt=Math.floor(w.image.width*gt),zt=Math.floor(w.image.height*gt),qt=st!==null?st.x:0,Ht=st!==null?st.y:0;Pt.setTexture2D(w,0),et.activeTexture(A.TEXTURE0),A.copyTexSubImage2D(A.TEXTURE_2D,Et,0,0,qt,Ht,vt,zt),et.unbindTexture()},this.copyTextureToTexture=function(w,st,Et=null,gt=null,vt=0,zt=0){let qt,Ht,Wt,$t,te,ue,Zt,he,Pe,Se=w.isCompressedTexture?w.mipmaps[zt]:w.image;if(Et!==null)qt=Et.max.x-Et.min.x,Ht=Et.max.y-Et.min.y,Wt=Et.isBox3?Et.max.z-Et.min.z:1,$t=Et.min.x,te=Et.min.y,ue=Et.isBox3?Et.min.z:0;else{let ge=Math.pow(2,-vt);qt=Math.floor(w.width*ge),Ht=Math.floor(w.height*ge),w.isDataArrayTexture?Wt=Se.depth:w.isData3DTexture?Wt=Math.floor(Se.depth*ge):Wt=1,$t=0,te=0,ue=0}gt!==null?(Zt=gt.x,he=gt.y,Pe=gt.z):(Zt=0,he=0,Pe=0);let ye=Dt.convert(st.format),Ve=Dt.convert(st.type),Yt;st.isData3DTexture?(Pt.setTexture3D(st,0),Yt=A.TEXTURE_3D):st.isDataArrayTexture||st.isCompressedArrayTexture?(Pt.setTexture2DArray(st,0),Yt=A.TEXTURE_2D_ARRAY):(Pt.setTexture2D(st,0),Yt=A.TEXTURE_2D),et.activeTexture(A.TEXTURE0),et.pixelStorei(A.UNPACK_FLIP_Y_WEBGL,st.flipY),et.pixelStorei(A.UNPACK_PREMULTIPLY_ALPHA_WEBGL,st.premultiplyAlpha),et.pixelStorei(A.UNPACK_ALIGNMENT,st.unpackAlignment);let Ke=et.getParameter(A.UNPACK_ROW_LENGTH),_e=et.getParameter(A.UNPACK_IMAGE_HEIGHT),Ri=et.getParameter(A.UNPACK_SKIP_PIXELS),We=et.getParameter(A.UNPACK_SKIP_ROWS),Xr=et.getParameter(A.UNPACK_SKIP_IMAGES);et.pixelStorei(A.UNPACK_ROW_LENGTH,Se.width),et.pixelStorei(A.UNPACK_IMAGE_HEIGHT,Se.height),et.pixelStorei(A.UNPACK_SKIP_PIXELS,$t),et.pixelStorei(A.UNPACK_SKIP_ROWS,te),et.pixelStorei(A.UNPACK_SKIP_IMAGES,ue);let di=w.isDataArrayTexture||w.isData3DTexture,Ci=st.isDataArrayTexture||st.isData3DTexture;if(w.isDepthTexture){let ge=ut.get(w),He=ut.get(st),Sn=ut.get(ge.__renderTarget),Ee=ut.get(He.__renderTarget);et.bindFramebuffer(A.READ_FRAMEBUFFER,Sn.__webglFramebuffer),et.bindFramebuffer(A.DRAW_FRAMEBUFFER,Ee.__webglFramebuffer);for(let Ue=0;Ue<Wt;Ue++)di&&(A.framebufferTextureLayer(A.READ_FRAMEBUFFER,A.COLOR_ATTACHMENT0,ut.get(w).__webglTexture,vt,ue+Ue),A.framebufferTextureLayer(A.DRAW_FRAMEBUFFER,A.COLOR_ATTACHMENT0,ut.get(st).__webglTexture,zt,Pe+Ue)),A.blitFramebuffer($t,te,$t+qt,te+Ht,Zt,he,Zt+qt,he+Ht,A.DEPTH_BUFFER_BIT,A.NEAREST);et.bindFramebuffer(A.READ_FRAMEBUFFER,null),et.bindFramebuffer(A.DRAW_FRAMEBUFFER,null)}else if(vt!==0||w.isRenderTargetTexture||ut.has(w)){let ge=ut.get(w),He=ut.get(st);et.bindFramebuffer(A.READ_FRAMEBUFFER,K),et.bindFramebuffer(A.DRAW_FRAMEBUFFER,ht);for(let Sn=0;Sn<Wt;Sn++)di?A.framebufferTextureLayer(A.READ_FRAMEBUFFER,A.COLOR_ATTACHMENT0,ge.__webglTexture,vt,ue+Sn):A.framebufferTexture2D(A.READ_FRAMEBUFFER,A.COLOR_ATTACHMENT0,A.TEXTURE_2D,ge.__webglTexture,vt),Ci?A.framebufferTextureLayer(A.DRAW_FRAMEBUFFER,A.COLOR_ATTACHMENT0,He.__webglTexture,zt,Pe+Sn):A.framebufferTexture2D(A.DRAW_FRAMEBUFFER,A.COLOR_ATTACHMENT0,A.TEXTURE_2D,He.__webglTexture,zt),vt!==0?A.blitFramebuffer($t,te,$t+qt,te+Ht,Zt,he,Zt+qt,he+Ht,A.COLOR_BUFFER_BIT,A.NEAREST):Ci?A.copyTexSubImage3D(Yt,zt,Zt,he,Pe+Sn,$t,te,qt,Ht):A.copyTexSubImage2D(Yt,zt,Zt,he,$t,te,qt,Ht);et.bindFramebuffer(A.READ_FRAMEBUFFER,null),et.bindFramebuffer(A.DRAW_FRAMEBUFFER,null)}else Ci?w.isDataTexture||w.isData3DTexture?A.texSubImage3D(Yt,zt,Zt,he,Pe,qt,Ht,Wt,ye,Ve,Se.data):st.isCompressedArrayTexture?A.compressedTexSubImage3D(Yt,zt,Zt,he,Pe,Se.width,Se.height,Wt,ye,Se.data):A.texSubImage3D(Yt,zt,Zt,he,Pe,qt,Ht,Wt,ye,Ve,Se):w.isDataTexture?A.texSubImage2D(A.TEXTURE_2D,zt,Zt,he,qt,Ht,ye,Ve,Se.data):w.isCompressedTexture?A.compressedTexSubImage2D(A.TEXTURE_2D,zt,Zt,he,Se.width,Se.height,ye,Se.data):A.texSubImage2D(A.TEXTURE_2D,zt,Zt,he,qt,Ht,ye,Ve,Se);et.pixelStorei(A.UNPACK_ROW_LENGTH,Ke),et.pixelStorei(A.UNPACK_IMAGE_HEIGHT,_e),et.pixelStorei(A.UNPACK_SKIP_PIXELS,Ri),et.pixelStorei(A.UNPACK_SKIP_ROWS,We),et.pixelStorei(A.UNPACK_SKIP_IMAGES,Xr),zt===0&&st.generateMipmaps===!0&&st.mipmapsAutoUpdate===!0&&A.generateMipmap(Yt),et.unbindTexture()},this.initRenderTarget=function(w){ut.get(w).__webglFramebuffer===void 0&&Pt.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?Pt.setTextureCube(w,0):w.isData3DTexture?Pt.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?Pt.setTexture2DArray(w,0):Pt.setTexture2D(w,0),et.unbindTexture()},this.resetState=function(){lt=0,rt=0,_t=null,et.reset(),Ot.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return mn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=de._getDrawingBufferColorSpace(t),e.unpackColorSpace=de._getUnpackColorSpace()}};var ih={};vl(ih,{PRE:()=>Ji,create:()=>Jx});function eh(i){i=Object.assign({r:.9,H:2.52,Rf:1.1,l3:.9,l5:2.3,hc:1.5,Ru:1.6,pl:1.6,mu:.6},i);let{r:t,H:e,Rf:n,l3:s,l5:r,hc:a,Ru:o,pl:l,mu:c}=i,h=Math.PI/4,d=n*(1-Math.cos(h)),u=(e-d)/Math.tan(h),p=(e-d)/Math.sin(h),m=n*h,_=u+n*Math.sin(h),f=2*Math.PI*t,g=.25,v=_+s,y=v+g,M=y+r,R=Math.acos(1-a/2/o),b=2*o*R,x=M+2*o*Math.sin(R),E=p+m+s,F=E+f,D=F+r,k=D+b,it=lt=>{if(lt<p)return[lt*Math.cos(h),e-lt*Math.sin(h)];if(lt-=p,lt<m){let rt=h-lt/n;return[_-n*Math.sin(rt),n*(1-Math.cos(rt))]}if(lt-=m,lt<s)return[_+lt,0];if(lt-=s,lt<f){let rt=lt/t;return[v+t*Math.sin(rt)+g*rt/6.2832,t*(1-Math.cos(rt))]}if(lt-=f,lt<r)return[y+lt,0];if(lt-=r,lt<b/2){let rt=lt/o;return[M+o*Math.sin(rt),o*(1-Math.cos(rt))]}if(lt<b){let rt=(b-lt)/o;return[x-o*Math.sin(rt),a-o*(1-Math.cos(rt))]}return[x+lt-b,a]},X=.002,K=[],ht=[0,.4,.5,1].map((lt,rt)=>{let _t=0,at=0,dt=0,xt=0,Ct=null,C=2*9.8*e/(1+lt),N=[],J=0,T={};for(;at<9;at+=X){let B=Ct?[Ct.x,Ct.y]:it(_t);if(N.push([B[0],B[1],(N.length?N[N.length-1][2]:0)+xt*X/.12,Ct?E+t*((Math.atan2(Ct.x-v-g*.6,-(Ct.y-t))+6.28319)%6.28319):_t]),Ct){Ct.vy-=9.8*X,Ct.x+=Ct.vx*X,Ct.y+=Ct.vy*X;let G=Ct.x-v-g*.6,z=Ct.y-t,nt=Math.hypot(G,z);if(nt>=t&&at-Ct.t>.05){let tt=G/nt,Y=z/nt,pt=-Y,O=tt,H=Ct.vx*pt+Ct.vy*O,Q=Ct.vx*tt+Ct.vy*Y,q=Math.atan2(G,-z);q<0&&(q+=2*Math.PI),_t=E+q*t,dt=(H+lt*xt)/(1+lt),xt=dt,T.hit={t:at,a:q*57.3,y:Ct.y,vt:H,vn:Q},C=dt*dt+2*9.8*it(_t)[1]/(1+lt),T.Erem=(1+lt)*C/2/9.8,Ct=null}continue}if(J==0&&_t<D){if(dt=xt=Math.sqrt(Math.max(1e-4,C-2*9.8*B[1]/(1+lt))),_t>E&&_t<F&&!T.hit&&dt*dt/t<-9.8*Math.cos((_t-E)/t)){let G=(_t-E)/t;T.off={t:at,a:G*57.3,v:dt},Ct={x:B[0],y:B[1],vx:dt*Math.cos(G),vy:dt*Math.sin(G),t:at};continue}_t>E&&!T.loop&&(T.loop=at),_t>E-s+.5&&!T.flat&&(T.flat=at),_t+=dt*X;continue}if(J==0&&(J=1,T.v2=dt,T.hill=at),J==1){let G=dt*dt-0,z=T.v2*T.v2-2*9.8*B[1];if(z<=.001){J=2,T.top=B[1],T.tTop=at,dt=0;continue}if(dt=Math.sqrt(z),_t>k&&!T.bell&&(T.bell=at),i.tray){if(_t>k+l-.32){J=7,T.end=at;continue}}else _t>k+l-.3-rt*.3&&(J=9,dt=0,xt=0,T.end=at);_t+=dt*X;continue}if(J==2){let G=19.6*(T.top-B[1]);dt=-Math.sqrt(Math.max(.001,G)),_t+=dt*X,_t<=D&&(J=3,T.back=at);continue}if(J==3){let G=c*9.8*X;if(Math.abs(xt-dt)<2*G){dt=xt=(dt+lt*xt)/(1+lt),J=8,T.stop=at,T.vs=dt,T.xs=B[0];continue}dt+=G,xt-=G/lt,_t+=dt*X;continue}if(J==7){let G=_t-(k+l-.32);dt+=(-900*G-60*dt)*X,xt=dt,_t+=dt*X;continue}J==8&&(_t+=dt*X,xt=dt)}return K.push(T),N});return{at:it,run:ht,dt:X,log:K,len:k+l,S0:E,S1:F,S2:D,S3:k,x1:_,xl:v,x2:y,x3:M,x4:x,o:i,W:x+l}}var qi=9.8;function Cd(i,t,e,n,s,r){let a=[],o=i.length,l=Math.round(n/e);for(let c=0;c<=l;c++){let h=c*e;if(c%4===0&&a.push(Float32Array.from(i,u=>u.q)),s&&s(h,i),r&&r(h,i))break;i.forEach(u=>{u.fix?u.w=0:u.w+=u.F(u.q)/u.I*e});let d=[];for(let u of t){let p=u.b.map(y=>i[y].q),m=u.C(...p);if(m==null||m>.004)continue;let _=1e-5,f=p.map((y,M)=>{let R=p.slice(),b=p.slice();R[M]+=_,b[M]-=_;let x=u.C(...R),E=u.C(...b);return x==null||E==null?0:(x-E)/2/_}),g=f.reduce((y,M,R)=>y+(i[u.b[R]].fix?0:M*M/i[u.b[R]].I),0);if(g<1e-12)continue;let v=f.reduce((y,M,R)=>y+M*i[u.b[R]].w,0);d.push({k:u,J:f,M:g,l:0,bias:m>0?-m/e:Math.min(.6,-m*.1/e),e:v<-.05?-(u.e||0)*v:0})}for(let u=0;u<60;u++)for(let p of d){let m=p.J.reduce((g,v,y)=>g+v*i[p.k.b[y]].w,0),_=(Math.max(p.bias,p.e)-m)/p.M,f=Math.max(0,p.l+_);_=f-p.l,p.l=f,p.J.forEach((g,v)=>{let y=i[p.k.b[v]];y.fix||(y.w+=g*_/y.I)})}i.forEach(u=>{u.q+=u.w*e,u.q>u.max&&(u.q=u.max,u.w>0&&(u.tm||(u.tm=h),u.w=0)),u.q<u.min&&(u.q=u.min,u.w<0&&(u.w=0))})}return{rec:a,dt:e*4}}var Pd=(i,t,e,n)=>({x:i,h:t,d:e,m:n,q:0,w:0,I:n*(t*t+e*e)/3,F:s=>n*qi*(t/2*Math.sin(s)-e/2*Math.cos(s)),min:0,max:Math.PI/2}),Id=(i,t,e,n)=>({b:[t,e],e:n||0,C:(s,r)=>{let a=i[t],o=i[e],l=a.x+a.h*Math.sin(s)-o.x,c=a.h*Math.cos(s),h=l*Math.sin(r)+c*Math.cos(r),d=l*Math.cos(r)-c*Math.sin(r);return h<-.01||h>o.h+.002?null:-o.d-d}}),Ld={TK:.07,GP:.36},Yx=Ld.TK,Zx=Ld.GP,nh=(i,t,e,n,s)=>{let r=[],a=i;for(let o=0;o<t;o++){let l=e*Math.pow(n,o),c=l*Yx;a+=c,r.push(Pd(a,l,c,s*l*c*l*.5)),a+=l*Zx}return r},Dd=i=>{let t=Math.sqrt(qi/(4*i*1.4)),e=Math.PI*i;return{a:i,W:e,H:2*i,t1:Math.PI/2/t,w:t,s:(n,s)=>s<=0?4*i*n:s<Math.PI/2/t?4*i*n*Math.cos(t*s):0,at:n=>{let s=2*Math.asin(Math.min(1,n/4/i));return[e-i*(s+Math.sin(s)),i*(1-Math.cos(s))]},v:n=>4*i*n*t}},pl=.06,Yi=[1,.82,.64,.46,.28];function Nd(i={}){let t={id:1,ev:{},x:{}},e=t.cyc=Dd(.8),n=t.ev.go5=0,s=t.ev.hit5=e.t1,r=e.W+.15+.15,a=Pd(r,.45,.15,12),o=xt=>Yi.slice(0,xt).reduce((Ct,C)=>Ct+e.v(C)*.15,0),l=12*qi*(Math.hypot(.45,.15)-.45)/2;t.block=a;let c=xt=>o(xt)/(a.I+xt*.0225);t.need=[1,2,3,4,5].map(xt=>.5*(a.I+xt*.0225)*c(xt)**2/l),a.max=1.46;let h=nh(r+.43-.005,10,.05,1.5,150),d=h[9],u=[a,...h];t.dom=h;let p=t.y0=2.35,m=t.xR=i.xR??3.1,_=t.race=eh({l3:i.l3??4.8}),f=t.gap=[m+_.xl-2.35,m+_.xl-1],g=f[1],v=t.bl=f[1]-f[0],y=5,M={q:1.47,w:0,I:y*v*v/3,F:xt=>-y*qi*v/2*Math.cos(xt),min:0,max:1.6};u.push(M);let R=u.length-1,b=t.P1=[f[0]+.62,.19],x=t.P2=[g+.16,p+1.62],E=(xt,Ct)=>{let C=-xt.d*.6,N=xt.h+pl;return[xt.x+C*Math.cos(Ct)+N*Math.sin(Ct),-C*Math.sin(Ct)+N*Math.cos(Ct)]},F=xt=>E(d,xt),D=xt=>[g-v*Math.cos(xt),p-.13+v*Math.sin(xt)],k=(xt,Ct,C)=>Math.hypot(xt[0]-Ct[0],xt[1]-Ct[1],C),it=t.zR=-1.5,X=t.zB=-1.19,K=-it,ht=X-it;t.eye=E,t.tip=F,t.bt=D;let lt=k(F(0),b,K)+k(D(1.47),x,ht),rt=[];for(let xt=0;xt<10;xt++)rt.push(Id(u,xt,xt+1,xt?.05:0));rt.push({b:[10,R],C:(xt,Ct)=>lt-k(F(xt),b,K)-k(D(Ct),x,ht)}),a.w=c(5);let _t=Cd(u,rt,5e-4,7,null,(xt,Ct)=>d.tm&&Ct[R].q<1e-4&&xt>d.tm+.6);t.ch=_t,t.ib=R,t.ev.floor=s+d.tm,t.ev.bridge=s+_t.rec.findIndex(xt=>xt[R]<.004)*_t.dt,t.ev.dom=_t.dt*_t.rec.findIndex(xt=>xt[1]>.02)+s,t.ev.last=s+_t.rec.findIndex(xt=>xt[10]>.02)*_t.dt;let at=_.run[0].findIndex(xt=>m+xt[0]>f[0]-.11)*_.dt,dt=i.margin??.1;t.ev.race=t.ev.bridge+dt-at,t.ev.box=t.ev.race+at;{let xt=_t.rec[Math.round((t.ev.race-s)/_t.dt)];t.trig=[9,10].map(Ct=>xt[Ct]*57.3)}return t.margin=t.ev.box-t.ev.bridge,t.end=t.ev.race+_.log[3].stop+.9,t}function Ud(i={}){let t={id:4,ev:{}},e=t.race=eh({tray:1}),n=t.dom=nh(.02,10,.05,1.5,150),s=n[9],r=[...n],a=5,o=t.att=i.a??1.5,l=t.Hp=i.Hp??3.6,c=v=>{let y=nh(.02,10,.05,1.5,150),M=y[9];Object.assign(M,{m:v,I:v*(M.h*M.h+M.d*M.d)/3}),M.F=K=>v*qi*(M.h/2*Math.sin(K)-M.d/2*Math.cos(K));let R={q:0,w:0,I:a,F:()=>-a*qi,min:0,max:9};y.push(R);let b=[M.x,l],x=K=>[M.x+o*Math.sin(K),o*Math.cos(K)],E=K=>Math.hypot(x(K)[0]-b[0],x(K)[1]-b[1]),F=[];for(let K=0;K<9;K++)F.push(Id(y,K,K+1,.05));let D=E(0);F.push({b:[9,10],C:(K,ht)=>ht-(E(K)-D)}),y[0].w=i.w0??5,t.P0=b,t.pt=x;let k=0,it=null,X=Cd(y,F,5e-4,8,(K,ht)=>{let lt=ht[10];lt.q>k&&(k=lt.q),it==null&&lt.q>.4&&lt.w<=0&&ht[9].q>1.5&&(it=K,lt.fix=1)},K=>it!=null&&K>it+.5);return{B:y,r:X,top:k,tt:it,l:M}},h=e.o.H,d=14,u=60;for(let v=0;v<16;v++){let y=(d+u)/2;c(y).top>h?u=y:d=y}let p=t.M=i.M??u,m=c(p);t.dom=m.B.slice(0,10),t.ch=m.r,t.ib=10,t.top=m.top,t.ev.last=m.r.rec.findIndex(v=>v[9]>.02)*m.r.dt,t.ev.floor=m.l.tm,t.ev.top=m.tt,t.ev.race=m.tt;let _=t.LV={px:-.35,c:.42,rho:.085,d:.36,H:e.o.H};t.lev=v=>{let y=m.r.rec,M=Math.max(0,Math.min(y.length-1,v/m.r.dt)),R=Math.floor(M),b=Math.min(y.length-1,R+1),x=y[R][10]+(y[b][10]-y[R][10])*(M-R),E=_.rho-Math.max(0,x-(_.H-_.d));return E>=_.rho?0:Math.asin(_.rho/Math.hypot(E,_.c))-Math.atan2(E,_.c)};let f=t.TR={mt:.25,mg:2.35,D:.5,free:.11};f.net=v=>f.mt+v-f.mg,f.a=qi*f.net(3)/(f.mt+3+f.mg),t.ev.sink=t.ev.race+e.log[2].end+.12,t.sink=v=>{let y=v-t.ev.sink;return y<=0?0:Math.min(f.D,f.a*y*y/2)},t.ev.land=t.ev.sink+Math.sqrt(2*f.D/f.a),t.ev.go5=t.ev.sink+Math.sqrt(2*f.free/f.a),t.cyc=Dd(.8),t.ev.hit5=t.ev.go5+t.cyc.t1,t.end=t.ev.hit5+1.6;let g=Math.round(m.l.tm/m.r.dt);return t.yF=m.r.rec[g][10],t.vF=(m.r.rec[g+2][10]-m.r.rec[g-2][10])/4/m.r.dt,t}var le=(i,t,e)=>new $(i,t,e),Ln=(i,t,e)=>Math.max(t,Math.min(e,i)),Zi=(i,t,e)=>(e=Ln((e-i)/(t-i),0,1),e*e*(3-2*e)),Ze={bg:"#e4e4e0",floor:"#cfcfc9",rail:"#36424e",wood:"#c08a4e",wood2:"#a8713a",dark:"#7a4d27",post:"#c9a06a",ice:"#9fd6f2",rope:"#5a5148",gate:"#d9d2c4",bell:"#e2a91c",obj:["#3f7fb5","#f2a900","#8bc34a","#e4573d"],five:["#3f7fb5","#f2a900","#8bc34a","#e4573d","#7b6bb5"]},Fd=2.3,Ji=2;function Jx(i,t){let e=new wi({canvas:i,antialias:!0,preserveDrawingBuffer:!!t});e.shadowMap.enabled=!0,e.shadowMap.type=Si;let n=(T,B,G)=>new Ge({color:T,roughness:B??.6,metalness:G||0}),s=new Fe(30,2,.1,200),r={rail:n(Ze.rail,.35,.35),wood:n(Ze.wood,.6),wood2:n(Ze.wood2,.6),dark:n(Ze.dark,.6),post:n(Ze.post,.7),ice:n(Ze.ice,.12,.05),rope:n(Ze.rope,.9),gate:n(Ze.gate,.5),bell:n(Ze.bell,.25,.6),white:n("#fff",.4),steel:n("#7d8893",.35,.5),pin:n("#4d5762",.45,.45),rub:n("#2b3036",.95),key:n("#1f8f88",.45),stop:n("#e8731a",.45),obj:Ze.obj.map(T=>n(T,.3)),five:Ze.five.map(T=>n(T,.3)),skin:n("#e2a583",.55),nail:n("#f0c4b0",.35),cuff:n("#f6f7f8",.8),slv:n("#2f4a6d",.8)};{let T=document.createElement("canvas");T.width=64,T.height=32;let B=G=>{let z=document.createElement("canvas");z.width=64,z.height=32;let nt=z.getContext("2d");nt.fillStyle=G,nt.fillRect(0,0,64,32),nt.fillStyle="rgba(255,255,255,.8)",nt.fillRect(0,0,6,32),nt.fillRect(32,0,6,32);let tt=new Vn(z);return tt.colorSpace=Ne,new Ge({map:tt,roughness:.3})};r.sph=B(Ze.obj[1]),r.fs=Ze.five.map(B)}let a,o,l=[],c,h,d={},u=(T,B,G)=>{let z=new Bt(T,B);return z.castShadow=z.receiveShadow=!0,G&&z.position.set(...G),a.add(z),z},p=(T,B,G,z,nt,tt,Y)=>u(new pe(T,B,G),z,[nt,tt,Y]),m=(T,B,G,z,nt)=>{nt=nt||0,B-nt>.04&&u(new fe(z||.035,z||.035,B-nt,12),r.post,[T,(nt+B)/2,G])},_=()=>{let T=u(new fe(.015,.015,1,8),r.rope);return(B,G)=>{let z=G.clone().sub(B);T.position.copy(B).addScaledVector(z,.5),T.scale.set(1,Math.max(.001,z.length()),1),T.quaternion.setFromUnitVectors(le(0,1,0),z.normalize())}},f=.09,g=(T,B,G,z,nt)=>u(new fe(nt,nt,z-G,14).rotateX(Math.PI/2),r.pin,[T,B,(G+z)/2]),v=(T,B,G,z)=>{let nt=u(new fe(f-.012,f-.012,.034,28).rotateX(Math.PI/2),r.steel,[T,B,G]);return[-.02,.02].forEach(tt=>u(new fe(f+.022,f+.022,.01,28).rotateX(Math.PI/2),r.steel,[T,B,G+tt])),g(T,B,G-(z??.12),G+.045,.018),nt},y=(T,B,G)=>{p(.52,.035,.36,r.pin,T,.0175,G),[-.062,.062].forEach(z=>{let nt=new hn,tt=B+.055,Y=.13,pt=.052;nt.moveTo(-Y,.03),nt.lineTo(Y,.03),nt.lineTo(pt,B),nt.absarc(0,B,pt,0,Math.PI,!1),nt.lineTo(-Y,.03);let O=new _n(nt,{depth:.02,bevelEnabled:!1,curveSegments:10});u(O,r.pin,[T,0,G+z-.01])}),[-.2,.2].forEach(z=>[-.13,.13].forEach(nt=>{u(new fe(.042,.042,.01,20),r.steel,[T+z,.04,G+nt]),u(new fe(.03,.03,.032,6),r.steel,[T+z,.06,G+nt])})),g(T,B,G-.1,G+.1,.02),[-.098,.098].forEach(z=>u(new fe(.032,.032,.02,6).rotateX(Math.PI/2),r.steel,[T,B,G+z]))},M=(T,B,G)=>{let z=T[0]-B[0],nt=T[1]-B[1],tt=Math.hypot(z,nt);return Math.atan2(nt,z)+G*Math.acos(Math.min(1,f/tt))},R=(T,B)=>{let z=Array.from({length:9},()=>_());return(nt,tt)=>{for(let Y=0;Y<9;Y++){let pt=nt+(tt-nt)*Y/9,O=nt+(tt-nt)*(Y+1)/9;z[Y](le(T[0]+f*Math.cos(pt),T[1]+f*Math.sin(pt),B),le(T[0]+f*Math.cos(O),T[1]+f*Math.sin(O),B))}}},b=(T,B,G)=>le(T[0]+f*Math.cos(B),T[1]+f*Math.sin(B),G),x=(T,B,G,z)=>{let nt=new xe,tt=[[0,0],[.05,-.005],[.075,-.05],[.085,-.12],[.13,-.17]].map(pt=>new Ut(pt[0]*z,pt[1]*z)),Y=new Bt(new Hi(tt,28),r.bell);return r.bell.side=2,Y.castShadow=!0,nt.add(Y),nt.position.set(T,B,G),a.add(nt),pt=>{nt.rotation.z=pt>0?.75*Math.sin(pt*17)*Math.exp(-pt*1.5):0}};function E(T,B,G){u(new _i(new ai(T),T.length*2,B,8,!1),G)}function F(T,B,G,z,nt,tt,Y){let pt=Math.max(4,Math.ceil((z-G)/.07)),O=[],H=[],Q=.001;Y=Y||.07;let q=Math.sqrt((nt+.018)**2-Y*Y),j=Math.max(1,Math.round((z-G)/.22)),U=new ii(new pe(.04,.022,Y*2+.07),tt===r.ice?r.ice:r.wood,j),L=I=>{let W=T(I),A=T(I+Q),wt=T(I-Q),mt=le(A[0]-wt[0],A[1]-wt[1],0).normalize();return{p:le(W[0],W[1],B(I)),t:mt,u:le(-mt.y,mt.x,0)}};for(let I=0;I<=pt;I++){let W=L(G+(z-G)*I/pt),A=W.p.addScaledVector(W.u,-q);O.push(A.clone().setZ(A.z-Y)),H.push(A.clone().setZ(A.z+Y))}E(O,.018,tt),E(H,.018,tt);let Z=new ee;for(let I=0;I<j;I++){let W=L(G+(z-G)*(I+.5)/j);Z.makeBasis(W.t,W.u,le(0,0,1)).setPosition(W.p.addScaledVector(W.u,-q-.029)),U.setMatrixAt(I,Z)}U.castShadow=!0,a.add(U)}function D(){if(typeof HANDSHAPE>"u")return null;let T=HANDSHAPE,B=q=>{let j=atob(q),U=new Uint8Array(j.length);for(let L=0;L<j.length;L++)U[L]=j.charCodeAt(L);return U.buffer},G=q=>Float32Array.from(q,j=>j/1e4),z=G(new Int16Array(B(T.v))),nt=G(new Int16Array(B(T.d))),tt=new me;tt.setAttribute("position",new Me(z.slice(),3)),tt.setIndex(new Me(new Uint16Array(B(T.f)),1));let Y=new xe,pt=new Bt(tt,r.skin);pt.castShadow=!1,pt.frustumCulled=!1,Y.add(pt),Y.userData.hand=1;let O=T.nails[0].map(q=>{let j=new Bt(new we(1,14,10),r.nail);return j.scale.set(q[9]*.62,q[9]*.95,q[9]*.22),Y.add(j),j});[[1.56,1.7,.252,.265,r.cuff,0],[1.66,9,.305,.74,r.slv,-.05]].forEach(q=>{let j=new Bt(new fe(q[3],q[2],q[1]-q[0],36),q[4]);j.position.set(q[5]/2,(q[0]+q[1])/2,.03),j.castShadow=!1,Y.add(j)}),a.add(Y);let H=-1,Q=null;if(T.pt){Q=new xe;let q=new me;q.setAttribute("position",new Me(G(new Int16Array(B(T.pt.v))),3)),q.setIndex(new Me(new Uint16Array(B(T.pt.f)),1)),q.computeVertexNormals();let j=new Bt(q,r.skin);j.castShadow=!1,j.frustumCulled=!1,Q.add(j);let U=T.pt.nails[1]||T.pt.nails[0],L=T.pt.nails.reduce((Z,I)=>I[1]<Z[1]?I:Z);{let Z=new Bt(new we(1,14,10),r.nail),I=le(L[3],L[4],L[5]).normalize(),W=le(L[6],L[7],L[8]);W.addScaledVector(I,-W.dot(I)).normalize(),Z.scale.set(L[9]*.62,L[9]*.95,L[9]*.22),Z.position.set(L[0],L[1],L[2]),Z.quaternion.setFromRotationMatrix(new ee().makeBasis(W.clone().cross(I),W,I)),Q.add(Z)}Y.children.slice(-2).forEach(Z=>Q.add(Z.clone())),a.add(Q),Q.visible=!1,Q.userData.hand=1}return(q,j,U,L,Z)=>{let I=j==="pt";if(Q&&(Q.visible=!!q&&I),Y.visible=!!q&&!I,!q)return;U=U.clone().normalize(),L=L.clone().addScaledVector(U,-L.dot(U)).normalize();let W=I?Q:Y;if(W.quaternion.setFromRotationMatrix(new ee().makeBasis(U.clone().cross(L),U,L)),W.position.copy(q),W.scale.setScalar(Z||1),I||Math.abs(j-H)<.001)return;H=j;let A=tt.attributes.position;for(let wt=0;wt<z.length;wt++)A.array[wt]=z[wt]+nt[wt]*j;A.needsUpdate=!0,tt.computeVertexNormals(),O.forEach((wt,mt)=>{let Rt=T.nails[0][mt],et=T.nails[1][mt],Tt=P=>le(Rt[P]+(et[P]-Rt[P])*j,Rt[P+1]+(et[P+1]-Rt[P+1])*j,Rt[P+2]+(et[P+2]-Rt[P+2])*j),ut=Tt(3).normalize(),Pt=Tt(6);Pt.addScaledVector(ut,-Pt.dot(ut)).normalize(),wt.position.copy(Tt(0)),wt.quaternion.setFromRotationMatrix(new ee().makeBasis(Pt.clone().cross(ut),Pt,ut))})}}let k=T=>{let B=o.ch.rec,G=Ln(T/o.ch.dt,0,B.length-1),z=Math.floor(G),nt=Math.min(B.length-1,z+1),tt=G-z;return Y=>B[z][Y]+(B[nt][Y]-B[z][Y])*tt};function it(T,B,G){T.forEach((z,nt)=>{let tt=new pe(z.d,z.h,z.h*.5);tt.translate(-z.d/2,z.h/2,0);let Y=u(tt,nt%2?r.wood:r.wood2,[z.x,0,0]);l.push(pt=>{Y.rotation.z=-k(pt-G)(nt+B)})})}let X=T=>-1.05+.6*T;function K(T,B,G,z,nt,tt){let Y=o.race,pt=.3,O=I=>W=>X(I)+pt*Ln((W-Y.S0)/(Y.S1-Y.S0),0,1),H=I=>{let W=Y.at(Ln(I,-9,Y.len));return[T+W[0],B+W[1]]},Q=I=>I-T-Y.x1+(Y.S0-Y.o.l3);d.race={x0:T,y0:B};for(let I=0;I<4;I++){(z?[[tt?.45:-.12,Q(z[0])],[Q(z[1]),Y.S2]]:[[tt?.45:-.12,Y.S2]]).forEach(wt=>F(H,O(I),wt[0],wt[1],.12,r.rail)),F(H,O(I),Y.S2,Y.S3,.12,r.ice),F(H,O(I),Y.S3,tt?Y.S3+.56:Y.len,.12,r.rail);let A=X(I)+pt*.5;m(T+Y.xl+.12,B+2*Y.o.r+.2,X(I)+pt/2-0,.026,B+2*Y.o.r+.14)}let q=(I,W,A)=>{p(.06,.06,2.75,r.post,I,B+W-.2,0),(A?[-1.3]:[-1.3,1.3]).forEach(wt=>m(I,B+W-.2,wt,.045))};[.35,1.35].forEach(I=>q(T+Y.at(I*1.414)[0]-(tt&&I<1?-.15:0),Y.at(I*1.414)[1]-.03,!!z)),[T+Y.x1+.35].forEach(I=>q(I,0,!!z)),z&&(q(z[0]-.12,0),q(z[1]+.1,0)),q(T+Y.x2+.6,0),q(T+Y.x3-.15,0),q(T+Y.x4-.05,Y.o.hc),q(T+(tt?Y.x4+.46:Y.W-.1),Y.o.hc);{let I=T+Y.xl+.1,W=B+2*Y.o.r+.24;p(.07,.07,2.9,r.post,I,W,0),m(I,W+.03,-1.42,.06)}let j=[u(new pe(.21,.21,.2),r.obj[0]),u(new we(.12,32,24),r.sph),u(new fe(.12,.12,.2,32).rotateX(Math.PI/2),r.obj[2]),u(new oi(.092,.028,14,40),r.obj[3])];{let I=new Bt(new pe(.2,.03,.206),r.white);j[2].add(I);let W=new Bt(new we(.031,12,10),r.white);W.position.x=.092,j[3].add(W)}let U=[0,1,2,3].map(I=>x(T+Y.x4+.3,B+Y.o.hc+.36,X(I)+pt,.95));{let I=T+Y.x4+.3,W=B+Y.o.hc+.4;p(.05,.05,2.75,r.post,I,W,0),[-1.35,1.35].forEach(A=>m(I,W,A,.04))}let L=H(0),Z=z?p(.03,.26,2.4,r.gate,L[0]+.135,L[1]+.01,0):null;d.gateTop=.14,d.pos=(I,W)=>{let A=Y.run[I],wt=Ln(Math.floor((W-G)/Y.dt),0,A.length-1);return A[wt]},l.push(I=>{let W=I-G,A=tt?o.liftY(I):0;Z&&(Z.position.y=L[1]+.01+o.gateLift(I)),j.forEach((wt,mt)=>{let Rt=d.pos(mt,I),et=W<0;if(wt.position.set(T+Rt[0],B+Rt[1]-(tt&&et?Y.o.H-A:0)-(tt&&mt<3?o.sink(I):0),O(mt)(Rt[3])),mt===0){let Tt=Y.at(Rt[3]+.01),ut=Y.at(Rt[3]-.01);wt.rotation.z=Math.atan2(Tt[1]-ut[1],Tt[0]-ut[0])}else wt.rotation.z=-Rt[2]}),U.forEach((wt,mt)=>{let Rt=Y.log[mt].bell;wt(Rt?W-Rt-.04:0)})})}function ht(T,B,G,z){let nt=o.cyc,tt=j=>-.72+.36*j,Y=j=>{let U=nt.at(j);return[T+U[0],B+U[1]]},pt=0;for(let j=0;j<5;j++){let U=L=>Y(4*nt.a*(1-L));F(L=>{let Z=4*nt.a*.999-L;return Z>=0?Y(Z):[T+nt.W-Z,B]},()=>tt(j),0,4*nt.a*.999+.1,.13,r.rail)}[.06,.35,.7].forEach(j=>{let U=Y(4*nt.a*(1-j));p(.05,.05,1.95,r.post,U[0],U[1]-.24,0),[-.95,.95].forEach(L=>m(U[0],U[1]-.22,L,.04))});let O=Yi.map((j,U)=>u(new we(.13,32,24),r.fs[U])),H=new xe;a.add(H);let Q=2.35,q=new Bt(new pe(2,.05,1.75),z?r.key:r.gate);if(q.position.set(T+.95,B+Q,0),q.castShadow=!0,H.add(q),!z){let j=new Bt(new pe(.62,.36,.15),r.steel);j.position.set(T+.95,B+Q+.2,0),j.castShadow=!0,H.add(j)}if(z)Yi.forEach((j,U)=>{let L=nt.at(4*nt.a*j),Z=T+L[0]+.143,I=Q-L[1]+o.TR.free,W=new Bt(new pe(.022,I,.31),r.key);W.position.set(Z,B+Q-I/2,tt(U)),W.castShadow=!0,H.add(W)});else{let j=L=>{let I=Tt=>Tt>=0?Y(Tt):[T+nt.W-Tt,B],W=I(L),A=I(L-.001),wt=I(L+.001),mt=le(A[0]-wt[0],A[1]-wt[1],0).normalize(),Rt=le(-mt.y,mt.x,0),et=Math.sqrt(.148**2-.07**2);return{p:le(W[0],W[1],0).addScaledVector(Rt,-et+.018),t:mt,n:Rt}},U=L=>{let Z=-.4,I=4*nt.a*.999;for(let W=0;W<50;W++){let A=(Z+I)/2;j(A).p.x>L?Z=A:I=A}return j((Z+I)/2)};Yi.forEach((L,Z)=>{let I=nt.at(4*nt.a*L),W=T+I[0]+.143,A=U(W+.03),wt=A.p.y+A.n.y*.03,mt=new xe,Rt=B+Q-wt,et=new Bt(new pe(.024,Rt,.27),r.gate);et.position.set(W+.012,wt+Rt/2,tt(Z)),et.castShadow=et.receiveShadow=!0,mt.add(et);let Tt=new Bt(new pe(.13,.03,.29),r.rub);Tt.position.copy(A.p).addScaledVector(A.n,.015).setZ(tt(Z)),Tt.quaternion.setFromRotationMatrix(new ee().makeBasis(A.t,A.n,le(0,0,1))),Tt.castShadow=!0,mt.add(Tt),H.add(mt)})}d.knob=j=>le(T+.95+H.position.x,B+Q+.3+H.position.y,0),l.push(j=>{let U=j-G;if(z)H.position.y=o.sink(j);else{let I=.6222222222222222,W=(U<=0?0:U<I?9*U*U/2:5.6*(U-I/2))+(U>1?40*(U-1)*(U-1):0);H.position.set(.62*(1-Math.exp(-W/.62)),W,0),H.visible=U<Fd}O.forEach((L,Z)=>{let I=nt.s(Yi[Z],U),W=Y(I);L.position.set(W[0],W[1],tt(Z)),L.rotation.z=(I-4*nt.a*Yi[Z])/.13})})}let lt={1(){o=Nd();let T=o.ev,B=T.hit5;ht(0,.17,0);{let Mt=o.block,ct=new pe(Mt.d,Mt.h,1.9);ct.translate(-Mt.d/2,Mt.h/2,0);let ft=u(ct,r.dark,[Mt.x,0,0]);l.push(St=>{ft.rotation.z=-(St<B?0:k(St-B)(0))})}it(o.dom,1,B);let G=o.y0,z=o.gap;K(o.xR,G,T.race,z);let nt=o.bl,tt=new xe;a.add(tt),tt.position.set(z[1],G-.13,0);let Y=new Bt(new pe(nt-.02,.05,2.3),r.wood);Y.position.set(-nt/2,-.035,0),Y.castShadow=Y.receiveShadow=!0,tt.add(Y);for(let Mt=0;Mt<4;Mt++)[-.07,.07].forEach(ct=>{let ft=new Bt(new fe(.018,.018,nt-.02,8).rotateZ(Math.PI/2),r.rail);ft.position.set(-nt/2,.0125,X(Mt)+ct),ft.castShadow=!0,tt.add(ft)});l.push(Mt=>{tt.rotation.z=-k(Mt-B)(o.ib)});let pt=_(),O=_(),H=_(),Q=_(),q=_(),j=_(),U=o.zR,L=o.P1,Z=o.P2;v(L[0],L[1],U,.05),y(L[0],L[1],U),v(Z[0],Z[1],U);let I=R(L,U),W=R(Z,U);m(Z[0],Z[1]+.1,U-.09,.05);let A=(Mt,ct)=>{let ft=new xe;ft.position.set(Mt.x,0,0),a.add(ft);let St=-Mt.d*.6,Ft=(V,bt,It)=>{let Dt=new Bt(V,bt);return Dt.position.set(St,Mt.h+It,0),Dt.castShadow=!0,ft.add(Dt),Dt};Ft(new fe(.032,.036,.014,20),r.pin,.007),Ft(new oi(.045,.013,12,28),r.steel,pl),Ft(new we(.026,14,10),r.rope,pl),l.push(V=>{ft.rotation.z=-k(V-B)(ct)})};A(o.dom[8],9),A(o.dom[9],10);{let Mt=new Bt(new oi(.045,.013,12,28),r.steel);Mt.position.set(-nt,0,o.zB),Mt.rotation.x=.35,Mt.castShadow=!0,tt.add(Mt);let ct=new Bt(new fe(.034,.034,.014,20).rotateX(Math.PI/2),r.pin);ct.position.set(-nt,0,-1.157),tt.add(ct);let ft=new Bt(new we(.026,14,10),r.rope);ft.position.set(-nt,0,o.zB),tt.add(ft);let St=new Bt(new pe(.1,.08,.02),r.pin);St.position.set(-nt+.05,-.03,-1.155),tt.add(St)}let wt=Math.PI*2,mt=(Mt,ct)=>Mt+((ct-Mt)%wt+wt)%wt,Rt=(Mt,ct)=>Mt-((Mt-ct)%wt+wt)%wt;l.push(Mt=>{let ct=k(Mt-B),ft=o.tip(ct(10)),St=o.bt(ct(o.ib)),Ft=M(ft,L,1),V=M(Z,L,-1),bt=M(L,Z,1),It=M(St,Z,-1);pt(le(ft[0],ft[1],0),b(L,Ft,U)),I(Ft,mt(Ft,V)),O(b(L,V,U),b(Z,bt,U)),W(bt,mt(bt,It)),H(b(Z,It,U),le(St[0],St[1],o.zB))});let et=[o.xR,G+o.race.o.H],Tt=et[0]+.13,ut=[2.1,5.9],Pt=[Tt-f,7.05],P=R(ut,0),S=R(Pt,0),ot=Mt=>{let ct=o.eye(o.dom[8],k(Mt-B)(9));return Math.hypot(ct[0]-ut[0],ct[1]-ut[1])},At=ot(-9);o.gateLift=Mt=>Math.max(0,ot(Mt)-At),v(ut[0],ut[1],0,0),v(Pt[0],Pt[1],0,0),[ut,Pt].forEach(Mt=>{m(Mt[0],Mt[1]+.02,-1.45,.05),p(.06,.06,1.4,r.post,Mt[0],Mt[1],-.76)}),p(.05,.05,.05,r.post,Pt[0],Pt[1],-1.45),[-1.23,1.23].forEach(Mt=>p(.035,.95,.035,r.post,Tt+.045,et[1]+.36,Mt)),p(.05,.05,2.5,r.post,Tt+.05,et[1]+.84,0),m(Tt+.05,et[1]+.86,-1.36,.045);{let Mt=new Bt(new oi(.045,.013,12,28),r.steel);Mt.castShadow=!0,a.add(Mt);let ct=new Bt(new we(.026,14,10),r.rope);a.add(ct),l.push(ft=>{let St=o.eye(o.dom[8],k(ft-B)(9)),Ft=et[1]+d.gateTop+o.gateLift(ft)+.05,V=M(St,ut,-1),bt=M(Pt,ut,1),It=M(ut,Pt,-1);Mt.position.set(Tt,Ft,0),ct.position.set(Tt,Ft,0),Q(le(St[0],St[1],0),b(ut,V,0)),P(V,Rt(V,bt)),q(b(ut,bt,0),b(Pt,It,0)),S(It,Rt(It,0)),j(b(Pt,0,0),le(Tt,Ft,0))})}d.hand=Mt=>{let ct=Mt+Ji,ft=d.knob(Mt);if(ct<.2||Mt>Fd)return[null];let St=1-Zi(.2,1.1,ct);return[ft.add(le(-1.2*St,2.6*St,-.4*St)),1-Zi(1,1.5,ct),le(-.35,.93,-.12),le(0,.05,1),.72]};let yt=o.xR,Lt=o.race;d.keys=[[-Ji,1.5,1.55,8.2,24,-19],[-.3,1.4,1.3,7.4,24,-18],[.9,2.1,1,6,19,-12],[1.9,3.4,.7,4.2,12,4],[3.2,4,.9,5.2,12,4],[T.race-.75,5.2,2.6,8.6,11,2],[T.race-.15,yt+2.7,4.05,11,9,-2],[T.race+.25,yt+3.3,3.95,11,9,-2],[T.bridge,yt+5,3.3,11,10,-3],[T.race+Lt.log[3].tTop,yt+Lt.x3-.2,3.2,11,10,-5],[T.race+Lt.log[3].stop,yt+Lt.x3-.8,3.1,11,10,-4],[o.end,yt+Lt.x3-.8,3.1,11,10,-3]],d.all=[yt+5.2,3,22.5,14,-2],d.cap=[[-9,"\u4E94\u3064\u306E\u7403\u3092\u3001\u3044\u3063\u305B\u3044\u306B\u653E\u3059"],[T.hit5-.06,"\u4E94\u3064\u540C\u6642\uFF01\u3000\u6B62\u3081\u677F\u304C\u5012\u308C\u308B"],[T.dom,"\u30C9\u30DF\u30CE\u304C\u3001\u3060\u3093\u3060\u3093\u5927\u304D\u304F\u306A\u308B"],[T.race-.1,"\u4E8C\u968E\u3067\u7AF6\u8D70\u304C\u59CB\u307E\u3063\u305F\u3002\u6A4B\u306F\u307E\u3060\u4E0A\u304C\u3063\u3066\u3044\u308B"],[T.bridge-.02,"\u6A4B\u304C\u304A\u308A\u305F\uFF01\u3000\u7BB1\u304C\u6E21\u308B"],[T.race+Lt.log[0].loop,"\u5B99\u8FD4\u308A"],[T.race+Lt.log[3].off.t-.05,"\u8F2A\u3060\u3051\u304C\u3001\u30EC\u30FC\u30EB\u3092\u96E2\u308C\u305F\uFF01"],[T.race+Lt.log[3].hill,"\u3064\u308B\u3064\u308B\u306E\u4E18\u3002\u8F2A\u306F\u8D8A\u3048\u3089\u308C\u306A\u3044"],[T.race+Lt.log[3].stop-.25,"\u623B\u3063\u3066\u304D\u305F\u8F2A\u304C\u3001\u3074\u305F\u308A\u3068\u6B62\u307E\u308B"]]},4(){o=Ud({M:window.__M4});let T=o.ev,B=o.race,G=o.dom[9];it(o.dom,0,0),o.liftY=I=>k(I)(o.ib);let z=G.x+2.35,nt=.2;K(z,nt,T.race,null,0,1);let tt=new xe;a.add(tt);for(let I=0;I<4;I++)[-.07,.07].forEach(W=>{let A=new Bt(new fe(.018,.018,.55,8),r.rail);A.rotation.z=Math.PI/4;let wt=.165;A.position.set(z+wt*.7071-.1155*.7071,nt-wt*.7071-.1155*.7071,X(I)+W),A.castShadow=!0,tt.add(A)});[[-.12,2.5],[.24,2.5]].forEach(I=>{let W=new Bt(new pe(.05,.05,I[1]),r.dark);W.position.set(z+I[0]-.08,nt-I[0]-.16,0),W.castShadow=!0,tt.add(W)}),[-1.22,1.22].forEach(I=>{let W=new Bt(new pe(.05,.75,.05),r.dark);W.position.set(z-.2,nt+.25,I),tt.add(W)});{let I=new Bt(new pe(.06,.06,2.5),r.dark);I.position.set(z-.2,nt+.62,0),I.castShadow=!0,tt.add(I)}let Y=o.Hp,pt=z-.2;l.push(I=>{tt.position.y=o.liftY(I)}),[-1.4,1.4].forEach(I=>{I<0&&m(G.x,Y+.1,I,.06),m(pt,Y+.1,I,.05),p(pt-G.x,.07,.07,r.post,(pt+G.x)/2,Y+.1,I)}),[G.x,pt].forEach(I=>p(.07,.07,2.8,r.post,I,Y+.1,0)),v(G.x,Y,0),v(pt,Y,0);let O=_(),H=_(),Q=_();l.push(I=>{let W=o.pt(k(I)(9));O(le(W[0],W[1],0),le(G.x,Y,0)),H(le(G.x,Y+.06,0),le(pt,Y+.06,0)),Q(le(pt,Y,0),le(pt,nt+.62+o.liftY(I),0))});{let I=o.LV,W=new xe;a.add(W);let A=(et,Tt,ut,Pt,P,S,ot)=>{let At=new Bt(new pe(et,Tt,ut),Pt);return At.position.set(P,S,ot),At.castShadow=At.receiveShadow=!0,W.add(At),At};[-1.29,1.29].forEach(et=>{A(1.08,.05,.05,r.key,-.02,0,et);let Tt=new Bt(new fe(.055,.055,.09,24).rotateX(Math.PI/2),r.pin);Tt.position.z=et,W.add(Tt);let ut=new Bt(new pe(.2,.09,.04),r.dark);ut.position.set(z-.275,nt,et-Math.sign(et)*.05),tt.add(ut)}),A(.022,.26,2.63,r.key,.516,0,0),[1,2,3].forEach(et=>A(.032,.12,.2,r.key,.489,0,X(et))),l.push(et=>{W.position.set(z+I.px,nt+o.liftY(et),0),W.rotation.z=o.lev(et)});let wt=nt+I.H-I.d+I.rho,mt=z+I.px-I.c,Rt=z-.2;u(new fe(.06,.06,2.95,24).rotateX(Math.PI/2),r.stop,[mt,wt,0]),[-1.4,1.4].forEach(et=>p(Rt-mt+.06,.06,.06,r.post,(mt+Rt)/2,wt,et)),[-1,1].forEach(et=>{let Tt=new xe,ut=new Bt(new pe(.11,.04,.24),r.stop);ut.position.set(0,0,-et*.1),ut.castShadow=!0,Tt.add(ut),Tt.position.set(z-.2,nt+I.H-.147,et*1.38),a.add(Tt),l.push(Pt=>{let P=o.liftY(Pt),S=Pt<T.top?Zi(I.H-.8,I.H-.7,P):1-Zi(T.top,T.top+.07,Pt);Tt.rotation.x=et*S*1.25})})}let q=z+B.W+.35,j=o.TR;{let I=new xe;a.add(I);let W=(St,Ft,V,bt,It)=>{let Dt=new Bt(St,Ft);return Dt.position.set(V,bt,It),Dt.castShadow=Dt.receiveShadow=!0,I.add(Dt),Dt},A=(St,Ft,V,bt,It,Dt,Ot)=>W(new pe(St,Ft,V),bt,It,Dt,Ot),wt=z+B.x4+.62,mt=z+B.W-.02,Rt=(wt+mt)/2,et=nt+B.o.hc-.116,Tt=.15;for(let St=0;St<4;St++)[-.07,.07].forEach(Ft=>W(new fe(.018,.018,mt-wt,8).rotateZ(Math.PI/2),r.rail,Rt,et,X(St)+.3+Ft));A(mt-wt,.05,2.45,r.key,Rt,et-.045,Tt),A(.05,.36,2.45,r.key,mt-.02,et+.13,Tt),A(.12,.24,2.3,r.rub,mt-.1,et+.14,Tt);let ut=et+1.12;[-1.1,1.4].forEach(St=>A(.045,ut-et+.05,.045,r.key,Rt,(ut+et)/2-.02,St)),A(.06,.06,2.56,r.key,Rt,ut,Tt),l.push(St=>{I.position.y=-o.sink(St)});let Pt=et-.07-j.D;[-.75,1.05].forEach(St=>{p(.5,.05,.3,r.stop,Rt,Pt-.025,St),m(Rt,Pt-.05,St,.05)});let P=3.75,S=[Rt+f,P],ot=q+.95,At=[ot-f,P],yt=R(S,0),Lt=R(At,0),Mt=_(),ct=_(),ft=_();[S,At].forEach(St=>{v(St[0],St[1],0,0),p(.06,.06,1.62,r.post,St[0],St[1],-.83),m(St[0],St[1]+.05,-1.62,.055)}),p(At[0]-S[0],.06,.06,r.post,(S[0]+At[0])/2,P,-1.62),[[Rt,ut+.05,I],[ot,.17+2.35+.05,null]].forEach(St=>{let Ft=new Bt(new oi(.045,.013,12,28),r.steel);Ft.position.set(St[0],St[1]+.02,0),Ft.castShadow=!0,St[2]?St[2].add(Ft):(a.add(Ft),l.push(V=>{Ft.position.y=St[1]+.02+o.sink(V)}))}),l.push(St=>{let Ft=o.sink(St);Mt(le(Rt,ut+.07-Ft,0),le(Rt,P,0)),yt(Math.PI,Math.PI/2),ct(le(S[0],P+f,0),le(At[0],P+f,0)),Lt(Math.PI/2,0),ft(le(ot,P,0),le(ot,.17+2.35+.07+Ft,0))}),[-.75,.75].forEach(St=>{m(ot+St,.17+2.35+.55,-.93,.03),p(.12,.05,.2,r.post,ot+St,.17+2.35-.05,-.86)})}ht(q,.17,T.go5,1);let U=q+o.cyc.W+.2,L=x(U+.2,1,0,4.2);m(U+.2,1.35,-1,.05),m(U+.2,1.35,1,.05),p(.07,.07,2.1,r.post,U+.2,1.35,0),m(U+.2,1.35,0,.015,1);let Z=p(.04,.3,1.85,r.steel,U-.02,.2,0);l.push(I=>{L(I-T.hit5),Z.position.x=U-.02+(I>T.hit5?.05*Math.exp(-(I-T.hit5)*4):0)});{let I=le(-.95,.31,0).normalize(),W=le(-.31,-.95,0),A=.15,wt=le(.21,-.105,-.145).multiplyScalar(A);W.addScaledVector(I,-W.dot(I)).normalize();let mt=I.clone().cross(W),Rt=mt.multiplyScalar(wt.x).addScaledVector(I,wt.y).addScaledVector(W,wt.z),et=o.dom[0];d.hand=Tt=>{let ut=Tt+Ji;if(ut<.15||Tt>1.5)return[null];let Pt=1-Zi(.15,1.35,ut),P=.03*(1-Zi(-.22,0,Tt)),S=Tt>0?Math.min(.5,k(Tt)(0)):0,ot=Zi(.1,1.1,Tt);return[le(et.x-et.d-.001-P+.036*Math.sin(S)-.55*(Pt+ot),.037+.22*(Pt+ot),0).sub(Rt),"pt",I,W,A]}}d.keys=[[-Ji,.12,.2,1.15,9,8],[-.3,.12,.14,.8,9,8],[.25,.16,.15,.85,9,8],[1,.6,.35,2,11,6],[2,1.4,.7,3.6,12,4],[T.last,2.6,1.4,6.4,11,2],[T.last+.8,z-.9,2,8,11,0],[T.floor,z-.45,2.35,6.4,12,2],[T.top+.05,z-.1,2.55,6,12,2],[T.race+.45,z+1,2.2,7,11,-3],[T.race+B.log[0].loop+.5,z+B.xl+.3,1.4,7.4,10,-8],[T.race+B.log[3].off.t+.3,z+B.xl+.7,1.4,7.2,10,-8],[T.race+B.log[0].bell,z+B.x3+1.6,1.7,7.8,11,-4],[T.sink-.35,q+.05,2.2,8,12,-3],[T.go5+.15,q+.3,2.2,8,12,-3],[T.hit5,q+1.9,.95,6,12,0],[o.end,q+2.1,.9,5.6,12,4]],d.all=[q/2+1.1,2,22,14,-2],d.cap=[[-9,"\u9AD8\u3055 5 cm \u306E\u677F\u3092\u3001\u3061\u3087\u3093\u3068\u62BC\u3059"],[.15,"\u30C9\u30DF\u30CE\u304C\u3001\u3060\u3093\u3060\u3093\u5927\u304D\u304F\u306A\u308B"],[T.last+.05,"\u6700\u5F8C\u306E\u677F\u304C\u3001\u56DB\u3064\u3092\u5F15\u304D\u4E0A\u3052\u308B\uFF01"],[T.floor,"\u677F\u306F\u5E8A\u306B\u7740\u3044\u305F\u3002\u53F0\u306F\u3001\u307E\u3060\u4E0A\u304C\u3063\u3066\u3044\u304F"],[T.top-.27,"\u53F0\u306E\u3046\u3067\u304C\u30AA\u30EC\u30F3\u30B8\u306E\u68D2\u306B\u5F53\u305F\u308A\u3001\u4ED5\u5207\u308A\u304C\u306F\u306D\u4E0A\u304C\u308B"],[T.race+.35,"\u4ED5\u5207\u308A\u304C\u958B\u3044\u305F\u306E\u3067\u3001\u56DB\u3064\u304C\u5742\u3092\u4E0B\u308B"],[T.race+B.log[0].loop,"\u5B99\u8FD4\u308A"],[T.race+B.log[3].off.t-.05,"\u8F2A\u3060\u3051\u304C\u3001\u30EC\u30FC\u30EB\u3092\u96E2\u308C\u305F\uFF01"],[T.race+B.log[1].bell-.1,"\u4E09\u3064\u304C\u4E18\u3092\u8D8A\u3048\u305F"],[T.sink-.05,"\u4E09\u3064\u306E\u91CD\u3055\u3067\u53D7\u3051\u76BF\u304C\u6C88\u307F\u3001\u3072\u3082\u304C\u4ED5\u5207\u308A\u3092\u5F15\u304D\u4E0A\u3052\u308B"],[T.go5+.12,"\u652F\u3048\u304C\u306A\u304F\u306A\u308A\u3001\u4E94\u3064\u306E\u7403\u304C\u5742\u3092\u4E0B\u308B"],[T.hit5-.03,"\u4E94\u3064\u540C\u6642\u306B\u300C\u30AB\u30FC\u30F3\u300D\uFF01"]]}},rt={};function _t(T){if(rt[T])({scene:a,S:o,upd:l,sun:c,hd:h,D:d}=rt[T]);else{let B=at(T);rt[T]={scene:a,S:o,upd:l,sun:c,hd:h,D:d,o:B}}return rt[T].o}function at(T){a=new ni,a.background=new ne(Ze.bg),a.fog=new Fi(Ze.bg,40,95),l=[],d={},a.add(new li("#ffffff","#c9c5bb",1.7)),c=new ci("#fff6e8",2.4),c.castShadow=!0,c.shadow.mapSize.set(2048,2048),c.shadow.bias=-5e-4,c.shadow.normalBias=.02,a.add(c,c.target);let B=new Bt(new vn(300,200),n(Ze.floor,.95));B.rotation.x=-Math.PI/2,B.receiveShadow=!0,a.add(B),lt[T](),h=D();let G=d.keys,z=.05,nt=[];for(let Y=G[0][0];Y<=o.end+.001;Y+=z){let pt=0;for(;pt<G.length-2&&Y>G[pt+1][0];)pt++;let O=G[pt],H=G[pt+1],Q=Ln((Y-O[0])/Math.max(.05,H[0]-O[0]),0,1);nt.push([1,2,3,4,5].map(q=>O[q]+(H[q]-O[q])*Q))}let tt=9;return d.path=nt.map((Y,pt)=>{let O=[0,0,0,0,0],H=0;for(let Q=-27;Q<=27;Q++){let q=Math.exp(-Q*Q/2/tt/tt),j=nt[Ln(pt+Q,0,nt.length-1)];H+=q,j.forEach((U,L)=>O[L]+=U*q)}return O.map(Q=>Q/H)}),d.dt=z,{t0:-Ji,t1:o.end,S:o,cap:d.cap}}let dt=0,xt=0,Ct=1,C=1,N="follow";function J(T,B){l.forEach(Z=>Z(T)),h&&h(...d.hand(T));let G=d.path,z=Ln((T+Ji)/d.dt,0,G.length-1),nt=Math.floor(z),tt=Math.min(G.length-1,nt+1),Y=B||(N==="all"?d.all:G[nt].map((Z,I)=>Z+(G[tt][I]-Z)*(z-nt))),pt=Ct/C,O=Y[2],H=O/2/Math.tan(s.fov*Math.PI/360)/Math.min(pt,2.1)*(N==="all"?1:1.02),Q=(Y[4]+dt)*Math.PI/180,q=Ln(Y[3]+xt,1,85)*Math.PI/180,j=le(Y[0],Y[1],0);s.position.set(j.x+H*Math.sin(Q)*Math.cos(q),j.y+H*Math.sin(q),H*Math.cos(Q)*Math.cos(q)),s.lookAt(j);let U=Math.max(4,O*.75);c.target.position.copy(j),c.position.set(j.x-6,j.y+13,9);let L=c.shadow.camera;L.left=-U,L.right=U,L.top=U,L.bottom=-U,L.near=1,L.far=45,L.updateProjectionMatrix(),e.render(a,s)}return{peek:()=>({scene:a,cam:s,D:d,S:o,upd:l}),build:_t,set(T,B){dt=T,xt=B},draw:J,canvas:i,size(T,B,G){Ct=T,C=B,e.setPixelRatio(G),e.setSize(T,B,!1),s.aspect=T/B,s.updateProjectionMatrix()},turn(T,B){dt=Ln(dt+T,-170,170),xt=Ln(xt+B,-12,70)},look(T){N=T,dt=xt=0},get view(){return N}}}var sh={};vl(sh,{CA:()=>yn,PH:()=>rn,cart:()=>Od,create:()=>$x});var Xt=(i,t,e)=>new $(i,t,e),sn=(i,t,e)=>Math.max(t,Math.min(e,i)),Je=9.8,Ie={bg:"#eef2f5",t1:"#d8cfbf",t2:"#cabfac",joint:"#b3a792",wall:"#eef2f5",base:"#a9b1b9",A:"#e4573d",B:"#3f7fb5",wood:"#c79a62",wood2:"#a8713a",steel:"#7d8893",pin:"#4d5762",sp:"#2f8f6b",v:"#1663b5",cm:"#111418",ink:"#14171c",plate:"#d9d2c4"},rn={1(){return{m:[1,1],T:1.7,r:.36,tC:.64,DT:.22,st(l){let c,h,d,u;if(l<.64)c=3+2*l,h=5,d=2,u=0;else{let p=4.64+1*(l-.64),m;if(l<.64+.22){let _=l-.64,f=_/.22;m=2*.36-2*_+2*_*_/.22,d=2*(1-f),u=2*f}else m=2*.36+2*(l-.64-.22),d=0,u=2;c=p-m/2,h=p+m/2}return{x:[c,h],v:[d,u],U:null}}}},2(){let o=.6750000000000002,l=2/2;return{m:[1,1],w:.84,pad:.08,T:1.75,tC:o,DT:.07,vf:l,st(c){if(c<o)return{x:[2.35+2*c,4.7],v:[2,0]};let h=Math.min(c-o,.07),d=h/.07,u=c-o-h;return{x:[2.35+2*o+2*h-l*h*d/2+l*u,4.7+l*h*d/2+l*u],v:[2-l*d,l*d]}}}},3(){let r=-.3*Je,a=.3*1*Je/3,o=a*.1,l=(3-o)/(.3*Je+a),c=(1*3+3*o)/4,h=.55,d=1.1,u=d+3*l+.5*r*l*l,p=h+o*l+.5*a*l*l;return{m:[1,3],T:1.25,t1:l,tp:.1,f:.3*1*Je,st(m){let _,f,g,v;if(m<-.1)_=d-3*.1/2,f=h-o*.1/2,g=v=0;else if(m<0){let y=m+.1;g=3/.1*y,_=d-3*.1/2+g*y/2,v=a*y,f=h-o*.1/2+v*y/2}else if(m<l)_=d+3*m+.5*r*m*m,g=3+r*m,v=o+a*m,f=h+o*m+.5*a*m*m;else{let y=m-l;_=u+c*y,g=v=c,f=p+c*y}return{x:[_,f],v:[g,v],slip:m>-.1&&m<l}}}},4(){let l=.7799999999999998,c=Math.sqrt(50/.5),h=1/c,d=Math.PI/c,u=1.5,p=(2.4+2*l+4.6+1*l)/2;return{m:[1,1],T:1.75,k:50,w:.62,L0:.8,t1:l,tH:d,st(m){let _,f,g,v,y=0;if(m<l)_=2.4+2*m,f=4.6+1*m,g=2,v=1;else{let M=p+u*(m-l),R;if(m<l+d){let b=m-l;y=h*Math.sin(c*b),R=1.42-y;let x=h*c*Math.cos(c*b);g=u+x/2,v=u-x/2}else R=1.42+1*(m-l-d),g=1,v=2;_=M-R/2,f=M+R/2}return{x:[_,f],v:[g,v],u:y}}}},5(){let r=Math.PI/.3,a=4/r,o=.4+a,l=3.6,c=r*r*3*1/4;return{m:[3,1],T:.95,k:c,st(h){let d,u,p,m;if(h<=0)d=o-a,u=p=0,m=a;else if(h<.15){d=o-a*Math.cos(r*h),m=a*Math.cos(r*h);let _=a*r*Math.sin(r*h);u=-_*1/4,p=_*3/4}else d=o+4*(h-.15),u=-1,p=3,m=0;return{x:[l-d*1/4,l+d*3/4],v:[u,p],u:m,fly:h>=.15}}}},6(){let s=[.44721,-.89443],r=[4.3435,2.513],a=[4.7012,1.7975],o=[1.8,-.9],l=[1,.6],c=(o[0]-l[0])*s[0]+(o[1]-l[1])*s[1],h=o.map((p,m)=>p-2*2/3*c*s[m]),d=l.map((p,m)=>p+2*1/3*c*s[m]),u=(p,m,_,f)=>{if(f<.8)return[p.map((v,y)=>v-m[y]*(.8-f)),m];if(f<.8+.12){let v=f-.8;return[p.map((y,M)=>y+m[M]*v+(_[M]-m[M])*v*v/(2*.12)),m.map((y,M)=>y+(_[M]-y)*v/.12)]}let g=f-.8-.12;return[p.map((v,y)=>v+(m[y]+_[y])*.12/2+_[y]*g),_]};return{m:[1,2],r:[.34,.46],T:1.65,t1:.8,DT:.12,st(p){let m=u(r,o,h,p),_=u(a,l,d,p);return{p:[m[0],_[0]],w:[m[1],_[1]]}}}},7(){let e=Math.PI/6,n=1.4,s=.34,r=Je*Math.sin(e)*4/(3+1*Math.sin(e)**2),a=-1*r*Math.cos(e)/4,o=Math.sqrt(2*(n/Math.sin(e)-s)/r);return{m:[1,3],th:e,h:n,bs:s,base:n/Math.tan(e),T:o,st(l){l=Math.max(0,l);let c=2.6+.5*a*l*l,h=.5*r*l*l+s/2,d=r*l;return{X:c,VX:a*l,s:h,b:[c+h*Math.cos(e),n-h*Math.sin(e)],vb:[a*l+d*Math.cos(e),-d*Math.sin(e)]}}}},8(){let n=Math.PI/6,s=1.3,r=.2,a=s-r,o=.95,l=2.5,c=a*n,h=a*(1-Math.cos(n)),d=2*1/3,u=2*5.2/3,p=d*5.2*5.2/(2*2*Je),m=(R,b)=>Math.sqrt(Math.max(0,(d*5.2*5.2-2*2*Je*R)/(2*(1-2*b*b/3)))),_=400,f=[0];for(let R=0;R<_;R++){let b=n*(R+.5)/_;f.push(f[R]+c/_/m(a*(1-Math.cos(b)),Math.cos(b)))}let g=f[_],v=m(h,Math.cos(n)),y=Je*Math.sin(n)*3/(1+2*Math.sin(n)**2),M=g+v/y;return{m:[2,1],r,R:s,th:n,h:o,u,ym:p,tT:M,X0:l,T:2*M+.06,base:s*Math.sin(n)+(o-s*(1-Math.cos(n)))/Math.tan(n),st(R){let b=R>M,x=b?2*M-R:R,E,F,D,k;if(x<=0)E=5.2*x,F=0,D=5.2,k=0;else if(x<g){let ht=0,lt=_;for(;lt-ht>1;){let rt=ht+lt>>1;f[rt]<=x?ht=rt:lt=rt}k=n*(ht+(x-f[ht])/(f[ht+1]-f[ht]))/_,E=a*Math.sin(k),F=a*(1-Math.cos(k)),D=m(F,Math.cos(k))}else{let ht=x-g,lt=v*ht-y*ht*ht/2;k=n,E=a*Math.sin(n)+lt*Math.cos(n),F=h+lt*Math.sin(n),D=v-y*ht}b&&(D=-D);let it=(2*5.2-2*D*Math.cos(k))/3,X=l+2*(5.2*R-E)/3,K=x>0;return{X,VX:it,p:k,w:D,on:K,b:[X+E,F+r],vb:[it+D*Math.cos(k),D*Math.sin(k)],N:K?2*((x<g?D*D/a:0)+Je*Math.cos(k))/(1+2/1*Math.sin(k)**2):0}}}},9(){let s=.8333333333333334,r=s*3/9,a=s*3*3/(2*9),o=1*3/6,l=4.15,c=.42;return{m:[1,5],L:1.5,hB:.85,T:c+r+.7,t1:c,tP:r,D:a,st(h){if(h<c)return{x:[l-3*(c-h),l],v:[3,0],d:0};let d=Math.min(h-c,r),u=l+.5*9/5*d*d,p=l+3*d-.5*9/1*d*d,m=h-c-d;return{x:[p+o*m,u+o*m],v:m>0?[o,o]:[3-9/1*d,9/5*d],d:p-u}}}},14(){let n=Math.sqrt(40);return{m:[1,1],k:20,L0:1.3,r:.25,T:2*Math.PI/n,st(s){let r=1.3+.5*Math.cos(n*s),a=-.5*n*Math.sin(n*s);return{x:[3-r/2,3+r/2],v:[-a/2,a/2],u:r-1.3}}}},15(i=2,t=[.22,.3],e=3.3){let o=Math.sqrt(20),l=Math.PI/(2*o),c=.5*o,h=1*c/(1+i),d=Math.sqrt(20*(1/1+1/i)),u=c/d,p=3.85,m=(1*(p-1.3)+i*p)/(1+i);return{m:[1,i],k:20,L0:1.3,r:t,tH:l,T:l+e,st(_){if(_=Math.max(0,_),_<l)return{x:[p-1.3-.5*Math.cos(o*_),p],v:[.5*o*Math.sin(o*_),0],u:.5*Math.cos(o*_),hold:!0};let f=_-l,g=1.3-u*Math.sin(d*f),v=-u*d*Math.cos(d*f),y=m+h*f;return{x:[y-g*i/(1+i),y+g*1/(1+i)],v:[h-v*i/(1+i),h+v*1/(1+i)],u:g-1.3,hold:!1}}}},16(){return rn[15](1,[.25,.25],2.25)}},yn=(()=>{let i=Math.PI/6,t=.25,e=.2,n=.45,s=.55,r=.5,a=n+e/Math.tan(i),o=a+s,l=o+r,c=e/Math.sin(i),h=s,d=h+c,u=d+n,p=u+Math.PI*t;return{TH:i,R:t,H:e,LQ:n,PX:a,XN:o,XW:l,b1:h,b2:d,b3:u,SE:p,rb:.05,trk:f=>{if(f<h)return{x:o-f,y:e,tx:-1,ty:0,nx:0,ny:1};if(f<d){let v=f-h;return{x:a-v*Math.cos(i),y:e-v*Math.sin(i),tx:-Math.cos(i),ty:-Math.sin(i),nx:-Math.sin(i),ny:Math.cos(i)}}if(f<u)return{x:n-(f-d),y:0,tx:-1,ty:0,nx:0,ny:1};let g=(f-u)/t;return{x:-t*Math.sin(g),y:t*(1-Math.cos(g)),tx:-Math.cos(g),ty:Math.sin(g),nx:Math.sin(g),ny:Math.cos(g),phi:g}}}})();function Od(i){let{R:t,H:e,XN:n,SE:s,b3:r,trk:a,PX:o}=yn,l=i.m,c=i.M,h=i.k,d=i.l,u=!!i.free,p=u?l/(c+l):0,m=u?l*c/(c+l):l,_=Math.sqrt(h/m),f=5e-4,g=[],v={rel:Math.PI/2/_,Nmin:1e9},y=0,M=0,R=(at,dt,xt,Ct,C,N,J,T,B)=>g.push({x:at,y:dt,vx:xt,vy:Ct,XB:M,vB:C,c:N,nx:J,ny:T,N:B||0}),b=at=>[M+at.x+yn.rb*at.nx,at.y+yn.rb*at.ny];for(;y<v.rel;){let at=d*Math.cos(_*y),dt=-d*_*Math.sin(_*y);M=p*(d-at),R(M+n+at,e+yn.rb,-p*dt+dt,0,-p*dt,at,0,1),y+=f}let x=d*_,E=.5*x*x*(1-p)+Je*e,F=p*d,D=x*(y-v.rel),k=0;v.w0=x;let it=at=>{let dt=a(at);return 2*(E-Je*dt.y)/(1-p*dt.tx*dt.tx)};for(;D<s&&k++<6e4;){let at=a(D),dt=it(D);if(dt<=1e-9){v.back=!0;break}let xt=Math.sqrt(dt);M=F+p*(n-at.x);let Ct=-p*at.tx*xt,C=b(at),N=l*((at.phi!==void 0?dt/t:0)+Je*at.ny)/(1+(u?l/c:0)*at.nx**2);if(at.phi!==void 0){let T=l*(dt/t+Je*Math.cos(at.phi))/(1+(u?l/c:0)*Math.sin(at.phi)**2);if(v.Nmin=Math.min(v.Nmin,T),!v.T&&at.phi>=Math.PI/2&&(v.T=y,v.vBT=Ct),T<0){v.off=y;break}}R(C[0],C[1],Ct+at.tx*xt,at.ty*xt,Ct,0,at.nx,at.ny,N);let J=D+xt*f/2;D+=Math.sqrt(Math.max(0,it(Math.min(J,s))))*f,y+=f}v.U=y;let X=g[g.length-1],{x:K,y:ht,vx:lt,vy:rt,vB:_t}=X;for(v.vU=Math.hypot(lt,rt),k=0;k<4e3;k++){K+=lt*f,ht+=rt*f-.5*Je*f*f,rt-=Je*f,M+=_t*f,y+=f;let at=K-M,dt=at>o?e:at>yn.LQ?(at-yn.LQ)*Math.tan(yn.TH):0;if(ht<dt+yn.rb*(at>yn.LQ&&at<o?1/Math.cos(yn.TH):1))break;let xt=Math.hypot(lt-_t,rt);R(K,ht,lt,rt,_t,0,-rt/xt,(lt-_t)/xt)}return v.end=y,{m:[l,c],o:i,rec:g,dt:f,ev:v,om:_,T:(g.length-1)*f,at(at){let dt=sn(at/f,0,g.length-1),xt=Math.floor(dt),Ct=g[xt],C=g[Math.min(g.length-1,xt+1)],N=dt-xt,J={};for(let T in Ct)J[T]=Ct[T]+(C[T]-Ct[T])*N;return J}}}function $x(i){let t=new wi({canvas:i,antialias:!0,powerPreference:"high-performance"});t.shadowMap.enabled=!0,t.shadowMap.type=Si;let e=(C,N,J)=>new Ge({color:C,roughness:N??.55,metalness:J||0}),n=new Fe(24,16/9,.1,200),s={A:e(Ie.A,.32),B:e(Ie.B,.32),wood:e(Ie.wood,.65),wood2:e(Ie.wood2,.65),steel:e(Ie.steel,.35,.45),pin:e(Ie.pin,.45,.4),bolt:e("#e2a91c",.35,.4),sp:e(Ie.sp,.4,.2),plate:e(Ie.plate,.6),white:e("#ffffff",.4),brass:e("#c08a2c",.28,.65),v:new xn({color:Ie.v}),cm:new xn({color:Ie.cm}),cmw:new xn({color:"#ffffff"}),ghost:new Ge({color:Ie.B,roughness:.4,transparent:!0,opacity:.42,depthWrite:!1}),skin:e("#e2a583",.55),nail:e("#f0c4b0",.35),cuff:e("#f6f7f8",.8),slv:e("#2f4a6d",.8)};Object.values(s).forEach(C=>{C.shadowSide=dn});let r,a,o={v:!0,f:!1,c:!1},l={A:"#c0392b",B:"#1663b5",K:Ie.cm},c={A:"#e0115f",B:"#8e2fd0",P:"#e6007e"},h={},d=(C,N)=>h[C+N]||(h[C+N]=new xn(N?{color:C,depthTest:!1,transparent:!0}:{color:C})),u={},p=(C,N)=>{let J=C+N;if(!u[J]){let B=document.createElement("canvas"),G=128;B.width=B.height=G;let z=B.getContext("2d"),nt=new Vn(B);nt.colorSpace=Ne;let tt=()=>{let Y='KaTeX_Math,KaTeX_Main,"Times New Roman",serif',[pt,O]=C.split("_");z.clearRect(0,0,G,G),z.textBaseline="alphabetic",z.lineJoin="round",z.font="italic 84px "+Y;let H=z.measureText(pt).width;z.font='52px KaTeX_Main,"Times New Roman",serif';let Q=O?z.measureText(O).width:0,q=(G-H-Q)/2;[[pt,"italic 84px "+Y,0],[O,'52px KaTeX_Main,"Times New Roman",serif',16]].forEach(j=>{j[0]&&(z.font=j[1],z.strokeStyle="rgba(255,255,255,.8)",z.lineWidth=11,z.strokeText(j[0],q,86+j[2]),z.strokeStyle=N,z.lineWidth=4.5,z.strokeText(j[0],q,86+j[2]),z.fillStyle=N,z.fillText(j[0],q,86+j[2]),q+=H)}),nt.needsUpdate=!0};tt(),document.fonts&&document.fonts.load&&Promise.all([document.fonts.load("italic 84px KaTeX_Math","vF"),document.fonts.load("52px KaTeX_Main","1")]).then(tt,()=>{}),u[J]=new Ms({map:nt,depthTest:!1,transparent:!0})}let T=new lr(u[J]);return T.renderOrder=9,r.add(T),T},m=(C,N,J)=>{let T=new Bt(C,N);return T.castShadow=T.receiveShadow=!0,J&&T.position.set(...J),r.add(T),T},_=(C,N,J,T,B,G,z)=>{let nt=Math.min(.03,C*.12,N*.12),tt=new hn,Y=C/2-nt,pt=N/2-nt;tt.absarc(Y,pt,nt,0,Math.PI/2),tt.absarc(-Y,pt,nt,Math.PI/2,Math.PI),tt.absarc(-Y,-pt,nt,Math.PI,Math.PI*1.5),tt.absarc(Y,-pt,nt,Math.PI*1.5,Math.PI*2);let O=new _n(tt,{depth:J-.02,bevelThickness:.01,bevelSize:.01,bevelOffset:-.01,bevelSegments:2,curveSegments:4});return O.translate(0,0,-(J-.02)/2),m(O,T,[B||0,G||0,z||0])},f=(C,N,J)=>m(new we(C,40,28),N,[0,C,J||0]),g=(C,N,J)=>{let T=C*18+24,B=new me,G=7,z=new Float32Array((T+1)*G*3),nt=[];for(let pt=0;pt<T;pt++)for(let O=0;O<G;O++){let H=pt*G+O,Q=pt*G+(O+1)%G;nt.push(H,Q,H+G,Q,Q+G,H+G)}B.setAttribute("position",new Me(z,3)),B.setIndex(nt);let tt=m(B,J||s.sp);tt.frustumCulled=!1;let Y=N*.12;return(pt,O,H,Q)=>{let q=O-pt,j=Math.min(.06,q*.12),U=L=>{let Z=sn((L-12)/(T-24),0,1),I=L<12?L/12*0:1,W=Math.min(1,Math.min(L,T-L)/12);return Xt(L<12?pt+j*L/12:L>T-12?O-j*(T-L)/12:pt+j+(q-2*j)*Z,H+N*W*Math.cos(Z*C*2*Math.PI),(Q||0)+N*W*Math.sin(Z*C*2*Math.PI))};for(let L=0;L<=T;L++){let Z=U(L),I=U(Math.min(T,L+1)).sub(U(Math.max(0,L-1))).normalize(),W=Xt(0,1,0).cross(I);W.lengthSq()<1e-6&&W.set(0,0,1),W.normalize();let A=I.clone().cross(W);for(let wt=0;wt<G;wt++){let mt=Math.cos(wt/G*6.2832)*Y,Rt=Math.sin(wt/G*6.2832)*Y,et=(L*G+wt)*3;z[et]=Z.x+W.x*mt+A.x*Rt,z[et+1]=Z.y+W.y*mt+A.y*Rt,z[et+2]=Z.z+W.z*mt+A.z*Rt}}B.attributes.position.needsUpdate=!0,B.computeVertexNormals()}},v=(C,N,J)=>{let T=new xe,B=d(N,J),G=new Bt(new fe(C,C,1,14),B),z=new Bt(new mr(C*3,C*7,20),B),nt=new fe(C*.42,C*.42,C*6.4,10).rotateZ(Math.PI/2),tt=new Bt(nt,B),Y=new Bt(nt,B);return T.add(G,z,tt,Y),J&&[G,z,tt,Y].forEach(pt=>{pt.renderOrder=7}),r.add(T),{o:T,set(pt,O,H,Q){let q=Math.min(C*7,H*(Q===2?.46:.6)),j=Math.max(.22,q/(C*7));T.position.copy(pt),T.quaternion.setFromUnitVectors(Xt(0,1,0),O),G.scale.set(j,H-q*.8,j),G.position.y=(H-q*.8)/2,z.scale.set(j,q/(C*7),j),z.position.y=H-q/2,tt.visible=!!Q&&H>C*6.2,Y.visible=tt.visible&&Q===2;let U=Q===2?Math.min(C*1.3,(H-q)*.3):0;tt.position.y=(H-q)/2-U,Y.position.y=(H-q)/2+U}}},y=(C,N,J,T)=>{N=N||.032;let B=v(N,l[J||"A"],J==="K"),G=T?p(T,l[J||"A"]):null,z={L:0},nt=(tt,Y,pt)=>{let O=Y.length()*C;if(z.L=(J==="K"?o.c:o.v)&&O>N*1.6?O:0,B.o.visible=z.L>0,G&&(G.visible=z.L>N*4.4),!z.L)return;let H=Y.clone().normalize(),Q=tt.clone();if(pt&&Q.addScaledVector(H,-O/2),z.a=[Q,H,O],B.set(Q,H,O),G){let q=N*13;G.scale.set(q,q,1),G.position.copy(Q).addScaledVector(H,O+q*.36)}};return nt.r=z,nt.tick=()=>B.set(...z.a,2),nt},M=(C,N)=>{let J=C.r.L,T=N.r.L;J>0&&T>0&&Math.abs(J-T)<=.045*Math.max(J,T)&&(C.tick(),N.tick())},R=(C,N,J,T)=>{N=N||.034;let B=v(N,c.A,!0),G=v(N,c.B,!0),z=p(C,c.A),nt=p(C,c.B),tt=new Bt(new we(N*1.9,16,12),d(c.P,!0));return tt.renderOrder=8,r.add(tt),(Y,pt,O,H)=>{let Q=o.f&&!!Y&&H>N*4;if(B.o.visible=G.o.visible=z.visible=nt.visible=Q,tt.visible=Q&&J!==0,!Q)return;let q=O.clone().negate(),j=N*11.5;B.set(Y,O,H,!0),G.set(pt,q,H,!0),[[z,Y,O],[nt,pt,q]].forEach(U=>{U[0].scale.set(j,j,1),U[0].position.copy(U[1]).addScaledVector(U[2],T?H*.45:H+j*.36),T&&(U[0].position.y+=T)}),tt.position.copy(Y)}},b=(C,N,J,T)=>{N=N||.1;let B=new xe;for(let nt=0;nt<4;nt++){let tt=new Bt(new Ts(N,16,nt*Math.PI/2,Math.PI/2),nt%2?s.cmw:s.cm);B.add(tt)}let G=new Bt(new Rs(N*.94,N*1.12,40),s.cm);B.add(G),B.rotation.x=-Math.PI/2,B.position.set(0,.012,C),r.add(B);let z=y(J||.34,T||0,"K","v_G");return(nt,tt)=>{B.visible=o.c,B.position.x=nt;let Y=Math.abs(tt||0);z(Xt(nt+Math.sign(tt||0)*N*1.12,.05*N/.1,C),Xt(Y<.02?0:tt,0,0))}},x=(C,N,J,T)=>{r=new ni,r.background=new ne(Ie.bg),r.add(new li("#ffffff","#dcdad4",1.75));let B=new ci("#fffaf2",1.75);B.castShadow=!0,B.shadow.mapSize.set(1024,1024),B.shadow.bias=-6e-4,B.shadow.normalBias=.015*J,B.position.set(C-3*J,8*J,4.5*J),B.target.position.set(C,0,0);let G=B.shadow.camera;G.left=-N*.75,G.right=N*.75,G.top=N*.6,G.bottom=-N*.6,G.near=.5,G.far=20*J,r.add(B,B.target),D(C,J,T),a=[]},E=null,F=()=>{if(E)return E;let C=document.createElement("canvas"),N=256;C.width=C.height=N;let J=C.getContext("2d");return[[0,0,Ie.t1],[1,0,Ie.t2],[0,1,Ie.t2],[1,1,Ie.t1]].forEach(T=>{J.fillStyle=T[2],J.fillRect(T[0]*N/2,T[1]*N/2,N/2,N/2)}),J.strokeStyle=Ie.joint,J.lineWidth=3,[0,N/2,N].forEach(T=>{J.beginPath(),J.moveTo(T,0),J.lineTo(T,N),J.moveTo(0,T),J.lineTo(N,T),J.stroke()}),E=new Vn(C),E.wrapS=E.wrapT=gs,E.colorSpace=Ne,E.anisotropy=8,E},D=(C,N,J)=>{let T=N<.5?.25:.5,B=60*T,G=(J?-14:-3.2)*T,z=14*T,nt=z-G,tt=Math.round(C)-B/2,Y=F().clone();Y.needsUpdate=!0,Y.repeat.set(B/(2*T),nt/(2*T));let pt=new Bt(new vn(B,nt),new Ge({map:Y,roughness:.9}));if(pt.rotation.x=-Math.PI/2,pt.position.set(tt+B/2,0,(G+z)/2),pt.receiveShadow=!0,r.add(pt),J)return;let O=new Bt(new vn(B,20*T),new xn({color:Ie.wall}));O.position.set(tt+B/2,10*T,G),r.add(O);let H=new Bt(new pe(B,.24*T,.06*T),e(Ie.base,.7));H.position.set(tt+B/2,.12*T,G+.03*T),H.receiveShadow=!0,r.add(H)},k=(C,N)=>(C[0]*N[0]+C[1]*N[1])/(C[0]+C[1]),it=C=>{if(typeof HANDSHAPE>"u")return null;let N=HANDSHAPE,J=O=>{let H=atob(O),Q=new Uint8Array(H.length);for(let q=0;q<H.length;q++)Q[q]=H.charCodeAt(q);return Q.buffer},T=O=>Float32Array.from(O,H=>H/1e4),B=T(new Int16Array(J(N.v))),G=T(new Int16Array(J(N.d))),z=new me;z.setAttribute("position",new Me(B.slice(),3)),z.setIndex(new Me(new Uint16Array(J(N.f)),1));let nt=new xe,tt=new Bt(z,s.skin);tt.castShadow=!1,tt.frustumCulled=!1,nt.add(tt);let Y=N.nails[0].map(O=>{let H=new Bt(new we(1,14,10),s.nail);return H.scale.set(O[9]*.62,O[9]*.95,O[9]*.22),nt.add(H),H});[[1.56,1.7,.252,.265,s.cuff,0],[1.66,9,.305,.74,s.slv,-.05]].forEach(O=>{let H=new Bt(new fe(O[3],O[2],O[1]-O[0],36),O[4]);H.position.set(O[5]/2,(O[0]+O[1])/2,.03),H.castShadow=!1,nt.add(H)}),r.add(nt);let pt=-1;if(C){let O=new me,H=N.pt.nails.reduce((j,U)=>U[1]<j[1]?U:j),Q=Xt(H[3],H[4],H[5]).normalize(),q=Xt(H[6],H[7],H[8]);O.setAttribute("position",new Me(T(new Int16Array(J(N.pt.v))),3)),O.setIndex(new Me(new Uint16Array(J(N.pt.f)),1)),O.computeVertexNormals(),tt.geometry=O,Y.forEach((j,U)=>{j.visible=U===0}),q.addScaledVector(Q,-q.dot(Q)).normalize(),Y[0].scale.set(H[9]*.62,H[9]*.95,H[9]*.22),Y[0].position.set(H[0],H[1],H[2]),Y[0].quaternion.setFromRotationMatrix(new ee().makeBasis(q.clone().cross(Q),q,Q))}return(O,H,Q,q,j)=>{if(nt.visible=!!O,!O||(Q=Q.clone().normalize(),q=q.clone().addScaledVector(Q,-q.dot(Q)).normalize(),nt.quaternion.setFromRotationMatrix(new ee().makeBasis(Q.clone().cross(q),Q,q)),nt.position.copy(O),nt.scale.setScalar(j),C||Math.abs(H-pt)<.001))return;pt=H;let U=z.attributes.position;for(let L=0;L<B.length;L++)U.array[L]=B[L]+G[L]*H;U.needsUpdate=!0,z.computeVertexNormals(),Y.forEach((L,Z)=>{let I=N.nails[0][Z],W=N.nails[1][Z],A=Rt=>Xt(I[Rt]+(W[Rt]-I[Rt])*H,I[Rt+1]+(W[Rt+1]-I[Rt+1])*H,I[Rt+2]+(W[Rt+2]-I[Rt+2])*H),wt=A(3).normalize(),mt=A(6);mt.addScaledVector(wt,-mt.dot(wt)).normalize(),L.position.copy(A(0)),L.quaternion.setFromRotationMatrix(new ee().makeBasis(mt.clone().cross(wt),mt,wt))})}},X=Xt(1,0,0),K=C=>Xt(C,0,0),ht={1(){let C=rn[1]();x(5,6,1);let N=f(C.r,s.A),J=f(C.r,s.B),T=y(.42,0,"A","v"),B=y(.42,0,"B","v"),G=R("F"),z=b(.8,0,.42);return a=nt=>{let tt=C.st(Math.max(0,nt));N.position.x=tt.x[0],J.position.x=tt.x[1],T(Xt(tt.x[0],1.08,0),K(tt.v[0]),1),B(Xt(tt.x[1],1.08,0),K(tt.v[1]),1);let Y=nt>C.tC&&nt<C.tC+C.DT?Xt((tt.x[0]+tt.x[1])/2,C.r,0):null;G(Y,Y,X.clone().negate(),.68),z(k(C.m,tt.x),k(C.m,tt.v))},{P:C,cam:[4.85,.5,5.6,15,-10],a:-.12,b:C.T,rate:.4,hold:.5}},2(){let C=rn[2](),N=C.w/2,J=.12;x(4.6,6,1);let T=e("#17191d",.95),B=(O,H)=>{let Q=_(C.w,.34,.62,O,0,.34,0),q=_(C.pad,.26,.52,T,0,.34,0),j=[];[-.25,.25].forEach(L=>[-.29,.29].forEach(Z=>{let I=new xe,W=m(new fe(J,J,.07,28).rotateX(Math.PI/2),s.pin),A=m(new fe(.045,.045,.075,16).rotateX(Math.PI/2),s.white),wt=m(new pe(.17,.022,.074),s.steel);I.add(W,A,wt),I.position.set(L,J,Z),r.add(I),j.push([I,L])}));let U=[];for(let L=0;L<5;L++)for(let Z=0;Z<8;Z++){let I=m(new we(.024,8,6),T);U.push([I,.245+L*.047,-.22+Z*.063])}return L=>{Q.position.x=L,q.position.x=L+H*(N+C.pad/2),U.forEach(Z=>Z[0].position.set(L+H*(N+C.pad),Z[1],Z[2])),j.forEach(Z=>{Z[0].position.x=L+Z[1],Z[0].rotation.z=-L/J})}},G=B(s.A,1),z=B(s.B,-1),nt=y(.46,0,"A","v"),tt=y(.46,0,"B","V"),Y=R("F"),pt=b(.8,0,.46);return a=O=>{let H=C.st(O);G(H.x[0]),z(H.x[1]),nt(Xt(H.x[0],.95,0),K(H.v[0]),1),tt(Xt(H.x[1],.95,0),K(H.v[1]),1),M(nt,tt);let Q=O>C.tC&&O<C.tC+C.DT?Xt((H.x[0]+H.x[1])/2,.34,0):null;Y(Q,Q,X.clone().negate(),.68),pt(k(C.m,H.x),k(C.m,H.v))},{P:C,cam:[4.05,.5,5.3,15,-12],a:-.06,b:C.T,rate:.36,hold:.5}},3(){let C=rn[3](),N=3.2,J=-.62;x(2.6,6,1);let T=_(N,.3,1.1,s.wood,0,.15,0),B=_(.55,.45,.55,s.A,0,.525,0),G=y(.5,0,"A","v"),z=y(.5,0,"B","V"),nt=R("f"),tt=b(1,0,.5),Y=it(1),pt=Xt(-.93,.37,0).normalize(),O=Xt(-.37,-.93,0),H=.62,Q=pt.clone().cross(O.normalize()),q=Q.multiplyScalar(.21*H).addScaledVector(pt,-.105*H).addScaledVector(O,-.145*H);return a=j=>{let U=C.st(j);B.position.x=U.x[0],T.position.x=U.x[1]+N/2,G(Xt(U.x[0],1,0),K(U.v[0]),1),z(Xt(U.x[1]+N*.82,.62,0),K(U.v[1]),1),M(G,z);let L=U.slip?Xt(U.x[0],.3,.3):null;if(nt(L,L,X.clone().negate(),.58),tt((C.m[0]*U.x[0]+C.m[1]*(U.x[1]+N/2))/4,k(C.m,U.v)),Y)if(j>.34)Y(null);else{let Z=C.st(-1).x[0]-.275,I=sn((j-J)/(-C.tp-J-.06),0,1),W=1-I*I*(3-2*I),A=Z-1*W,wt=.3*W;if(j>-C.tp&&(A=U.x[0]-.275),j>0){let mt=j/.34;A=C.st(0).x[0]-.275+C.st(0).v[0]*.05*(1-Math.exp(-j/.05))-2.4*mt*mt,wt=1.1*mt*mt}Y(Xt(A,.55+wt,0).sub(q),0,pt,O,H)}},{P:C,cam:[2.25,.5,5.3,17,-10],a:J-.05,b:C.T,rate:.3,hold:.5}},4(){let C=rn[4]();x(4.9,7,1);let N=_(C.w,.5,.6,s.A,0,.25,0),J=_(C.w,.5,.6,s.B,0,.25,0),T=g(7,.13),B=_(.035,.36,.36,s.pin,0,.27,0),G=y(.36,0,"A","v_1"),z=y(.36,0,"B","v_2"),nt=R("F",0,0),tt=b(.85,0,.36);return a=Y=>{let pt=C.st(Math.max(0,Y)),O=pt.x[0]+C.w/2,H=pt.u>0||Y>=C.t1&&Y<C.t1+C.tH?pt.x[1]-C.w/2:O+C.L0;N.position.x=pt.x[0],J.position.x=pt.x[1],B.position.x=H-.02,T(O,H-.03,.27),G(Xt(pt.x[0],.82,0),K(pt.v[0]),1),z(Xt(pt.x[1],.82,0),K(pt.v[1]),1),nt(pt.u>.004?Xt(O,.27,0):null,Xt(H,.27,0),X.clone().negate(),sn(C.k*pt.u*.09,.38,.6)),tt(k(C.m,pt.x),k(C.m,pt.v))},{P:C,cam:[4.75,.42,6.7,15,-10],a:-.1,b:C.T,rate:.42,hold:.45}},5(){let C=rn[5](),N=1.4,J=1,T=.66,B=1.05,G=.27,z=.3;x(4.4,7,1);let nt=new hn;[[-N/2,0],[N/2-B,0],[N/2-B,T],[N/2,T],[N/2,J],[-N/2,J]].forEach((U,L)=>L?nt.lineTo(...U):nt.moveTo(...U));let tt=new _n(nt,{depth:.9,bevelThickness:.012,bevelSize:.012,bevelOffset:-.012,bevelSegments:2});tt.translate(0,0,-.45);let Y=m(tt,s.B),pt=_(z*2,.52,.6,s.A,0,.26,0),O=g(4,.12),H=y(.34,0,"B","V"),Q=y(.34,0,"A","v"),q=R("F",0,0),j=b(.95);return a=U=>{let L=C.st(U),Z=L.x[0]+N/2-B;Y.position.x=L.x[0],pt.position.x=L.x[1],O(Z+.01,Math.min(L.x[1]-z,Z+(C.nat||(C.nat=(()=>{let I=C.st(.15);return I.x[1]-z-(I.x[0]+N/2-B)})()))),G),H(Xt(L.x[0]-.3,J+.3,0),K(L.v[0]),1),Q(Xt(L.x[1]+.25,J+.3,0),K(L.v[1]),1),j(k(C.m,L.x),k(C.m,L.v)),q(L.u>.002?Xt(L.x[1]-z,G,.1):null,Xt(Z,G,.1),X,sn(C.k*L.u*.03,.4,.85))},{P:C,cam:[4.4,.56,6.2,15,14],a:-.16,b:C.T,rate:.26,hold:.45}},6(){let C=rn[6]();x(4.7,6,1,1);let N=f(C.r[0],s.A),J=f(C.r[1],s.B),T=y(.45,0,"A","v"),B=y(.45,0,"B","V"),G=R("F"),z=2.1,nt=H=>new xn({color:H,depthTest:!1,transparent:!0}),tt=nt(Ie.cm),Y=nt("#ffffff"),pt=new xe,O=y(.45,.032,"K","v_G");for(let H=0;H<4;H++)pt.add(new Bt(new Ts(.1,16,H*Math.PI/2,Math.PI/2),H%2?Y:tt));return pt.add(new Bt(new Rs(.094,.115,40),tt)),pt.rotation.x=-Math.PI/2,r.add(pt),pt.children.forEach(H=>{H.renderOrder=6}),a=H=>{let Q=C.st(H),q=mt=>Xt(mt[0],0,z-mt[1]),j=mt=>Xt(mt[0],0,-mt[1]);N.position.copy(q(Q.p[0])).setY(C.r[0]),J.position.copy(q(Q.p[1])).setY(C.r[1]);let U=(mt,Rt,et,Tt)=>{let ut=Xt(-Rt.z,0,Rt.x).normalize();return ut.z*Tt<0&&ut.negate(),mt.clone().setY(et).addScaledVector(ut,et+.2)},L=j(Q.w[0]),Z=j(Q.w[1]);T(U(N.position,L,C.r[0],-1),L,1),B(U(J.position,Z,C.r[1],1),Z,1);let I=C.m[0]+C.m[1];pt.visible=o.c,pt.position.copy(N.position).multiplyScalar(C.m[0]/I).addScaledVector(J.position,C.m[1]/I),O(pt.position,L.clone().multiplyScalar(C.m[0]/I).addScaledVector(Z,C.m[1]/I));let W=H>C.t1&&H<C.t1+C.DT,A=J.position.clone().sub(N.position).normalize(),wt=N.position.clone().addScaledVector(A,C.r[0]);G(W?wt:null,wt,A.clone().negate(),.68)},{P:C,cam:[4.75,.1,5.4,58,0],a:-.2,b:C.T,rate:.38,hold:.4}},7(){let C=rn[7]();x(3.5,6,1);let N=new hn;N.moveTo(0,0),N.lineTo(C.base,0),N.lineTo(0,C.h),N.lineTo(0,0);let J=new _n(N,{depth:.95,bevelEnabled:!1});J.translate(0,0,-.475);let T=m(J,s.B),B=_(C.bs,C.bs,C.bs,s.A),G=y(.24,0,"A","v"),z=y(.24,0,"B","V"),nt=R("N"),tt=b(.95),Y=C.m[0]*Je*Math.cos(C.th)/(1+C.m[0]/C.m[1]*Math.sin(C.th)**2);return B.rotation.z=-C.th,a=pt=>{let O=C.st(pt),H=Math.sin(C.th),Q=Math.cos(C.th);T.position.x=O.X,B.position.set(O.b[0]+H*C.bs/2,O.b[1]+Q*C.bs/2,0),G(Xt(O.b[0]+H*(C.bs+.2)+.34*Q,O.b[1]+Q*(C.bs+.2)-.34*H,0),Xt(O.vb[0],O.vb[1],0)),z(Xt(O.X+.05,C.h+.55,0),K(O.VX),1);let q=Xt(O.b[0],O.b[1],C.bs/2);nt(q,q,Xt(H,Q,0),Y*.07),tt((C.m[0]*(O.b[0]+H*C.bs/2)+C.m[1]*(O.X+C.base/3))/4,0)},{P:C,cam:[3.5,.9,4.7,14,14],a:-.14,b:C.T,rate:.27,hold:.7}},8(){let C=rn[8](),N=28;x(5,8,1);let J=new hn;J.moveTo(0,0);for(let Q=1;Q<=N;Q++){let q=C.th*Q/N;J.lineTo(C.R*Math.sin(q),C.R*(1-Math.cos(q)))}J.lineTo(C.base,C.h),J.lineTo(C.base,0),J.lineTo(0,0);let T=new _n(J,{depth:.9,bevelEnabled:!1,curveSegments:4});T.translate(0,.002,-.45);let B=m(T,s.B),G=f(C.r,s.A),z=y(.19,.04,"A","v"),nt=y(.19,.04,"B","V"),tt=R("N",.04),Y=b(.85,.12,.19,.04),pt=J.getPoints(),O=0,H=0;return pt.forEach((Q,q)=>{let j=pt[(q+1)%pt.length],U=Q.x*j.y-j.x*Q.y;O+=U,H+=(Q.x+j.x)*U}),H/=3*O,a=Q=>{let q=C.st(Q),j=-Math.sin(q.p),U=Math.cos(q.p),L=sn(q.N*.03,.4,.85),Z=o.f&&q.on?L-C.r+.6:C.r+.22,I=sn(-q.vb[1]/1.5,0,1);B.position.x=q.X,G.position.set(q.b[0],q.b[1],0),z(Xt(q.b[0]+j*Z-I*.38,q.b[1]+U*Z+I*.3,0),Xt(q.vb[0],q.vb[1],0),1),nt(Xt(q.X+C.base-.15,C.h+.3,0),K(q.VX),1),q.on&&Math.abs(q.w)<.3&&M(z,nt);let W=Xt(q.b[0]-j*C.r,q.b[1]-U*C.r,.02);tt(q.on?W:null,W,Xt(j,U,0),L),Y((C.m[0]*q.b[0]+C.m[1]*(q.X+H))/(C.m[0]+C.m[1]),C.u)},{P:C,cam:[5.05,.8,8.2,13,-8],a:-.16,b:C.T,rate:.24,hold:.6}},9(){let C=rn[9]();x(4.6,6,1);let N=C.hB*.55,J=m(new pe(C.L,C.hB,.8),new Ge({color:Ie.wood,roughness:.6,transparent:!0,opacity:.5,depthWrite:!1})),T=new Bi(new gr(J.geometry),new si({color:"#7a5024"}));J.add(T),J.position.y=C.hB/2+.002;let B=[[0,-.34],[.075,-.34],[.075,-.12],[.06,-.05],[.03,0],[0,.02]].map(O=>new Ut(...O)),G=m(new Hi(B,28),s.brass),z=new Bt(new fe(.07,.07,1,20),new xn({color:"#6b431b",transparent:!0,opacity:.55}));G.rotation.z=-Math.PI/2,r.add(z),z.rotation.z=Math.PI/2;let nt=y(.52,0,"A","v"),tt=y(.52,0,"B","V"),Y=R("f"),pt=b(.85,0,.52);return a=O=>{let H=C.st(Math.max(0,O));J.position.x=H.x[1]+C.L/2,G.position.set(H.x[0],N,0),z.visible=H.d>.02,z.visible&&(z.scale.y=H.d,z.position.set(H.x[1]+H.d/2,N,0)),nt(Xt(H.x[0]-.15,C.hB+.3,0),K(H.v[0]),1),tt(Xt(H.x[1]+C.L*.72,C.hB+.3,0),K(H.v[1]),1),M(nt,tt);let Q=O>C.t1&&O<C.t1+C.tP?Xt(H.x[0],N,0):null;Y(Q,Q,X.clone().negate(),.62),pt((C.m[0]*(H.x[0]-.16)+C.m[1]*(H.x[1]+C.L/2))/(C.m[0]+C.m[1]),k(C.m,H.v))},{P:C,cam:[4.4,.5,5.5,14,-12],a:-.02,b:C.T,rate:.32,hold:.4}},14(){let C=rn[14](),N=C.st(0).u,J=-1.05,T=-.4;x(3,5,1);let B=f(C.r,s.A),G=f(C.r,s.B),z=g(9,.12),nt=y(.34,0,"A","v_1"),tt=y(.34,0,"B","v_2"),Y=R("F",0,0,.2),pt=b(.7),O=it(),H=it();return a=Q=>{let q;if(Q<0){let Z=sn((Q-J)/(T-J),0,1),I=Z*Z*(3-2*Z),W=C.L0+N*I;q={x:[3-W/2,3+W/2],v:[0,0]}}else q=C.st(Q);B.position.x=q.x[0],G.position.x=q.x[1],z(q.x[0]+C.r*.95,q.x[1]-C.r*.95,C.r),nt(Xt(q.x[0],.82,0),K(q.v[0]),1),tt(Xt(q.x[1],.86,0),K(q.v[1]),1),M(nt,tt),pt(3,0);{let Z=q.x[1]-q.x[0]-C.L0;Y(Math.abs(Z)>.01?Xt(q.x[0]+C.r,C.r+.1,.12):null,Xt(q.x[1]-C.r,C.r+.1,.12),K(Math.sign(Z)||1),Math.abs(C.k*Z)*.05)}let j=sn(Q/.42,0,1),U=j*j*(3-2*j),L=.35+.5*sn(Q/.09,0,1);[[O,-1],[H,1]].forEach(([Z,I])=>{if(Z)if(j>=1)Z(null);else{let W=Q<0?q.x[I<0?0:1]:3+I*(C.L0+N)/2;Z(Xt(W+I*.55*U,C.r*2-.06+1.9*U,-.4*U),L,Xt(.3*I,.93,-.2),Xt(0,.05,1),.6)}})},{P:C,cam:[3,.62,4.1,16,-8],a:J-.25,b:C.T*2.5,rate:.4,hold:.4}},15(C=rn[15]()){x(4,6,1);let N=f(C.r[0],s.A),J=f(C.r[1],s.B),T=g(9,.12),B=y(.32,0,"A","v_1"),G=y(.32,0,"B","v_2"),z=R("F",0,0,.2),nt=b(.75,0,.32),tt=it(),Y=.26;return a=pt=>{let O=C.st(pt);if(N.position.x=O.x[0],J.position.x=O.x[1],T(O.x[0]+C.r[0]*.95,O.x[1]-C.r[1]*.95,Y),B(Xt(O.x[0],.84,0),K(O.v[0]),1),G(Xt(O.x[1],.96,0),K(O.v[1]),1),nt(k(C.m,O.x),k(C.m,O.v)),z(Math.abs(O.u)>.01?Xt(O.x[0]+C.r[0],Y+.1,.12):null,Xt(O.x[1]-C.r[1],Y+.1,.12),K(Math.sign(O.u)||1),Math.abs(C.k*O.u)*.05),tt){let H=sn((pt-C.tH)/.5,0,1),Q=H*H*(3-2*H);H>=1?tt(null):tt(Xt(C.st(0).x[1]+.5*Q,C.r[1]*2-.06+2.2*Q,-.5*Q),.35+.5*sn((pt-C.tH)/.12,0,1),Xt(.3,.93,-.2),Xt(0,.05,1),.62)}},{P:C,cam:[4.2,.55,5.3,15,-8],a:-.12,b:C.T,rate:.5,hold:.3}},16(){return ht[15](rn[16]())}},lt=C=>{let N=Od({m:1,M:1,k:100,l:.3,free:C}),{R:J,H:T,LQ:B,PX:G,XW:z,XN:nt,rb:tt}=yn,Y=.06,pt=.2;x(.45,2.6,.34);let O=new hn;O.moveTo(-J-.16,-Y),O.lineTo(z+.1,-Y),O.lineTo(z+.1,T+.26),O.lineTo(z,T+.26),O.lineTo(z,T),O.lineTo(G,T),O.lineTo(B,0),O.lineTo(0,0);for(let Tt=1;Tt<=48;Tt++){let ut=Math.PI*Tt/48;O.lineTo(-J*Math.sin(ut),J*(1-Math.cos(ut)))}O.lineTo(-J-.16,2*J),O.lineTo(-J-.16,-Y);let H=new xe;r.add(H);let Q=new _n(O,{depth:pt*2,bevelEnabled:!1});Q.translate(0,Y,-pt);let q=new Bt(Q,s.B);if(q.castShadow=q.receiveShadow=!0,H.add(q),!C){let Tt=new hn;Tt.moveTo(0,0),Tt.lineTo(.17,0),Tt.lineTo(.17,.02),Tt.lineTo(.02,.02),Tt.lineTo(.02,.15),Tt.lineTo(0,.15),Tt.lineTo(0,0);let ut=new _n(Tt,{depth:.15,bevelEnabled:!1});ut.translate(0,0,-.075);let Pt=(P,S,ot)=>{let At=new xe;At.position.set(P,0,S),At.rotation.y=ot,r.add(At);let yt=new Bt(ut,s.pin);At.add(yt),[-.04,.04].forEach(Lt=>{let Mt=new Bt(new fe(.02,.02,.02,6),s.bolt);Mt.position.set(.115,.03,Lt),At.add(Mt);let ct=new Bt(new fe(.017,.017,.018,6).rotateZ(Math.PI/2),s.bolt);ct.position.set(.029,.1,Lt),At.add(ct),Mt.castShadow=ct.castShadow=!0}),yt.castShadow=yt.receiveShadow=!0};Pt(-J-.16,0,Math.PI),Pt(z+.1,0,0)}let j=m(new we(tt,32,24),s.A),U=g(8,.034),L=_(.014,.09,.09,s.pin,0,0,0),Z=y(.085,.0145,"A","v"),I=y(.085,.0145,"B","V"),W=R("F",.0145,0),A=R("N",.0145),wt=b(.34,.042,.085,.0145),mt=O.getPoints(),Rt=0,et=0;return mt.forEach((Tt,ut)=>{let Pt=mt[(ut+1)%mt.length],P=Tt.x*Pt.y-Pt.x*Tt.y;Rt+=P,et+=(Tt.x+Pt.x)*P}),et/=3*Rt,L.scale.setScalar(1),a=Tt=>{let ut=N.at(Math.max(0,Tt)),Pt=Math.max(0,ut.c);H.position.x=ut.XB,j.position.set(ut.x,ut.y+Y,0);let P=ut.XB+nt+Pt+tt;L.position.set(P+.007,T+Y+tt,0),U(P+.014,ut.XB+z,T+Y+tt);let S=Xt(ut.vx,ut.vy,0),ot=Tt>N.ev.U,At=sn(ut.N*.0085,.07,.34),yt=o.f&&!ot?Math.max(.2,(ut.N>.3?At:0)+.12):tt+.045,Lt=Xt(ut.x+ut.nx*yt,ut.y+Y+ut.ny*yt,0);ot&&Lt.addScaledVector(S,-.085),Z(Lt,S,!ot),I(Xt(ut.XB+z-.12,T+Y+.36,0),Xt(ut.vB,0,0),1);let Mt=ut.c>.004;W(Mt?Xt(P,T+Y+tt,.05):null,Xt(ut.XB+z,T+Y+tt,.05),X.clone().negate(),sn(N.o.k*ut.c*.011,.1,.33));let ct=Xt(ut.nx,ut.ny,0),ft=Xt(ut.x-ut.nx*tt,ut.y+Y-ut.ny*tt,.02);A(!Mt&&!ot&&ut.N>.3?ft:null,ft,ct,At),wt((ut.x+ut.XB+et)/2,(ut.vx+ut.vB)/2)},{P:N,cam:C?[1.2,.27,3.85,12,-8]:[.95,.27,3.85,12,-8],a:-.12,b:N.T,rate:.2,hold:.6}};ht.fix=()=>lt(!1),ht.free=()=>lt(!0);let rt={},_t=C=>{if(!rt[C]){let N=ht[C]();N.S=r,N.upd=a,rt[C]=N}return rt[C]},at=0,dt=0,xt=(C,N,J)=>{C*J===at&&N*J===dt||(at=C*J,dt=N*J,t.setPixelRatio(J),t.setSize(C,N,!1),n.aspect=C/N,n.updateProjectionMatrix())};function Ct(C,N){let J=_t(C);J.upd(N);let T=J.cam,B=T[2]/2/Math.tan(n.fov*Math.PI/360)/n.aspect,G=T[3]*Math.PI/180,z=T[4]*Math.PI/180,nt=Xt(T[0],T[1],0);n.near=B*.05,n.far=B*8,n.updateProjectionMatrix(),n.position.set(nt.x+B*Math.sin(z)*Math.cos(G),nt.y+B*Math.sin(G),B*Math.cos(z)*Math.cos(G)),n.lookAt(nt),t.render(J.S,n)}return{get:_t,draw:Ct,size:xt,cv:i,show:o}}var Ae={bg:"#eef1f4",floor:"#d9d9d6",rail:"#46525f",tie:"#c9b48c",post:"#c8ccd1",ball:"#f2a900",balls:["#f2a900","#8bc34a","#ef6f5e"],vel:"#1663b5",U:"#63390c",spring:"#5b6470",plate:"#e9ecef",wall:"#aeb6bf",rough:"#b4451a",roughPl:"#c98a63",rod:"#a9713f",bob:"#54697f",block:"#cfd3d6",smooth:"#dfe3e7",mat:"#8fb7a0",bridge:"#7f8d9b",trail:"#d08b00"},$e=.15,ml=.09,Os=.022,Vr=Math.sqrt(($e+Os)*($e+Os)-ml*ml),ze=-.36;function Kx(i,t){t=t||{};let e=i.querySelector("canvas.gl"),n=new wi({canvas:e,antialias:!0,preserveDrawingBuffer:!!t.keep,powerPreference:"high-performance"});n.shadowMap.enabled=!0,n.shadowMap.type=Si,n.shadowMap.autoUpdate=!1;let s=new ni;s.background=new ne(Ae.bg),s.fog=new Fi(Ae.bg,45,95);let r=new Fe(30,2,.1,160);s.add(new li("#ffffff","#c4c4c0",1.9));let a=new ci("#fffaf2",2.2);a.castShadow=!0,a.shadow.mapSize.set(2048,1024),a.shadow.bias=-6e-4,a.shadow.normalBias=.02,s.add(a,a.target);let o=(U,L,Z)=>new Ge({color:U,roughness:L===void 0?.6:L,metalness:Z||0}),l={rail:o(Ae.rail,.35,.35),tie:o(Ae.tie,.8),post:o(Ae.post,.6),bridge:o(Ae.bridge,.4,.3),spring:o(Ae.spring,.35,.5),plate:o(Ae.plate,.6),wall:o(Ae.wall,.8),smooth:o(Ae.smooth,.5),mat:o(Ae.mat,.95)};{let U=document.createElement("canvas");U.width=256,U.height=96;let L=U.getContext("2d");L.fillStyle=Ae.roughPl,L.fillRect(0,0,256,96);let Z=7,I=()=>(Z=Z*16807%2147483647,Z/2147483647);for(let A=0;A<1500;A++){L.fillStyle=I()<.5?"rgba(120,42,12,.75)":"rgba(255,235,214,.6)";let wt=.6+I()*1.3;L.beginPath(),L.arc(I()*256,I()*96,wt,0,7),L.fill()}let W=new Vn(U);W.colorSpace=Ne,l.rough=new Ge({map:W,roughness:1})}l.roughRail=o(Ae.rough,1),l.rod=o(Ae.rod,.6),l.bob=o(Ae.bob,.3,.5),l.block=o(Ae.block,.85),l.ball=new Ge({color:Ae.ball,roughness:.28}),l.balls=Ae.balls.map(U=>new Ge({color:U,roughness:.28})),l.ghost=new Ge({color:Ae.bob,transparent:!0,opacity:.28}),l.string=o("#6b5442",.8);let c=new xe;s.add(c);let h=new Bt(new vn(240,160),o(Ae.floor,.95));h.rotation.x=-Math.PI/2,h.receiveShadow=!0,c.add(h);{let U=[],L=(I,W,A,wt)=>U.push(I,.004,W,A,.004,wt);for(let I=-12;I<=44;I++)L(I,-12,I,12);for(let I=-12;I<=12;I++)L(-12,I,44,I);let Z=new me;Z.setAttribute("position",new se(U,3)),c.add(new Bi(Z,new si({color:"#c6cbd0",transparent:!0,opacity:.75})))}let d=new xe;s.add(d),Object.values(l).flat().forEach(U=>{U.isMaterial&&(U.shadowSide=dn)});let u=new Bt(new we($e,40,28),new Ge({color:Ae.ball,roughness:.28,shadowSide:dn}));u.castShadow=!0,s.add(u);let p=new me;p.setAttribute("position",new Me(new Float32Array(3*400),3));let m=new ur(p,new Es({color:Ae.trail,size:5,sizeAttenuation:!1}));m.frustumCulled=!1,s.add(m);let _=null,f=null,g=null,v=0,y=0,M=null,R=!0,b=null,x=3.9,E=[],F=(U,L,Z)=>new $(U,L,Z);function D(U,L,Z,I){let W=Math.max(6,Math.ceil((Z-L)/.07)),A=[];for(let wt=0;wt<=W;wt++){let mt=U.at(L+(Z-L)*wt/W),Rt=F(mt.tx,mt.ty,mt.tz),et=F(mt.nx,mt.ny,0),Tt=Rt.clone().cross(et).normalize();A.push(F(mt.x,mt.y,mt.z).addScaledVector(et,-Vr).addScaledVector(Tt,I*ml))}return{c:new ai(A),n:W}}function k(U,L,Z,I){[-1,1].forEach(mt=>{let Rt=D(U,L,Z,mt),et=new _i(Rt.c,Rt.n*2,Os,8,!1),Tt=new Bt(et,I);Tt.castShadow=!0,d.add(Tt)});let W=Math.max(1,Math.round((Z-L)/.24)),A=new ii(new pe(.045,.026,.27),l.tie,W),wt=new ee;for(let mt=0;mt<W;mt++){let Rt=U.at(L+(Z-L)*(mt+.5)/W),et=F(Rt.tx,Rt.ty,Rt.tz),Tt=F(Rt.nx,Rt.ny,0),ut=et.clone().cross(Tt).normalize(),Pt=F(Rt.x,Rt.y,Rt.z).addScaledVector(Tt,-Vr-Os-.013);wt.makeBasis(et,Tt,ut).setPosition(Pt),A.setMatrixAt(mt,wt)}A.castShadow=!0,d.add(A)}function it(U,L,Z,I,W,A,wt){let mt=new Bt(new pe(U,L,Z),I);return mt.position.set(W,A,wt),mt.castShadow=mt.receiveShadow=!0,d.add(mt),mt}let X=0,K=[];function ht(U,L,Z,I){let W=L-ze;if(W<.05||!I&&K.some(wt=>Math.abs(wt[0]-U)<.4&&Math.abs(wt[1]-Z)<.2))return;K.push([U,Z]);let A=new Bt(new fe(I||.035,I||.035,W,12),l.post);A.position.set(U,ze+W/2,Z),A.castShadow=!0,d.add(A)}function lt(U,L,Z,I){let W=Math.max(1,Math.round((Z-L)/I));for(let A=0;A<=W;A++){let wt=U.at(L+(Z-L)*A/W);if(wt.ny<.3)continue;let mt=Vr+Os+.026;ht(wt.x-wt.nx*mt,wt.y-wt.ny*mt,wt.z)}}function rt(U,L,Z,I){let W=new me().setFromPoints(U),A=new bs(W,new wr({color:L,dashSize:Z,gapSize:I}));return A.computeLineDistances(),d.add(A),A}function _t(U,L,Z,I){k(U,L,Z,I?l.roughRail:l.rail);let W=U.at(L);if(it(Z-L,.08,.62,I?l.rough:l.smooth,W.x+(Z-L)/2,-$e-.055+W.y,W.z),!I)return;let A=150,wt=new ii(new Cs(.026),l.roughRail,A),mt=new ee,Rt=new gn,et=11,Tt=()=>(et=et*16807%2147483647,et/2147483647);for(let ut=0;ut<A;ut++){Rt.set(Tt()*6,Tt()*6,Tt()*6);let Pt=ut%3;mt.makeRotationFromEuler(Rt).setPosition(W.x+Tt()*(Z-L),Pt<2?W.y-Vr+.012:W.y-$e-.012,Pt<2?W.z+(Pt?1:-1)*ml+(Tt()-.5)*.03:W.z+(Tt()-.5)*.58),wt.setMatrixAt(ut,mt)}wt.castShadow=!0,d.add(wt)}function at(U,L,Z){let I=0;U.segs.forEach((W,A)=>{if(W.tag.indexOf("loop"))return;let wt=(Z||L.loops)[I++],mt=U.at(U.st[A]),Rt=mt.z-.34,et=2*wt+Vr+Os;ht(mt.x,et+.05,Rt,.045);let Tt=mt.z+L.shift/2;it(.06,.05,Tt-Rt+.14,l.post,mt.x,et+.045,(Tt+Rt)/2+.02)})}function dt(U,L,Z,I,W){let A=.008+.01*Math.log2(Math.max(100,Z)/100),wt=9,mt=[];for(let et=0;et<=wt*20;et++){let Tt=et/(wt*20),ut=Tt*wt*2*Math.PI;mt.push(F(Tt,.115*Math.cos(ut),.115*Math.sin(ut)))}f={pts:mt,tw:A,x:-1},f.mesh=new Bt(new me,l.spring),f.mesh.castShadow=!0,f.mesh.position.set(0,I,L),d.add(f.mesh),g=it(.05,.27,.27,l.plate,0,I,L);let Rt=it(.16,1,.8,l.wall,U+$e+.05+.08,I-.36+.5,L);if(f.sl=null,W){let et=new xe;et.position.set(W.x,W.y,L),et.rotation.z=Math.atan2(W.ty,W.tx),d.add(et),et.add(f.mesh,g,Rt),f.mesh.position.set(0,0,0),g.position.set(0,0,0),Rt.position.set(_.C.L0+$e+.13,.14,0),f.sl=W;let Tt=Math.cos(et.rotation.z),ut=Math.sin(et.rotation.z),Pt=W.x+Tt*(_.C.L0+$e+.13),P=W.y+ut*(_.C.L0+$e+.13);for(let S of[-.3,.3])ht(Pt,P-.2,L+S,.05)}}function xt(U){c.position.y=ze,a.position.set((M.x0+M.x1)/2-5,13,9),a.target.position.set((M.x0+M.x1)/2,0,.5),a.target.updateMatrixWorld(),Object.assign(a.shadow.camera,{left:-(M.x1-M.x0)/2-1.5,right:(M.x1-M.x0)/2+1.5,top:7,bottom:-5,near:2,far:30}),a.shadow.camera.updateProjectionMatrix(),n.shadowMap.needsUpdate=!0}function Ct(){d.traverse(U=>{U.geometry&&U.geometry.dispose()}),d.clear(),K=[],E=[],b=null}function C(U,L){_=U,L=L||{},Ct(),ze=_.C.FL,u.visible=!1,m.visible=!1;let Z=_.T,I=_.U,W=_.C,A=W.H-$e,wt=_.sPl;k(Z,0,_.sJ[0],l.rail),Z.segs.forEach((ct,ft)=>{let St=Z.st[ft];(ct.tag==="stand"||ct.tag==="flat"||ct.tag==="slope"||ct.tag==="climb")&&lt(Z,St+.06,St+ct.len-.06,1)}),at(Z,W);let mt=_.xP,Rt=_.xp+W.Xe,et=I.at(_.sD).x;k(I,_.sD,I.len,l.rail),lt(I,_.sD+.35,I.len-.05,.8);{let ct=[],ft=Z.st.indexOf(_.sJ[0]),St=Z.segs[ft].len;for(let Ft=0;Ft<=40;Ft++){let V=Z.segs[ft].at(St*Ft/40);ct.push(F(V.x,V.y,V.z))}rt(ct,"#69717d",.12,.09)}it(_.xe-mt,A-ze,.9,l.block,(mt+_.xe)/2,(A+ze)/2,_.z),it(et-Rt,A-ze,.9,l.block,(Rt+et)/2,(A+ze)/2,_.z);{let ct=Rt+_.sr0,ft=W.rough,St=_.v.mu>0;if(it(ft,.02,.9,St?l.rough:l.smooth,ct+ft/2,A+.004,_.z),St){let V=new ii(new Cs(.024),l.roughRail,170),bt=new ee,It=new gn,Dt=5,Ot=()=>(Dt=Dt*16807%2147483647,Dt/2147483647);for(let Gt=0;Gt<170;Gt++)It.set(Ot()*6,Ot()*6,Ot()*6),bt.makeRotationFromEuler(It).setPosition(ct+Ot()*ft,A+.016,_.z+(Ot()-.5)*.86),V.setMatrixAt(Gt,bt);d.add(V),it(ft,.14,.012,l.rough,ct+ft/2,A-.07,_.z+.456)}}dt(_.xWall,_.z,_.v.k,W.H,_.pS);let Tt=new xe,ut=new Bt(new pe(2*W.w,W.Lr,.2),l.rod);ut.position.y=W.Lr/2,ut.castShadow=!0,Tt.add(ut),Tt.position.set(_.xp,W.py,_.z),d.add(Tt);let Pt=new Bt(new fe(.05,.05,.34,20),l.rail);Pt.rotation.x=Math.PI/2,Pt.position.copy(Tt.position),d.add(Pt),it(.06,W.py-ze,.3,l.post,_.xp,(W.py+ze)/2,_.z);let P=F(_.xb,_.yp,0);for(let ct of[-.55,.55])ht(_.xb,_.yp+.05,ct,.05);it(.09,.09,1.2,l.post,_.xb,_.yp+.05,0);let S=new Bt(new we($e,40,28),l.bob);S.castShadow=!0,d.add(S);let ot=new Bt(new fe(.012,.012,1,8),l.string);ot.castShadow=!0,d.add(ot);let At=-_.v.phi*Math.PI/180,yt=new Bt(new we($e,30,20),l.ghost),Lt=_.xb+W.Lp*Math.sin(At),Mt=_.yp-W.Lp*Math.cos(At);yt.position.set(Lt,Mt,0),d.add(yt),E=[rt([F(Lt-.5,Mt,0),F(_.xWall,Mt,0)],"#69717d",.12,.09),rt([F(Lt-.5,X,.45),F(_.xWall,X,.45)],Ae.U,.16,.12)];{let ct=[];for(let ft=0;ft<=40;ft++){let St=At*(1-ft/40);ct.push(F(_.xb+W.Lp*Math.sin(St),_.yp-W.Lp*Math.cos(St),0))}rt(ct,"#9aa4ae",.06,.08)}b={bob:S,str:ot,rod:Tt,pv:P,balls:[0,1,2].map(ct=>{let ft=new Bt(new we($e,40,28),l.balls[ct]);return ft.castShadow=!0,d.add(ft),ft})},M={x0:_.xb-W.Lp-.3,x1:_.xWall+.5,y0:ze,y1:_.yp+.2,z0:-.5,z1:_.z+.4},x=4.3,xt()}function N(U){b.bob.position.set(U.P.x,U.P.y,0);let L=F(U.P.nx,U.P.ny,0),Z=_.C.Lp-$e;b.str.scale.y=Z,b.str.position.copy(b.pv).addScaledVector(L,-Z/2),b.str.quaternion.setFromUnitVectors(F(0,1,0),L),U.b.forEach((I,W)=>b.balls[W].position.set(I.x,I.y,I.z)),b.rod.rotation.z=-U.rod.psi,z(U.xs),n.shadowMap.needsUpdate=R}let J=null;function T(U){let L=ut=>{let Pt=atob(ut),P=new Uint8Array(Pt.length);for(let S=0;S<Pt.length;S++)P[S]=Pt.charCodeAt(S);return P.buffer},Z=ut=>Float32Array.from(ut,Pt=>Pt/1e4),I=Z(new Int16Array(L(U.v))),W=Z(new Int16Array(L(U.d))),A=new me,wt=o("#e2a583",.55),mt=o("#f0c4b0",.35);A.setAttribute("position",new Me(I.slice(),3)),A.setIndex(new Me(new Uint16Array(L(U.f)),1));let Rt=new xe,et=new Bt(A,wt);et.castShadow=!1,et.frustumCulled=!1,Rt.add(et);let Tt=U.nails[0].map(ut=>{let Pt=new Bt(new we(1,14,10),mt);return Pt.scale.set(ut[9]*.62,ut[9]*.95,ut[9]*.22),Rt.add(Pt),Pt});return[[1.56,1.7,.252,.265,"#f6f7f8",0],[1.66,9,.305,.74,"#2f4a6d",-.05]].forEach(ut=>{let Pt=new Bt(new fe(ut[3],ut[2],ut[1]-ut[0],36),o(ut[4],.8));Pt.position.set(ut[5]/2,(ut[0]+ut[1])/2,.03),Pt.rotation.z=-ut[5]/(ut[1]-ut[0]),Pt.castShadow=!1,Rt.add(Pt)}),s.add(Rt),{G:Rt,g:A,v:I,d:W,nl:Tt,op:-1}}function B(U,L){if(!U){J&&(J.G.visible=!1);return}if(!t.hand)return;J||(J=T(t.hand));let{G:Z,g:I,v:W,d:A,nl:wt}=J,mt=U.op;Z.visible=!0;let Rt=(L?F(-.34,.94,-.08):F(-.42,.9,-.1)).normalize(),et=L?F(-.55,-.1,.83):F(-.62,0,.78);et.addScaledVector(Rt,-et.dot(Rt)).normalize();let Tt=Rt.clone().cross(et),ut=(L?F(-.8,.6,-.35):F(-.45,1,-.35)).normalize();if(Z.quaternion.setFromRotationMatrix(new ee().makeBasis(Tt,Rt,et)),Z.position.set(U.x,U.y,U.z).addScaledVector(ut,U.away),Math.abs(mt-J.op)<.001)return;J.op=mt;let Pt=I.attributes.position;for(let P=0;P<W.length;P++)Pt.array[P]=W[P]+A[P]*mt;Pt.needsUpdate=!0,I.computeVertexNormals(),wt.forEach((P,S)=>{let ot=t.hand.nails[0][S],At=t.hand.nails[1][S],yt=ct=>F(ot[ct]+(At[ct]-ot[ct])*mt,ot[ct+1]+(At[ct+1]-ot[ct+1])*mt,ot[ct+2]+(At[ct+2]-ot[ct+2])*mt),Lt=yt(3).normalize(),Mt=yt(6);Mt.addScaledVector(Lt,-Mt.dot(Lt)).normalize(),P.position.copy(yt(0)),P.quaternion.setFromRotationMatrix(new ee().makeBasis(Mt.clone().cross(Lt),Mt,Lt))})}function G(U,L){_=U,L=L||{},ze=-.36,u.visible=!0,x=3.9,Ct();let Z=_.T1,I=_.T2,W=_.C,A=_.lip1.z;if(k(Z,0,Z.len,l.rail),L.friction?(k(I,0,I.st[2],l.rail),_t(I,I.st[2],I.st[3],_.v.mu>0),k(I,I.st[3],I.len,l.rail)):k(I,0,I.len,l.rail),Z.segs.forEach((et,Tt)=>{let ut=Z.st[Tt];et.tag==="slope"?lt(Z,ut,ut+et.len,1.1):et.tag==="hill"?lt(Z,ut+.05,ut+et.len-.05,et.len>2?.95:1.1):et.tag==="flat"?lt(Z,ut+.1,ut+et.len-.1,.8):et.tag==="ramp"&&lt(Z,ut,ut+et.len-.12,.75)}),lt(I,.12,I.st[1],.75),lt(I,I.st[1],I.st[4]-.1,.9),lt(I,I.st[5]+.1,I.len,.9),at(I,W,[W.loop2]),_.v.bridge){let et=_.T,Tt=Z.len;k(et,Tt,Tt+_.bridgeSeg.len,l.bridge),lt(et,Tt+.5,Tt+_.bridgeSeg.len-.5,1.25)}else{let et=[];for(let Tt=0;Tt<=60;Tt++){let ut=_.bridgeSeg.at(_.bridgeSeg.len*Tt/60);et.push(F(ut.x,ut.y,ut.z))}rt(et,"#69717d",.12,.09)}if(L.friction&&!_.v.bridge){let et=_.lip1.x+.05,Tt=_.lip2.x-.05,ut=-$e-ze;it(Tt-et,ut,.8,l.mat,(et+Tt)/2,ze+ut/2,A);let Pt=.42-ze;it(.1,Pt,.5,l.mat,_.lip1.x+0,ze+Pt/2,A)}let wt=-.55,mt=-.35;it(.05,_.v.h0-ze+.35,.05,l.post,mt,(_.v.h0+.35+ze)/2,wt);for(let et=0;et<=_.v.h0+.3;et+=.5)it(et%1===0?.22:.13,.02,.03,l.wall,mt+.1,et,wt+.03);E=[rt([F(mt,_.v.h0,0),F(_.xWall,_.v.h0,0)],"#8a94a0",.16,.12),rt([F(mt,X,.45),F(_.xWall,X,.45)],Ae.U,.16,.12)],dt(_.xWall,_.z,_.v.k,0);let Rt=_.z;M={x0:-.6,x1:_.xWall+.5,y0:ze,y1:_.v.h0+.3,z0:-.5,z1:Rt+.3},xt()}function z(U){if(Math.abs(U-f.x)<1e-5)return;f.x=U;let L=_.C.L0-U,Z=(f.sl?0:_.xSpring)+U+$e+.05,I=f.tw,W=new ai(f.pts.map(A=>F(I+A.x*(L-2*I),A.y,A.z)));f.mesh.geometry.dispose(),f.mesh.geometry=new _i(W,f.pts.length*1,f.tw,6,!1),f.mesh.position.x=Z,g.position.x=Z-.025}function nt(U){u.position.set(U.x,U.y,U.z),z(U.xs),n.shadowMap.needsUpdate=R}function tt(U){let L=p.attributes.position,Z=Math.min(400,U.length);for(let I=0;I<Z;I++)L.setXYZ(I,U[I].x,U[I].y,U[I].z);L.needsUpdate=!0,p.setDrawRange(0,Z),m.visible=Z>0}function Y(U,L,Z){v=U,y=L,n.setPixelRatio(Z),n.setSize(U,L,!1),r.aspect=U/L,r.updateProjectionMatrix()}let pt=(U,L)=>F(Math.sin(U)*Math.cos(L),Math.sin(L),Math.cos(U)*Math.cos(L));function O(U,L,Z,I,W){let A=pt(U,L),wt=F((W.x0+W.x1)/2,(W.y0+W.y1)/2,(W.z0+W.z1)/2),mt=F(0,1,0),Rt=mt.clone().cross(A).normalize(),et=A.clone().cross(Rt),Tt=Math.tan(r.fov*Math.PI/360),ut=Tt*r.aspect,Pt=1-(Z+I)/v,P=2,S=140,ot=At=>{for(let yt=0;yt<8;yt++){let Lt=F(yt&1?W.x1:W.x0,yt&2?W.y1:W.y0,yt&4?W.z1:W.z0).sub(wt),Mt=At-Lt.dot(A);if(Mt<.5||Math.abs(Lt.dot(Rt))/Mt>ut*Pt*.97||Math.abs(Lt.dot(et))/Mt>Tt*.9)return!1}return!0};for(let At=0;At<30;At++){let yt=(P+S)/2;ot(yt)?S=yt:P=yt}return{t:wt,d:S}}function H(U,L,Z){let I=U.az*Math.PI/180,W=Math.max(1,Math.min(88,U.el))*Math.PI/180,A=O(I,W,U.padR||0,U.padL||0,M),wt=A.t.clone(),mt=A.d,Rt=Math.max(x/2/Math.tan(r.fov*Math.PI/360),(r.aspect<1.25?1.25/r.aspect:1)*x/2/Math.tan(r.fov*Math.PI/360));if(Z>0&&L.vis){let et=Math.tan(r.fov*Math.PI/360),Tt=Math.max(L.vis/2/et,L.need/2/(et*r.aspect*(1-((U.padR||0)+(U.padL||0))/v)));wt.lerp(F(L.x,L.y,L.z),Z),mt=Math.exp(Math.log(mt)*(1-Z)+Math.log(Math.min(Tt,A.d))*Z)}else Z>0&&(wt.lerp(F(L.x,L.y,L.z),Z),mt=Math.exp(Math.log(mt)*(1-Z)+Math.log(Math.min(Rt,A.d))*Z));mt/=U.zoom||1,r.position.copy(wt).addScaledVector(pt(I,W),mt),r.lookAt(wt),r.setViewOffset(v,y,((U.padR||0)-(U.padL||0))/2-(U.px||0),-(U.py||0),v,y),r.updateMatrixWorld()}let Q=F(0,0,0);function q(U,L,Z){return Q.set(U,L,Z).project(r),{x:(Q.x+1)/2*v,y:(1-Q.y)/2*y,ok:Q.z<1&&Q.z>-1}}function j(){n.render(s,r)}return{base:X,setGuides:(U,L)=>{E[0].visible=U,E[1].visible=L},build:G,pose:nt,build2:C,pose2:N,hand:B,trail:tt,resize:Y,view:H,project:q,render:j,setShadow:U=>{R=U,n.shadowMap.enabled=U,l.rail.needsUpdate=!0,s.traverse(L=>{L.material&&(L.material.needsUpdate=!0)})},info:()=>n.info.render,canvas:e}}return Yd(Qx);})();
/*! Bundled license information:

three/build/three.core.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)

three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
