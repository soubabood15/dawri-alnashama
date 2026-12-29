'use strict';
/* ============ جسم اللاعب: مجسم بشري حقيقي (body-data.js) مربوط بهيكل عظمي، بمستويين تفاصيل ============ */
const BN=['root','body','pel','sp','ch','head','hL','kL','fL','hR','kR','fR','aL','eL','wL','aR','eR','wR'];
const BPA={root:null,body:'root',pel:'body',sp:'pel',ch:'sp',head:'ch',hL:'pel',kL:'hL',fL:'kL',hR:'pel',kR:'hR',fR:'kR',aL:'ch',eL:'aL',wL:'eL',aR:'ch',eR:'aR',wR:'eR'},BJ={root:[0,0,0],body:[0,0,0],...BODY.joints};
const HIP=BJ.hL[1],L1=BJ.hL[1]-BJ.kL[1],L2=BJ.kL[1]-BJ.fL[1],ANK=BJ.fL[1];
/* bodyGeo[مستوى][0] */
const bodyGeo=(()=>{const bin=(b,T)=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new T(u.buffer)},n=BODY.n,F=(a,k,c)=>{const o=new Float32Array(a.length);for(let i=0;i<a.length;i++)o[i]=a[i]*k;return new THREE.Float32BufferAttribute(o,c)};
 const A={position:F(bin(BODY.pos,Int16Array),1/800,3),normal:F(bin(BODY.nor,Int8Array),1/127,3),uv:F(bin(BODY.uv,Uint16Array),1/65535,2),skinWeight:F(bin(BODY.sw,Uint8Array),1/255,4),skinIndex:new THREE.Uint16BufferAttribute(Uint16Array.from(bin(BODY.si,Uint8Array)),4),aM:F(bin(BODY.mask,Uint8Array),1,1)};
 {const hi=bin(BODY.hi,Uint16Array),hp=bin(BODY.hp,Int16Array),hn=bin(BODY.hn,Int8Array),mk=()=>new Float32Array(n*3),P1=mk(),P2=mk(),N1=mk(),N2=mk();hi.forEach((v,i)=>{for(let k=0;k<3;k++){P1[v*3+k]=hp[i*6+k]/800;P2[v*3+k]=hp[i*6+3+k]/800;N1[v*3+k]=hn[i*6+k]/127-A.normal.array[v*3+k];N2[v*3+k]=hn[i*6+3+k]/127-A.normal.array[v*3+k]}});for(const[k,a]of[['aH1',P1],['aH2',P2],['aN1',N1],['aN2',N2]])A[k]=new THREE.Float32BufferAttribute(a,3)}
 /* قصّة اللبس: قميص على قد الجسم طرفه عند الحوض، وشورت لفوق الركبة بشوي، والجورب فوق الجلد */
 {const P=A.position.array,N=A.normal.array,S_=k=>new Set(BODY.lod.flatMap(L=>[...bin(L[k],Uint16Array)]));
  for(const v of S_('tee')){const y=P[v*3+1];if(y<20.6){const u=(20.6-y)/4.86;P[v*3+1]=20.6-(20.6-y)*.84;P[v*3]*=1-.05*u;P[v*3+2]=.75+(P[v*3+2]-.75)*(1-.05*u)}}
  for(const v of S_('short')){const y=P[v*3+1];if(y<15.6){const u=(15.6-y)/3.17,c=Math.sign(P[v*3])*2.15;P[v*3+1]=15.6-(15.6-y)*1.33;if(Math.abs(P[v*3])>.5)P[v*3]=c+(P[v*3]-c)*(1-.05*u)}}
  for(const v of S_('limb')){const y=P[v*3+1];if(y<9.3&&Math.abs(P[v*3])<4){const d=.24*Math.min(1,(9.3-y)/.5);for(let j=0;j<3;j++)P[v*3+j]-=N[v*3+j]*d}}}
 return BODY.lod.map((L,li)=>{const g=new THREE.BufferGeometry(),ix=[],P=A.position.array,H=hairShells(P,bin(L.head,Uint16Array),HSH[li]),nv=H.v.length,tot=n+nv*H.N,sh=new Float32Array(tot),at=new Map(H.v.map((v,i)=>[v,i]));
  /* رؤوس طبقات الشعر بتنضاف بعد رؤوس الجسم */for(const k in A){const a=A[k].array,z=A[k].itemSize,o=new a.constructor(tot*z);o.set(a);for(let j=0;j<H.N;j++)H.v.forEach((v,i)=>{for(let q=0;q<z;q++)o[(n+j*nv+i)*z+q]=a[v*z+q]});g.setAttribute(k,k==='skinIndex'?new THREE.Uint16BufferAttribute(o,z):new THREE.Float32BufferAttribute(o,z))}
  for(let j=0;j<H.N;j++)sh.fill((j+1)/H.N,n+j*nv,n+(j+1)*nv);g.setAttribute('aSh',new THREE.Float32BufferAttribute(sh,1));
  [['head','limb','eyes'],['tee','short','sock','boot','stud'],['hair'],['brow']].forEach((l,m)=>{const st=ix.length;for(const k of l)if(k==='hair'){for(let j=0;j<H.N;j++)for(const v of H.t)ix.push(n+j*nv+at.get(v))}else if(L[k])for(const v of bin(L[k],Uint16Array))ix.push(v);if(ix.length>st)g.addGroup(st,ix.length-st,m)});g.setIndex(ix);
  clothAttr(g,g.attributes.position.array,g.attributes.skinWeight.array,g.attributes.skinIndex.array,n,bin(L.tee,Uint16Array),bin(L.short,Uint16Array));return[g,g,g,g]})})();
