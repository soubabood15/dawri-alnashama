'use strict';
/* ============ جسم اللاعب: لاعب كرة كامل بطقمه (player-data.js) ورؤوس حقيقية متنوعة، على هيكل فيه رقبة وترقوة وأصابع قدم ============ */
const BN=PD.bn,BPA=PD.pa,BJ={root:[0,0,0],body:[0,0,0],...PD.j},BTOP=34.41,SOLE=BJ.fL[1],TOEZ=BJ.tL[2]-BJ.fL[2];
/* رجلين أطول بـLEGS من المجسم الأصلي (التكبير على عظمة الفخذ، والقدم بترجع لحجمها)، والطول الكلي بيضل نفسه */
const LEGS=1.05;
/* مقاسات الهيكل لكل لاعب (المحرّر بيغيّرها): e = قيم من -1 لـ1. الحركة كلها بتنحسب من هالأرقام، فالقدم بتضل عالأرض مهما تغيّر الطول */
const mkDm=(e={})=>{const v=k=>e[k]||0,S=LEGS*(1+.09*v('legLen')),A=BJ.fL[1]*(1+.12*v('footS')),lup=(BJ.hL[1]-BJ.fL[1])*S+A-BJ.hL[1],tl=1.0*v('torsoLen'),nk=.45*v('neckL'),hs=.965*(1+.12*v('headS'));
 return{S,LUP:lup,HIP:BJ.hL[1]+lup,L1:(BJ.hL[1]-BJ.kL[1])*S,L2:(BJ.kL[1]-BJ.fL[1])*S,ANK:A,BS:BTOP/(BTOP+lup+tl+nk+4.4*(hs-.965)),tl,nk,hs,sx:.10+.5*v('shoulderW'),hx:.22*v('hipW'),as:1+.09*v('armLen'),ws:1+.15*v('handS'),fs:1+.12*v('footS'),tw:1+(e.tw||0),td:1+(e.td||0),str:1}};
const DM0=mkDm();let LUP,HIP,L1,L2,ANK;const useDm=d=>{LUP=d.LUP;HIP=d.HIP;L1=d.L1;L2=d.L2;ANK=d.ANK};useDm(DM0);
function rigDm(r,d){r.dm=d;const B=r.B,q=(n,x=0,y=0)=>{const a=BJ[n],o=BJ[BPA[n]];B[n].position.set(a[0]-o[0]+x,a[1]-o[1]+y,a[2]-o[2])};q('pel',0,d.LUP);q('sp',0,d.tl*.4);q('ch',0,d.tl*.6);q('nk');q('head',0,d.nk);B.head.scale.setScalar(d.hs);
 for(const[l,g]of[['L',1],['R',-1]]){q('c'+l);q('a'+l,d.sx*g);B['a'+l].scale.setScalar(d.as);B['w'+l].scale.setScalar(d.ws/d.as);q('h'+l,d.hx*g);B['h'+l].scale.setScalar(d.S);B['f'+l].scale.setScalar(d.fs/d.S)}
 r.hp=B.head.position.clone().sub(B.nk.position);r.ap=[B.aL.position.clone().sub(B.cL.position),B.aR.position.clone().sub(B.cR.position)]}
/* ---------- المجسمات: bodyGeo[مستوى][راس]. مجموعات: 0 راس، 1 جسم وطقم، 2 خصل الشعر ---------- */
const un64=(b,T)=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new T(u.buffer)};
const PARTS=(()=>{const mk=o=>{const n=o.n,P=un64(o.pos,Int16Array),N=un64(o.nor,Int8Array),U=un64(o.uv,Uint16Array),W=un64(o.sw,Uint8Array),q={n,p:new Float32Array(n*3),nr:new Float32Array(n*3),uv:new Float32Array(n*2),si:un64(o.si,Uint8Array),sw:new Float32Array(n*4),d:[],lod:o.lod.map(l=>un64(l,Uint16Array))};for(let i=0;i<n*3;i++){q.p[i]=P[i]/800;q.nr[i]=N[i]/127}for(let i=0;i<n*2;i++)q.uv[i]=U[i]/65535;for(let i=0;i<n*4;i++)q.sw[i]=W[i]/255;
  for(const[a,b]of o.d){const id=un64(a,Uint16Array),e=un64(b,Int16Array),f=new Float32Array(n*3);id.forEach((v,i)=>{for(let k=0;k<3;k++)f[v*3+k]=e[i*3+k]/800});q.d.push(f)}while(q.d.length<3)q.d.push(new Float32Array(n*3));return q};
 let o=0;const id=q=>{q.o=o;o+=q.n;return q};/* o = رقم أول رأس بالترقيم العام (بيستعمله المحرّر) */return{body:id(mk(PD.body)),heads:PD.heads.map(h=>({h:id(mk(h)),s:h.hair?id(mk(h.hair)):null})),get n(){return o}}})();
