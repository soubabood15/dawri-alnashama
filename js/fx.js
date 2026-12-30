'use strict';
/* ============ إضاءة متقدمة: بيئة HDR لخامات PBR، انعكاس مستوي عالأرض المبلولة، وضو حجمي من الأبراج ============ */
const fxOn=(k,l)=>POST&&!TOUCH&&!!PRE[Q.pre][k]&&(Q.lock||Q.lvl<l);
/* ---------- البيئة: سما ومدرجات وعشب وكشافات بصورة HDR صغيرة، three بتفلترها حسب الخشونة ---------- */
const envRT=POST&&!TOUCH?RT(256,128):null,TOWERS=[[-1010,-935],[-1010,800],[1010,-935],[1010,800]].map(([x,z])=>new V(x,735,z).multiplyScalar(WS));
const envM=fsPass({n:{value:1},r:{value:0},L:{value:TOWERS.map(p=>p.clone().normalize())}},`uniform float n,r;uniform vec3 L[4];
 void main(){float a=(v.x-.5)*6.28319,e=(v.y-.5)*3.14159;vec3 d=vec3(cos(e)*cos(a),sin(e),cos(e)*sin(a));
  vec3 sky=mix(mix(vec3(.80,.88,.95),vec3(.22,.42,.75),smoothstep(.1,.9,d.y)),vec3(.012,.018,.026),n);sky=mix(sky,vec3(.42,.46,.5)*(1.-n*.94),r*.7);
  vec3 st=mix(vec3(.30,.29,.30),vec3(.13,.13,.15),n)*(.75+.25*sin(a*40.)),gr=mix(vec3(.10,.17,.05),vec3(.07,.12,.045),n);
  vec3 c=mix(gr,st,smoothstep(-.03,.01,d.y));c=mix(c,sky,smoothstep(.30,.36,d.y));
  for(int i=0;i<4;i++)c+=vec3(1.,.97,.9)*n*14.*smoothstep(.9925,.998,dot(d,L[i]));
  gl_FragColor=vec4(c,1.);}`);
if(envRT)envRT.texture.mapping=303;/* EquirectangularReflectionMapping */
/* بتنادى من setWeather: ليل/نهار/مطر */
function fxLight(){const wet=WEATHER==='rain';beams.visible=false;grassU.uLed.value=NIGHT?1:0;concU.uWet.value=wet?1:0;floorM.roughness=wet?.34:.9;
 if(!envRT)return;const o=gl.getRenderTarget();envM.uniforms.n.value=NIGHT?1:0;envM.uniforms.r.value=wet?1:0;runPass(envM,envRT);gl.setRenderTarget(o);envRT.texture.needsPMREMUpdate=true;scene.environment=envRT.texture;scene.environmentIntensity=NIGHT?.55:.32}
/* ---------- الانعكاس: اللاعبين والكرة والمرمى واللوحات والكشافات (طبقة 1) من كاميرا معكوسة تحت الأرض ---------- */
const MIR=1,mirC=new THREE.PerspectiveCamera(),mirRT=POST&&!TOUCH?new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter}):null,mirT=new V(),mirCol=new THREE.Color();
mirC.layers.set(MIR);mirC.matrixAutoUpdate=true;
if(mirRT){for(const l of[hemi,...SUNS])l.layers.enable(MIR);for(const r of rigs)r.m.layers.enable(MIR);ballM.layers.enable(MIR);
 scene.traverse(o=>{if((o.isMesh||o.isSprite)&&[].concat(o.material).some(m=>m===adM||m.userData.lamp===9||m.userData.goal||o.isSprite))o.layers.enable(MIR)})}