/* الصور */
const IMG={},bodyReady=Promise.all([['s0',BODY.tex.skin[0]],['s1',BODY.tex.skin[1]],['s2',BODY.tex.skin[2]],['s3',BODY.tex.skin[3]],['brow',BODY.tex.brow],['nrm',BODY.tex.nrm],['ao',BODY.tex.ao],['boot',BODY.tex.boot]].map(([k,u])=>{const i=new Image();i.src=u;IMG[k]=i;return i.decode().catch(()=>{}).then(()=>{if(IMT[k]){IMT[k].needsUpdate=true}})}));
const IMT={};for(const k of['s0','s1','s2','s3','brow','nrm']){const t=IMT[k]=new THREE.CanvasTexture(IMG[k]);t.needsUpdate=false;t.version=0;if(k!=='nrm')t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8}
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
const SKEYS=[],skinMs={};function skinMat(tone,beard,wear,hair,fk=0,fa,st=0){const key=[tone,beard,wear,hair,fk,fa,st===9].join();if(skinMs[key])return skinMs[key];const[glove,ga,sl,sb]=(wear||'///').split('/');const m=new THREE.MeshStandardMaterial({map:IMT['s'+tone],roughness:.54,metalness:0,color:['#e9ebe6','#e2e6e0','#e2e2da','#f2ece8'][tone]}),f=fa||faceOf(fk);m.color.multiplyScalar(1.28);
 m.onBeforeCompile=s=>{faceU(s,f);s.uniforms.uBd={value:[.22,.6,.95,.03][beard]};s.uniforms.uBc={value:new THREE.Color(hair)};s.uniforms.uGl={value:new THREE.Color(glove||'#000')};s.uniforms.uHg={value:glove?1:0};s.uniforms.uGa={value:new THREE.Color(ga||'#000')};s.uniforms.uSl={value:new THREE.Color(sl||'#000')};s.uniforms.uSb={value:new THREE.Color(sb||'#000')};s.uniforms.uSv={value:sl?1:0};
  s.vertexShader='attribute float aM;attribute vec3 aH1,aH2,aN1,aN2;varying float vM,vO,vP_;varying vec3 vQ;uniform float uSv;\n'+FACE+s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n{float h=hnd();objectNormal=normalize(objectNormal+aN1*max(h,0.)+aN2*max(-h,0.));}').replace('#include <begin_vertex>','#include <begin_vertex>\n{float h=hnd();transformed+=aH1*max(h,0.)+aH2*max(-h,0.);}vM=aM;vQ=position;vO=max(bindMatrixInverse[1][3],0.);if(aM<190.||aM>240.)transformed=exprM(faceM(transformed),position,uv);'+(glove?'if(aM>190.&&aM<240.)transformed+=normal*mix(.17,.30,smoothstep(16.3,17.,position.y));':'')+'vP_=normal.x*sign(position.x);if(uSv>.5&&abs(position.x)>3.2&&position.y>17.35&&position.y<27.&&position.y>16.){float t_=smoothstep(17.3,20.5,position.y);transformed+=normal*(.15+.08*t_+.05*sin(position.y*3.1+position.z*2.+position.x)*t_);}').replace('#include <skinning_pars_vertex>',EXPR+'\n/* شكل اليد: 1 قبضة، -1 مفتوحة. يسار ويمين بخانة وحدة */\nfloat hnd(){float c=bindMatrixInverse[3][3],a=floor(c/128.);return(position.x>0.?c-a*128.:a)/60.-1.;}\n');
  s.uniforms.uHb={value:st===9?.22:1};s.fragmentShader='float scp_=0.;uniform float uHb;uniform float uBd,uHg,uSv;uniform vec3 uBc,uGl,uGa,uSl,uSb;varying float vM,vO,vP_;varying vec3 vQ;\n'+NOISE+HAIR0+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  float px_=fwidth(vQ.y),nr_=1.-smoothstep(.02,.09,px_);
  if(vM<130.&&vQ.y>28.){/* اللحية: فك وذقن وشارب، بتوصل للسوالف */float x_=abs(vQ.x),up_=30.05+1.0*smoothstep(.55,1.45,x_),jw=smoothstep(up_+.14,up_-.14,vQ.y)*smoothstep(28.9,29.5,vQ.y+max(0.,vQ.z-1.6)*.35)*smoothstep(.75,1.25,vQ.z)+smoothstep(1.2,1.38,x_)*smoothstep(1.75,1.5,vQ.z)*smoothstep(.95,1.1,vQ.z)*step(29.9,vQ.y)*step(vQ.y,31.2),ms=smoothstep(.15,.07,abs(vQ.y-30.60+x_*.16))*smoothstep(.66,.5,x_)*step(2.,vQ.z),lp=smoothstep(.5,.4,x_)*smoothstep(.2,.13,abs(vQ.y-30.27))*step(2.2,vQ.z);
   float b=clamp(max(jw,ms),0.,1.)*(1.-lp)*uBd,n=vn(vQ.xy*30.+vQ.z*23.)*.5+vn(vQ.xy*67.+vQ.z*31.)*.5;n=mix(.5,n,nr_);diffuseColor.rgb=mix(diffuseColor.rgb,uBc*.8,clamp(b*(.30+1.0*n),0.,.93));
   if(vQ.y>28.6)diffuseColor.rgb*=mix(1.,.90+.2*fbm(vQ.xy*7.+vQ.z*5.),nr_);}
  /* فروة الراس تحت الشعر بلونه، فما بتبين فراغات */
  if(vM<130.){float hl=hairLine(vQ)+(vn(vQ.xz*9.)-.5)*.3;scp_=smoothstep(-.15,.3,hl)*uHb;diffuseColor.rgb=mix(diffuseColor.rgb,uBc*.42,scp_*.92);}
  if(vMapUv.y<.08&&vMapUv.x>.55&&vMapUv.x<.625&&vQ.y>29.5&&vQ.y<30.8&&vQ.z>.7)diffuseColor.rgb=mix(vec3(.10,.022,.02),vec3(.72,.69,.62),smoothstep(.04,.2,vO)*smoothstep(30.31,30.35,vQ.y)*step(.5925,vMapUv.x)*smoothstep(2.8,2.9,vQ.z)*smoothstep(.42,.3,abs(vQ.x)));
  if(vM>=130.&&vM<240.&&uHg>.5){/* قفاز: ظهر ملوّن، كف مطاط، وشبّاصة عالرسغ */float pm=smoothstep(.1,-.25,vP_),n_=.86+.2*vn(vQ.xy*9.);vec3 bk=mix(uGl,uGa,smoothstep(.06,.0,abs(abs(vQ.y-15.45)-.2)-.09));bk=mix(bk,uGa,smoothstep(16.15,16.25,vQ.y));diffuseColor.rgb=mix(bk,vec3(.72,.71,.66),pm*smoothstep(16.3,16.1,vQ.y))*n_;}
  if(uSv>.5&&abs(vQ.x)>3.2&&vQ.y>17.35&&vQ.y<27.&&vM<130.){float f_=vn(vec2(vQ.y*1.7+vQ.z*.8,vQ.x*1.3+vQ.z)),r_=1.-abs(fract(vQ.y*.42+f_*.9)*2.-1.);diffuseColor.rgb=mix(uSb,uSl,smoothstep(18.,18.08,vQ.y))*(.80+.30*r_*r_*f_+.06*sin(vQ.y*60.)*step(vQ.y,18.));}`).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
  if(scp_>.3&&vM<130.)roughnessFactor=1.;else if(vM>240.)roughnessFactor=.12;else if(uSv>.5&&abs(vQ.x)>3.2&&vQ.y>17.35&&vQ.y<27.||uHg>.5&&vM>130.)roughnessFactor=.9;else if(vQ.y>28.6)roughnessFactor=mix(.60,.44,smoothstep(.9,.2,abs(vQ.x))*smoothstep(30.3,31.,vQ.y));`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  if(nr_>0.&&vM<130.){vec2 e=vec2(.02,0.);vec3 k=vQ*vec3(58.);float a=vn(k.xy+k.z),bx_=vn(k.xy+k.z+vec2(.6,0.))-a,by_=vn(k.xy+k.z+vec2(0.,.6))-a;normal=normalize(normal+vec3(bx_,by_,0.)*.10*nr_);}`).replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  #if NUM_DIR_LIGHTS > 0
  if(vM<240.){float nl=dot(normal,directionalLights[0].direction);float sc=smoothstep(-.4,.02,nl)*(1.-smoothstep(.02,.5,nl));reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(.44,.20,.13)*sc*.16;}
  #endif`)};m.customProgramCacheKey=()=>'skin'+(glove?1:0);return keep(skinMs,key,m)}
