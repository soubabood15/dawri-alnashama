'use strict';
/* ============ جسم اللاعب: مجسم بشري حقيقي (body-data.js) مربوط بهيكل عظمي، بمستويين تفاصيل ============ */
const BN=['root','body','pel','sp','ch','head','hL','kL','fL','hR','kR','fR','aL','eL','wL','aR','eR','wR'];
const BPA={root:null,body:'root',pel:'body',sp:'pel',ch:'sp',head:'ch',hL:'pel',kL:'hL',fL:'kL',hR:'pel',kR:'hR',fR:'kR',aL:'ch',eL:'aL',wL:'eL',aR:'ch',eR:'aR',wR:'eR'},BJ={root:[0,0,0],body:[0,0,0],...BODY.joints};
const HIP=BJ.hL[1],L1=BJ.hL[1]-BJ.kL[1],L2=BJ.kL[1]-BJ.fL[1],ANK=BJ.fL[1];
/* bodyGeo[مستوى][شعر] */
const bodyGeo=(()=>{const bin=(b,T)=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new T(u.buffer)},n=BODY.n,F=(a,k,c)=>{const o=new Float32Array(a.length);for(let i=0;i<a.length;i++)o[i]=a[i]*k;return new THREE.Float32BufferAttribute(o,c)};
 const A={position:F(bin(BODY.pos,Int16Array),1/800,3),normal:F(bin(BODY.nor,Int8Array),1/127,3),uv:F(bin(BODY.uv,Uint16Array),1/65535,2),skinWeight:F(bin(BODY.sw,Uint8Array),1/255,4),skinIndex:new THREE.Uint16BufferAttribute(Uint16Array.from(bin(BODY.si,Uint8Array)),4),aM:F(bin(BODY.mask,Uint8Array),1,1)};
 {const hi=bin(BODY.hi,Uint16Array),hp=bin(BODY.hp,Int16Array),hn=bin(BODY.hn,Int8Array),mk=()=>new Float32Array(n*3),P1=mk(),P2=mk(),N1=mk(),N2=mk();hi.forEach((v,i)=>{for(let k=0;k<3;k++){P1[v*3+k]=hp[i*6+k]/800;P2[v*3+k]=hp[i*6+3+k]/800;N1[v*3+k]=hn[i*6+k]/127-A.normal.array[v*3+k];N2[v*3+k]=hn[i*6+3+k]/127-A.normal.array[v*3+k]}});for(const[k,a]of[['aH1',P1],['aH2',P2],['aN1',N1],['aN2',N2]])A[k]=new THREE.Float32BufferAttribute(a,3)}
 return BODY.lod.map(L=>[0,1,2,3].map(h=>{const g=new THREE.BufferGeometry(),ix=[];for(const k in A)g.setAttribute(k,A[k]);[['head','limb','eyes'],['tee','short','sock','boot','stud'],['hair'+h],['brow']].forEach((l,m)=>{const st=ix.length;for(const k of l)if(L[k])for(const v of bin(L[k],Uint16Array))ix.push(v);if(ix.length>st)g.addGroup(st,ix.length-st,m)});g.setIndex(ix);return g}))})();
/* الصور */
const IMG={},bodyReady=Promise.all([['s0',BODY.tex.skin[0]],['s1',BODY.tex.skin[1]],['s2',BODY.tex.skin[2]],['s3',BODY.tex.skin[3]],['hair',BODY.tex.hair],['brow',BODY.tex.brow],['nrm',BODY.tex.nrm],['ao',BODY.tex.ao],['boot',BODY.tex.boot]].map(([k,u])=>{const i=new Image();i.src=u;IMG[k]=i;return i.decode().catch(()=>{}).then(()=>{if(IMT[k]){IMT[k].needsUpdate=true}})}));
const IMT={};for(const k of['s0','s1','s2','s3','hair','brow','nrm']){const t=IMT[k]=new THREE.CanvasTexture(IMG[k]);t.needsUpdate=false;t.version=0;if(k!=='nrm')t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8}
/* ملامح مختلفة لكل لاعب من نفس المجسم: عرض الوجه، الفك، الأنف، الذقن، الخدود (الأرقام على إحداثيات الراس) */
const FACE=`uniform vec4 uF,uF2;vec3 faceM(vec3 q){float w=smoothstep(28.7,29.7,q.y),f=smoothstep(1.4,2.8,q.z);
 q.x*=1.+w*(uF.x*.055+uF.y*.11*smoothstep(31.3,29.7,q.y));q.y=mix(q.y,29.+(q.y-29.)*(1.+uF.w*.035),w);
 float n=exp(-pow((q.y-30.95)/.42,2.)-pow(q.x/.36,2.))*f;q.z+=n*uF.z*.24;q.x*=1.+uF2.x*.26*exp(-pow((q.y-30.8)/.26,2.))*f*smoothstep(.62,.3,abs(q.x));
 q.z+=uF2.y*.17*exp(-pow((q.y-29.65)/.34,2.))*f*w;q.x+=sign(q.x)*uF2.z*.09*exp(-pow((q.y-30.85)/.42,2.))*smoothstep(.5,1.,abs(q.x))*f;q.z+=uF2.w*.09*exp(-pow((q.y-31.85)/.2,2.))*f;return q;}
`;
/* تعابير الوجه: ابتسامة، فتحة فم، وحواجب. الشفة التحتا بتنعرف من مكانها على صورة الجلد، فالفم بينفتح عند خط الشفايف الحقيقي */
const EXPR=`#include <skinning_pars_vertex>
vec3 exprM(vec3 q,vec3 o,vec2 u){float s_=bindMatrixInverse[0][3],o_=max(bindMatrixInverse[1][3],0.),b_=bindMatrixInverse[2][3];if(o.y<28.6||o.z<.8)return q;float x=abs(o.x),f=smoothstep(1.2,2.4,o.z),in_=step(u.y,.08)*step(.55,u.x)*step(u.x,.625);
 float c=exp(-pow((x-.47)/.24,2.)-pow((o.y-30.23)/.26,2.))*smoothstep(1.8,2.6,o.z);q.y+=c*.105*s_;q.x+=sign(o.x)*c*.13*max(s_,0.);q.z-=c*.05*max(s_,0.);
 float ck=exp(-pow((x-.98)/.4,2.)-pow((o.y-30.72)/.36,2.))*f*(1.-in_)*max(s_,0.);q.z+=ck*.12;q.y+=ck*.08;
 float lo=mix(step(.8795,u.x)*step(o.y,30.29),step(u.x,.5835),in_),lip=clamp(1.-x*x/.24,0.,1.),ch=smoothstep(1.35,.35,x)*smoothstep(28.7,29.5,o.y),w=lo*mix(ch,lip,smoothstep(29.75,30.12,o.y))*smoothstep(1.2,2.6,o.z);q.y-=w*o_*.36;q.z-=w*o_*.05;
 float up=(1.-lo)*(1.-in_)*step(30.2,o.y)*exp(-pow((o.y-30.3)/.2,2.))*clamp(1.-x*x/.24,0.,1.)*smoothstep(2.4,2.9,o.z);q.y+=up*o_*.07;
 /* صف الأسنان الفوقاني */if(in_>.5&&lo<.5&&o.z>2.86&&o.y>30.335&&o.y<30.6){q.y=mix(q.y,30.215,smoothstep(.12,.4,o_)*lip);q.z-=.05*o_;}
 float bw=exp(-pow((o.y-31.95)/.3,2.))*smoothstep(2.,1.2,x)*f;q.y+=bw*.12*b_;return q;}`;
