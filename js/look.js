'use strict';
/* ============ الشكل النهائي للصورة: ليل بكشافات أو عصر، توهّج، تدريج ألوان، وجمهور من مجسمات بشرية ============ */
/* المشهد بينرسم بمجال إضاءة واسع (HDR)، وبعدها طبقة وحدة بتعمل التوهج والألوان والحدّة */
const POST=(()=>{const x=gl.getContext();return!!(x.getExtension('EXT_color_buffer_float')||x.getExtension('EXT_color_buffer_half_float'))})();
const RT=(w,h,s=0,d=false)=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:s,depthBuffer:d,resolveDepthBuffer:false,stencilBuffer:d});
const rtM=POST?RT(4,4,4,true):null,rtB=POST?[0,1,2,3,4].map(()=>RT(4,4)):[];
const pCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),pScene=new THREE.Scene(),pQuad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),null);pQuad.frustumCulled=false;pScene.add(pQuad);
const fsPass=(u,f)=>new THREE.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,toneMapped:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;\n'+f});
const brightM=fsPass({t:{value:null},px:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i%2)*2.-1.,float(i/2)*2.-1.)*px;c+=min(texture2D(t,v+o).rgb,vec3(9.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.95,2.2,l),1.);}`);
/* التوهج: 5 مستويات بننزل فيها بالدقة وبنرجع نجمعها لفوق، فالضو بيطلع إله قلب ناعم وهالة واسعة */
const downM=fsPass({t:{value:null},px:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 px;vec3 s(float x,float y){return texture2D(t,v+px*vec2(x,y)).rgb;}void main(){vec3 c=s(0.,0.)*.125+(s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.))*.125;c+=(s(-2.,-2.)+s(2.,-2.)+s(-2.,2.)+s(2.,2.))*.03125+(s(0.,-2.)+s(0.,2.)+s(-2.,0.)+s(2.,0.))*.0625;gl_FragColor=vec4(c,1.);}`);
const upM=fsPass({t:{value:null},px:{value:new THREE.Vector2()}},`uniform sampler2D t;uniform vec2 px;vec3 s(float x,float y){return texture2D(t,v+px*vec2(x,y)).rgb;}void main(){gl_FragColor=vec4((s(0.,0.)*4.+(s(1.,0.)+s(-1.,0.)+s(0.,1.)+s(0.,-1.))*2.+s(1.,1.)+s(-1.,1.)+s(1.,-1.)+s(-1.,-1.))/16.*.85,1.);}`);upM.transparent=true;upM.blending=THREE.AdditiveBlending;
const gradeM=fsPass({t:{value:null},b1:{value:null},px:{value:new THREE.Vector2()},ex:{value:1},bl:{value:1},bk:{value:1},sat:{value:1},con:{value:1},lo:{value:new THREE.Vector3()},hi:{value:new THREE.Vector3(1,1,1)},vg:{value:.2},sh:{value:.3}},`uniform sampler2D t,b1;uniform vec2 px;uniform float ex,bl,bk,sat,con,vg,sh;uniform vec3 lo,hi;
 vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 vec3 T(vec2 p){return aces(min(texture2D(t,p).rgb,vec3(40.))*ex);}
 void main(){vec3 raw=min(texture2D(t,v).rgb,vec3(40.)),c=aces(raw*ex);
  /* حدّة خفيفة بدون هالات */
  vec3 n=T(v+vec2(px.x,0.)),s=T(v-vec2(px.x,0.)),e=T(v+vec2(0.,px.y)),w=T(v-vec2(0.,px.y)),mn=min(c,min(min(n,s),min(e,w))),mx=max(c,max(max(n,s),max(e,w)));c=clamp(c+(c-(n+s+e+w)*.25)*sh,mn,mx);
  vec3 g=aces(texture2D(b1,v).rgb*.42*bl*bk);c=1.-(1.-c)*(1.-g);
  c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,sat);c=mix(vec3(.42),c,con);c=clamp(c*hi+lo*(1.-l)*(1.-l),0.,1.);
  vec2 q=v-.5;c*=1.-vg*smoothstep(.12,.62,dot(q,q)*1.5);
  c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/200.;gl_FragColor=vec4(c,1.);}`);