const mergeParts=L=>{/* L: [جزء، مستوى، مجموعة] */const n=L.reduce((a,q)=>a+q[0].n,0),g=new THREE.BufferGeometry(),A={position:[3,'p'],normal:[3,'nr'],uv:[2,'uv'],skinWeight:[4,'sw'],skinIndex:[4,'si']},src=new Int32Array(n);let o=0;const at=L.map(q=>{const r=o;o+=q[0].n;return r});
 for(const k in A){const[z,f]=A[k],a=k==='skinIndex'?new Uint16Array(n*z):new Float32Array(n*z);L.forEach((q,i)=>a.set(q[0][f],at[i]*z));g.setAttribute(k,k==='skinIndex'?new THREE.Uint16BufferAttribute(a,z):new THREE.Float32BufferAttribute(a,z))}
 /* إزاحات: للإيدين قبضة وكف مفتوح، وللوجه فتحة تم وابتسامة وحواجب */['aH1','aH2','aH3'].forEach((k,j)=>{const a=new Float32Array(n*3);L.forEach((q,i)=>a.set(q[0].d[j],at[i]*3));g.setAttribute(k,new THREE.Float32BufferAttribute(a,3))});
 const ix=[];L.forEach((q,i)=>{const s=ix.length;for(const v of q[0].lod[q[1]])ix.push(v+at[i]);g.addGroup(s,ix.length-s,q[2]);for(let v=0;v<q[0].n;v++)src[at[i]+v]=q[0].o+v});g.setIndex(ix);g.userData.src=src;return g};
const bodyGeo=[0,1,2].map(l=>PARTS.heads.map(h=>mergeParts([[h.h,l,0],[PARTS.body,l,1],...(h.s?[[h.s,l,2]]:[])]))),
 shadowGeo=mergeParts([[PARTS.heads[1].h,2,0],[PARTS.body,2,0]]);shadowGeo.clearGroups();
const boneInv=BN.map(n=>{const m=new THREE.Matrix4();if(!PD.jn[n])return m;const j=PD.jn[n],q=PD.rot[n];return m.makeRotationFromQuaternion(new THREE.Quaternion(...q)).multiply(new THREE.Matrix4().makeTranslation(-j[0],-j[1],-j[2]))});
/* ---------- الصور ---------- */
const IMG={},IMT={},PIX={atlas:PD.atlas,nrm:PD.nrm,hand:PD.hand,nhand:PD.handn};PD.heads.forEach((h,i)=>{PIX['h'+i]=h.map;PIX['n'+i]=h.nrm;if(h.op)PIX['o'+i]=h.op});
for(const k in PIX){IMG[k]=new Image();if(k==='atlas')continue;const t=IMT[k]=new THREE.CanvasTexture(IMG[k]);t.needsUpdate=false;t.version=0;if(k[0]!=='n')t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=TOUCH?4:8}
const bodyReady=Promise.all(Object.keys(PIX).map(k=>{IMG[k].src=PIX[k];return IMG[k].decode().catch(()=>{}).then(()=>{if(IMT[k])IMT[k].needsUpdate=true})}));
/* أسماء الرؤوس (الوجه مع قصّته)، وأي راس بيناسب أي لون بشرة للاعبين الكمبيوتر */
const HAIRS=PD.heads.map(h=>[h.name]),HEADAI=[[1,0,4,8,9,11,7],[0,4,6,7,8,5,1,9,6],[4,8,5,0,6,2,7,9,1],[3,3,2,3,10,3]],HEADBD=[8,4,5,9],
 TONS=[[208,156,124],[188,136,102],[156,107,76],[106,72,53]];