const faceU=(s,f)=>{s.uniforms.uF={value:new THREE.Quaternion(f[0],f[1],f[2],f[3])};s.uniforms.uF2={value:new THREE.Quaternion(f[4],f[5],f[6],f[7])}};
const faceOf=k=>[...Array(8)].map((_,i)=>{const v=Math.sin(k*(12.9898+i*4.37)+i*78.233)*43758.5453;return(v-Math.floor(v))*2-1});
/* الجلد: مسام، لمعة خفيفة عالجبين والأنف، ودفا عند حد الظل (الضو بيتغلغل تحت الجلد) */
const SKEYS=[],skinMs={};function skinMat(tone,beard,glove,hair,fk=0){const key=[tone,beard,glove,hair,fk].join();if(skinMs[key])return skinMs[key];const m=new THREE.MeshStandardMaterial({map:IMT['s'+tone],roughness:.54,metalness:0,color:['#e9ebe6','#e2e6e0','#e2e2da','#f2ece8'][tone]}),f=faceOf(fk);m.color.multiplyScalar(1.28);
 m.onBeforeCompile=s=>{faceU(s,f);s.uniforms.uBd={value:[.22,.6,.95][beard]};s.uniforms.uBc={value:new THREE.Color(hair)};s.uniforms.uGl={value:new THREE.Color(glove||'#000')};s.uniforms.uHg={value:glove?1:0};
  s.vertexShader='attribute float aM;attribute vec3 aH1,aH2,aN1,aN2;varying float vM,vO;varying vec3 vQ;\n'+FACE+s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n{float h=hnd();objectNormal=normalize(objectNormal+aN1*max(h,0.)+aN2*max(-h,0.));}').replace('#include <begin_vertex>','#include <begin_vertex>\n{float h=hnd();transformed+=aH1*max(h,0.)+aH2*max(-h,0.);}vM=aM;vQ=position;vO=max(bindMatrixInverse[1][3],0.);if(aM<190.||aM>240.)transformed=exprM(faceM(transformed),position,uv);'+(glove?'if(aM>190.&&aM<240.)transformed+=normal*.13;':'')).replace('#include <skinning_pars_vertex>',EXPR+'\n/* شكل اليد: 1 قبضة، -1 مفتوحة. يسار ويمين بخانة وحدة */\nfloat hnd(){float c=bindMatrixInverse[3][3],a=floor(c/128.);return(position.x>0.?c-a*128.:a)/60.-1.;}\n');
  s.fragmentShader='uniform float uBd,uHg;uniform vec3 uBc,uGl;varying float vM,vO;varying vec3 vQ;\n'+NOISE+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  float px_=fwidth(vQ.y),nr_=1.-smoothstep(.02,.09,px_);
  if(vM<130.&&vQ.y>28.){float b=clamp(vM/120.,0.,1.)*uBd;float n=vn(vQ.xy*26.+vQ.z*19.)*.5+vn(vQ.xy*61.)*.5;diffuseColor.rgb=mix(diffuseColor.rgb,uBc*1.5,b*(.45+.75*n)*.85);
   if(vQ.y>28.6)diffuseColor.rgb*=mix(1.,.90+.2*fbm(vQ.xy*7.+vQ.z*5.),nr_);}
  /* فروة الراس تحت الشعر بلونه، فما بتبين فراغات */
  if(vM<130.){float hl=vQ.y-(32.86-clamp(2.3-vQ.z,0.,2.9)*1.0)+(vn(vQ.xz*9.)-.5)*.3,hs_=vn(vec2(atan(vQ.x,vQ.z)*34.,vQ.y*2.));diffuseColor.rgb=mix(diffuseColor.rgb,uBc*(.35+.8*hs_),smoothstep(-.2,.3,hl)*.94);}
  if(vMapUv.y<.08&&vMapUv.x>.55&&vMapUv.x<.625&&vQ.y>29.5&&vQ.y<30.8&&vQ.z>.7)diffuseColor.rgb=mix(vec3(.10,.022,.02),vec3(.72,.69,.62),smoothstep(.04,.2,vO)*smoothstep(30.31,30.35,vQ.y)*step(.5925,vMapUv.x)*smoothstep(2.8,2.9,vQ.z)*smoothstep(.42,.3,abs(vQ.x)));
  if(vM>=130.&&vM<240.&&uHg>.5)diffuseColor.rgb=uGl*(.8+.3*vn(vQ.xy*9.));`).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
  if(vM>240.)roughnessFactor=.12;else if(vQ.y>28.6)roughnessFactor=mix(.60,.44,smoothstep(.9,.2,abs(vQ.x))*smoothstep(30.3,31.,vQ.y));`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  if(nr_>0.&&vM<130.){vec2 e=vec2(.02,0.);vec3 k=vQ*vec3(58.);float a=vn(k.xy+k.z),bx_=vn(k.xy+k.z+vec2(.6,0.))-a,by_=vn(k.xy+k.z+vec2(0.,.6))-a;normal=normalize(normal+vec3(bx_,by_,0.)*.10*nr_);}`).replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  #if NUM_DIR_LIGHTS > 0
  if(vM<240.){float nl=dot(normal,directionalLights[0].direction);float sc=smoothstep(-.4,.02,nl)*(1.-smoothstep(.02,.5,nl));reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(.44,.20,.13)*sc*.16;}
  #endif`)};m.customProgramCacheKey=()=>'skin'+(glove?1:0);return keep(skinMs,key,m)}