function postSize(){if(!POST)return;const r=gl.getPixelRatio(),w=Math.max(8,Math.floor(W*r)),h=Math.max(8,Math.floor(H*r));const ms=PRE[Q.pre].ms??((devicePixelRatio||1)>=1.9?2:4);if(rtM.samples!==ms){rtM.samples=ms;rtM.dispose()}rtM.setSize(w,h);rtB.forEach((q,i)=>q.setSize(Math.max(2,w>>2+i),Math.max(2,h>>2+i)))}
const runPass=(m,to)=>{pQuad.material=m;gl.setRenderTarget(to);gl.render(pScene,pCam)};
function draw(){if(!POST){gl.render(scene,camr);return}
 gl.setRenderTarget(rtM);gl.render(scene,camr);const au=gl.shadowMap.autoUpdate;gl.shadowMap.autoUpdate=false;
 const a=rtB[0],go=(m,s,o)=>{m.uniforms.t.value=s.texture;m.uniforms.px.value.set(1/s.width,1/s.height);runPass(m,o)},bl=PRE[Q.pre].bloom;
 if(bl){go(brightM,rtM,a);for(let i=1;i<5;i++)go(downM,rtB[i-1],rtB[i]);const ac=gl.autoClear;gl.autoClear=false;for(let i=4;i>0;i--)go(upM,rtB[i],rtB[i-1]);gl.autoClear=ac}
 const u=gradeM.uniforms;u.t.value=rtM.texture;u.bk.value=bl?1:0;u.b1.value=a.texture;u.px.value.set(1/rtM.width,1/rtM.height);runPass(gradeM,null);gl.shadowMap.autoUpdate=au}
let staffMesh;
/* ---------- ناس حوالين الملعب: منظّمين بسترات فاقعة، ومصورين قاعدين ورا لوحات المرمى ---------- */
const staffU={value:null},staffM=new THREE.MeshBasicMaterial({alphaToCoverage:true});staffM.onBeforeCompile=s=>{s.uniforms.uM=staffU;
 s.vertexShader='varying vec3 vA;\n'+s.vertexShader.replace('#include <project_vertex>','vec4 mvPosition=viewMatrix*modelMatrix*instanceMatrix*vec4(0.,position.y,0.,1.);mvPosition.x+=position.x;gl_Position=projectionMatrix*mvPosition;vA=vec3((floor(fract(instanceMatrix[3][0]*.137+instanceMatrix[3][2]*.071)*4.)+uv.x)/4.,uv.y,uv.y*36.);');
 s.fragmentShader='uniform sampler2D uM;varying vec3 vA;\n'+s.fragmentShader.replace('#include <color_fragment>',`{vec4 q=texture2D(uM,vA.xy);float al=smoothstep(.2,.6,q.a);if(al<.08)discard;vec3 k=q.rgb/max(q.a,.05);float mx=max(k.r,max(k.g,k.b)),mn=min(k.r,min(k.g,k.b)),sh=1.-smoothstep(.10,.22,(mx-mn)/max(mx,.001)),pn=smoothstep(18.8,18.,vA.z);
 k=mix(mix(k,k*vColor.rgb*1.2,sh),vec3(mx)*vec3(.085,.095,.13),pn);diffuseColor.rgb*=k;diffuseColor.a=al;}`)};
{const L=[],hv=['#ff7a1a','#ff7a1a','#e4ee2a'],dk=['#2b2f36','#4a4f57','#6d6a60','#24364f','#8b8f94'];
 for(let x=-HX-40;x<HX+40;x+=230)if(Math.abs(x)>60)L.push([x+(R()-.5)*90,0,-HY-96-R()*14,hv[R()*3|0]]);
 for(const s of[-1,1]){for(let z=-HY;z<=HY;z+=185)L.push([s*(HX+150+R()*20),0,z+(R()-.5)*70,hv[R()*3|0]]);
  for(const k of[-1,1])for(let i=0;i<(TOUCH?7:12);i++)L.push([s*(HX+82+R()*7),-9-R()*5,k*(175+i*26+R()*12),dk[R()*5|0]])}
 const o=new THREE.Object3D(),c=new THREE.Color(),q=staffMesh=new THREE.InstancedMesh(new THREE.PlaneGeometry(24,36).translate(0,17.4,0),staffM,L.length);L.forEach(([x,y,z,h],i)=>{o.position.set(x,y,z);o.updateMatrix();q.setMatrixAt(i,o.matrix);q.setColorAt(i,c.set(h))});q.frustumCulled=false;scene.add(q)}