const nameKey=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))%9973;return h};
const headOf=p=>{if(p.hst!==undefined)return Math.min(p.hst,HAIRS.length-1);const k=p.ref?900+p.i*7:nameKey(p.name);if(p.beard===2&&p.tone<3&&k%3<2)return HEADBD[k%4];const a=HEADAI[clamp(p.tone,0,3)];return a[(k>>2)%a.length]};
const faceOf=k=>[...Array(8)].map((_,i)=>{const v=Math.sin(k*(12.9898+i*4.37)+i*78.233)*43758.5453;return(v-Math.floor(v))*2-1});
/* لون بشرة اللاعب: نفسه عالوجه والذراعين والرجلين */
const toneOf=(tone,fk,dz)=>{const f=.95+.10*((fk*37%100)/100),c=TONS[tone].map(x=>x*f);if(dz)[dz.tint.r,dz.tint.g,dz.tint.b].forEach((q,i)=>c[i]*=Math.sqrt(q));return c.map(x=>Math.min(250,Math.round(x)))};
/* ملامح: عرض الوجه، الفك، الأنف، الذقن، الخدود. OLD_ بيحوّل لإحداثيات الراس اللي مكتوبة عليها الأرقام */
const FACE=`#define OLD_(p) vec3((p).x*.90,((p).y-32.17)*.95+31.59,(p).z*1.05+.42)
uniform vec4 uF,uF2;vec3 faceM(vec3 q){float w=smoothstep(28.7,29.7,q.y),f=smoothstep(1.4,2.8,q.z);
 q.x*=1.+w*(uF.x*.05+uF.y*.09*smoothstep(31.3,29.7,q.y));q.y=mix(q.y,29.+(q.y-29.)*(1.+uF.w*.03),w);
 float n=exp(-pow((q.y-30.95)/.42,2.)-pow(q.x/.36,2.))*f;q.z+=n*uF.z*.20;q.x*=1.+uF2.x*.22*exp(-pow((q.y-30.8)/.26,2.))*f*smoothstep(.62,.3,abs(q.x));
 q.z+=uF2.y*.15*exp(-pow((q.y-29.65)/.34,2.))*f*w;q.x+=sign(q.x)*uF2.z*.09*exp(-pow((q.y-30.85)/.42,2.))*smoothstep(.5,1.,abs(q.x))*f;q.z+=uF2.w*.08*exp(-pow((q.y-31.85)/.2,2.))*f;return q;}
/* تعابير: ابتسامة وفتحة تم وحواجب */
vec3 headM(vec3 p){float s_=bindMatrixInverse[0][3],o_=max(bindMatrixInverse[1][3],0.),b_=bindMatrixInverse[2][3];vec3 q=OLD_(position),d=faceM(q)-q;return p+d*vec3(1.11,1.05,.95)+aH1*o_+aH2*s_+aH3*b_;}
`;
const faceU=(s,f)=>{s.uniforms.uF={value:new THREE.Quaternion(f[0],f[1],f[2],f[3])};s.uniforms.uF2={value:new THREE.Quaternion(f[4],f[5],f[6],f[7])}};
const lin=c=>new THREE.Color(`rgb(${c.map(Math.round).join()})`),SKEYS=[],skinMs={},hairMs={};
/* بنحتفظ بآخر 90 مادة وبنتخلص من القديم، عشان الذاكرة ما تكبر مع كل مباراة */
const keep=(o,k,m)=>{o[k]=m;SKEYS.push([o,k]);if(SKEYS.length>140){const[a,b]=SKEYS.shift();if(a[b]&&!rigs.some(r=>r.m.material.includes&&r.m.material.includes(a[b]))){a[b].dispose();delete a[b]}else SKEYS.push([a,b])}return m};
/* الجلد: نفاذ ضو خفيف عند حد الظل، ولمعة عرق عالجبين والأنف */
const SSS=`#if NUM_DIR_LIGHTS > 0
 {float nl=dot(normal,directionalLights[0].direction),sc=smoothstep(-.4,.02,nl)*(1.-smoothstep(.02,.5,nl));reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(.44,.20,.13)*sc*.16*SKN_;}
 #endif`;