/* بنحتفظ بآخر 90 مادة وبنتخلص من القديم، عشان الذاكرة ما تكبر مع كل مباراة */
const keep=(o,k,m)=>{o[k]=m;SKEYS.push([o,k]);if(SKEYS.length>200){const[a,b]=SKEYS.shift();if(a[b]&&!rigs.some(r=>r.m.material.includes&&r.m.material.includes(a[b]))){a[b].dispose();delete a[b]}else SKEYS.push([a,b])}return m};
const hairMs={};const hairMat=(c,k,fk=0)=>{const key=[c,k,fk].join();if(hairMs[key])return hairMs[key];const m=new THREE.MeshStandardMaterial({map:IMT[k],color:c,roughness:.9,alphaTest:k==='brow'?.22:.17,alphaToCoverage:true,side:THREE.DoubleSide}),f=faceOf(fk);m.onBeforeCompile=s=>{faceU(s,f);s.vertexShader=FACE+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=exprM(faceM(transformed),position,uv);vQ=position;').replace('#include <skinning_pars_vertex>',EXPR);s.vertexShader='varying vec3 vQ;\n'+s.vertexShader;s.fragmentShader='varying vec3 vQ;\n'+NOISE+s.fragmentShader.replace('#include <map_fragment>',k==='hair'?`#include <map_fragment>
 /* حد الشعر بيخفّ شعرة شعرة، مش خط مقصوص */{float hl=vQ.y-(33.02-clamp(2.3-vQ.z,0.,2.9)*1.0),an=atan(vQ.x,vQ.z),st=vn(vec2(an*120.,vQ.y*4.))*.7+vn(vec2(an*34.,vQ.y*2.))*.3;if(st*.95>smoothstep(-.95,-.25,hl))discard;diffuseColor.rgb*=.62+.7*vn(vec2(an*70.,vQ.y*2.2+vQ.z));}`:'#include <map_fragment>').replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular*=.3;reflectedLight.indirectSpecular*=.3;')};m.customProgramCacheKey=()=>'hair';return keep(hairMs,key,m)};
/* اللبس: طيّات القماش من صورة بروز حقيقية، والأطراف بترفرف مع السرعة */
const clothT={value:0},kitMat=()=>{const v={value:0},m=new THREE.MeshStandardMaterial({roughness:.78,metalness:0,normalMap:IMT.nrm,normalScale:new THREE.Vector2(1.1,1.1),side:THREE.DoubleSide});m.userData.v=v;
 m.onBeforeCompile=s=>{s.uniforms.uCT=clothT;s.uniforms.uV=v;/* الرقم والاسم أوضح من بعيد */s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','diffuseColor*=texture2D(map,vMapUv,-.8);if(!gl_FrontFacing)diffuseColor.rgb*=.4;');s.vertexShader='uniform float uCT,uV;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 float hem=step(.59,uv.y)*smoothstep(.76,.60,uv.y)+step(uv.y,.57)*step(.33,uv.y)*smoothstep(.50,.38,uv.y);
 /* القصّة والطيّات من المجسم نفسه، هون بس رفرفة خفيفة مع السرعة */transformed+=normal*hem*uV*.16*sin(uCT*(5.+uV*10.)+position.y*1.5+position.x*1.9+position.z*1.3);`)};return m};
const shade=(h,f)=>{const n=parseInt(h.slice(1),16),c=v=>clamp(Math.round(v*f),0,255);return`rgb(${c(n>>16)},${c(n>>8&255)},${c(n&255)})`};
const BOOTC=['#f1f1ec','#d8401c','#17181c','#c3cf2c','#1f55d8','#17181c','#22252b'];
function playerTex(p,k){const Z=TOUCH?512:1024;return tex(Z,Z,g=>{g.scale(Z/1024,Z/1024);const sho=p.gk?k.b:k.sh||(k.p==='solid'?k.b:lum(k.a)>.5?'#1a1c22':'#f2f2ee'),I=ink(k.a),clip=(x,y,w,h,f)=>{g.save();g.beginPath();g.rect(x,y,w,h);g.clip();f();g.restore()},R_=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 /* قميص: قدام، ظهر، كمّين */
 R_(k.a,0,0,1024,430);
 if(k.p==='stripes'){for(let x=-6;x<700;x+=56)R_(k.b,x+9,0,28,430);for(let y=120;y<430;y+=40)R_(k.b,700,y+6,324,19)}
 else if(k.p==='hoops')for(let y=70;y<430;y+=72)R_(k.b,0,y,1024,36);
 else if(k.p==='solid'){for(const[x,w]of[[14,24],[330,26],[404,20],[652,20]])R_(k.b,x,170,w,260);}
 /* ياقة، أطراف الكم والقميص */
 g.strokeStyle=k.b;g.lineWidth=13;g.beginPath();g.ellipse(186,14,47,54,0,0,Math.PI);g.stroke();R_(k.b,470,46,140,14);R_(k.b,0,404,700,7);
 g.lineWidth=12;for(const[y]of[[251],[414]]){g.beginPath();g.moveTo(716,y-34);g.quadraticCurveTo(832,y-8,950,y-34);g.stroke()}
 if(p.num!==undefined&&p.num!==''){g.textAlign='center';g.textBaseline='middle';const bx=550,fx=184;if(k.p==='stripes'||k.p==='hoops'){R_(k.a,bx-78,96,156,212);R_(k.a,fx-34,166,68,62)}g.fillStyle=I;let fs=38;do{g.font=`700 ${fs}px Tajawal,Tahoma`;fs--}while(g.measureText(p.sn).width>150&&fs>14);g.fillText(p.sn,bx,124);
  g.font='400 176px Lalezar,Tahoma';g.save();g.translate(bx,232);g.scale(String(p.num).length>1?.74:.92,1);g.fillText(p.num,0,0);g.restore();g.font='400 58px Lalezar,Tahoma';g.fillText(p.num,fx,200)}
 else if(p.ref){R_('#15161a',210,130,58,62);g.strokeStyle='#d8d8d8';g.lineWidth=2;g.strokeRect(210,130,58,62)}
 /* شورت */
 R_(sho,0,430,1024,280);const tr=p.gk?k.a:k.a===sho?k.b:k.a;for(const x of[196,560])R_(tr,x-7,440,14,240);
 /* جوارب */
 const sk=k.so||k.a;R_(sk,400,680,380,344);R_(k.b,400,706,380,14);R_(k.b,400,730,380,6);
 /* حذاء كرة: x من الكعب للأصابع، y من فوق للنعل */
 const bc=p.ref?'#17181c':p.boot?p.boot:BOOTC[(p.i*3+p.t*2)%7],dk=lum(bc)<.25,ac=dk?'#e8e8e2':lum(bc)>.7?'#22252b':'#f4f4ee';R_(bc,0,700,396,324);
 {const L=g.createLinearGradient(0,712,0,985);L.addColorStop(0,'rgba(255,255,255,.10)');L.addColorStop(.45,'rgba(0,0,0,0)');L.addColorStop(1,'rgba(0,0,0,.34)');g.fillStyle=L;g.fillRect(0,700,396,324);
  /* لوح جانبي ملون وكعب */g.fillStyle=ac;g.globalAlpha=.92;g.beginPath();g.moveTo(108,962);g.quadraticCurveTo(176,900,214,806);g.lineTo(240,816);g.quadraticCurveTo(206,914,150,962);g.fill();g.fillRect(10,800,20,120);g.globalAlpha=1;
  /* خياطة */g.strokeStyle=dk?'rgba(255,255,255,.20)':'rgba(0,0,0,.24)';g.lineWidth=2;for(const[a,b,c,d]of[[262,745,300,960],[286,735,322,960],[310,730,342,960],[70,790,96,960]]){g.beginPath();g.moveTo(a,b);g.quadraticCurveTo((a+c)/2+10,(b+d)/2,c,d);g.stroke()}
  /* لسان ورباط */g.fillStyle='rgba(0,0,0,.42)';g.fillRect(158,700,104,46);g.fillStyle=ac;for(let i=0;i<6;i++)g.fillRect(166+i*16,700,7,52);g.fillStyle='rgba(0,0,0,.5)';for(let i=0;i<6;i++)g.fillRect(166+i*16,752,7,4);
  /* فتحة الحذاء */g.fillStyle='rgba(0,0,0,.35)';g.fillRect(20,700,130,14);
  /* نعل */R_(ac,0,962,396,9);R_(dk?'#2a2c31':'#1c1d21',0,971,396,53)}
 /* ظل الطيّات */
 if(IMG.ao.complete&&IMG.ao.naturalWidth){g.globalCompositeOperation='multiply';g.globalAlpha=.62;g.drawImage(IMG.ao,0,0,512,512*.66,0,0,1024,1024*.66);g.globalAlpha=1;g.globalCompositeOperation='source-over'}})}