let mirN=0;
function mirror(){const on=mirRT&&WEATHER==='rain'&&fxOn('refl',1)&&camr.position.y<130;grassU.uRf.value=on?1:0;if(!on){mirN=0;return}/* الصورة مغبّشة، فبتكفي مرة كل 3 فريمات. موقعها محسوب بالعالم فما بتزيح */if(mirN++%3)return;
 /* البعيد انعكاسه نقطة، فما بنرسمه */for(const r of rigs)r.m.layers[camr.position.distanceToSquared(r.root.position)<1e5?'enable':'disable'](MIR);
 const w=Math.max(8,rtM.width/4|0),h=Math.max(8,rtM.height/4|0);if(mirRT.width!==w||mirRT.height!==h)mirRT.setSize(w,h);
 camr.getWorldDirection(mirT).add(camr.position);mirC.position.set(camr.position.x,2*MIR-camr.position.y,camr.position.z);mirC.up.set(0,-1,0);mirC.lookAt(mirT.x,2*MIR-mirT.y,mirT.z);
 mirC.projectionMatrix.copy(camr.projectionMatrix);mirC.projectionMatrixInverse.copy(camr.projectionMatrixInverse);mirC.updateMatrixWorld();grassU.uRM.value.multiplyMatrices(mirC.projectionMatrix,mirC.matrixWorldInverse);
 const au=gl.shadowMap.autoUpdate,nu=gl.shadowMap.needsUpdate,a=gl.getClearAlpha();gl.getClearColor(mirCol);gl.shadowMap.autoUpdate=false;gl.shadowMap.needsUpdate=false;gl.setClearColor('#000',0);grassU.uRT.value=null;
 gl.setRenderTarget(mirRT);gl.render(scene,mirC);gl.setRenderTarget(null);gl.setClearColor(mirCol,a);gl.shadowMap.autoUpdate=au;gl.shadowMap.needsUpdate=nu;grassU.uRT.value=mirRT.texture}
/* ---------- الضو الحجمي: مخروط لكل برج، والـ shader بيمشي جوّاه 4 خطوات وبيجمع الضو المتشتت بالضباب ----------
   المخروط بيخلص فوق الأرض، وعمق المشهد بيخفي اللي ورا المدرج واللاعبين */
const beams=new THREE.Group(),beamU={t:{value:0},k:{value:1},uC:{value:cloud}},BML=1700,BMR=520;beams.visible=false;scene.add(beams);
if(POST&&!TOUCH)for(const A of TOWERS){const D=new V(A.x*.1,0,A.z*.1).sub(A).normalize(),g=new THREE.ConeGeometry(BMR,BML,28,1).translate(0,-BML/2,0),
 m=new THREE.ShaderMaterial({side:THREE.BackSide,transparent:true,depthWrite:false,fog:false,toneMapped:false,blending:THREE.AdditiveBlending,uniforms:{...beamU,A:{value:A},D:{value:D}},
  vertexShader:'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
  fragmentShader:`varying vec3 w;uniform vec3 A,D;uniform float t,k;uniform sampler2D uC;
  void main(){vec3 o=cameraPosition,r=w-o;float T=length(r);r/=T;const float c2=${(BML*BML/(BML*BML+BMR*BMR)).toFixed(6)};
   /* وين بيدخل الشعاع بالمخروط */
   vec3 q=o-A;float rd=dot(r,D),qd=dot(q,D),a=rd*rd-c2,b=rd*qd-c2*dot(r,q),c=qd*qd-c2*dot(q,q),s=sqrt(max(b*b-a*c,0.)),t0=0.;
   if(!(c>0.&&qd>0.)){float x=(-b-s)/a,y=(-b+s)/a;float n=min(x,y),f=max(x,y);t0=n>0.&&qd+n*rd>0.?n:f;t0=t0<T*.999?max(t0,0.):max(0.,T-${(BMR*1.2).toFixed(1)});}
   float st=(T-t0)/4.,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),sum=0.;
   vec3 U=normalize(cross(D,vec3(0.,1.,0.))),W=cross(D,U);
   vec3 md=o+r*mix(t0,T,.5);float mist=texture2D(uC,(md.xz+md.y*.4)/900.+t*.006).r;
   for(int i=0;i<4;i++){vec3 p=o+r*(t0+st*(float(i)+j))-A;float h=dot(p,D);if(h<1.||h>${BML}.)continue;vec2 l=vec2(dot(p,U),dot(p,W))/h/${(BMR/BML).toFixed(4)};float e=1.-dot(l,l);if(e<=0.)continue;
    /* خطوط طالعة من الكشاف + ضباب بيتحرك */
    float ray=smoothstep(.36,.66,texture2D(uC,l*.30+t*.0012).r);
    float z=h/${BML}.;sum+=e*(.3+1.6*ray)*(.45+mist)*(1.-z)*(1.-z)/(.12+z);}
   gl_FragColor=vec4(vec3(.86,.93,1.)*sum*st*k,1.);}`}),q=new THREE.Mesh(g,m);
 q.position.copy(A);q.quaternion.setFromUnitVectors(new V(0,-1,0),D);q.frustumCulled=true;q.renderOrder=3;beams.add(q)}