/* بنحتفظ بآخر 90 مادة وبنتخلص من القديم، عشان الذاكرة ما تكبر مع كل مباراة */
const keep=(o,k,m)=>{o[k]=m;SKEYS.push([o,k]);if(SKEYS.length>200){const[a,b]=SKEYS.shift();if(a[b]&&!rigs.some(r=>r.m.material.includes&&r.m.material.includes(a[b]))){a[b].dispose();delete a[b]}else SKEYS.push([a,b])}return m};
const hairMs={};const hairMat=(c,k,fk=0,st=0,fa)=>{const key=[c,k,fk,st,fa].join();if(hairMs[key])return hairMs[key];const f=fa||faceOf(fk),br=k==='brow',m=new THREE.MeshStandardMaterial(br?{map:IMT.brow,color:c,roughness:.9,alphaTest:.22,alphaToCoverage:true,side:THREE.DoubleSide}:{color:c,roughness:.82});
 m.onBeforeCompile=s=>{faceU(s,f);s.vertexShader=(br?'':'attribute float aSh;varying float vH,vL;varying vec3 vQ,vT;\n'+HAIR0)+FACE+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=exprM(faceM(transformed),position,uv);'+(br?'':`{float L=hairLen(position),h=aSh;vec3 cb=vec3(uH2.x,0.,uH2.y)*L;cb-=normal*dot(cb,normal);transformed+=normal*L*h*(1.-.35*h*length(vec2(uH2.x,uH2.y)))+cb*h*h*.9;vQ=position;vH=h;vL=L;vT=normalize(normalMatrix*(normal*.6+cb*h*2.));}`)).replace('#include <skinning_pars_vertex>',EXPR);
  if(!br){const H=HAIRS[st]||HAIRS[0];s.uniforms.uH1={value:new THREE.Quaternion(H[1],H[2],H[3],0)};s.uniforms.uH2={value:new THREE.Quaternion(H[4],H[5],H[6],0)};s.uniforms.uHm={value:H[7]};
   s.fragmentShader='uniform vec4 uH2;varying float vH,vL;varying vec3 vQ,vT;\n'+NOISE+HAIRF+HAIR0.replace('uniform vec4 uH1,uH2;','uniform vec4 uH1;')+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {float ln=hairLine(vQ),px=fwidth(vQ.y)+fwidth(vQ.x)*.5,cz=uH2.z;vec3 q=vQ*mix(24.,15.,clamp(cz,0.,1.));
    /* كيرلي: كل خصلة بتلف */if(cz>.3){vec3 c0=floor(vQ*4.6);float a=h13(c0)*6.28+vH*5.;q+=vec3(sin(a),cos(a*1.3),cos(a))*cz*vH*.95;}else q.xz+=uH2.xy*vH*-2.;
    vec3 c=floor(q),r=vec3(h13(c),h13(c+17.),h13(c+41.));float d=length(fract(q)-.5-(r-.5)*.5),nr=1.-smoothstep(.022,.06,px),lump=vn(vQ.xy*3.7+vQ.z*2.9);
    float edge=smoothstep(-.12,.38,ln+(vn(vQ.xz*11.+vQ.y*7.)-.5)*.3),dens=edge*(.95-vH*(cz>.3?.16:.5));
    bool st=d<(cz>.3?.80-.22*vH:.72-.42*vH)&&r.x<dens+.12,fa=vH<(.45+.6*lump)*edge&&r.y<edge*1.4;if(vL<.03||ln<-.14||(nr>.5?!st:!fa))discard;
    diffuseColor.rgb*=(.34+.86*vH)*(.72+.5*mix(lump,r.z,nr))*1.15;}`).replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   reflectedLight.directSpecular*=.12;reflectedLight.indirectSpecular*=.25;reflectedLight.indirectDiffuse*=1.7;
   #if NUM_DIR_LIGHTS > 0
   {vec3 H_=normalize(directionalLights[0].direction+normalize(vViewPosition));float t_=dot(normalize(vT),H_),s_=sqrt(max(0.,1.-t_*t_));reflectedLight.directSpecular+=directionalLights[0].color*(diffuseColor.rgb*.5+.015)*pow(s_,26.)*.35*vH*max(0.,dot(normal,directionalLights[0].direction)+.25);}
   #endif`)}};m.customProgramCacheKey=()=>br?'brow':'hairs';return keep(hairMs,key,m)};