function headMat(h,tone,beard,hair,fk=0,fa,dz){const key=[h,tone,beard,hair,fk,fa,dz?dz.sig:''].join();if(skinMs[key])return skinMs[key];const H=PD.heads[h],f=fa||faceOf(fk).map(x=>x*.6),c=lin(toneOf(tone,fk,dz)),n=lin(H.skin),m=new THREE.MeshStandardMaterial({map:IMT['h'+h],normalMap:IMT['n'+h],roughness:.54,metalness:0,normalScale:new THREE.Vector2(.8,.8)});
 m.onBeforeCompile=s=>{faceU(s,f);const hl=lin([H.hl,H.hl,H.hl]).r;Object.assign(s.uniforms,{uTn:{value:new THREE.Color(c.r/n.r,c.g/n.g,c.b/n.b)},uSk:{value:n},uHr:{value:new THREE.Color(hair)},uHl:{value:hl},uBd:{value:dz?dz.bd:[.16,.5,.9,0][beard]},uBc:{value:new THREE.Color(dz?dz.bc:hair)}});
  s.vertexShader='attribute vec3 aH1,aH2,aH3;varying vec3 vQ;\n'+s.vertexShader.replace('#include <skinning_pars_vertex>','#include <skinning_pars_vertex>\n'+FACE).replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=OLD_(position);transformed=headM(transformed);');
  s.fragmentShader='uniform vec3 uTn,uSk,uHr,uBc;uniform float uHl,uBd;varying vec3 vQ;float SKN_,vM,hr_;\n'+NOISE+s.fragmentShader.replace('#include <map_fragment>',`vec4 tx_=texture2D(map,vMapUv,-.5);{float u=vMapUv.x,v=1.-vMapUv.y,x=abs(u-.5);hr_=clamp((1.-tx_.a)*2.,0.,1.);vec3 t=tx_.rgb;float l=dot(t,vec3(.3,.59,.11)),ls=dot(uSk,vec3(.3,.59,.11));vM=v>.72&&u<.38&&u>.17?255.:0.;float in_=step(.56,v)*step(u,.2);
   SKN_=vM>200.||in_>.5?0.:1.-hr_;
   /* لحية: ذقن وفك وشارب */float tp=x<.055?.374:mix(.415,.315,smoothstep(.06,.185,x)),bt=mix(.525,.43,smoothstep(.07,.2,x)),lp=smoothstep(1.,1.25,length(vec2((u-.5)/.062,(v-.406)/.019))),bz=smoothstep(tp-.012,tp+.018,v)*smoothstep(bt+.02,bt-.02,v)*smoothstep(.215,.185,x)*lp*step(v,.56);
   vec3 sk=t*uTn;float cl_=bz*hr_*(1.-smoothstep(.1,.6,uBd));sk=mix(sk,uSk*uTn*(.80+.2*clamp(l/ls*2.,0.,1.)),cl_);
   vec3 hc=uHr*(.45+.85*clamp(l/max(uHl,.001),0.,2.2));vec3 c=mix(sk,hc,hr_*(1.-bz)+hr_*bz*smoothstep(.1,.6,uBd));
   float nb=vn(vec2(u*310.,v*190.))*.6+vn(vec2(u*120.,v*90.))*.4;c=mix(c,uBc*.75,clamp(bz*uBd*(.35+.95*nb),0.,.94)*(1.-hr_*.5));
   if(vM>200.){/* قزحية بنّية غامقة */float d_=length(vec2(u-.263,v-.932));c=t*mix(vec3(.85),vec3(.30,.19,.13),smoothstep(.030,.024,d_));}else if(in_>.5)c=t;diffuseColor.rgb*=c;}`).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   roughnessFactor=vM>200.?.14:roughness/.54*mix(mix(.60,.46,smoothstep(.9,.2,abs(vQ.x))*smoothstep(30.3,31.,vQ.y)),.78,hr_);`).replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+SSS);if(dz)DZ.skin(s,dz)};m.customProgramCacheKey=()=>'head2'+(dz?'x':'');return keep(skinMs,key,m)}
const strandMat=(h,hair,fk=0,fa)=>{if(!PD.heads[h].op)return null;const key=[h,hair,fk,fa].join();if(hairMs[key])return hairMs[key];const f=fa||faceOf(fk).map(x=>x*.6),oh=PD.heads[h].ohl,hl=lin([oh,oh,oh]).r,m=new THREE.MeshStandardMaterial({map:IMT['o'+h],roughness:1,alphaTest:.12,alphaToCoverage:true,side:THREE.DoubleSide});
 m.onBeforeCompile=s=>{faceU(s,f);s.uniforms.uHr={value:new THREE.Color(hair)};s.uniforms.uHl={value:hl};s.vertexShader='attribute vec3 aH1,aH2,aH3;\n'+s.vertexShader.replace('#include <skinning_pars_vertex>','#include <skinning_pars_vertex>\n'+FACE).replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=headM(transformed);');
  s.fragmentShader='uniform vec3 uHr;uniform float uHl;\n'+s.fragmentShader.replace('#include <map_fragment>','vec4 tx_=texture2D(map,vMapUv);diffuseColor.a*=tx_.a;diffuseColor.rgb*=uHr*(.2+.6*clamp(dot(tx_.rgb,vec3(.3,.59,.11))/max(uHl,.001),0.,2.2));')};m.envMapIntensity=.35;m.customProgramCacheKey=()=>'strand2';return keep(hairMs,key,m)};
/* مناطق صورة الجسم: 1 جلد، 2 بوت، 3 قفاز/كف، 0 قماش. vBt = تحت القدم: البوت لازق بالصورة بالساعد والإبهام */
const AREA=`varying float vBt;float area(vec2 q){float m=min(q.x,1.-q.x),y=1.-q.y;if(vBt>.5&&(y>.70&&y<.868&&m>.21&&m<.34||y>=.86&&m>.16))return 2.;if(y>.585&&m<(y<.63?.24:.295))return y>.815?3.:1.;if(y>.205&&y<.315&&m<.287)return 1.;return 0.;}
`;
/* مادة الجسم: وحدة لكل لاعب. uGl = قفاز وكم طويل، uBu = بنية (نحيف/قوي) */
const kitMat=()=>{const u={gl:{value:new THREE.Vector2()},bu:{value:0},hd:{value:IMT.hand},hn:{value:IMT.nhand},sk:{value:new THREE.Color()}},m=new THREE.MeshStandardMaterial({roughness:.92,metalness:0,normalMap:IMT.nrm,normalScale:new THREE.Vector2(.9,.9),side:THREE.DoubleSide});m.userData=u;
 m.onBeforeCompile=s=>{s.uniforms.uGl=u.gl;s.uniforms.uBu=u.bu;s.uniforms.uHd=u.hd;s.uniforms.uHn=u.hn;s.uniforms.uSk=u.sk;s.vertexShader='attribute vec3 aH1,aH2,aH3;uniform vec2 uGl;uniform float uBu;\n'+AREA+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  {float c=bindMatrixInverse[3][3],a=floor(c/128.),h=(position.x>0.?c-a*128.:a)/60.-1.;transformed+=aH1*max(h,0.)+aH2*max(-h,0.);
   vBt=step(position.y,6.);float k=area(uv),y=1.-uv.y,m=min(uv.x,1.-uv.x);if(k>2.5)transformed+=normal*uGl.x*.10;else if(k>.5&&k<1.5&&y>.585)transformed+=normal*(uGl.y*.09*smoothstep(.59,.66,y)+uGl.x*.10*smoothstep(.77,.80,y));
   /* البنية: عضل الذراعين والفخذ والساق والصدر */float w=k>1.5?0.:y>.585&&m<.295?1.:m<.3?.8:1.1;transformed+=normal*uBu*w*.30;}`);
  s.fragmentShader='uniform vec2 uGl;uniform sampler2D uHd,uHn;uniform vec3 uSk;float SKN_,hk_;vec2 hq_;\n'+AREA+s.fragmentShader.replace('#include <map_fragment>',`/* الرقم والاسم أوضح من بعيد */diffuseColor*=texture2D(map,vMapUv,-.7);
/* الإيد من صورة أدق: أظافر وعُقد وخطوط كف */{float m=min(vMapUv.x,1.-vMapUv.x),y=1.-vMapUv.y;hq_=vec2(m*4.,vMapUv.y/.2202);hk_=vBt>.5||m>.246||uGl.x>.5?0.:uGl.y>.5?step(.821,y):smoothstep(.785,.815,y);vec4 h=texture2D(uHd,hq_);float l=1.-h.a;vec3 c=uSk*h.rgb*1.357;c=mix(c,max(c,mix(c,vec3(.62,.36,.27)*h.rgb*1.3,.55)),l);diffuseColor.rgb=mix(diffuseColor.rgb,c,hk_);}
if(!gl_FrontFacing)diffuseColor.rgb*=.3;`).replace('#include <normal_fragment_maps>',`vec3 mapN=texture2D(normalMap,vNormalMapUv).xyz*2.-1.;if(hk_>0.){vec3 h=texture2D(uHn,hq_).xyz*2.-1.;if(vMapUv.x>.5)h.x=-h.x;h.xy*=1.25;mapN=mix(mapN,h,hk_);}mapN.xy*=normalScale;normal=normalize(tbn*mapN);`).replace('#include <roughnessmap_fragment>',`float k_=area(vMapUv),y_=1.-vMapUv.y;if(k_>.5&&k_<1.5&&y_>.585&&uGl.y>.5||k_>2.5&&uGl.x>.5||k_<1.5&&y_>.79&&uGl.x>.5)k_=0.;SKN_=k_==1.||k_==3.?1.:0.;
   float roughnessFactor=(k_==2.?.38:SKN_>.5?.52:.88)*roughness/.92;`).replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   ${SSS}
   if(k_<.5){/* حافة القماش بتاخذ ضو خفيف */float rm_=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);reflectedLight.indirectDiffuse*=1.+rm_*.45;reflectedLight.directSpecular*=.35;reflectedLight.indirectSpecular*=.4;}`)};m.customProgramCacheKey=()=>'kit3';return m};
/* ---------- الطقم: بينرسم على صورة الجسم نفسها، وبعدها بتنضرب فيه ثنيات القماش وتفاصيل الجلد ---------- */
const BOOTC=['#2b35c9','#12a0dc','#c9d92b','#eef3f6','#e8491f','#17181c','#6a2fc0'],BOOTAC={'#2b35c9':'#ff5a2a','#12a0dc':'#101318','#c9d92b':'#15171c','#eef3f6':'#18a5e0','#e8491f':'#ffe04a','#17181c':'#c9d92b','#6a2fc0':'#7ff0e0'};
/* حدود البوت من مثلثاته، موسّعة 3 بكسل */
const bootPath=(()=>{let P;return()=>{if(P)return P;P=new Path2D();const b=PARTS.body,I=b.lod[0];for(let t=0;t<I.length;t+=3){const v=[I[t],I[t+1],I[t+2]];if(!v.every(i=>{const u=b.uv[i*2],m=Math.min(u,1-u),y=1-b.uv[i*2+1];return b.p[i*3+1]<6&&(y>.70&&y<.868&&m>.21&&m<.34||y>=.86&&m>.16)}))continue;let q=v.map(i=>[b.uv[i*2]*1024,(1-b.uv[i*2+1])*1024]);const cx=(q[0][0]+q[1][0]+q[2][0])/3,cy=(q[0][1]+q[1][1]+q[2][1])/3;if((q[1][0]-q[0][0])*(q[2][1]-q[0][1])-(q[1][1]-q[0][1])*(q[2][0]-q[0][0])<0)q.reverse();q=q.map(([x,y])=>{const l=Math.hypot(x-cx,y-cy)||1;return[x+(x-cx)/l*3,y+(y-cy)/l*3]});P.moveTo(...q[0]);P.lineTo(...q[1]);P.lineTo(...q[2]);P.closePath()}return P}})();
function playerTex(p,k,skin){const Z=TOUCH?512:1024;return tex(Z,Z,g=>{g.scale(Z/1024,Z/1024);const R_=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},two=f=>{g.save();f(1);g.restore();g.save();g.translate(1024,0);g.scale(-1,1);f(-1);g.restore()},
  sho=p.gk?k.sh||k.b:k.sh||(k.p==='solid'?k.b:lum(k.a)>.5?'#1a1c22':'#f2f2ee'),I=ink(k.a),plain=k.p==='plain'||k.p==='solid',lA=lum(k.a),seam=a=>lA>.45?`rgba(0,0,0,${a})`:`rgba(255,255,255,${a})`,num=p.num!==undefined&&p.num!=='';
 R_(k.a,0,0,1024,1024);
 /* قميص: ظهر مقلوب فوق (y 82-440)، قدام تحت (y 525-860) */
 if(k.p==='stripes')for(let i=-3;i<=3;i++)R_(k.b,512+i*62-15.5,60,31,820);
 if(k.p==='hoops')for(let y=96;y<900;y+=70)R_(k.b,320,y,384,35);
 /* كم: لون وحافة */two(()=>{if(k.p==='stripes')for(let x=300;x<400;x+=46)R_(k.b,x,300,22,350);R_(k.a,238,300,20,350);R_(k.b,238,300,56,350);R_(k.a,276,300,4,350)});
 /* خياطة الكتف والجنب */
 g.lineWidth=2.5;g.strokeStyle=seam(.22);two(()=>{g.beginPath();g.moveTo(362,318);g.quadraticCurveTo(425,360,408,487);g.quadraticCurveTo(425,560,352,612);g.stroke()});
 if(plain){g.lineWidth=8;g.strokeStyle=k.b;two(()=>{g.beginPath();g.moveTo(352,330);g.quadraticCurveTo(436,392,462,470);g.moveTo(462,505);g.quadraticCurveTo(430,560,346,618);g.stroke()})}
 /* قبّة */g.strokeStyle=k.b;g.lineWidth=15;g.beginPath();g.ellipse(512,488,45,41,0,0,7);g.stroke();g.strokeStyle=seam(.3);g.lineWidth=2;g.beginPath();g.ellipse(512,488,54,50,0,0,7);g.stroke();
 for(const y of[842,120]){R_(seam(.16),337,y,350,2);R_(seam(.10),337,y+(y>500?-6:6),350,2)}
 const badge=(x,y,z,c,bg)=>{g.save();g.translate(x,y);g.scale(z,z);g.fillStyle=c;g.beginPath();g.moveTo(-17,-17);g.quadraticCurveTo(0,-23,17,-17);g.lineTo(17,3);g.quadraticCurveTo(14,16,0,23);g.quadraticCurveTo(-14,16,-17,3);g.closePath();g.fill();g.strokeStyle=bg;g.lineWidth=2;g.stroke();g.fillStyle=bg;g.font='400 25px Lalezar,Tahoma';g.textAlign='center';g.textBaseline='middle';g.fillText('ن',0,1);g.restore()};
 g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
 if(num){const ol=lum(I)>.5?'rgba(0,0,0,.5)':'rgba(255,255,255,.55)';
  g.save();g.translate(512,0);g.rotate(Math.PI);/* الظهر مقلوب بالصورة */if(!plain)R_(k.a,-84,-404,168,210);let fs=34;do{g.font=`700 ${fs}px Tajawal,Tahoma`;fs--}while(g.measureText(p.sn).width>150&&fs>14);g.fillStyle=I;g.fillText(p.sn,0,-386);
  g.font='400 170px Lalezar,Tahoma';g.translate(0,-284);g.scale(String(p.num).length>1?.72:.88,1);g.lineWidth=8;g.strokeStyle=ol;g.strokeText(p.num,0,0);g.fillText(p.num,0,0);g.restore();
  badge(574,598,.95,I,k.a);g.strokeStyle=k.a;g.fillStyle=I;for(const[t,f,y]of[['دوري',25,646],['النشامى',40,678]]){g.font=`400 ${f}px Lalezar,Tahoma`;if(!plain){g.lineWidth=11;g.strokeText(t,512,y)}g.fillText(t,512,y)}}
 else if(p.ref){R_('#15161a',545,574,58,58);g.strokeStyle='#d8d8d8';g.lineWidth=2;g.strokeRect(545,574,58,58)}
 /* شورت */two(()=>{R_(sho,0,0,352,214);R_(sho,290,0,63,312);R_(seam(0),0,0,1,1);const tr=k.a===sho?k.b:k.a;g.strokeStyle=tr;g.lineWidth=7;g.beginPath();g.moveTo(182,0);g.quadraticCurveTo(170,90,176,206);g.stroke();R_(tr,0,196,292,6);R_('rgba(0,0,0,.18)',0,190,292,2)});
 if(num){g.fillStyle=ink(sho);g.font='400 58px Lalezar,Tahoma';g.fillText(p.num,214,150);badge(848,152,.8,ink(sho),sho)}
 /* جوارب */two(()=>{const sk=k.so||k.a,tm=Math.abs(lum(sk)-lum(k.b))>.2?k.b:ink(sk);R_(sk,0,320,267,270);R_(tm,0,345,267,9);R_(tm,0,362,267,9);R_('rgba(0,0,0,.12)',0,378,267,3)});
 /* جلد الفخذ والذراعين والكفوف */const sc=`rgb(${skin.map(x=>Math.min(255,x*255/222|0)).join()})`;two(()=>{R_(sc,0,211,294,112);R_(sc,0,600,246,45);R_(sc,0,644,302,380)});
 if(p.ls)two(()=>{R_(k.a,0,600,302,225);R_(k.b,0,806,302,14)});
 {const gl=p.dz&&p.gl||'';if(gl)two(()=>{R_(gl,0,800,302,224);R_(k.ga||k.b,0,806,302,14);g.globalAlpha=.5;R_('#cfcdc4',0,960,302,64);g.globalAlpha=1})}
 /* بوت */const bc=p.ref?'#17181c':p.boot?p.boot:BOOTC[(p.i*3+p.t*2)%7],dk=lum(bc)<.25,ac=k.ba||BOOTAC[bc]||(dk?'#e8e8e2':lum(bc)>.7?'#22252b':'#f4f4ee');
 g.save();g.clip(bootPath());two(()=>{R_(bc,215,715,133,175);R_(bc,160,880,293,144);R_(ac,236,730,96,150);g.strokeStyle=ac;g.lineWidth=9;g.beginPath();g.moveTo(236,985);g.quadraticCurveTo(262,950,270,905);g.moveTo(376,985);g.quadraticCurveTo(350,950,342,905);g.stroke()});g.restore();
 if(IMG.atlas.complete&&IMG.atlas.naturalWidth){g.globalCompositeOperation='multiply';g.drawImage(IMG.atlas,0,0,1024,1024);g.globalCompositeOperation='source-over'}})}
/* ---------- 22 لاعب + حكم + حكمين مساعدين ---------- */
const NR=25,rigs=[];for(let i=0;i<NR;i++){const B={},root=new THREE.Object3D(),bones=BN.map(n=>{const pa=BPA[n],b=new THREE.Bone();b.rotation.order='ZYX';if(pa){const q=BJ[n],o=BJ[pa];b.position.set(q[0]-o[0],q[1]-o[1],q[2]-o[2])}(pa?B[pa]:root).add(b);B[n]=b;return b}),kit=kitMat(),m=new THREE.SkinnedMesh(bodyGeo[1][0],[headMat(0,0,0,'#14100d'),kit,strandMat(0,'#14100d')]);root.add(m);m.bind(new THREE.Skeleton(bones,boneInv),new THREE.Matrix4());m.castShadow=true;m.receiveShadow=!TOUCH;m.frustumCulled=false;scene.add(root);const r_={i,root,m,B,kit,hs:0,lod:1,p:Array(24).fill(0)};rigDm(r_,DM0);rigs.push(r_)}
/* أربع ظلال لكل لاعب: مجسم مبسّط مبسوط عالأرض باتجاه كل كشاف. الـ stencil بيمنع الظل يغمق على حاله */
const flatMs=SUNS.map((l,k)=>{const m=new THREE.MeshBasicMaterial({color:'#04100a',transparent:true,opacity:[.34,.24,.27,.26][k],depthWrite:false,side:THREE.DoubleSide,fog:false,stencilWrite:true,stencilRef:k+1,stencilFunc:517,stencilZPass:7681});
 m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`vec4 wp_=modelMatrix*vec4(transformed,1.);wp_.xz-=vec2(${(l.dir.x/l.dir.y).toFixed(4)},${(l.dir.z/l.dir.y).toFixed(4)})*max(wp_.y,0.);wp_.y=1.95;vec4 mvPosition=viewMatrix*wp_;gl_Position=projectionMatrix*mvPosition;`)};m.customProgramCacheKey=()=>'flat'+k;return m});
for(const r of rigs)r.sh=flatMs.map((m,k)=>{const q=new THREE.SkinnedMesh(shadowGeo,m);q.bind(r.m.skeleton,r.m.bindMatrix);q.frustumCulled=false;q.renderOrder=1+k*.01;r.root.add(q);return q});
const GKS=[{a:'#ec3a22',b:'#1d1e22',p:'plain',gl:'#26282d',ga:'#ec3a22'},{a:'#303238',b:'#d8322c',sh:'#303238',p:'plain',gl:'#26282d',ga:'#d8322c'},{a:'#b4d62f',b:'#1d1e22',p:'plain',gl:'#26282d',ga:'#b4d62f'},{a:'#f08a1f',b:'#1d1e22',p:'plain',gl:'#26282d',ga:'#f08a1f'}],
 /* طقم الحارس: أول واحد لونه بعيد عن ألوان الفريقين وعن الحارس الثاني */gkKit=t=>{const ok=(q,o)=>G.kits.every(k=>cdist(q.a,k.a)>120&&(k.p==='plain'||k.p==='solid'||cdist(q.a,k.b)>90))&&q!==o,p=o=>GKS.find(q=>ok(q,o))||GKS.find(q=>q!==o),A=p();return t?p(A):A},REFK={a:'#1b1d22',b:'#d9dde0',p:'plain',sh:'#1b1d22',so:'#1b1d22'},REFK2={a:'#e9e13b',b:'#1b1d22',p:'plain',sh:'#1b1d22',so:'#1b1d22'};
function kitUp(){if(!G)return;const dark=G.kits.some(k=>lum(k.a)<.2);[...G.all,...G.refs].forEach((p,i)=>{const k0_=p.ref?(dark?REFK2:REFK):p.gk?gkKit(p.t):G.kits[p.t],dz=p.dz&&typeof DZ!=='undefined'?DZ.of(p):null,k=dz?DZ.kit(dz,k0_):k0_,r=rigs[i],mt=r.kit,fk=p.ref?900+p.i:nameKey(p.name),sk=toneOf(p.tone,fk,dz&&dz.sk),gl=dz&&dz.gl&&p.gl||'',key=[p.boot,p.t,p.i,p.num,p.name,k.a,k.b,k.p,p.gk,p.ref,p.ls,gl,k.sh,k.so,k.ba,sk,!!IMG.atlas.naturalWidth].join();
 r.hs=headOf(p);if(dz||r.dz)DZ.apply(r,dz);if(r.key!==key){const first=!mt.map;mt.map&&mt.map.dispose();mt.map=playerTex(p,k,sk);if(first)mt.needsUpdate=true;r.key=key}
 mt.userData.sk.value.copy(lin(sk));mt.userData.gl.value.set(gl?1:0,p.ls?1:0);/* كل لاعب وبنيته: نحيف، متوازن، أو قوي */mt.userData.bu.value=dz?0:clamp(((fk*53%100)/100-.45)*.8+(p.gk?.12:0)+((p.wide||1)-1)*5,-.6,.8);
 const hd=headMat(r.hs,p.tone,p.beard,p.hair,fk,p.fa,dz&&dz.sk);r.m.material=[hd,mt,strandMat(r.hs,p.hair,fk,p.fa)||hd];r.m.geometry=r.geo?r.geo[r.lod]:bodyGeo[r.lod][r.hs];{/* الطول: من 170 لـ190 سم تقريباً */const s=(p.dz||p.fa?p.size:1+(p.size-1)*1.6)*r.dm.BS;r.root.scale.set(s*p.wide,s,s*p.wide)}})}
/* مستوى التفاصيل حسب حجم اللاعب على الشاشة، واللي برا الكاميرا ما بينرسم */
const LODPX=[190,85],lv_=new THREE.Vector3();function rigView(r,x,z){lv_.set(x,16,z);const d=lv_.distanceTo(camr.position),px=34*H*gl.getPixelRatio()/(2*d*Math.tan(camr.fov*.00873));lv_.project(camr);const m=1.12+Math.max(90/Math.max(d,60),24/(d*Math.tan(camr.fov*.00873))),vis=lv_.z<1&&Math.abs(lv_.x)<m&&Math.abs(lv_.y)<m+.2;r.root.visible=vis;const h=r.lod,l=px>LODPX[0]*(h>0?1.12:1)?0:px>LODPX[1]*(h>1?1.12:1)?1:2;if(l!==r.lod){r.lod=l;r.m.geometry=r.geo?r.geo[l]:bodyGeo[l][r.hs]}for(let i=0;i<4;i++)r.sh[i].visible=NIGHT&&i<PRE[Q.pre].sh;return vis}
/* ---------- عظام مساعدة: الرقبة بتاخذ نص حركة الراس، والترقوة بترفع مع الذراع، والأصابع بتنثني لما الكعب يرتفع ---------- */
const hQ=new THREE.Quaternion(),hV=new THREE.Vector3(),hE=new THREE.Object3D().rotation.clone();
function shoulders(r){const B=r.B;B.nk.quaternion.identity().slerp(B.head.quaternion,.45);B.head.position.copy(r.hp).applyQuaternion(B.nk.quaternion).add(B.nk.position);
 for(let i=0;i<2;i++){const s=i?'R':'L',g=i?-1:1,c=B['c'+s];hV.set(0,-1,0).applyQuaternion(B['a'+s].quaternion);const up=Math.max(0,Math.acos(clamp(-hV.y,-1,1))-.45);c.quaternion.setFromEuler(hE.set(0,clamp(-hV.z*.28,-.22,.28)*g,clamp(up*.27,0,.55)*g));B['a'+s].position.copy(r.ap[i]).applyQuaternion(c.quaternion).add(c.position)}}
function toes(r){for(const s of['L','R']){const m=r.B['f'+s].matrixWorld.elements,l=Math.hypot(m[8],m[9],m[10])||1,dn=Math.asin(clamp(-m[9]/l,-1,1)),t=r.B['t'+s],y=t.matrixWorld.elements[13]/r.root.scale.y,w=dn>0?1-smooth(BJ.tL[1]+.5,BJ.tL[1]+2.2,y):0;t.rotation.set(-clamp(dn,0,1)*w,0,0);t.updateMatrixWorld(true)}}