/* ---------- GPU particles: ما في ولا حساب بالـ JS. مكان وعمر كل ذرّة من رقمها والوقت، والصندوق بيلحق الكاميرا ---------- */
const partU={t:{value:0},o:{value:new V()}},HASH3='vec3 h3(float n){return fract(sin(vec3(n*12.9898,n*78.233,n*37.719)+1.3)*vec3(43758.5453,22578.1459,19642.349));}\n',
part=(n,add_,vs,fs)=>{if(!POST||TOUCH)return null;const q=new THREE.InstancedMesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,toneMapped:false,...(add_?{blending:THREE.AdditiveBlending}:{}),uniforms:partU,vertexShader:'uniform float t;uniform vec3 o;varying vec2 c;varying float a;\n'+HASH3+vs,fragmentShader:'varying vec2 c;varying float a;\n'+fs}),n);q.frustumCulled=false;q.visible=false;q.renderOrder=4;scene.add(q);return q};
/* رشّة صغيرة وين بتوقع حبة المطر */
const splash=part(1400,false,`void main(){c=position.xy;float i=float(gl_InstanceID),T=t*2.6+h3(i).x*7.,k=floor(T),f=fract(T);vec3 h=h3(i*1.37+mod(k,97.)*3.1);vec2 B=vec2(420.),p=mod(h.xy*B-o.xz+B*.5,B)-B*.5+o.xz;
 vec4 m=viewMatrix*vec4(p.x,1.9,p.y,1.);float d=-m.z;a=(1.-f)*(1.-smoothstep(150.,210.,length(p-o.xz)))*.5;vec3 u=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;m.x+=c.x*(.3+.9*f);m.xyz+=u*(c.y+1.)*(.15+.95*f*(1.-f*.7));gl_Position=projectionMatrix*m;}`,
 `void main(){/* حلقة مي مفلطحة وفوقها كم نقطة طايرة */float y=c.y*.5+.5,s=smoothstep(.16,0.,abs(length(vec2(c.x,(y-.16)*5.))-.75))*.55;
  for(int i=0;i<4;i++){float k=float(i);vec2 q=vec2((k-1.5)*.42,.45+.4*fract(k*.618+.2));s+=smoothstep(.11,.03,length(vec2(c.x-q.x,(y-q.y)*.9)));}if(s*a<.01)discard;gl_FragColor=vec4(vec3(.62,.70,.78),s*a);}`),