/* 22 لاعب + حكم + حكمين مساعدين */
const NR=25,rigs=[];for(let i=0;i<NR;i++){const B={},root=new THREE.Object3D();const bones=BN.map(n=>{const pa=BPA[n],q=BJ[n],b=new THREE.Bone();b.rotation.order='ZYX';if(pa){const o=BJ[pa];b.position.set(q[0]-o[0],q[1]-o[1],q[2]-o[2]);B[pa].add(b)}else root.add(b);B[n]=b;return b});const kit=kitMat(),m=new THREE.SkinnedMesh(bodyGeo[1][0],[skinMat(0,0,'','#14100d'),kit,hairMat('#14100d','hair'),hairMat('#14100d','brow')]);root.add(m);root.updateMatrixWorld(true);m.bind(new THREE.Skeleton(bones));/* كتاف بعرض طبيعي */for(const[a,g]of[['aL',1],['aR',-1]]){B[a].position.x-=.12*g;B[a].position.y-=.22};m.castShadow=true;m.receiveShadow=!TOUCH;m.frustumCulled=false;scene.add(root);rigs.push({i,root,m,B,kit,hs:0,lod:1,p:Array(24).fill(0)})}
/* أربع ظلال لكل لاعب: نفس المجسم مبسوط عالأرض باتجاه كل كشاف. الـ stencil بيمنع الظل يغمق على حاله */
const flatMs=SUNS.map((l,k)=>{const m=new THREE.MeshBasicMaterial({color:'#04100a',transparent:true,opacity:[.34,.24,.27,.26][k],depthWrite:false,side:THREE.DoubleSide,fog:false,stencilWrite:true,stencilRef:k+1,stencilFunc:517,stencilZPass:7681});
 m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`vec4 wp_=modelMatrix*vec4(transformed,1.);wp_.xz-=vec2(${(l.dir.x/l.dir.y).toFixed(4)},${(l.dir.z/l.dir.y).toFixed(4)})*max(wp_.y,0.);wp_.y=1.95;vec4 mvPosition=viewMatrix*wp_;gl_Position=projectionMatrix*mvPosition;`)};m.customProgramCacheKey=()=>'flat'+k;return m});
for(const r of rigs)r.sh=flatMs.map((m,k)=>{const q=new THREE.SkinnedMesh(r.m.geometry,m);q.bind(r.m.skeleton,r.m.bindMatrix);q.frustumCulled=false;q.renderOrder=1+k*.01;r.root.add(q);return q});
const GKC=[{a:'#b7e03a',b:'#16181d',p:'plain'},{a:'#f08a2c',b:'#16181d',p:'plain'}],REFK={a:'#1b1d22',b:'#d9dde0',p:'plain',sh:'#1b1d22',so:'#1b1d22'},REFK2={a:'#e9e13b',b:'#1b1d22',p:'plain',sh:'#1b1d22',so:'#1b1d22'};
function kitUp(){if(!G)return;const dark=G.kits.some(k=>lum(k.a)<.2);[...G.all,...G.refs].forEach((p,i)=>{const k=p.ref?(dark?REFK2:REFK):p.gk?GKC[p.t]:G.kits[p.t],r=rigs[i],mt=r.kit,key=[p.boot,p.t,p.i,p.num,p.name,k.a,k.b,k.p,p.gk,p.ref].join();if(r.key!==key){const first=!mt.map;mt.map&&mt.map.dispose();mt.map=playerTex(p,k);if(first)mt.needsUpdate=true;r.key=key}
 r.hs=p.hs;const fk=p.ref?900+p.i:(k0=>{let h=7;for(const c of k0)h=(h*31+c.charCodeAt(0))%9973;return h})(p.name);r.m.material=[skinMat(p.tone,p.beard,p.gk?'#f2f2ee':'',p.hair,fk),mt,hairMat(p.hair,'hair',fk),hairMat(p.hair,'brow',fk)];r.m.geometry=bodyGeo[r.lod][r.hs];r.root.scale.set(p.size*p.wide,p.size,p.size*p.wide)})}
/* مستوى التفاصيل حسب حجم اللاعب على الشاشة، واللي برا الكاميرا ما بينرسم */
const lv_=new THREE.Vector3();function rigView(r,x,z){lv_.set(x,16,z);const d=lv_.distanceTo(camr.position),px=34*H*gl.getPixelRatio()/(2*d*Math.tan(camr.fov*.00873));lv_.project(camr);const m=1.12+Math.max(90/Math.max(d,60),24/(d*Math.tan(camr.fov*.00873))),vis=lv_.z<1&&Math.abs(lv_.x)<m&&Math.abs(lv_.y)<m+.2;r.root.visible=vis;const l=px>(r.lod?210:180)?0:1;if(l!==r.lod){r.lod=l;r.m.geometry=bodyGeo[l][r.hs]}for(let i=0;i<4;i++){const q=r.sh[i];q.visible=NIGHT&&i<PRE[Q.pre].sh;q.geometry=bodyGeo[1][r.hs]}return vis}
/* ============ الحركة ============
   الركض والركل من تسجيل بشر حقيقيين (moves-data.js). النص الفوقاني بينلعب من التسجيل، والرجلين بيمشوا على مسار القدم المسجّل
   بس مشدود على سرعة اللاعب الفعلية، فالقدم بتلزق بالأرض وما بتزحلق */
const UBN=['pel','sp','ch','head','aL','eL','wL','aR','eR','wR'],LBN=['hL','kL','fL','hR','kR','fR'],bin16=b=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);const a=new Int16Array(u.buffer),o=new Float32Array(a.length);for(let i=0;i<a.length;i++)o[i]=a[i]/32767;return o};
const CL=['walk','jog','run','fast'].map(k=>({...MOVES[k],q:bin16(MOVES[k].q)})),KC={...MOVES.kick,q:bin16(MOVES.kick.q)},FT=[0,0,0],LC={a:0,b:0,w:0,L:0,d:.2,z:5,h:1,x:0};
/* نخلط بين أقرب تسجيلين للسرعة */
function gaitAt(v){let i=0;while(i<2&&v>CL[i+1].v)i++;const A=CL[i],B=CL[i+1],w=clamp((v-A.v)/(B.v-A.v),0,1),x=smooth(80,172,v);LC.a=i;LC.b=i+1;LC.w=w;LC.x=x;LC.L=strideL(v);LC.d=lerp(lerp(A.d,B.d,w),.175,x);LC.z=lerp(lerp(A.z,B.z,w),7.6,x);LC.h=1+.18*x;return LC.L}
function foot(t){t-=Math.floor(t);const L=LC.L,d=LC.d,A=CL[LC.a].sw,B=CL[LC.b].sw,w=LC.w,m=(k,j)=>lerp(A[k][j],B[k][j],w),zon=LC.z,zof=zon-L*d;
 if(t<d){const u=t/d,r=smooth(.45,1,u);FT[0]=zon-L*t;FT[1]=ANK+m(0,1)*r+m(16,1)*(1-smooth(0,.2,u));FT[2]=u<.3?lerp(m(16,2),0,u/.3):m(0,2)*r;return}
 const f=(t-d)/(1-d)*16,k=Math.min(15,Math.floor(f)),u=f-k,g=j=>{const p0=m(Math.max(0,k-1),j),p1=m(k,j),p2=m(k+1,j),p3=m(Math.min(16,k+2),j);return p1+.5*u*(p2-p0+u*(2*p0-5*p1+4*p2-p3+u*(3*(p1-p2)+p3-p0)))};
 const kd=LC.x*Math.sin(clamp((f/16-.42)/.55,0,1)*Math.PI);/* السبرنت: الركبة بترتفع قدام */FT[0]=lerp(zof,zon,g(0))+2.1*kd;FT[1]=ANK+Math.max(0,g(1))*LC.h+1.5*kd;FT[2]=g(2)}