/* ---------- وقت المباراة ---------- */
const wMats=[];world.traverse(o=>{for(const m of[].concat(o.material||[]))if(m.color&&!wMats.some(q=>q.m===m)&&m!==crM)wMats.push({m,c:m.color.clone(),lamp:m.userData.lamp,dark:m.userData.dark||1,op:m.opacity})});
let NIGHT=true;
function daylight(night){NIGHT=night;const u=gradeM.uniforms;skyU.value=night?1:0;
 hemi.color.set(night?'#a9bdd6':'#c4dcff');hemi.groundColor.set(night?'#3c4a30':'#77804f');hemi.intensity=night?.62:1.2;
 sun.color.set(night?'#f3f6ff':'#fff0d6');sun.intensity=night?1.75:3.1;
 SUNS.slice(1).forEach((l,i)=>{l.color.set(night?'#eaf1ff':'#a9c8ff');l.intensity=night?[1.15,1.35,1.3][i]:[.1,.35,.25][i];});sun.castShadow=!night;
 scene.fog.color.set(night?'#0b1214':'#c3d0da');scene.fog.near=night?900:2400;scene.fog.far=night?5200:9600;
 for(const q of wMats)if(q.lamp)q.m.color.copy(q.c).multiplyScalar(night?q.lamp:1);else if(q.m.isSpriteMaterial)q.m.opacity=night?.8:q.op;else q.m.color.copy(q.c).multiplyScalar(night?.5*q.dark:.94);
 crM.color.setScalar(night?.66:1);staffM.color.setScalar(night?.95:1.15);cityM.emissiveIntensity=night?1.3:0;
 floorM.color.set(night?'#8f9298':'#ffffff');grassM.color.set(night?'#a9b8a6':'#dfe3d6');u.ex.value=night?1.6:1.36;u.bl.value=night?.85:.3;u.sat.value=night?.92:1.02;u.con.value=night?1.10:1.07;u.lo.value.set(night?.0:.012,night?.014:.012,night?.012:.02);u.hi.value.set(night?1:1.02,night?1.015:1,night?.965:.96);u.vg.value=night?.24:.2}
