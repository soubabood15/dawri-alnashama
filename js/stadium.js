'use strict';
/* ============ الرسم ثلاثي الأبعاد ============ */
const cv=$('#c');let W=0,H=0,port=false,TOUCH=matchMedia('(pointer:coarse)').matches;
const Q={cap:1.5,slow:0,lvl:0,lock:/[?&]q=high/.test(location.search)};
let gl;try{gl=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'})}catch(e){document.body.innerHTML='<div class="screen"><div class="wrap"><h2>المتصفح ما بيدعم الرسم ثلاثي الأبعاد</h2><p class="lead">فعّل WebGL أو تسريع الرسوميات من إعدادات المتصفح، أو جرّب Chrome أو Safari محدّث.</p></div></div>';throw e}
gl.toneMapping=THREE.ACESFilmicToneMapping;gl.toneMappingExposure=1.12;gl.shadowMap.enabled=true;gl.shadowMap.type=THREE.PCFShadowMap;
const scene=new THREE.Scene(),camr=new THREE.PerspectiveCamera(36,1,8,9500),V=THREE.Vector3;scene.fog=new THREE.Fog('#c3d0da',1500,6200);
function size(){W=innerWidth;H=innerHeight;port=H>W*1.05;gl.setPixelRatio(Math.min(Q.cap,devicePixelRatio||1));gl.setSize(W,H,false);camr.aspect=W/H;camr.updateProjectionMatrix()}
addEventListener('resize',size);
const tex=(w,h,f,srgb=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(8,gl.capabilities.getMaxAnisotropy());return t};
const lam=(c,o={})=>new THREE.MeshLambertMaterial({color:c,...o});
const add=(g,m,x=0,y=0,z=0,p=scene)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
/* إضاءة العصر */
const hemi=new THREE.HemisphereLight('#c4dcff','#77804f',1.35);scene.add(hemi);
const sun=new THREE.DirectionalLight('#fff0d6',3.1);sun.castShadow=true;sun.shadow.mapSize.set(TOUCH?1024:2048,TOUCH?1024:2048);Object.assign(sun.shadow.camera,{left:-470,right:470,top:430,bottom:-430,near:100,far:1500});sun.shadow.bias=-.0008;sun.shadow.normalBias=.3;scene.add(sun,sun.target);
const fillL=new THREE.DirectionalLight('#a9c8ff',.5);fillL.position.set(300,260,-500);scene.add(fillL);
/* السما */
add(new THREE.SphereGeometry(5600,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 d=normalize(p);float h=max(d.y,0.);vec3 k=mix(vec3(.86,.88,.87),vec3(.58,.75,.90),smoothstep(0.,.16,h));k=mix(k,vec3(.24,.47,.76),smoothstep(.10,.62,h));
 vec2 q=d.xz/(h+.12)*1.5;float c=vn(q)*.5+vn(q*2.1+4.)*.27+vn(q*4.3+9.)*.15+vn(q*9.+2.)*.08;k=mix(k,vec3(.97,.97,.96),smoothstep(.54,.86,c)*smoothstep(.03,.16,h)*.75);
 float s=max(dot(d,normalize(vec3(-330.,300.,300.))),0.);k+=vec3(1.,.86,.62)*(pow(s,8.)*.14+pow(s,220.)*.6);gl_FragColor=vec4(k,1.);}`}));
/* لوحات */
const adDraw=(g,w,h)=>{const t=['دوري النشامى','يلا يا أردن','كرة قدم وبس','العب نظيف'],c=['#0b3a22','#b8232b','#f4f4ee','#14161a'],f=['#f8cf1d','#fff','#0b3a22','#fff'];for(let i=0;i<8;i++){g.fillStyle=c[i%4];g.fillRect(i*256,0,256,h);g.fillStyle=f[i%4];g.font='44px Lalezar,Tahoma';g.textAlign='center';g.textBaseline='middle';g.fillText(t[i%4],i*256+128,37)}},adT=tex(2048,64,adDraw),adRedraw=()=>{adDraw(adT.image.getContext('2d'),2048,64);adT.needsUpdate=true};
const adM=new THREE.MeshBasicMaterial({map:adT,color:'#d8d8d8'}),adB=lam('#c9ccce');
function board(len,x,z,ry){const m=add(new THREE.BoxGeometry(len,24,4),[adB,adB,adB,adB,adM,adB],x,12,z);m.rotation.y=ry;return m}
board(PW+120,0,-HY-68,0);const adN=board(PW+120,0,HY+68,Math.PI);for(const s of[-1,1]){for(const k of[-1,1])board(HY-60,s*(HX+66),k*(HY/2+80),-s*Math.PI/2);board(222,s*(HX+100),0,-s*Math.PI/2)}
/* المرمى */
const nets=[],netT=tex(64,64,g=>{g.clearRect(0,0,64,64);g.strokeStyle='#fff';g.lineWidth=5;g.strokeRect(0,0,64,64)});netT.wrapS=netT.wrapT=THREE.RepeatWrapping;
for(const s of[-1,1]){const g=new THREE.Group();g.position.x=s*HX;g.scale.x=s;scene.add(g);const w=new THREE.MeshStandardMaterial({color:'#fff',roughness:.35}),P=(h,x,y,z,rx=0)=>{const m=add(new THREE.CylinderGeometry(2.3,2.3,h,10),w,x,y,z,g);m.rotation.x=rx;m.castShadow=true};P(BAR+2,0,BAR/2,-GH);P(BAR+2,0,BAR/2,GH);P(GH*2+4,0,BAR,0,Math.PI/2);
 const N=(gw,gh,rx,ry)=>{const t=netT.clone();t.repeat.set(rx,ry);return new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:.62,side:THREE.DoubleSide,depthWrite:false})};
 const bk=new THREE.PlaneGeometry(GH*2,BAR,18,8);bk.rotateY(Math.PI/2);const bm=add(bk,N(0,0,22,8),34,BAR/2,0,g);bm.renderOrder=2;nets.push({m:bm,base:bk.attributes.position.array.slice(),k:0,y:0,z:0});
 const tp=new THREE.PlaneGeometry(GH*2,34);tp.rotateX(-Math.PI/2);tp.rotateY(Math.PI/2);add(tp,N(0,0,22,6),17,BAR,0,g).renderOrder=2;for(const k of[-1,1])add(new THREE.PlaneGeometry(34,BAR),N(0,0,6,8),17,BAR/2,k*GH,g).renderOrder=2}
/* الكرة */
const ico=(()=>{const f=(1+5**.5)/2,o=[];for(const a of[-1,1])for(const b of[-f,f])o.push([0,a,b],[a,b,0],[b,0,a]);const n=Math.hypot(1,f);return o.map(v=>v.map(q=>q/n))})();
const ballM=add(new THREE.SphereGeometry(3.1,24,18),new THREE.MeshStandardMaterial({roughness:.4,map:tex(256,128,(g,w,h)=>{const d=g.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const u=i/w*6.2832,v=j/h*Math.PI,p=[-Math.cos(u)*Math.sin(v),Math.cos(v),Math.sin(u)*Math.sin(v)];const s=ico.map(q=>q[0]*p[0]+q[1]*p[1]+q[2]*p[2]).sort((a,b)=>b-a),k=s[0]>.925?22:s[0]-s[1]<.022?120:246,o=(j*w+i)*4;d.data[o]=d.data[o+1]=d.data[o+2]=k;d.data[o+3]=255}g.putImageData(d,0,0)})}));ballM.castShadow=true;
const trail=[...Array(9)].map((_,i)=>add(new THREE.SphereGeometry(2.9-i*.24,8,6),new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.26-i*.026,depthWrite:false})));let trP=[];