const qA=new THREE.Quaternion(),qB=new THREE.Quaternion(),qC=new THREE.Quaternion(),qD=new THREE.Quaternion(),setQ=(q,a,o)=>q.set(a[o],a[o+1],a[o+2],a[o+3]);
const sampQ=(C,n,NB,b,u,out)=>{const f=(u-Math.floor(u))*n,i=Math.floor(f)%n,j=(i+1)%n;setQ(out,C,(i*NB+b)*4);setQ(qD,C,(j*NB+b)*4);return out.slerp(qD,f-Math.floor(f))};
/* w = وزن الجسم، wa = وزن الذراعين (بينزل لما الذراع مشغولة بحركة ثانية) */
function mocapUpper(r,u,w,wa,yaw){for(let b=0;b<10;b++){const k=b>6?wa*(1-(r.wr||0)):b>3?wa:w;if(k<.01)continue;sampQ(CL[LC.a].q,32,10,b,u,qA);sampQ(CL[LC.b].q,32,10,b,u,qB);qA.slerp(qB,LC.w);if(LC.x>.02&&(b===4||b===7||b===5||b===8)){/* مرجحة أقوى للذراع بالسبرنت */sampQ(CL[LC.b].q,32,10,b,u+.5,qB);qB.slerp(qA,.5);qC.copy(qB).invert().multiply(qA);if(qC.w<0)qC.set(-qC.x,-qC.y,-qC.z,-qC.w);qC.set(qC.x*(1+.9*LC.x),qC.y*(1+.5*LC.x),qC.z*(1+.5*LC.x),qC.w).normalize();qA.copy(qB).multiply(qC)}if(b===1&&LC.x>0)qA.multiply(qC.set(Math.sin(.045*LC.x),0,0,Math.cos(.045*LC.x)));
  if(b===3){qC.set(0,Math.sin(yaw/2),0,Math.cos(yaw/2));qA.premultiply(qC)}r.B[UBN[b]].quaternion.slerp(qA,k)}}