/* ---------- الجمهور: بنصوّر مجسم اللاعب نفسه (4 وجوه × 4 شعر، إيدين تحت وفوق) وبنستعمل الصور بالمدرجات ---------- */
function crowdShots(){const CW=TOUCH?128:192,CH=TOUCH?170:256,NX=8,NY=4,t=new THREE.WebGLRenderTarget(CW*NX,CH*NY,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,samples:4});t.texture.anisotropy=8;
 const s=new THREE.Scene(),c=new THREE.OrthographicCamera(-10.5,10.5,40,12,1,200);s.add(new THREE.HemisphereLight('#ffffff','#565656',1.5));const k=new THREE.DirectionalLight('#ffffff',2.3);k.position.set(-3,6,5);s.add(k);c.position.set(0,0,80);c.lookAt(0,0,0);c.updateMatrixWorld();
 const r=rigs[0];r.sh.forEach(q=>q.visible=false);const par=r.root.parent,om=r.m.material,og=r.m.geometry,grey=new THREE.MeshStandardMaterial({color:'#c4c4c4',roughness:.9,normalMap:IMT.nrm,normalScale:new THREE.Vector2(1.6,1.6),side:THREE.DoubleSide}),B=r.B,sv=BN.map(n=>[B[n],B[n].rotation.clone(),B[n].position.clone()]),rs=r.root.scale.clone(),rp=r.root.position.clone(),rq=r.root.quaternion.clone(),rv=r.root.visible;
 s.add(r.root);r.root.position.set(0,0,0);r.root.quaternion.identity();r.root.scale.setScalar(1);r.root.visible=true;for(const n of BN)B[n].rotation.set(0,0,0);
 const cc=new THREE.Color();gl.getClearColor(cc);const ca=gl.getClearAlpha(),ac=gl.autoClear,se=gl.shadowMap.enabled;gl.setClearColor('#000',0);gl.setRenderTarget(t);gl.clear();gl.autoClear=false;
 for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const v=y*4+(x&3),up=x>3,i=v%4,j=(v*3+(v>>2))%4;{const h=[0,5,2,4,6,7,8,11][(v+j)%8],hm=headMat(h,[0,1,2,1][i],v%3,FANHAIR[(v>>1)%4],v*7+3);r.m.material=[hm,grey,strandMat(h,FANHAIR[(v>>1)%4],v*7+3)||hm];r.m.geometry=bodyGeo[1][h]}
  const w=((v*37)%7-3)*.05;B.aL.rotation.set(up?-2.75+w:-.25,0,up?.28+w:.10);B.aR.rotation.set(up?-2.65-w:-.25,0,up?-.28+w:-.10);B.eL.rotation.set(up?-.35:-.95-w,0,up?0:-.35);B.eR.rotation.set(up?-.4+w:-.95+w,0,up?0:.35);B.head.rotation.set(.05+w*.6,w*4,w);B.ch.rotation.y=w*2;
  // خلي بعض المشجعين يرفعوا إيد واحدة، والباقي يصفقوا أو يتابعوا المباراة.
  if(up&&v%3===0){B.aR.rotation.set(-.55,0,-.12);B.eR.rotation.set(-1.1,0,.3)}
  if(!up&&v%3===1){B.aL.rotation.set(-.72,0,.16);B.aR.rotation.set(-.72,0,-.16);B.eL.rotation.set(-1.45,0,-.52);B.eR.rotation.set(-1.45,0,.52)}
  c.top=up?43:40;c.bottom=c.top-28;c.updateProjectionMatrix();
  t.viewport.set(x*CW,y*CH,CW,CH);t.scissor.set(x*CW,y*CH,CW,CH);t.scissorTest=true;gl.setRenderTarget(t);gl.render(s,c)}
 /* المنظّمين والمصورين: جسم كامل */
 const t2=new THREE.WebGLRenderTarget(512,192,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,samples:4});c.left=-12;c.right=12;c.top=35.4;c.bottom=-.6;c.updateProjectionMatrix();gl.setRenderTarget(t2);gl.clear();
 for(let x=0;x<4;x++){{const h=[0,5,4,7][x],hm=headMat(h,[0,1,2,1][x],x%3,FANHAIR[x],x*11+5);r.m.material=[hm,grey,strandMat(h,FANHAIR[x],x*11+5)||hm];r.m.geometry=bodyGeo[1][h]}B.aL.rotation.set(x===2?-.5:-.08,0,.10);B.aR.rotation.set(x===1?-.5:-.05,0,-.10);B.eL.rotation.set(x===2?-1.5:-.2,0,x===2?-.7:0);B.eR.rotation.set(x===1?-1.5:-.2,0,x===1?.7:0);B.hL.rotation.z=.05;B.hR.rotation.z=-.05;B.head.rotation.set(0,(x-1.5)*.3,0);t2.viewport.set(x*128,0,128,192);t2.scissor.set(x*128,0,128,192);t2.scissorTest=true;gl.setRenderTarget(t2);gl.render(s,c)}
 t2.viewport.set(0,0,512,192);t2.scissorTest=false;staffU.value=t2.texture;
 t.viewport.set(0,0,CW*NX,CH*NY);t.scissorTest=false;gl.setRenderTarget(null);gl.autoClear=ac;gl.setClearColor(cc,ca);gl.shadowMap.enabled=se;
 for(const[b,ro,po]of sv){b.rotation.copy(ro);b.position.copy(po)}r.root.scale.copy(rs);r.root.position.copy(rp);r.root.quaternion.copy(rq);r.root.visible=rv;r.m.material=om;r.m.geometry=og;par.add(r.root);crowdU.map.value=t.texture}
const FANHAIR=['#14100d','#241812','#0f0d0c','#4a4038'];
