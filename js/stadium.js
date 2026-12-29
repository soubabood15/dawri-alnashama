'use strict';
/* ============ الرسم ثلاثي الأبعاد ============ */
const cv=$('#c');let W=0,H=0,port=false,TOUCH=matchMedia('(pointer:coarse)').matches;
/* الدقة: الشاشات العادية بنرسم إلها أكبر من حجمها وبنصغّر، فالحواف والعشب بيطلعوا حادّين. KQ = نسبة كل درجة جودة */
const KQ=[1,.78,.6,.46],PRE={auto:{n:'تلقائي',r:1,sh:4,bloom:1,crowd:1,turf:1,rain:1},low:{n:'منخفضة',r:.5,sh:1,bloom:0,crowd:.45,turf:0,rain:.35,ms:0},med:{n:'متوسطة',r:.8,sh:2,bloom:1,crowd:.75,turf:0,rain:.6,ms:2},high:{n:'عالية',r:1,sh:4,bloom:1,crowd:1,turf:1,rain:1},ultra:{n:'فائقة',r:1.3,sh:4,bloom:1,crowd:1,turf:1,rain:1,ms:4}},Q={pre:PRE[store.get('gfx','auto')]?store.get('gfx','auto'):'auto',lvl:0,n:0,sum:0,t0:0,bad:0,from:0,ref:0,cap:0,good:0,wait:12,hard:/[?&]q=high/.test(location.search),get lock(){return this.hard||this.pre!=='auto'}};
let gl;try{gl=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'})}catch(e){document.body.innerHTML='<div class="screen"><div class="wrap"><h2>المتصفح ما بيدعم الرسم ثلاثي الأبعاد</h2><p class="lead">فعّل WebGL أو تسريع الرسوميات من إعدادات المتصفح، أو جرّب Chrome أو Safari محدّث.</p></div></div>';throw e}
gl.toneMapping=THREE.ACESFilmicToneMapping;gl.toneMappingExposure=1.12;gl.shadowMap.enabled=true;gl.shadowMap.type=THREE.PCFShadowMap;
const scene=new THREE.Scene(),camr=new THREE.PerspectiveCamera(32,1,10,14500),V=THREE.Vector3;scene.fog=new THREE.Fog('#c3d0da',2400,9600);
function size(){W=innerWidth;H=innerHeight;port=H>W*1.05;const d=devicePixelRatio||1,top=Math.max(Math.min(d,Q.lock?2:1.25),Math.min(d<1.9?d*1.5:d,2.5,Math.sqrt((TOUCH?1.7e6:3.1e6)/(W*H))));const pq=PRE[Q.pre].r;gl.setPixelRatio(Math.max(Math.min(d,.9)*Math.min(1,pq),Math.min(top*KQ[Q.lvl]*pq,3)));gl.setSize(W,H,false);camr.aspect=W/H;camr.updateProjectionMatrix();if(typeof postSize==='function')postSize()}
addEventListener('resize',size);
const tex=(w,h,f,srgb=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(16,gl.capabilities.getMaxAnisotropy());return t};
const lam=(c,o={})=>new THREE.MeshLambertMaterial({color:c,...o});
const add=(g,m,x=0,y=0,z=0,p=scene)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
/* إضاءة العصر */
const hemi=new THREE.HemisphereLight('#c4dcff','#77804f',1.35);scene.add(hemi);
const sun=new THREE.DirectionalLight('#fff0d6',3.1);sun.castShadow=true;sun.shadow.mapSize.set(TOUCH?1536:3072,TOUCH?1536:3072);Object.assign(sun.shadow.camera,{left:-470,right:470,top:430,bottom:-430,near:200,far:2600});sun.shadow.bias=-.0008;sun.shadow.normalBias=.3;scene.add(sun,sun.target);
/* أربع كشافات بأربع زوايا. بالليل ظل كل كشاف بينطبع عالأرض مباشرة (players.js)، وبالنهار في ظل شمس واحد */
const SUNS=[sun];sun.dir=new V(-560,880,510);for(const[x,z]of[[610,470],[590,-520],[-570,-500]]){const l=new THREE.DirectionalLight('#f3f6ff',1);l.dir=new V(x,860,z);l.position.copy(l.dir);scene.add(l);SUNS.push(l)}
/* السما */
const skyU={value:1};
add(new THREE.SphereGeometry(8800,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,toneMapped:false,uniforms:{uN:skyU},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;uniform float uN;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 d=normalize(p);float h=max(d.y,0.);vec3 k=mix(vec3(.86,.88,.87),vec3(.58,.75,.90),smoothstep(0.,.16,h));k=mix(k,vec3(.24,.47,.76),smoothstep(.10,.62,h));
 vec2 q=d.xz/(h+.12)*1.5;float c=vn(q)*.5+vn(q*2.1+4.)*.27+vn(q*4.3+9.)*.15+vn(q*9.+2.)*.08;k=mix(k,vec3(.97,.97,.96),smoothstep(.54,.86,c)*smoothstep(.03,.16,h)*.75);
 float s=max(dot(d,normalize(vec3(-330.,300.,300.))),0.);k+=vec3(1.,.86,.62)*(pow(s,8.)*.14+pow(s,220.)*.6);vec3 ng=mix(vec3(.030,.040,.044),vec3(.006,.009,.014),smoothstep(0.,.5,h))+vec3(.012,.015,.016)*smoothstep(.4,.9,c)*(1.-h);
 k=mix(k*k*1.15,ng,uN);gl_FragColor=vec4(k,1.);}`}));
/* لوحات */
const adDraw=(g,w,h)=>{const t=['دوري النشامى','يلا يا أردن','كرة قدم وبس','العب نظيف'],c=['#0b3a22','#b8232b','#f4f4ee','#14161a'],f=['#f8cf1d','#fff','#0b3a22','#fff'];for(let i=0;i<4;i++){g.fillStyle=c[i];g.fillRect(i*1024,0,1024,h);g.fillStyle=f[i];g.font='92px Lalezar,Tahoma';g.textAlign='center';g.textBaseline='middle';g.fillText(t[i],i*1024+512,60)}},adT=tex(4096,128,adDraw),adRedraw=()=>{adDraw(adT.image.getContext('2d'),4096,128);adT.needsUpdate=true};adT.wrapS=THREE.RepeatWrapping;
const adM=new THREE.MeshBasicMaterial({map:adT,color:'#d8d8d8',side:THREE.DoubleSide,userData:{lamp:1.05}}),adB=lam('#c9ccce');
/* كل لوحة 192 وحدة مهما كان طول السور، فالكلام ما بينمط */
function board(len,x,z,ry){const bg=new THREE.BoxGeometry(len,24,4),bu=bg.attributes.uv,bn=Math.max(1,Math.round(len/192))/4;for(let i=0;i<bu.count;i++)bu.setX(i,bu.getX(i)*bn);const m=add(bg,[adB,adB,adB,adB,adM,adB],x,12,z);m.rotation.y=ry;return m}
board(PW+120,0,-HY-68,0);const adN=board(PW+120,0,HY+68,Math.PI);for(const s of[-1,1]){for(const k of[-1,1])board(HY-60,s*(HX+66),k*(HY/2+80),-s*Math.PI/2);board(222,s*(HX+100),0,-s*Math.PI/2)}
/* المرمى: قوائم 12سم، شبكة صندوق مشدودة على أعمدة خلفية ومرتخية شوي، وعيون الشبكة 12سم */
const nets=[],netT=tex(128,128,g=>{g.clearRect(0,0,128,128);g.strokeStyle='#fff';g.lineWidth=5.5;for(const k of[0,32,64,96,128]){g.beginPath();g.moveTo(k,0);g.lineTo(k,128);g.moveTo(0,k);g.lineTo(128,k);g.stroke()}g.fillStyle='#fff';for(let i=0;i<=4;i++)for(let j=0;j<=4;j++){g.beginPath();g.arc(i*32,j*32,4.6,0,7);g.fill()}});netT.wrapS=netT.wrapT=THREE.RepeatWrapping;netT.anisotropy=16;
const NTOP=17,NBOT=38;for(const s of[-1,1]){const g=new THREE.Group();g.position.x=s*HX;g.scale.x=s;scene.add(g);const w=new THREE.MeshStandardMaterial({color:'#fbfbf8',roughness:.28,metalness:.05}),gr=new THREE.MeshStandardMaterial({color:'#c9cdd0',roughness:.45,metalness:.4});
 const rod=(a,b,r,m)=>{const A=new V(...a),B=new V(...b),o=add(new THREE.CylinderGeometry(r,r,A.distanceTo(B),12),m,0,0,0,g);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new V(0,1,0),B.sub(A).normalize());o.castShadow=true};
 for(const k of[-GH,GH]){rod([0,0,k],[0,BAR+1.2,k],1.25,w);rod([0,BAR,k],[NTOP,BAR-.6,k],.5,gr);rod([NTOP,BAR-.6,k],[NBOT,.4,k],.5,gr);rod([0,.5,k],[NBOT,.5,k],.55,gr)}rod([0,BAR,-GH-1.2],[0,BAR,GH+1.2],1.25,w);rod([NBOT,.5,-GH],[NBOT,.5,GH],.6,gr);rod([NTOP,BAR-.6,-GH],[NTOP,BAR-.6,GH],.3,gr);
 const nm=new THREE.MeshBasicMaterial({map:netT,transparent:true,opacity:.78,side:THREE.DoubleSide,depthWrite:false,color:'#eef0ef'}),CELL=9.2;
 const surf=(nu,nv,f)=>{const P=[],U=[],I=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const[x,y,z,u,v]=f(i/nu,j/nv);P.push(x,y,z);U.push(u/CELL,v/CELL);if(i<nu&&j<nv){const k=j*(nu+1)+i;I.push(k,k+1,k+nu+1,k+1,k+nu+2,k+nu+1)}}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));q.setIndex(I);const m=add(q,nm,0,0,0,g);m.renderOrder=2;m.frustumCulled=false;return m};
 const bl=hyp(NBOT-NTOP,BAR),L_=NTOP+bl,prof=v=>{const d=v*L_;if(d<NTOP)return[d,BAR-.4-Math.sin(d/NTOP*Math.PI)*1.6,d];const u=(d-NTOP)/bl;return[lerp(NTOP,NBOT,u)+Math.sin(u*Math.PI)*2.6,(BAR-.6)*(1-u)+.3,d]};
 const bm=surf(40,24,(u,v)=>{const[x,y,d]=prof(v),k=Math.sin(u*Math.PI*6);return[x+(d>NTOP?k*k*.8:0),y-(d<NTOP?k*k*.5:0),(u*2-1)*GH,(u*2-1)*GH,d]});nets.push({m:bm,base:bm.geometry.attributes.position.array.slice(),k:0,y:0,z:0});
 for(const k of[-1,1])surf(8,8,(u,v)=>{const y=v*(BAR-.6),dp=NBOT-(NBOT-NTOP)*v;return[u*dp,y,k*(GH+Math.sin(u*Math.PI)*Math.sin(v*Math.PI)*1.6),u*dp,y]})}
/* الكرة */
const smooth_=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
const ico=(()=>{const f=(1+5**.5)/2,o=[];for(const a of[-1,1])for(const b of[-f,f])o.push([0,a,b],[a,b,0],[b,0,a]);const n=Math.hypot(1,f);return o.map(v=>v.map(q=>q/n))})();
const ballM=add(new THREE.SphereGeometry(2.6,32,24),(()=>{const W_=1024,H_=512,B=tex(W_,H_,g=>{g.fillStyle='#808080';g.fillRect(0,0,W_,H_)},false);const map=tex(W_,H_,g=>{const d=g.createImageData(W_,H_),bg=B.image.getContext('2d'),e=bg.createImageData(W_,H_);for(let j=0;j<H_;j++)for(let i=0;i<W_;i++){const u=i/W_*6.2832,v=j/H_*Math.PI,sv=Math.sin(v),x=-Math.cos(u)*sv,y=Math.cos(v),z=Math.sin(u)*sv;let a=-1,b=-1,ai=0;for(let k=0;k<12;k++){const q=ico[k],t=q[0]*x+q[1]*y+q[2]*z;if(t>a){b=a;a=t;ai=k}else if(t>b)b=t}
 /* كرة مباريات حديثة: ألواح ملحومة، شفرات زرقا بحواف برتقالية، وسطح محبّب */
 const K=ico[ai],ux=Math.abs(K[1])<.9?[0,1,0]:[1,0,0],e1=[ux[1]*K[2]-ux[2]*K[1],ux[2]*K[0]-ux[0]*K[2],ux[0]*K[1]-ux[1]*K[0]],n1=Math.hypot(...e1),e2=[(K[1]*e1[2]-K[2]*e1[1])/n1,(K[2]*e1[0]-K[0]*e1[2])/n1,(K[0]*e1[1]-K[1]*e1[0])/n1],ph_=Math.atan2(x*e2[0]+y*e2[1]+z*e2[2],(x*e1[0]+y*e1[1]+z*e1[2])/n1),r_=Math.acos(Math.min(1,a)),tw=ph_/6.28319*3+r_*1.5+ai*.37,fr=Math.abs(tw-Math.floor(tw)-.5),wd=.24*smooth_(.06,.2,r_)*(1-smooth_(.34,.56,r_)),bl_=fr<wd?1:fr<wd+.045&&wd>.02?2:0;
 const seam=Math.min(a-b,Math.abs(r_-.30)*.55+.012),sm=smooth_(0,.022,seam),o=(j*W_+i)*4,dirt=(R()-.5)*7,c=bl_===1?[22,52,120]:bl_===2?[226,104,30]:[240,241,238];for(let k=0;k<3;k++)d.data[o+k]=c[k]*(.60+.40*sm)+dirt;d.data[o+3]=255;const h=90+110*sm+((i>>1)+(j>>1))%2*16+(R()-.5)*14;e.data[o]=e.data[o+1]=e.data[o+2]=h;e.data[o+3]=255}g.putImageData(d,0,0);bg.putImageData(e,0,0)});return new THREE.MeshStandardMaterial({roughness:.34,map,bumpMap:B,bumpScale:1.6})})());ballM.castShadow=true;
const trail=[...Array(9)].map((_,i)=>add(new THREE.SphereGeometry(2.3-i*.2,8,6),new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.08-i*.008,depthWrite:false})));let trP=[];