/* الركلة: t بالثواني من لحظة لمس الكرة (سالب = رجوع الرجل) */
function mocapKick(r,t,w){const f=clamp((t-KC.t0)/(KC.t1-KC.t0),0,.999)*(KC.n-1),i=Math.floor(f),u=f-i;for(let b=0;b<16;b++){setQ(qA,KC.q,(i*16+b)*4);setQ(qB,KC.q,((i+1)*16+b)*4);qA.slerp(qB,u);r.B[b<10?UBN[b]:LBN[b-10]].quaternion.slerp(qA,b===3?w*.5:w)}return lerp(KC.hy[i],KC.hy[i+1],u)}
/* عظمتين: من مكان الكاحل بنحسب زاوية الفخذ والركبة */
function leg(z,y,hip){const dy=hip-y,D=clamp(hyp(z,dy),4.5,(L1+L2)*.997),f=Math.atan2(z,dy),k=Math.PI-Math.acos(clamp((L1*L1+L2*L2-D*D)/(2*L1*L2),-1,1)),b=Math.acos(clamp((L1*L1+D*D-L2*L2)/(2*L1*D),-1,1));return[-(f+b),k]}
/* q: 0ميل 1لف جانبي 2ارتفاع 3فخذL 4ركبةL 5فخذR 6ركبةR 7كتفL 8كوعL 9فتحL 10كتفR 11كوعR 12فتحR 13راس 14لف الصدر 15فتحةL 16فتحةR 17قدمL 18قدمR 19حوض 20ميل حوض 21لفة الراس */
function pose(r,p,dt,ball){
 const live=dt>.0005,raw=p.spd||0;r.v=lerp(r.v??raw,raw,Math.min(1,dt*12));const v=r.v,a=smooth(30,115,v),sp=smooth(130,175,v),on=smooth(4,24,v),t=G.time+r.i*1.7,ph=p.run,c=Math.cos(ph),s=Math.sin(ph);
 const ty=Math.atan2(p.fx,p.fy);let d=ty-(r.ry??ty);d=Math.atan2(Math.sin(d),Math.cos(d));const ry0=r.ry??ty;r.ry=ry0+d*Math.min(1,dt*16);
 if(live){const ac=clamp((raw-(r.pv??raw))/dt/520,-1,1),om=clamp((r.ry-ry0)/dt,-6,6);r.ac=lerp(r.ac||0,ac,Math.min(1,dt*7));r.bk=lerp(r.bk||0,clamp(-om*v*.00092,-.32,.32),Math.min(1,dt*7))}r.pv=raw;
 /* اتجاه الحركة نسبة للجسم: بيسمح بالمشي الجانبي ولورا وهو مواجه الكرة */
 const n=hyp(p.vx||0,p.vy||0),fw=n>3?(p.vx*p.fx+p.vy*p.fy)/n:1,lt=n>3?(p.vx*p.fy-p.vy*p.fx)/n:0;
 const L=gaitAt(v),uu=ph/6.28319,hyc=(()=>{const f=(uu-Math.floor(uu))*32,i=Math.floor(f)%32,j=(i+1)%32,q=f-Math.floor(f);return lerp(lerp(CL[LC.a].hy[i],CL[LC.a].hy[j],q),lerp(CL[LC.b].hy[i],CL[LC.b].hy[j],q),LC.w)})(),live_=G.state==='play'||G.state==='replay'?1:0,by=lerp(-.25-.75*live_+Math.sin(t*1.5)*.05,hyc-lerp(.55,1.5,sp*.5+a*.5),on),hip=HIP+by;
 foot(uu);const lz=FT[0]*fw*on,lx=FT[0]*lt*on,ly=lerp(ANK,FT[1],on),lp=FT[2]*on*Math.max(.2,fw),A=leg(lz,ly,hip);foot(uu+.5);const rz=FT[0]*fw*on,rx=FT[0]*lt*on,ryy=lerp(ANK,FT[1],on),rp=FT[2]*on*Math.max(.2,fw),B2=leg(rz,ryy,hip);
 const am=lerp(.34,.72,a)+.16*sp,el=lerp(.3,1.35,a)+.18*sp,lean=on*lerp(.03,.13,a)+.07*sp;
 let k=60,q=[lean,0,by,A[0],A[1],B2[0],B2[1],on*(.1*a+am*c)+.03,-lerp(.22,el-.28*a*c,on),.12+.05*a,on*(.1*a-am*c)+.03,-lerp(.22,el+.28*a*c,on),.12+.05*a,-lean*.4+Math.sin(t)*.03,on*c*lerp(.08,.2,a),.05+lx/hip,.05-rx/hip,lp-A[0]-A[1],rp-B2[0]-B2[1],-on*c*lerp(.07,.13,a),on*s*lerp(.035,.06,a),0];
 if(on<.5){const b=1-on*2;q[7]+=Math.sin(t*1.1)*.05*b;q[10]-=Math.sin(t*1.1)*.05*b;q[1]+=Math.sin(t*.55)*.025*b;q[15]+=.05*b;q[16]+=.05*b;q[9]-=.12*b;q[12]-=.12*b;q[0]+=.10*b*live_;q[8]-=.25*b*live_;q[11]-=.25*b*live_}
 /* الراس بيلحق الكرة */
 if(ball&&!p.ce){let h=Math.atan2(ball.x-p.x,ball.y-p.y)-r.ry;h=Math.atan2(Math.sin(h),Math.cos(h));if(Math.abs(h)<2.2)q[21]=clamp(h,-1.05,1.05);const bd=hyp(ball.x-p.x,ball.y-p.y);if(bd<34)q[13]+=.32*(1-bd/60)}
 /* الجسم بيسبق اللفّة: الراس أول، بعده الصدر */
 r.ld=lerp(r.ld||0,clamp(d,-1.1,1.1)*on,Math.min(1,dt*10));if(!p.gk){q[14]+=r.ld*.3;q[21]=clamp((ball&&ball.own===p?q[21]*.35:q[21])+r.ld*.7,-1.1,1.1)}
 /* وقفة لاعب جاهز: ركب مرخية، وزنه بينتقل من رجل لرجل، وذراعين مرخيين مش عمودين */
 if(on<.99&&!p.gk&&!p.ref&&live_){const b=1-on,sw=Math.sin(t*1.25+r.i)*.6+Math.sin(t*.53+r.i*2.1)*.4,br=Math.sin(t*2.1),o=ball&&ball.own===p,h2=hip-.34*b,g=leg(lz+.7*b*(o?-1:.4),ly,h2),e=leg(rz-.5*b*(o?-1.6:.4),ryy,h2);q[2]-=.34*b;q[3]=lerp(q[3],g[0],b);q[4]=lerp(q[4],g[1],b);q[5]=lerp(q[5],e[0],b);q[6]=lerp(q[6],e[1],b);q[17]=lerp(q[17],-g[0]-g[1],b);q[18]=lerp(q[18],-e[0]-e[1],b);q[0]+=(.035+br*.012)*b;q[1]+=sw*.05*b;q[20]+=sw*.07*b;q[14]+=sw*.06*b;q[7]+=(-.12+sw*.07)*b;q[10]+=(-.12-sw*.07)*b;q[8]-=(.26+sw*.08)*b;q[11]-=(.26-sw*.08)*b;q[9]+=.07*b;q[12]+=.07*b;q[15]+=(-.03-sw*.04)*b;q[16]+=(-.03+sw*.04)*b}
 let act=0;
 if(p.gk&&a<.75&&!p.hold){const g=leg(lz,ly,hip-2.2),h=leg(rz,ryy,hip-2.2);q[0]=.34;q[2]=by-2.2;q[3]=g[0];q[4]=g[1];q[5]=h[0];q[6]=h[1];q[17]=lp-g[0]-g[1];q[18]=rp-h[0]-h[1];q[9]=q[12]=.5;q[7]=q[10]=-.4;q[8]=q[11]=-.95;q[15]+=.16;q[16]+=.16;q[13]-=.2}
 if(p.hold){q[7]=q[10]=-.85;q[8]=q[11]=-1.25;q[9]=q[12]=-.22}
 if(p.wind&&p.spd<60){q[0]=lerp(q[0],.02,.6);q[9]=.8;q[12]=.4;q[14]-=.28}
 const old=(o,kk)=>{for(let i=0;i<17;i++)q[i]=o[i];q[17]=clamp(-(q[3]+q[4])*.75,-.35,.75);q[18]=clamp(-(q[5]+q[6])*.75,-.35,.75);q[19]=q[20]=0;k=kk;act=1};
 const dvR=p.dive>0||p.fallk>0;
 if(p.fall>0){const u=p.fall;u>1.2?old([.75,.25,-7,-.5,1.2,.2,.8,-1.2,-.5,.5,-1.2,-.5,.5,.2,0,.1,.1],14):u>.4?old([-1.3,.3,-15,-.75,1.25,-.12,.3,-.5,-1.1,.5,.3,-.5,.7,.6,.15,.1,.14],11):old([.8,0,-9,-1.5,2.05,-.5,1.7,-.5,-.5,.4,-.4,-.6,.4,.1,0,.1,.1],11)}
 else if(p.slide>0)old([-1.12,0,-14.2,-.6,1.55,-.42,.06,.8,-.5,.7,.7,-.4,.7,.55,0,.1,.12],24);
 else if(dvR){/* ارتماء: دفعة، طيران ممدود عند ارتفاع الكرة، هبوط عالجنب، وقيام */const s=(p.dv||1)*(p.fx>0?1:-1),T=p.dive>0?p.dT:.9,z=p.dz||10,up=clamp(T/.2,0,1),dn=smooth(.34,.62,T),ro=lerp(z>30?1.05:1.42,1.5,dn),hp=lerp(lerp(15,clamp(z*.8,6,26),up),4.6,dn);
  if(p.dive<=0&&p.fallk<.3)old([.7,0,-9.5,-1.4,2.0,-.6,1.6,-.7,-.6,.4,-.7,-.6,.4,0,0,.1,.1],12);
  else{const L_=s<0,hi=-2.95,lo=lerp(-2.7,-2.3,dn);old([.02,ro*up*s,hp-18.4-ro*up*2.4,L_?-.1:-.75*up,L_?.18:1.15,L_?-.75*up:-.1,L_?1.15:.18,L_?hi:lo,-.14,L_?.05:.16,L_?lo:hi,-.14,L_?.16:.05,-.25,0,.08,.08],T<.22?22:15)}}
 else if(p.stun>.1)old([.5,.08,-3.2,-.85,1.35,-.15,.95,-.6,-.7,.45,-.4,-.7,.45,.25,0,.08,.08],12);
 if(p.jump>0&&!act){/* قفزة الراسية */const u=1-clamp(p.jump/.5,0,1),h=Math.sin(u*Math.PI),nod=smooth(.25,.5,u)*(1-smooth(.6,1,u)),hh=clamp((p.jz||34)-32,1,10);q[2]=by+h*hh;q[0]=lerp(-.22,.34,nod);q[13]=lerp(-.25,.42,nod);q[3]=-.25*h;q[4]=.95*h;q[5]=.1*h;q[6]=1.2*h;q[17]=q[18]=.5*h;q[7]=-.7;q[10]=-.7;q[8]=q[11]=-1.1;q[9]=q[12]=.75;if(p.gk){q[7]=q[10]=-2.9;q[8]=q[11]=-.2;q[9]=q[12]=.05}k=26}
 if(p.thr>0&&!act){const u=p.thr>=.5?0:1-p.thr/.35,w=smooth(0,.5,u);q[7]=q[10]=lerp(-3.25,-1.75,w);q[8]=q[11]=lerp(-1.0,-.2,w);q[9]=q[12]=-.12;q[0]=lerp(-.22,.3,w);k=24}
 if(p.chest>0&&!act){q[0]=-.24;q[9]=q[12]=.75;q[7]=q[10]=-.3;q[13]=.45;k=20}
 if(p.tak>0&&!act&&!(p.kickT>0)){/* قطع بالرجل: خطوة طويلة ومدّة رجل */const e=smooth(0,.14,p.tak)*(1-smooth(.34,.45,p.tak));k=Math.max(k,34);q[0]=lerp(q[0],.1,e);q[5]=lerp(q[5],-1.12,e);q[6]=lerp(q[6],.16,e);q[18]=lerp(q[18],.1,e);q[2]=lerp(q[2],-3.6,e);q[3]=lerp(q[3],-.05,e);q[4]=lerp(q[4],1.05,e);q[17]=lerp(q[17],-.4,e);q[9]=lerp(q[9],.7,e);q[12]=lerp(q[12],.6,e)}
 /* فرملة ولفّة: نزول بالحوض، رجلين مفتوحين، وذراعين للتوازن */
 if(p.trn>.05&&!act){const e=Math.min(1,p.trn);q[2]-=2.6*e;q[0]+=.12*e;q[15]+=.15*e;q[16]+=.15*e;q[9]+=.38*e;q[12]+=.38*e;q[3]-=.22*e;q[4]+=.42*e;q[5]-=.22*e;q[6]+=.42*e;q[17]-=.2*e;q[18]-=.2*e}
 /* مهارات المبارزة */
 if(p.mk&&!act){const u=clamp(p.mt/MOVES1[p.mk].T,0,1),e=Math.sin(u*Math.PI);if(p.mk==='step'){const s=p.ms>0;q[1]-=.24*e*p.ms;q[s?5:3]-=.75*e;q[s?6:4]+=.55*e;q[s?16:15]+=.55*Math.sin(u*6.283);q[2]-=2.2*e;q[9]+=.5*e;q[12]+=.5*e}else if(p.mk==='roul'){q[2]-=1.8*e;q[9]=q[12]=.95;q[3]-=.35*Math.sin(u*12.6);q[5]+=.35*Math.sin(u*12.6);q[4]+=.4*e;q[6]+=.4*e}else if(p.mk==='drag'){q[0]-=.16*e;q[5]-=.7*e;q[6]+=.5*e;q[18]+=.5*e;q[2]-=1.6*e}else{q[5]+=.7*e;q[6]+=1.3*e;q[0]+=.2*e}k=30}
 if(p.trip&&p.stun<=.05)p.trip=0;if(p.trip&&p.stun>.1){old([.62,.35,-6.5,-.9,1.6,.35,.6,-1.3,-.4,.9,-.3,-.5,1.0,.1,0,.25,.1],15)}
 if(p.bump>0&&!act){/* كتف بكتف: ميلان وذراع للتوازن */const e=smooth(0,.16,p.bump),s=clamp(p.bs||0,-1,1);q[1]+=s*.17*e;q[14]+=s*.22*e;q[9]=lerp(q[9],.85,e*(s>0?1:.4));q[12]=lerp(q[12],.85,e*(s>0?.4:1));q[8]=lerp(q[8],-.9,e*.5);q[11]=lerp(q[11],-.9,e*.5);k=Math.max(k,26)}
 if(p.ref&&p.sig>0){const w=smooth(0,.3,p.sig);if(p.sk==='yellow'||p.sk==='red'||p.sk==='flag'){q[10]=lerp(q[10],-3.0,w);q[11]=-.08;q[12]=.12}else if(p.sk==='pen'){q[10]=lerp(q[10],-1.05,w);q[11]=-.05}else{const s=(p.sd||1)*(p.fy>0?1:-1);if(s>0){q[9]=1.5*w;q[7]=0;q[8]=-.05}else{q[12]=1.5*w;q[10]=0;q[11]=-.05}}k=14}
 const ca=p.ce&&!act?celAuth(r,p,q):0;if(ca)k=ca===1?20:12;else if(!p.ce)r.cg=0;
 r.k=act?k:lerp(r.k??k,k,Math.min(1,dt*7));const z=1-Math.exp(-dt*r.k),P=r.p;for(let i=0;i<22;i++)P[i]+=(q[i]-P[i])*(i===21?1-Math.exp(-dt*9):z);const B=r.B,lie=P[0]<-.4;
 r.root.position.set(p.x-HX,0,p.y-HY);r.root.rotation.y=r.ry+(p.spin||0);const up=act?0:1;B.root.rotation.set(clamp((r.ac||0)*.19,-.21,.17)*up,0,(r.bk||0)*up);r.kit.userData.v.value=Math.min(1,v/170);
 B.body.position.y=P[2]+(Math.abs(P[1])>.2?Math.abs(P[1])*2.4:0);const pr=lie?P[0]:P[0]*.4;B.pel.rotation.set(pr,P[19]-(act?P[14]*.6:0),P[1]+P[20]);B.sp.rotation.set(lie?.25:P[0]*.35,P[14]*.6-P[19]*.5,-P[20]*.8);B.ch.rotation.set(lie?.25:P[0]*.25,P[14]*.7-P[19]*.5,-P[20]*.4);B.head.rotation.set(P[13]-P[0]*.5,P[21]-P[14]*1.1,-(r.bk||0)*.6*up);
 const u=lie?0:pr;B.hL.rotation.set(P[3]-u,-P[19]*.8,P[15]-P[20]);B.kL.rotation.set(P[4],0,0);B.fL.rotation.set(clamp(P[17],-.6,1.1),0,0);B.hR.rotation.set(P[5]-u,-P[19]*.8,-P[16]-P[20]);B.kR.rotation.set(P[6],0,0);B.fR.rotation.set(clamp(P[18],-.6,1.1),0,0);
 B.aL.rotation.set(P[7],-.28*a*up,P[9]);B.eL.rotation.set(P[8],0,0);B.aR.rotation.set(P[10],.28*a*up,-P[12]);B.eR.rotation.set(P[11],0,0);B.wL.quaternion.identity();B.wR.quaternion.identity();
 const busy=act||ca===1||p.hold||p.thr>0||p.jump>0||p.chest>0||p.gk&&a<.75||p.ref&&p.sig>0,fwd_=Math.max(0,fw),wT=busy?0:on*fwd_,wA=busy||ca===2||p.tak>0?0:on*fwd_*(1-.55*smooth(0,.16,p.bump||0));r.wu=lerp(r.wu??wT,wT,live?Math.min(1,dt*12):1);r.wa=lerp(r.wa??wA,wA,live?Math.min(1,dt*12):1);r.wr=lerp(r.wr??0,ca===3?1:0,Math.min(1,dt*10));
 if(r.wu>.01){mocapUpper(r,uu,r.wu,r.wa,(P[21])*r.wu);qA.set(0,0,0,1);/* الفخذ باتجاه الأرض مهما لف الحوض */for(const h of['hL','hR']){const f=h==='hL'?3:5;qB.set(Math.sin(P[f]/2),0,0,Math.cos(P[f]/2));qC.setFromAxisAngle(ZX,h==='hL'?P[15]-.05:-P[16]+.05);qC.multiply(qB);qB.copy(B.pel.quaternion).invert().multiply(qC);B[h].quaternion.slerp(qB,r.wu)}}
 /* الركلة المسجّلة فوق الركض */
 const kt=p.kw>0?-p.kw:p.kickT>0?.45-p.kickT:9,kw_=kt<1&&!act&&!p.gk?smooth(-.17,-.09,kt)*(1-smooth(.17,.42,kt))*lerp(.72,1,p.kickP??.7):0;r.kw=live?lerp(r.kw||0,kw_,Math.min(1,dt*30)):kw_;if(r.kw>.01&&kt<1){const h=mocapKick(r,kt,r.kw);B.body.position.y=lerp(B.body.position.y,h,r.kw)}
 if(p.ce&&!act||r.cb<1||r.ex&&Math.abs(r.ex[0])>.01)celFinish(r,act?{...p,ce:''}:p,dt);else{if(r.last){r.last=null;r.ckey='';r.cb=1}handAim(r,p,dt)}
 feet(r,p,uu,v,on,!act&&!p.ce&&r.kw<.05&&!(p.tak>0)&&!(p.jump>0)&&!(p.mk),dt,ball);
 if(G.state==='goal'&&!r.last&&!p.ce)celKeep(r)}