/* اللبس: القصّة من المجسم، والحركة والثنيات من cloth.js */
const clothT={value:0},kitMat=()=>{const v={value:0},c=[...Array(CLN)].map(()=>new THREE.Vector3()),w=new THREE.Quaternion(0,0,0,0),m=new THREE.MeshStandardMaterial({roughness:.92,metalness:0,normalMap:IMT.nrm,normalScale:new THREE.Vector2(.55,.55),side:THREE.DoubleSide});Object.assign(m.userData,{v,c,w,h:{value:new THREE.Quaternion(0,0,0,0)}});
 m.onBeforeCompile=s=>{s.uniforms.uCT=clothT;s.uniforms.uV=v;s.uniforms.uC={value:c};s.uniforms.uW={value:w};s.uniforms.uHp=m.userData.h;s.vertexShader=CLV+s.vertexShader.replace('#include <skinning_vertex>',CLV2).replace('#include <project_vertex>',CLV3);
  s.fragmentShader='uniform vec4 uHp;'+NOISE+CLF+s.fragmentShader.replace('#include <map_fragment>','/* الرقم والاسم أوضح من بعيد */diffuseColor*=texture2D(map,vMapUv,-.8);/* خطوط عرضية على المجسم نفسه، فبتطلع مستقيمة */if(uHp.w>.5&&vK>.5&&vK<1.5){float b_=abs(fract((vB.y+.2)/2.9)-.5)*2.9,e_=fwidth(vB.y);bool nm_=vMapUv.x>.46&&vMapUv.x<.615&&vMapUv.y>.70&&vMapUv.y<.91||vMapUv.x>.09&&vMapUv.x<.265&&vMapUv.y>.75&&vMapUv.y<.87;if(!nm_&&abs(vB.y-28.6)>.35)diffuseColor.rgb=mix(uHp.rgb,diffuseColor.rgb,smoothstep(.72-e_,.72+e_,b_));}if(!gl_FrontFacing)diffuseColor.rgb*=.4;').replace('#include <normal_fragment_maps>',CLFN).replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  /* القعر أغمق، والحافة بتاخذ ضو خفيف زي القماش مش البلاستيك */if(vK>.5){float ca_=clamp(.90+fh_*1.3,.8,1.1);reflectedLight.directDiffuse*=ca_;reflectedLight.indirectDiffuse*=ca_;reflectedLight.directSpecular*=.25;reflectedLight.indirectSpecular*=.3;float rm_=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);reflectedLight.indirectDiffuse*=1.+rm_*.5;}`)};return m};
const shade=(h,f)=>{const n=parseInt(h.slice(1),16),c=v=>clamp(Math.round(v*f),0,255);return`rgb(${c(n>>16)},${c(n>>8&255)},${c(n&255)})`};
const BOOTC=['#f1f1ec','#d8401c','#17181c','#c3cf2c','#1f55d8','#17181c','#22252b'];
function playerTex(p,k){const Z=TOUCH?512:1024;return tex(Z,Z,g=>{g.scale(Z/1024,Z/1024);const sho=p.gk?k.b:k.sh||(k.p==='solid'?k.b:lum(k.a)>.5?'#1a1c22':'#f2f2ee'),I=ink(k.a),clip=(x,y,w,h,f)=>{g.save();g.beginPath();g.rect(x,y,w,h);g.clip();f();g.restore()},R_=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 /* قميص: قدام (14-354)، ظهر (410-692)، كمّين (712-954) */
 const lA=lum(k.a),tone_=(a)=>lA>.45?`rgba(0,0,0,${a})`:`rgba(255,255,255,${a})`,bandB=k.p==='plain'||k.p==='solid';R_(k.a,0,0,1024,430);
 if(k.p==='stripes'){for(let x=-6;x<700;x+=56)R_(k.b,x+9,0,28,430);for(let y=120;y<430;y+=40)R_(k.b,700,y+6,324,19)}
 else if(k.p==='hoops'){}
 else{/* نقشة خفيفة بنفس لون القماش */g.strokeStyle=tone_(.022);g.lineWidth=9;for(let y=-260;y<430;y+=26)for(const[x,w]of[[14,340],[410,282]]){g.beginPath();g.moveTo(x,y+w*.42);g.lineTo(x+w/2,y+w*.16);g.lineTo(x+w,y+w*.42);g.stroke()}}
 if(bandB){/* ألواح جانبية وخط على الكتف */g.fillStyle=k.b;for(const[x,d]of[[14,1],[354,-1],[410,1],[692,-1]]){g.beginPath();g.moveTo(x-d*20,176);g.quadraticCurveTo(x+d*40,250,x+d*17,430);g.lineTo(x-d*20,430);g.fill()}g.strokeStyle=k.b;g.lineWidth=7;for(const y of[126,282]){g.beginPath();g.moveTo(716,y+66);g.quadraticCurveTo(832,y-22,948,y+66);g.stroke()}}
 /* ياقة V مضلّعة */
 g.save();g.fillStyle=k.b;g.beginPath();g.moveTo(136,0);g.quadraticCurveTo(146,64,186,100);g.quadraticCurveTo(226,64,236,0);g.lineTo(224,0);g.quadraticCurveTo(216,48,186,80);g.quadraticCurveTo(156,48,148,0);g.fill();R_(k.b,486,44,132,12);g.restore();
 /* خياطة مزدوجة عند الطرف والكم */
 g.lineWidth=2;g.strokeStyle=tone_(.16);g.beginPath();g.moveTo(0,403);g.lineTo(700,403);g.stroke();
 g.strokeStyle=k.b;g.lineWidth=12;if(!p.gk&&!p.ls)for(const y of[251,414]){g.beginPath();g.moveTo(712,y-34);g.quadraticCurveTo(832,y-7,954,y-34);g.stroke()}
 /* حياكة: حبيبات ناعمة */{const N_=TOUCH?2500:6000;for(let q=0;q<N_;q++){g.fillStyle=q&1?'rgba(0,0,0,.05)':'rgba(255,255,255,.05)';g.fillRect((q*137.5)%1024,(q*71.3)%700,2.4,2.4)}}
 if(p.num!==undefined&&p.num!==''){g.textAlign='center';g.textBaseline='middle';const bx=550,fx=184,ol=lum(I)>.5?'rgba(0,0,0,.55)':'rgba(255,255,255,.6)';if(k.p==='stripes'||k.p==='hoops'){R_(k.a,bx-78,96,156,212);}g.fillStyle=I;let fs=36;do{g.font=`700 ${fs}px Tajawal,Tahoma`;fs--}while(g.measureText(p.sn).width>150&&fs>14);g.fillText(p.sn,bx,122);
  g.font='400 168px Lalezar,Tahoma';g.save();g.translate(bx,232);g.scale(String(p.num).length>1?.70:.86,1);g.lineJoin='round';g.lineWidth=9;g.strokeStyle=ol;g.strokeText(p.num,0,0);g.fillText(p.num,0,0);g.restore();
  /* شارة الدوري على الصدر، واسم الدوري بالمنتصف */
  g.save();g.translate(246,129);g.fillStyle=I;
  g.beginPath();g.moveTo(-17,-15);g.lineTo(17,-15);g.lineTo(15,7);g.lineTo(0,20);g.lineTo(-15,7);g.closePath();g.fill();
  g.fillStyle=k.a;g.font='400 22px Lalezar,Tahoma';g.fillText('ن',0,1);g.restore();
  g.fillStyle=I;g.font='400 46px Lalezar,Tahoma';g.fillText('النشامى',fx,195)}
 else if(p.ref){R_('#15161a',210,130,58,62);g.strokeStyle='#d8d8d8';g.lineWidth=2;g.strokeRect(210,130,58,62)}
 /* شورت: خط جانبي، طرف مخيّط، ورقم صغير */
 R_(sho,0,430,1024,280);{const tr=p.gk?k.a:k.a===sho?k.b:k.a;for(const x of[196,560]){R_(tr,x-5,440,10,250)}if(p.num!==undefined&&p.num!==''){g.fillStyle=ink(sho);g.font='400 74px Lalezar,Tahoma';g.textAlign='center';g.fillText(p.num,112,626)}}
 /* جوارب: طيّة فوق وخطوط */
 {const sk=k.so||k.a;R_(sk,400,705,380,319);const trim=Math.abs(lum(sk)-lum(k.b))>.2?k.b:ink(sk);
  for(const y of [708,721,734])R_(trim,400,y,380,7);
  R_('rgba(0,0,0,.12)',400,744,380,4);
  R_(trim,400,936,380,14)}
 /* حذاء كرة: x من الكعب للأصابع، y من فوق للنعل */
 const bc=p.ref?'#17181c':p.boot?p.boot:BOOTC[(p.i*3+p.t*2)%7],dk=lum(bc)<.25,ac=dk?'#e8e8e2':lum(bc)>.7?'#22252b':'#f4f4ee';R_(bc,0,705,396,319);
 {const L=g.createLinearGradient(0,712,0,985);L.addColorStop(0,'rgba(255,255,255,.10)');L.addColorStop(.45,'rgba(0,0,0,0)');L.addColorStop(1,'rgba(0,0,0,.34)');g.fillStyle=L;g.fillRect(0,700,396,324);
  /* لوح جانبي ملون وكعب */g.fillStyle=ac;g.globalAlpha=.92;g.beginPath();g.moveTo(108,962);g.quadraticCurveTo(176,900,214,806);g.lineTo(240,816);g.quadraticCurveTo(206,914,150,962);g.fill();g.fillRect(10,800,20,120);g.globalAlpha=1;
  /* خياطة */g.strokeStyle=dk?'rgba(255,255,255,.20)':'rgba(0,0,0,.24)';g.lineWidth=2;for(const[a,b,c,d]of[[262,745,300,960],[286,735,322,960],[310,730,342,960],[70,790,96,960]]){g.beginPath();g.moveTo(a,b);g.quadraticCurveTo((a+c)/2+10,(b+d)/2,c,d);g.stroke()}
  /* لسان ورباط */g.fillStyle='rgba(0,0,0,.42)';g.fillRect(158,700,104,46);g.fillStyle=ac;for(let i=0;i<6;i++)g.fillRect(166+i*16,700,7,52);g.fillStyle='rgba(0,0,0,.5)';for(let i=0;i<6;i++)g.fillRect(166+i*16,752,7,4);
  /* فتحة الحذاء */g.fillStyle='rgba(0,0,0,.35)';g.fillRect(20,700,130,14);
  /* نعل */R_(ac,0,962,396,9);R_(dk?'#2a2c31':'#1c1d21',0,971,396,53)}
 /* ظل الطيّات */
 if(IMG.ao.complete&&IMG.ao.naturalWidth){g.globalCompositeOperation='multiply';g.globalAlpha=.16;g.drawImage(IMG.ao,0,0,512,512*.66,0,0,1024,1024*.66);g.globalAlpha=1;g.globalCompositeOperation='source-over'}})}
/* 22 لاعب + حكم + حكمين مساعدين */
const NR=25,rigs=[];for(let i=0;i<NR;i++){const B={},root=new THREE.Object3D();const bones=BN.map(n=>{const pa=BPA[n],q=BJ[n],b=new THREE.Bone();b.rotation.order='ZYX';if(pa){const o=BJ[pa];b.position.set(q[0]-o[0],q[1]-o[1],q[2]-o[2]);B[pa].add(b)}else root.add(b);B[n]=b;return b});const kit=kitMat(),m=new THREE.SkinnedMesh(bodyGeo[1][0],[skinMat(0,0,'','#14100d'),kit,hairMat('#14100d','hair'),hairMat('#14100d','brow')]);root.add(m);root.updateMatrixWorld(true);m.bind(new THREE.Skeleton(bones));/* كتاف بعرض طبيعي */for(const[a,g]of[['aL',1],['aR',-1]]){B[a].position.x-=.12*g;B[a].position.y-=.22};m.castShadow=true;m.receiveShadow=!TOUCH;m.frustumCulled=false;scene.add(root);rigs.push({i,root,m,B,kit,hs:0,lod:1,p:Array(24).fill(0)})}
/* أربع ظلال لكل لاعب: نفس المجسم مبسوط عالأرض باتجاه كل كشاف. الـ stencil بيمنع الظل يغمق على حاله */
const flatMs=SUNS.map((l,k)=>{const m=new THREE.MeshBasicMaterial({color:'#04100a',transparent:true,opacity:[.34,.24,.27,.26][k],depthWrite:false,side:THREE.DoubleSide,fog:false,stencilWrite:true,stencilRef:k+1,stencilFunc:517,stencilZPass:7681});
 m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`vec4 wp_=modelMatrix*vec4(transformed,1.);wp_.xz-=vec2(${(l.dir.x/l.dir.y).toFixed(4)},${(l.dir.z/l.dir.y).toFixed(4)})*max(wp_.y,0.);wp_.y=1.95;vec4 mvPosition=viewMatrix*wp_;gl_Position=projectionMatrix*mvPosition;`)};m.customProgramCacheKey=()=>'flat'+k;return m});
for(const r of rigs)r.sh=flatMs.map((m,k)=>{const q=new THREE.SkinnedMesh(r.m.geometry,m);q.bind(r.m.skeleton,r.m.bindMatrix);q.frustumCulled=false;q.renderOrder=1+k*.01;r.root.add(q);return q});
const GKC=[{a:'#a9cf2f',b:'#15171c',p:'plain',gl:'#f4f4ef',ga:'#d8401c'},{a:'#e2641c',b:'#15171c',p:'plain',gl:'#f2f2ee',ga:'#1f55d8'}],REFK={a:'#1b1d22',b:'#d9dde0',p:'plain',sh:'#1b1d22',so:'#1b1d22'},REFK2={a:'#e9e13b',b:'#1b1d22',p:'plain',sh:'#1b1d22',so:'#1b1d22'};
function kitUp(){if(!G)return;const dark=G.kits.some(k=>lum(k.a)<.2);[...G.all,...G.refs].forEach((p,i)=>{const k=p.ref?(dark?REFK2:REFK):p.gk?GKC[p.t]:G.kits[p.t],r=rigs[i],mt=r.kit,key=[p.boot,p.t,p.i,p.num,p.name,k.a,k.b,k.p,p.gk,p.ref,p.ls].join();if(r.key!==key){const first=!mt.map;mt.map&&mt.map.dispose();mt.map=playerTex(p,k);if(first)mt.needsUpdate=true;r.key=key;if(k.p==='hoops'&&!p.gk){const q=new THREE.Color(k.b);mt.userData.h.value.set(q.r,q.g,q.b,1)}else mt.userData.h.value.set(0,0,0,0)}
 r.hs=p.hs;const fk=p.ref?900+p.i:(k0=>{let h=7;for(const c of k0)h=(h*31+c.charCodeAt(0))%9973;return h})(p.name);r.m.material=[skinMat(p.tone,p.beard,(p.gk?(p.gl||k.gl)+'/'+k.ga:'/')+'/'+(p.gk||p.ls?k.a+'/'+k.b:'/'),p.hair,fk,p.fa,p.hst),mt,hairMat(p.hair,'hair',fk,p.hst??HAIRAI[(p.hs+((p.i||0)*3+(p.t||0)*5))%8],p.fa),hairMat(p.hair,'brow',fk,0,p.fa)];r.m.geometry=bodyGeo[r.lod][r.hs];r.root.scale.set(p.size*p.wide*1.035,p.size,p.size*p.wide)})}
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
/* الركلة من أولها: الرجل بترجع لورا، بتنزل عالكرة، وبتكمّل معها. التسجيل بينضغط على مدة التحضير، فما بينقص منه إشي */
function kickPh(r,p){if(p.kw>0){if(!(r.k0>=p.kw)||r.kl!==1)r.k0=p.kw;r.kl=1;const s=clamp(1-p.kw/r.k0,0,1);return[lerp(KC.t0*.8,0,s),smooth(-.05,.6,s),s]}r.kl=0;if(p.kickT>0){const t=.45-p.kickT;return[t,1-smooth(.15,.41,t),1]}return[9,0,0]}
/* لحظة الضربة: وجه البوت بيوصل للكرة نفسها، والرجل الثانية بتضل ثابتة عالعشب جنبها */
function kickFeet(r,p,b,K,no,dt){const F=r.kf||(r.kf={x:0,y:0,z:0,w:0,on:0,px:0,pz:0});if(no||K[0]>1||r.kw<.05){F.w=F.on=0;return}const pre=p.kw>0;
 {const n=LEGN[1];fA.setFromMatrixPosition(r.B[n[2]].matrixWorld);if(pre&&K[2]>.45){const sc=r.root.scale.y;F.x=b.x-HX-p.fx*5.2*sc-fA.x;F.z=b.y-HY-p.fy*5.2*sc-fA.z;F.y=(ANK+.5)*sc+b.z-fA.y;F.w=smooth(.45,1,K[2])}else if(!pre)F.w*=Math.exp(-dt*13);
  if(F.w>.02){const m=Math.hypot(F.x,F.z),c=Math.min(1,11/(m||1))*F.w;fT.set(fA.x+F.x*c,Math.max(ANK*.9,fA.y+clamp(F.y,-6,6)*F.w),fA.z+F.z*c);fH.setFromMatrixPosition(r.B[n[0]].matrixWorld);fK.setFromMatrixPosition(r.B[n[1]].matrixWorld);legTo(r,n)}}
 {const n=LEGN[0];fA.setFromMatrixPosition(r.B[n[2]].matrixWorld);const g=pre?K[2]>.3:K[0]<.14;if(g){if(!F.on){F.on=1;F.px=fA.x+p.vx*.05;F.pz=fA.z+p.vy*.05;F.g=0}F.g=Math.min(1,F.g+dt*16)}else F.g=Math.max(0,(F.g||0)-dt*8);
  if(F.on&&F.g>0){let x=F.px-fA.x,z=F.pz-fA.z;const m=Math.hypot(x,z)||1,c=Math.min(1,8.5/m)*F.g;fT.set(fA.x+x*c,lerp(fA.y,ANK*r.root.scale.y,F.g),fA.z+z*c);fH.setFromMatrixPosition(r.B[n[0]].matrixWorld);fK.setFromMatrixPosition(r.B[n[1]].matrixWorld);legTo(r,n)}}}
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
 r.ld=lerp(r.ld||0,clamp(d,-1.1,1.1)*on,Math.min(1,dt*10));if(!p.gk){q[14]+=r.ld*.3;q[21]=clamp((ball&&ball.own===G.act[r.i]?q[21]*.35:q[21])+r.ld*.7,-1.1,1.1)}
 /* وقفة لاعب جاهز: ركب مرخية، وزنه بينتقل من رجل لرجل، وذراعين مرخيين مش عمودين */
 if(on<.99&&!p.gk&&!p.ref&&live_){const b=1-on,sw=Math.sin(t*1.25+r.i)*.6+Math.sin(t*.53+r.i*2.1)*.4,br=Math.sin(t*2.1),o=ball&&ball.own===G.act[r.i],h2=hip-.34*b,g=leg(lz+.7*b*(o?-1:.4),ly,h2),e=leg(rz-.5*b*(o?-1.6:.4),ryy,h2);q[2]-=.34*b;q[3]=lerp(q[3],g[0],b);q[4]=lerp(q[4],g[1],b);q[5]=lerp(q[5],e[0],b);q[6]=lerp(q[6],e[1],b);q[17]=lerp(q[17],-g[0]-g[1],b);q[18]=lerp(q[18],-e[0]-e[1],b);q[0]+=(.035+br*.012)*b;q[1]+=sw*.05*b;q[20]+=sw*.07*b;q[14]+=sw*.06*b;q[7]+=(-.12+sw*.07)*b;q[10]+=(-.12-sw*.07)*b;q[8]-=(.26+sw*.08)*b;q[11]-=(.26-sw*.08)*b;q[9]+=.07*b;q[12]+=.07*b;q[15]+=(-.03-sw*.04)*b;q[16]+=(-.03+sw*.04)*b}
 let act=0;const K=p.gk&&!p.ce?gkRead(r,p,ball,dt):null,Kw=K?K.w:0;
 if(p.gk&&a<.75&&!p.hold&&G.state!=='menu'){const g=leg(lz,ly,hip-2.2),h=leg(rz,ryy,hip-2.2);q[0]=.34;q[2]=by-2.2;q[3]=g[0];q[4]=g[1];q[5]=h[0];q[6]=h[1];q[17]=lp-g[0]-g[1];q[18]=rp-h[0]-h[1];q[9]=q[12]=.5;q[7]=q[10]=-.4;q[8]=q[11]=-.95;q[15]+=.16;q[16]+=.16;q[13]-=.2}
 if(Kw>0&&!p.hold&&!(p.dive>0)&&!(p.fallk>0)){/* واقف: بينزل للكرة الواطية، بيميل عليها، وبينط للعالية */const lo=Kw*smooth(17,6,K.z),dn=2.2+6.4*lo,g=leg(lz+1.6*lo,ly,hip-dn),h=leg(rz-1.4*lo,ryy,hip-dn),sd=clamp(K.l/26,-1,1)*Kw;q[2]=by-dn+K.up*Kw;q[3]=g[0];q[4]=g[1];q[5]=h[0];q[6]=h[1];q[17]=lp-g[0]-g[1];q[18]=rp-h[0]-h[1];q[0]=lerp(.34,1.02,lo);q[1]+=sd*.34*(1-lo*.4);q[13]-=.35*lo;q[2]-=Math.abs(sd)*.8;k=28}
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
 const busy=act||ca===1||p.hold||p.thr>0||p.jump>0||p.chest>0||p.gk&&a<.75&&G.state!=='menu'||p.ref&&p.sig>0,fwd_=Math.max(0,fw),wT=busy?0:on*fwd_,wA=busy||ca===2||p.tak>0?0:on*fwd_*(1-.55*smooth(0,.16,p.bump||0));r.wu=lerp(r.wu??wT,wT,live?Math.min(1,dt*12):1);r.wa=lerp(r.wa??wA,wA,live?Math.min(1,dt*12):1);r.wr=lerp(r.wr??0,ca===3?1:0,Math.min(1,dt*10));
 if(r.wu>.01){mocapUpper(r,uu,r.wu,r.wa,(P[21])*r.wu);qA.set(0,0,0,1);/* الفخذ باتجاه الأرض مهما لف الحوض */for(const h of['hL','hR']){const f=h==='hL'?3:5;qB.set(Math.sin(P[f]/2),0,0,Math.cos(P[f]/2));qC.setFromAxisAngle(ZX,h==='hL'?P[15]-.05:-P[16]+.05);qC.multiply(qB);qB.copy(B.pel.quaternion).invert().multiply(qC);B[h].quaternion.slerp(qB,r.wu)}}
 /* الركلة المسجّلة فوق الركض */
 const K_=kickPh(r,p),kt=K_[0],kw_=kt<1&&!act&&!p.gk?K_[1]:0;r.kw=live?lerp(r.kw||0,kw_,Math.min(1,dt*34)):kw_;if(r.kw>.01&&kt<1){const h=mocapKick(r,kt,r.kw);B.body.position.y=lerp(B.body.position.y,h,r.kw)}
 if(p.ce&&!act||r.cb<1||r.ex&&Math.abs(r.ex[0])>.01)celFinish(r,act?{...p,ce:''}:p,dt);else{if(r.last){r.last=null;r.ckey='';r.cb=1}handAim(r,p,dt)}
 r.root.updateMatrixWorld(true);if(ball)kickFeet(r,p,ball,K_,act||p.gk,dt);feet(r,p,uu,v,on,!act&&!p.ce&&r.kw<.05&&!(p.tak>0)&&!(p.jump>0)&&!(p.mk),dt,ball);
 if(G.state==='goal'&&!r.last&&!p.ce)celKeep(r);arms(r,p,K,dt);clothStep(r,p,dt)}
/* آخر وضعية قبل ما يبدأ الاحتفال */const celKeep=r=>{r.keep=r.keep||CBN.map(()=>new THREE.Quaternion());CBN.forEach((n,i)=>r.keep[i].copy(r.B[n].quaternion));r.keepy=r.B.body.position.y;r.kt=G.time};
const ZX=new THREE.Vector3(0,0,1);
/* تثبيت القدم: من لحظة ما تدعس لحد ما ترتفع، بتضل بنفس النقطة على العشب والرجل بتنحسب عليها. ورجل اللمسة بتطلع لعند الكرة نفسها */
const fH=new THREE.Vector3(),fK=new THREE.Vector3(),fA=new THREE.Vector3(),fT=new THREE.Vector3(),fX=new THREE.Vector3(),fu=new THREE.Vector3(),fw_=new THREE.Vector3(),LEGN=[['hL','kL','fL'],['hR','kR','fR']],FMAX=6.5;
function legTo(r,n){/* عظمتين بالعالم: الركبة أول، وبعدها الفخذ، واتجاه القدم بيضل زي ما هو */const B=r.B,h=B[n[0]],k=B[n[1]],f=B[n[2]],a=fK.distanceTo(fH),b=fA.distanceTo(fK),D=clamp(fT.distanceTo(fH),(a+b)*.35,(a+b)*.997),D0=fA.distanceTo(fH),an=d=>Math.PI-Math.acos(clamp((a*a+b*b-d*d)/(2*a*b),-1,1)),dk=an(D)-an(D0);
 f.getWorldQuaternion(qC);fX.setFromMatrixColumn(k.matrixWorld,0).normalize();qA.setFromAxisAngle(fX,dk);fu.copy(fA).sub(fK).applyQuaternion(qA).add(fK).sub(fH).normalize();fw_.copy(fT).sub(fH).normalize();qB.setFromUnitVectors(fu,fw_);
 k.rotateX(dk);h.parent.getWorldQuaternion(qD);qA.copy(qD).invert().multiply(qB).multiply(qD);h.quaternion.premultiply(qA);h.updateMatrixWorld(true);k.getWorldQuaternion(qA);f.quaternion.copy(qA.invert().multiply(qC))}
function feet(r,p,uu,v,on,ok,dt,ball){const F=r.ft||(r.ft=[0,1].map(()=>({on:0,c:0,x:0,z:0,ox:0,oz:0,s:0})));if(!ok||p.x!==p.x){for(const q of F){q.on=0;q.ox=q.oz=q.s=0}return}
 const own_=ball&&ball.own===G.act[r.i]&&!p.gk&&v>18;
 r.gy=Math.min(...LEGN.map(n=>{const m=r.B[n[2]].matrixWorld;return Math.min(fX.set(0,-1.687,-1.1).applyMatrix4(m).y,fu.set(0,-1.687,3).applyMatrix4(m).y)}));r.gy=clamp(r.gy,-1,1.2);
 for(let i=0;i<2;i++){const q=F[i],n=LEGN[i],u=uu+i*.5-Math.floor(uu+i*.5),idle=v<14;fA.setFromMatrixPosition(r.B[n[2]].matrixWorld);/* نقطة التلامس: الكعب أو المشط، الأوطى فيهم */const fm=r.B[n[2]].matrixWorld;fX.set(0,-1.687,-1.1).applyMatrix4(fm);fu.set(0,-1.687,3).applyMatrix4(fm);const c=fu.y<fX.y+.15?1:0,g=c?fu:fX;let lift=0,st=idle?q.s<=0:g.y<r.gy+.75&&u<.55;
  if(q.s>0){q.s-=dt;lift=Math.sin(clamp(q.s/.2,0,1)*Math.PI)*1.8;if(!idle)q.s=0}
  if(st){if(!q.on||q.c!==c||Math.hypot(q.x-g.x,q.z-g.z)>24){q.on=1;q.c=c;q.x=g.x+q.ox;q.z=g.z+q.oz}q.ox=q.x-g.x;q.oz=q.z-g.z;const m=Math.hypot(q.ox,q.oz);if(m>(idle?4.2:FMAX)){if(idle&&F[1-i].s<=0){q.s=.2;q.on=0}else{const w=Math.min(1,FMAX/m);q.ox*=w;q.oz*=w;q.x=g.x+q.ox;q.z=g.z+q.oz}}}
  else{q.on=0;const w=Math.exp(-dt*(idle?14:16));q.ox*=w;q.oz*=w}
  fT.set(fA.x+q.ox,fA.y+lift,fA.z+q.oz);
  if(own_&&i===1&&u>.66&&u<.99){/* الدفشة: وجه البوت بيوصل لورا الكرة بالزبط */const w=Math.sin((u-.66)/.33*Math.PI)*.85,bx=ball.x-HX-p.fx*5.6-fT.x,bz=ball.y-HY-p.fy*5.6-fT.z,m=Math.hypot(bx,bz)||1,c=Math.min(m,6)/m*w;fT.x+=bx*c;fT.z+=bz*c;fT.y-=Math.max(0,fA.y-ANK-1.6)*w*.6}
  if(Math.abs(fT.x-fA.x)+Math.abs(fT.z-fA.z)+Math.abs(fT.y-fA.y)<.04)continue;fH.setFromMatrixPosition(r.B[n[0]].matrixWorld);fK.setFromMatrixPosition(r.B[n[1]].matrixWorld);legTo(r,n)}}

/* ============ الذراعين: الإيد ما بتدخل بالجسم، وإيدين الحارس بتروح على الكرة ============ */
const ARMN=[['aL','eL','wL',1],['aR','eR','wR',-1]],aP=new THREE.Vector3(),aD=new THREE.Vector3(),aT=new THREE.Vector3(),aS=new THREE.Vector3(),aX=new THREE.Vector3(),aI=new THREE.Matrix4(),aQ1=new THREE.Quaternion(),aQ2=new THREE.Quaternion();
/* وين الكرة رح تعبر من جنب الحارس، وبعد كم */
function gkRead(r,p,b,dt){const K=r.gk||(r.gk={w:0,x:0,y:0,z:0,l:0,up:0,vx:0,vy:0,vz:0,hold:0,s:0}),L=r.gb||(r.gb={x:0,y:0,z:0,ok:0});if(!b)return null;if(dt<.0006)return K;
 const j=L.ok&&hyp(b.x-L.x,b.y-L.y)<60;if(j){K.vx=(b.x-L.x)/dt;K.vy=(b.y-L.y)/dt;K.vz=(b.z-L.z)/dt}else K.vx=K.vy=K.vz=0;L.x=b.x;L.y=b.y;L.z=b.z;L.ok=1;K.hold=0;
 if(p.hold){K.hold=1;K.x=b.x;K.y=b.y;K.z=b.z;K.l=0;K.up=0;K.w=Math.min(1,K.w+dt*14);K.s=0;return K}
 const dx=b.x-p.x,tt=(Math.abs(dx)-8.5)/Math.max(1,Math.abs(K.vx)),in_=K.vx*dx<0&&Math.abs(K.vx)>110&&tt<.5&&Math.abs(dx)<330;let w=0;
 if(in_){const t=Math.max(0,tt),y=b.y+K.vy*t,z=Math.max(0,b.z+K.vz*t-.5*GRAV*t*t);if(Math.abs(y-p.y)<62&&z<58){K.x=b.x+K.vx*t;K.y=y;K.z=z;K.l=(y-p.y)*(p.fx>0?-1:1);K.up=clamp(z+BALLV-40*r.root.scale.y,0,9);w=smooth(.40,.13,tt);K.s=.22}}
 if(!w&&K.s>0){K.s-=dt;w=K.w}K.w=w>K.w?Math.min(w,K.w+dt*16):Math.max(w,K.w-dt*5);return K}
function armRot(r,b,from,to){qB.setFromUnitVectors(from,to);b.parent.getWorldQuaternion(qD);qA.copy(qD).invert().multiply(qB).multiply(qD);b.quaternion.premultiply(qA);b.updateMatrixWorld(true)}
function armTo(r,n,T,w){const B=r.B,a=B[n[0]],e=B[n[1]],h=B[n[2]];aQ1.copy(a.quaternion);aQ2.copy(e.quaternion);fH.setFromMatrixPosition(a.matrixWorld);fK.setFromMatrixPosition(e.matrixWorld);fA.set(0,-1.9,.15).applyMatrix4(h.matrixWorld);
 const l1=fK.distanceTo(fH),l2=fA.distanceTo(fK),D=clamp(T.distanceTo(fH),(l1+l2)*.3,(l1+l2)*.995),D0=fA.distanceTo(fH),an=d=>Math.PI-Math.acos(clamp((l1*l1+l2*l2-d*d)/(2*l1*l2),-1,1));e.rotateX(-(an(D)-an(D0)));e.updateMatrixWorld(true);fA.set(0,-1.9,.15).applyMatrix4(h.matrixWorld);
 armRot(r,a,fu.copy(fA).sub(fH).normalize(),fw_.copy(T).sub(fH).normalize());if(w<1){a.quaternion.copy(aQ1.slerp(a.quaternion,w));e.quaternion.copy(aQ2.slerp(e.quaternion,w));a.updateMatrixWorld(true)}}
function arms(r,p,K,dt){const B=r.B;
 if(K&&K.w>.02){const sc=r.root.scale.y;aT.set(K.x-HX,K.z+BALLV,K.y-HY);aX.setFromMatrixColumn(B.ch.matrixWorld,0).normalize();aS.setFromMatrixPosition(B.aL.matrixWorld).add(fH.setFromMatrixPosition(B.aR.matrixWorld)).multiplyScalar(.5);
  if(!K.hold){/* الإيدين ورا الكرة من جهة المرمى */aD.copy(aT).sub(aS);const far=aD.length()-11.6*sc;if(far>0){/* آخر سنتيمترات: الجسم كله بيمتد */const m=Math.min(far,p.dive>0||p.fallk>0?10:5)*K.w;aD.normalize();r.root.position.addScaledVector(aD,m);r.root.position.y=clamp(r.root.position.y,0,4);r.root.updateMatrixWorld(true)}
   aD.normalize();aP.crossVectors(aD,fX.set(Math.sign(K.vx)||1,0,0));if(aP.length()<.3)aP.copy(aX);aP.normalize();if(aP.dot(aX)<0)aP.negate();aX.copy(aP);aT.addScaledVector(fX,1.3)}
  else aT.y-=.4;
  for(const n of ARMN){fT.copy(aT).addScaledVector(aX,n[3]*(K.hold?2.35:1.75));armTo(r,n,aP.copy(fT),K.w)}}
 /* جذع بيضاوي: أي نقطة من الساعد أو الكف جوّاه بتنطرد لبرا */
 for(const n of ARMN){const a=B[n[0]];for(let it=0;it<3;it++){let bw=0;aI.copy(B.sp.matrixWorld).invert();const pel=cM.copy(B.pel.matrixWorld).invert();
   for(let j=0;j<5;j++){aP.set(0,j===0?-1.2:j===1?-3:j===2?0:j===3?-1.7:-3.1,.1).applyMatrix4(B[j<2?n[1]:n[2]].matrixWorld);aD.copy(aP).applyMatrix4(aI);let m=B.sp;if(aD.y<-2.2){aD.copy(aP).applyMatrix4(pel);aD.y-=1.6;aD.z+=.5;m=B.pel}if(aD.y<-6||aD.y>7)continue;const x=aD.x/3.75,z=(aD.z-1)/3.05,d=Math.hypot(x,z);if(d<1&&1-d>bw){bw=1-d;aT.copy(aP);const g=Math.hypot(x/3.75,z/3.05)||1;/* قدام الصدر بتنطرد لقدام، وغير هيك للجنب */aS.set(x/3.75/g+(Math.abs(x)<.12?n[3]*.3:0),0,z/3.05/g).normalize().transformDirection(m.matrixWorld)}}
   if(bw<.015)break;aS.multiplyScalar(bw*3.2);fH.setFromMatrixPosition(a.matrixWorld);armRot(r,a,fu.copy(aT).sub(fH).normalize(),fw_.copy(aT).add(aS).sub(fH).normalize())}}}