/* غبار وحشرات صغيرة بضو الكشافات */
dust=part(220,true,`void main(){c=position.xy;float i=float(gl_InstanceID);vec3 h=h3(i),g=h3(i+500.),B=vec3(300.,70.,300.),p=h*B+vec3(t*3.,t*1.2,t*1.7)*(g-.3)+vec3(sin(t*g.x*1.7+i),sin(t*g.y*2.3+i*2.),cos(t*g.z*1.9+i))*4.;p=mod(p-vec3(o.x,36.,o.z)+B*.5,B)-B*.5+vec3(o.x,36.,o.z);
 vec4 m=viewMatrix*vec4(p,1.);float d=-m.z;a=smoothstep(30.,70.,d)*(1.-smoothstep(150.,210.,d))*smoothstep(3.,14.,p.y)*(.5+.5*sin(t*(1.+3.*g.x)+i));m.xy+=c*(.12+.14*g.y);gl_Position=projectionMatrix*m;}`,
 `void main(){float s=max(0.,1.-dot(c,c));gl_FragColor=vec4(vec3(1.,.96,.85)*s*s*a*.32,1.);}`);
/* ---------- كبسولات تتبع الأشعة: من عظام أقرب 4 لاعبين للكاميرا ---------- */
const RTB=[['pel','ch',2.5,1.3],['ch','head',1.5,1.6],['hL','kL',1.35],['kL','fL',.95],['hR','kR',1.35],['kR','fR',.95],['eL','wL',.75],['eR','wR',.75]],rtL=[];
function traceView(){const on=POST&&!TOUCH&&fxOn('rt',1)&&camr.position.y<130;grassU.uRt.value=on?1:0;if(!on){rtShow(-1);return}
 rtL.length=0;for(const r of rigs)if(r.root.visible){const d=camr.position.distanceToSquared(r.root.position);if(d<5e4)rtL.push([d,r])}rtL.sort((a,b)=>a[0]-b[0]);const A=grassU.uCa.value,B=grassU.uCb.value;
 for(let i=0;i<RTP;i++){const e=rtL[i],c=grassU.uCp.value[i];if(!e){c.w=0;continue}const r=e[1],s=r.root.scale.y;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
  RTB.forEach(([a,b,w],j)=>{const m=r.B[a].matrixWorld.elements,n=r.B[b].matrixWorld.elements;A[i*RTC+j].set(m[12],m[13],m[14],w*s);B[i*RTC+j].set(n[12],n[13],n[14],0);x0=Math.min(x0,m[12],n[12]);x1=Math.max(x1,m[12],n[12]);z0=Math.min(z0,m[14],n[14]);z1=Math.max(z1,m[14],n[14])});c.set((x0+x1)/2,0,(z0+z1)/2,Math.hypot(x1-x0,z1-z0)/2+(NIGHT?30:14))}
 grassU.uBl.value.set(ballM.position.x,ballM.position.y,ballM.position.z,BALLV);/* بالنهار ظل الشمس من خريطة الظل، وبالليل من الكشاف الرئيسي */if(NIGHT)grassU.uSd.value.copy(sun.dir).normalize();else grassU.uSd.value.set(0,-1,0);rtShow(Math.min(RTP,rtL.length))}
/* اللاعب المتتبّع ما بيحتاج بقعة الظل الجاهزة ولا الظل المبسوط للكشاف الأول */
function rtShow(n){rigs.forEach((r,i)=>{let t=false;for(let k=0;k<n;k++)if(rtL[k][1]===r)t=true;blobs[i].material.opacity=t?.2:.55;if(NIGHT)r.sh[0].layers[t?'disable':'enable'](0)})}
/* كل فريم، قبل الرسم */
function fxView(){const wet=WEATHER==='rain'?1:0;grassU.uA.value=adM.map;beams.visible=NIGHT&&fxOn('vol',2);beamU.t.value=G.time;beamU.k.value=wet?.00062:.0004;
 /* المطر بيلمّع القماش والجلد */for(const r of rigs){r.kit.roughness=wet?.6:.92;const s=r.m.material[0];if(s&&s.roughness!==undefined)s.roughness=wet?.36:.54}
 if(splash){const near_=camr.position.y<130&&fxOn('part',2);splash.visible=!!wet&&near_;dust.visible=NIGHT&&!wet&&near_;partU.t.value=G.time%600;camr.getWorldDirection(partU.o.value).multiplyScalar(120).add(camr.position)}
 traceView();mirror()}