/* آخر وضعية قبل ما يبدأ الاحتفال */const celKeep=r=>{r.keep=r.keep||CBN.map(()=>new THREE.Quaternion());CBN.forEach((n,i)=>r.keep[i].copy(r.B[n].quaternion));r.keepy=r.B.body.position.y;r.kt=G.time};
const ZX=new THREE.Vector3(0,0,1);
/* تثبيت القدم: من لحظة ما تدعس لحد ما ترتفع، بتضل بنفس النقطة على العشب والرجل بتنحسب عليها. ورجل اللمسة بتطلع لعند الكرة نفسها */
const fH=new THREE.Vector3(),fK=new THREE.Vector3(),fA=new THREE.Vector3(),fT=new THREE.Vector3(),fX=new THREE.Vector3(),fu=new THREE.Vector3(),fw_=new THREE.Vector3(),LEGN=[['hL','kL','fL'],['hR','kR','fR']],FMAX=6.5;
function legTo(r,n){/* عظمتين بالعالم: الركبة أول، وبعدها الفخذ، واتجاه القدم بيضل زي ما هو */const B=r.B,h=B[n[0]],k=B[n[1]],f=B[n[2]],a=fK.distanceTo(fH),b=fA.distanceTo(fK),D=clamp(fT.distanceTo(fH),(a+b)*.35,(a+b)*.997),D0=fA.distanceTo(fH),an=d=>Math.PI-Math.acos(clamp((a*a+b*b-d*d)/(2*a*b),-1,1)),dk=an(D)-an(D0);
 f.getWorldQuaternion(qC);fX.setFromMatrixColumn(k.matrixWorld,0).normalize();qA.setFromAxisAngle(fX,dk);fu.copy(fA).sub(fK).applyQuaternion(qA).add(fK).sub(fH).normalize();fw_.copy(fT).sub(fH).normalize();qB.setFromUnitVectors(fu,fw_);
 k.rotateX(dk);h.parent.getWorldQuaternion(qD);qA.copy(qD).invert().multiply(qB).multiply(qD);h.quaternion.premultiply(qA);h.updateMatrixWorld(true);k.getWorldQuaternion(qA);f.quaternion.copy(qA.invert().multiply(qC))}
function feet(r,p,uu,v,on,ok,dt,ball){const F=r.ft||(r.ft=[0,1].map(()=>({on:0,c:0,x:0,z:0,ox:0,oz:0,s:0})));if(!ok||p.x!==p.x){for(const q of F){q.on=0;q.ox=q.oz=q.s=0}return}
 r.root.updateMatrixWorld(true);const own_=ball&&ball.own===G.act[r.i]&&!p.gk&&v>18;
 r.gy=Math.min(...LEGN.map(n=>{const m=r.B[n[2]].matrixWorld;return Math.min(fX.set(0,-1.687,-1.1).applyMatrix4(m).y,fu.set(0,-1.687,3).applyMatrix4(m).y)}));r.gy=clamp(r.gy,-1,1.2);
 for(let i=0;i<2;i++){const q=F[i],n=LEGN[i],u=uu+i*.5-Math.floor(uu+i*.5),idle=v<14;fA.setFromMatrixPosition(r.B[n[2]].matrixWorld);/* نقطة التلامس: الكعب أو المشط، الأوطى فيهم */const fm=r.B[n[2]].matrixWorld;fX.set(0,-1.687,-1.1).applyMatrix4(fm);fu.set(0,-1.687,3).applyMatrix4(fm);const c=fu.y<fX.y+.15?1:0,g=c?fu:fX;let lift=0,st=idle?q.s<=0:g.y<r.gy+.75&&u<.55;
  if(q.s>0){q.s-=dt;lift=Math.sin(clamp(q.s/.2,0,1)*Math.PI)*1.8;if(!idle)q.s=0}
  if(st){if(!q.on||q.c!==c||Math.hypot(q.x-g.x,q.z-g.z)>24){q.on=1;q.c=c;q.x=g.x+q.ox;q.z=g.z+q.oz}q.ox=q.x-g.x;q.oz=q.z-g.z;const m=Math.hypot(q.ox,q.oz);if(m>(idle?4.2:FMAX)){if(idle&&F[1-i].s<=0){q.s=.2;q.on=0}else{const w=Math.min(1,FMAX/m);q.ox*=w;q.oz*=w;q.x=g.x+q.ox;q.z=g.z+q.oz}}}
  else{q.on=0;const w=Math.exp(-dt*(idle?14:16));q.ox*=w;q.oz*=w}
  fT.set(fA.x+q.ox,fA.y+lift,fA.z+q.oz);
  if(own_&&i===1&&u>.66&&u<.99){/* الدفشة: وجه البوت بيوصل لورا الكرة بالزبط */const w=Math.sin((u-.66)/.33*Math.PI)*.85,bx=ball.x-HX-p.fx*5.6-fT.x,bz=ball.y-HY-p.fy*5.6-fT.z,m=Math.hypot(bx,bz)||1,c=Math.min(m,6)/m*w;fT.x+=bx*c;fT.z+=bz*c;fT.y-=Math.max(0,fA.y-ANK-1.6)*w*.6}
  if(Math.abs(fT.x-fA.x)+Math.abs(fT.z-fA.z)+Math.abs(fT.y-fA.y)<.04)continue;fH.setFromMatrixPosition(r.B[n[0]].matrixWorld);fK.setFromMatrixPosition(r.B[n[1]].matrixWorld);legTo(r,n)}}
