'use strict';
/* ============ العشب والمضمار: كل شي محسوب بالـ shader، فالخطوط بتضل حادة من أي مسافة ============ */
const glc=h=>{const c=new THREE.Color(h);return`vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`};
const NOISE=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.5+vn(p*2.03+7.1)*.3+vn(p*4.1+3.7)*.2;}
`;
/* تشويش جاهز بصورة بدل ما ينحسب لكل بكسل: R ناعم، G أخشن */
const cloud=tex(256,256,(g,w,h)=>{const d=g.createImageData(w,h),grid=n=>{const a=[...Array(n*n)].map(R);return(x,y)=>{x=x/w*n;y=y/h*n;const i=x|0,j=y|0,s=t=>t*t*(3-2*t),u=s(x-i),v=s(y-j),q=(a_,b_)=>a[(b_%n)*n+a_%n];return lerp(lerp(q(i,j),q(i+1,j),u),lerp(q(i,j+1),q(i+1,j+1),u),v)}},A=[8,16,32].map(grid),B=[8,16,32].map(grid);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const o=(y*w+x)*4,f=L=>255*(L[0](x,y)*.5+L[1](x,y)*.3+L[2](x,y)*.2);d.data[o]=f(A);d.data[o+1]=f(B);d.data[o+3]=255}g.putImageData(d,0,0)},false);cloud.wrapS=cloud.wrapT=THREE.RepeatWrapping;
/* خامة PBR محبّبة ومتكررة: RG = ميلان السطح، B = الخشونة. للخرسانة والمضمار */
const grainT=tex(256,256,(g,w,h)=>{const H=new Float32Array(w*h),d=g.createImageData(w,h);for(const[n,k]of[[8,1.2],[32,.9],[128,.8]]){const a=[...Array(n*n)].map(R),c=w/n;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x/c,v=y/c,i=u|0,j=v|0,q=t=>t*t*(3-2*t),A=(p,o)=>a[(o%n)*n+p%n];H[y*w+x]+=k*lerp(lerp(A(i,j),A(i+1,j),q(u-i)),lerp(A(i,j+1),A(i+1,j+1),q(u-i)),q(v-j))}}
 /* نقر صغيرة */for(let i=0;i<420;i++){const X=R()*w|0,Y=R()*h|0,r=1+R()*2.5;for(let y=-4;y<5;y++)for(let x=-4;x<5;x++){const e=1-hyp(x,y)/r;if(e>0)H[((Y+y+h)%h)*w+(X+x+w)%w]-=e*1.1}}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const o=(y*w+x)*4,A=(p,q)=>H[((q+h)%h)*w+(p+w)%w];d.data[o]=128+(A(x-1,y)-A(x+1,y))*95;d.data[o+1]=128+(A(x,y-1)-A(x,y+1))*95;d.data[o+2]=255*clamp(1.05-H[y*w+x]*.2,0,1);d.data[o+3]=255}g.putImageData(d,0,0)},false);grainT.wrapS=grainT.wrapT=THREE.RepeatWrapping;
/* انعكاس المشهد عالأرض المبلولة: الصورة من fx.js، منعّمة وممطوطة لتحت مثل المي */
const REFL=`uniform float uRf;uniform sampler2D uRT;uniform mat4 uRM;
vec3 refl(vec3 w,vec2 j,float b){vec4 q=uRM*vec4(w.x+j.x,1.,w.z+j.y,1.);vec2 u=q.xy/q.w*.5+.5;vec3 c=vec3(0.);for(int i=0;i<2;i++)c+=min(texture2D(uRT,u+vec2(0.,(float(i)-.5)*.024*b),b).rgb,vec3(6.));return c*.5;}
`;
/* نسيج الشفرات. R = الإضاءة، G = الاصفرار، B = ارتفاع الشفرة (بيستعمل لطبقات العمق) */
const blades=tex(1024,1024,(g,w,h)=>{g.fillStyle='rgb(70,90,20)';g.fillRect(0,0,w,h);g.lineCap='round';
 const n=TOUCH?15000:26000;for(let i=0;i<n;i++){const x=R()*w,y=R()*h,a=R()*6.283,l=16+R()*26,lit=90+R()*120+i/n*30,yel=R()<.07?230:60+R()*90,top=110+R()*145,bend=(R()-.5)*.9;
  let px=x,py=y;for(let s=0;s<3;s++){const an=a+bend*s,qx=px+Math.cos(an)*l/3,qy=py+Math.sin(an)*l/3;g.strokeStyle=`rgb(${lit*(.55+s*.24)|0},${yel|0},${top*(.35+s*.32)|0})`;g.lineWidth=3.6-s*.9;
   for(const ox of qx<44?[0,w]:qx>w-44?[0,-w]:[0])for(const oy of qy<44?[0,h]:qy>h-44?[0,-h]:[0]){g.beginPath();g.moveTo(px+ox,py+oy);g.lineTo(qx+ox,qy+oy);g.stroke()}px=qx;py=qy}}},false);
blades.wrapS=blades.wrapT=THREE.RepeatWrapping;blades.anisotropy=Math.min(TOUCH?8:16,gl.capabilities.getMaxAnisotropy());
const GW=PW+128,GD=PH+128,SHELLS=TOUCH?0:4;
function grassGeo(layers,from){const p=[],n=[],l=[],ix=[];layers.forEach((k,i)=>{const y=k*1.8;for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){p.push(a*GW/2,y,b*GD/2);n.push(0,1,0);l.push(k)}const o=i*4;ix.push(o,o+2,o+1,o,o+3,o+2)});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('lay',new THREE.Float32BufferAttribute(l,1));g.setIndex(ix);return g}
/* ---------- تتبع أشعة: كل لاعب قريب = 8 كبسولات، والكرة = كرة. من كل نقطة عالعشب بنحسب بالضبط قديش الجسم بيغطي من السما، ومن شعاع الضو الرئيسي بظل بيتنعّم كل ما بعد ----------
   uCa/uCb: طرفين كل كبسولة (w = نص القطر)، uCp: مركز اللاعب عالأرض ومدى تأثيره */
const RTP=4,RTC=8,RTX=`
uniform vec4 uCa[${RTP*RTC}],uCb[${RTP*RTC}],uCp[${RTP}],uBl;uniform vec3 uSd;uniform float uRt;
float capAO(vec3 p,vec3 a,vec3 b,float r){vec3 ba=b-a,pa=p-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);vec3 d=h*ba-pa;float l=length(d);return 1.-clamp(max(0.,d.y/l)*r*r/(l*l),0.,1.);}
float capRay(vec3 o,vec3 d,vec3 a,vec3 b,float r){/* أقرب مسافة بين الشعاع والكبسولة */vec3 ba=b-a,oa=o-a;float bd=dot(ba,d),oad=dot(oa,d),bb=dot(ba,ba),h=clamp((dot(ba,oa)-bd*oad)/max(bb-bd*bd,1e-3),0.,1.),t=max(0.,bd*h-oad);float g=length(o+d*t-a-ba*h);return smoothstep(-.09,.13,(g-r)/(t+1.5));}
vec2 trace(vec3 p){float ao=1.,sh=1.;
 for(int i=0;i<${RTP};i++){vec2 q=p.xz-uCp[i].xz;if(uCp[i].w<=0.||dot(q,q)>uCp[i].w*uCp[i].w)continue;float s=1.;
  for(int j=0;j<${RTC};j++){vec4 a=uCa[i*${RTC}+j];vec3 b=uCb[i*${RTC}+j].xyz;ao*=capAO(p,a.xyz,b,a.w);if(uSd.y>0.)s=min(s,capRay(p,uSd,a.xyz,b,a.w));}sh=min(sh,s);}
 vec3 d=uBl.xyz-p;float l=length(d);ao*=1.-clamp(max(0.,d.y/l)*uBl.w*uBl.w/(l*l),0.,1.);return vec2(ao,sh);}
`;
const grassU={uRt:{value:0},uSd:{value:new THREE.Vector3()},uBl:{value:new THREE.Quaternion(0,-99,0,1)},uCa:{value:[...Array(RTP*RTC)].map(()=>new THREE.Quaternion())},uCb:{value:[...Array(RTP*RTC)].map(()=>new THREE.Quaternion())},uCp:{value:[...Array(RTP)].map(()=>new THREE.Quaternion(0,0,0,0))},uLed:{value:0},uA:{value:adT},uRf:{value:0},uRT:{value:null},uRM:{value:new THREE.Matrix4()},uWet:{value:0},uR:{value:0},uWind:{value:0}},grassM=new THREE.MeshLambertMaterial();grassM.onBeforeCompile=s=>{Object.assign(s.uniforms,grassU);s.uniforms.uB={value:blades};s.uniforms.uC={value:cloud};
 s.vertexShader='attribute float lay;varying float vLay;varying vec3 vW;\n'+NOISE+`
 #ifdef BLADE
 attribute vec2 rn;uniform float uR,uWind;uniform sampler2D uC;
 #endif
 `+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 #ifdef BLADE
 {/* position.xz = مكان الشفرة بالمربع، position.y = الارتفاع 0..1، lay = الطرف. كل مربع بينلف حسب مكانه عشان ما يبين التكرار */
  vec2 o=instanceMatrix[3].xz,r=position.xz;float h=h21(o*.37),t=position.y;if(h>.5)r=vec2(-r.y,r.x);if(fract(h*7.)>.5)r=-r;
  vec2 w=o+r,c=normalize(cameraPosition.xz-w+.001);float q=h21(w*.71),q2=fract(q*37.7),f=length(cameraPosition-vec3(w.x,0.,w.y))/uR;
  /* مع البعد: شفرات أقل وأعرض، وبعدين بتقصر لحد ما تختفي */
  float H=(.85+.6*q)*smoothstep(0.,.1,1.1-.72*smoothstep(.2,.58,f)-rn.x)*(1.-smoothstep(.6,1.,f)),b=t*t*H;
  vec2 sd=normalize(vec2(-c.y,c.x)+.9*(vec2(q,q2)-.5));float an=q2*6.283;
  r+=sd*lay*(.10+.05*rn.y)*(1.+2.2*f)*step(.001,H)+vec2(cos(an),sin(an))*b*(.2+.6*rn.y);
  /* noise displacement: هبّات هوا بتمشي عالملعب، ورجفة صغيرة لكل شفرة */
  vec2 gu=textureLod(uC,w/760.-uWind*vec2(.045,.018),2.).rg-.5;r+=b*(vec2(1.5,.6)*gu.x+vec2(.4,-.8)*gu.y+.07*sin(uWind*3.1+q*40.));
  transformed=vec3(r.x,t*H,r.y);vLay=t;vW=vec3(w.x,0.,w.y);}
 #else
 vLay=lay;vW=(modelMatrix*vec4(position,1.)).xyz;
 #endif`);
 s.fragmentShader='uniform float uWet,uR,uLed;uniform sampler2D uB,uC,uA;varying float vLay;varying vec3 vW;\n'+NOISE+REFL+RTX+`
 float bx(vec2 p,vec2 b){vec2 d=abs(p)-b;return abs(length(max(d,0.))+min(max(d.x,d.y),0.));}
 float lines(vec2 p){vec2 q=abs(p),F=vec2(${HX.toFixed(1)},${HY.toFixed(1)});float d=bx(p,F);
  if(q.y<F.y)d=min(d,q.x);
  float r=length(p);d=min(d,min(abs(r-173.),max(r-1.2,0.)));
  d=min(d,bx(q-vec2(F.x-156.,0.),vec2(156.,381.)));d=min(d,bx(q-vec2(F.x-52.,0.),vec2(52.,173.)));
  float a=length(q-vec2(F.x-208.,0.));d=min(d,max(a-.9,0.));if(q.x<F.x-312.)d=min(d,abs(a-173.));
  if(q.x<F.x&&q.y<F.y)d=min(d,abs(length(q-F)-19.));return d;}
 `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 {vec2 p=vW.xz;vec3 b=texture2D(uB,p/60.,-.6).rgb;
  #ifndef BLADE
  /* وين في شفرات حقيقية، الطبقات بتخف عشان ما تغطيها */
  if(vLay>0.&&b.b<vLay*(.94+(uR>0.?.5*(1.-smoothstep(.55,.95,length(cameraPosition-vW)/uR)):0.)))discard;
  #endif
  vec3 b2=texture2D(uB,mat2(.8,.6,-.6,.8)*p/223.,-.5).rgb;
  float dist=length(cameraPosition-vW),far=smoothstep(700.,2300.,dist);
  float big=texture2D(uC,p/1680.).r,mid=texture2D(uC,p/304.).g;
  /* قصّة العشب: اللون بيتغير حسب زاوية النظر مثل الحقيقي */
  float u=(p.x+${HX.toFixed(1)})/${(PW/20).toFixed(3)},fu=abs(fract(u)-.5),ed=smoothstep(.5,.488,fu);
  float st=(mod(floor(u),2.)*2.-1.)*ed;vec2 vd=normalize(cameraPosition.xz-p);
  float mow=st*(.055+.10*abs(vd.y));
  float w=(p.y+${HY.toFixed(1)})/${(PH/12).toFixed(2)};mow+=(mod(floor(w),2.)*2.-1.)*smoothstep(.5,.488,abs(fract(w)-.5))*.045*abs(vd.x);
  vec3 c=mix(${glc('#476f33')},${glc('#64863f')},clamp(.5+mow*1.9,0.,1.));
  c*=.86+.28*big;c=mix(c,${glc('#8b9a45')},smoothstep(.52,.85,mid)*.08);
  float lit=mix(b.r,.52,far*.35);c*=.34+1.30*lit;c*=.80+.40*b2.r;
  c=mix(c,c*vec3(1.45,1.12,.75),smoothstep(.55,.95,b.g)*.55);
  /* اهتراء خفيف قدام المرمى وبنص الملعب */
  vec2 q=abs(p);float wear=max(smoothstep(110.,10.,length((q-vec2(${Math.floor(HX-20)}.,0.))*vec2(1.2,.62))),smoothstep(44.,4.,length(p))*.55);
  c=mix(c,${glc('#8a7a4c')}*(.6+.7*b.r),wear*smoothstep(.36,.66,mid)*.55);
  /* الدهان على رؤوس الشفرات */
  float d=lines(p)+(b.r-.5)*.34*(1.-far),aa=max(fwidth(p.x)+fwidth(p.y),.18)*.6;
  float ln=1.-smoothstep(1.3-aa,1.3+aa,d);
  c=mix(c,vec3(.80,.83,.78)*(.70+.42*lit),ln*(.90+.08*b.b));
  #ifdef BLADE
  c*=mix(.62,1.2,vLay);
  #else
  c*=mix(.80,1.16,vLay);
  #endif
  /* لمعة الشفرات باتجاه الشمس لما تطّلع من زاوية واطية */
  vec3 vv=normalize(cameraPosition-vW),hv=normalize(vv+vec3(-.483,.759,.44));float gz=pow(1.-max(vv.y,0.),3.);c+=vec3(.30,.33,.16)*(pow(max(hv.y,0.),24.)*.05+gz*.16)*lit*(.6+.8*b.g);
  /* المطر بيغمّق العشب وبيلمّعه */
  if(uWet>0.){float pd=smoothstep(.50,.78,big*.6+mid*.4);c*=mix(1.,.74,uWet);c+=uWet*vec3(.62,.70,.78)*(gz*mix(.55,.25,uRf)+pow(max(hv.y,0.),60.)*.35)*(.25+pd)*(.5+.5*b.r);}
  diffuseColor.rgb*=c;}`).replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
 if(uRt>0.){vec2 rt=trace(vec3(vW.x,1.2,vW.z));float ao=rt.x*rt.x*rt.x;reflectedLight.indirectDiffuse*=ao;reflectedLight.directDiffuse*=(.25+.75*ao)*(.58+.42*rt.y);}`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 /* ضو اللوحات بالليل واقع عالعشب القريب منها */
 if(uLed>0.){vec2 q=vec2(${(HX+66).toFixed(1)},${(HY+68).toFixed(1)})-abs(vW.xz);float a=exp(-q.y/42.),b=exp(-q.x/42.);if(a+b>.02){float n=${(Math.max(1,Math.round((PW+120)/192))/4).toFixed(3)};
  totalEmissiveRadiance+=diffuseColor.rgb*(a*texture2D(uA,vec2((.5-sign(vW.z)*vW.x/${(PW+120).toFixed(1)})*n,.5),5.).rgb+b*texture2D(uA,vec2(vW.z/768.,.5),5.).rgb)*1.5;}}
 #ifndef BLADE
 if(uRf>0.){vec3 e=normalize(cameraPosition-vW);vec2 j=texture2D(uB,vW.xz/60.).rb-.4;float f=.05+.95*pow(1.-max(e.y,0.),4.),pd=smoothstep(.40,.72,texture2D(uC,vW.xz/1680.).r*.6+texture2D(uC,vW.xz/304.).g*.4);
  f*=.16+.5*pd;if(f>.02)totalEmissiveRadiance+=refl(vW,j*7.,2.2)*f;}
 #endif`).replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
 #ifdef BLADE
 normal*=faceDirection;
 #endif`)};
const pitch=add(grassGeo([0]),grassM);pitch.receiveShadow=true;
/* الترتيب من فوق لتحت، عشان الطبقة المخفية ما تنحسب.
   طبقات رقيقة فوق الأرض بتعطي العشب سماكة وعمق. بتنطفي لحالها على الأجهزة البطيئة */
const turf=SHELLS?add(grassGeo([...Array(SHELLS)].map((_,i)=>1-i/SHELLS)),grassM):null;if(turf){turf.receiveShadow=true;turf.renderOrder=.1;pitch.renderOrder=.2}
/* ---------- شفرات 3D (procedural instancing) ----------
   مربع واحد فيه BLN شفرة بينرسم بكل مربع قريب وظاهر من الكاميرا. المكان والطول والميلان بينحسبوا بالـ shader من موقع المربع. للكاميرات القريبة بس */
const BLC=12,BLN=576,BLF=.38,BLMAX=600,bladeM=new THREE.MeshLambertMaterial({side:THREE.DoubleSide});bladeM.defines={BLADE:1};bladeM.onBeforeCompile=grassM.onBeforeCompile;
/* far = نسخة البعيد: بس الشفرات اللي بتضل بعد التخفيف (rn.x < BLF)، وكل وحدة مثلث واحد */
const bladeG=far=>{const p=[],n=[],l=[],r=[],ix=[],k=Math.sqrt(BLN);let o=0;for(let i=0;i<BLN;i++){const x=((i%k+R())/k-.5)*BLC,z=((Math.floor(i/k)+R())/k-.5)*BLC,a=R(),b=R();if(far&&a>BLF)continue;for(const[s,t]of far?[[-1,0],[1,0],[0,1]]:[[-1,0],[1,0],[-.75,.5],[.75,.5],[0,1]]){p.push(x,t,z);n.push(0,1,0);l.push(s);r.push(a,b)}if(far){ix.push(o,o+1,o+2);o+=3}else{ix.push(o,o+1,o+2,o+1,o+3,o+2,o+2,o+3,o+4);o+=5}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('lay',new THREE.Float32BufferAttribute(l,1));g.setAttribute('rn',new THREE.Float32BufferAttribute(r,2));g.setIndex(ix);return g};
const blades3=TOUCH?[]:[0,1].map(far=>{const m=new THREE.InstancedMesh(bladeG(far),bladeM,BLMAX);m.frustumCulled=false;m.receiveShadow=true;m.renderOrder=.05+far*.01;m.visible=false;scene.add(m);return m});
const blV=new THREE.Vector3();
function bladeView(){if(!blades3.length)return;const P=camr.position,on=turf&&turf.visible&&PRE[Q.pre].blades&&(Q.lock||Q.lvl<1)&&P.y<130;for(const m of blades3)m.visible=!!on;if(!on){grassU.uR.value=0;return}
 const tv=Math.tan(camr.fov*.0087266),th=tv*camr.aspect,D=Math.min(230,77/tv),rad=BLC*.75,sv=Math.hypot(1,tv)*rad,sh=Math.hypot(1,th)*rad,fr=(.58*D+rad)**2,gd=Math.sqrt(Math.max(0,D*D-P.y*P.y)),c0=v=>Math.floor(v/BLC);const N=[0,0];
 for(let i=c0(Math.max(P.x-gd,-GW/2))+1;i<=c0(Math.min(P.x+gd,GW/2))-1;i++)for(let j=c0(Math.max(P.z-gd,-GD/2))+1;j<=c0(Math.min(P.z+gd,GD/2))-1;j++){const x=(i+.5)*BLC,z=(j+.5)*BLC;const q=(x-P.x)**2+(z-P.z)**2;if(q>gd*gd)continue;
  blV.set(x,1,z).applyMatrix4(camr.matrixWorldInverse);const d=-blV.z;if(d<-rad||Math.abs(blV.x)>d*th+sh||Math.abs(blV.y)>d*tv+sv)continue;const k=q+P.y*P.y>fr?1:0,n=N[k];if(n>=BLMAX)continue;const A=blades3[k].instanceMatrix.array;A[n*16+12]=x;A[n*16+14]=z;N[k]++}
 blades3.forEach((m,k)=>{m.count=N[k];m.instanceMatrix.needsUpdate=true});grassU.uR.value=D;grassU.uWind.value=RM.matches?0:G.time%600;bladeM.color.copy(grassM.color)}
/* المضمار: قياس 400 متر الحقيقي (نص قطر 36.5م، 8 حارات)، وحواليه بلاط */
const TS=521,TR=452,TL=15.1,floorM=new THREE.MeshStandardMaterial({roughness:.9,metalness:0});floorM.onBeforeCompile=s=>{Object.assign(s.uniforms,grassU);s.uniforms.uG={value:grainT};s.uniforms.uC={value:cloud};
 s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
 s.fragmentShader='uniform float uWet;uniform sampler2D uG,uC;varying vec3 vW;\n'+NOISE+REFL+s.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 vec3 gn=texture2D(uG,vW.xz/34.).rgb;float pdl=uWet*smoothstep(.45,.62,texture2D(uC,vW.xz/520.).r);roughnessFactor=clamp(roughnessFactor*(.72+.45*gn.b)*(1.-.7*pdl),.06,1.);`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {vec2 k=(gn.rg-.502)*1.5*(1.-.85*pdl);normal=normalize(normal+(viewMatrix*vec4(k.x,0.,k.y,0.)).xyz);}`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 if(uRf>0.){vec3 e=normalize(cameraPosition-vW);totalEmissiveRadiance+=refl(vW,(gn.rg-.5)*9.*(1.-pdl),2.2-1.6*pdl)*(.06+.94*pow(1.-max(e.y,0.),4.))*(.35+.55*pdl);}`).replace('#include <color_fragment>',`#include <color_fragment>
 {vec2 p=vW.xz/1.525,q=abs(p);float aa=max(fwidth(p.x)+fwidth(p.y),.2)*.6,far=smoothstep(.6,3.,aa);
  float d=length(vec2(max(q.x-${TS}.,0.),p.y))-${TR}.,W=${(TL*8).toFixed(1)};
  float n=fbm(p/60.),g=mix(h21(floor(p*1.7)),.5,far);
  /* بلاط */
  vec2 t=p/vec2(9.,4.6);t.x+=.5*mod(floor(t.y),2.);vec2 e=abs(fract(t)-.5);float gr=smoothstep(.44,.5,max(e.x,e.y))*(1.-far);
  vec3 pav=${glc('#a9a59b')}*(.78+.34*n)*(.93+.12*mix(h21(floor(t)),.5,far))*(1.-.24*gr);
  /* تارتان */
  vec3 tar=${glc('#a8503f')}*(.76+.36*n)*(.86+.28*g);tar=mix(tar,${glc('#7d3a30')},smoothstep(.5,.8,fbm(p/vec2(170.,24.)))*.35);
  vec3 c=mix(tar,pav,smoothstep(-aa,aa,d-W));
  if(d>-3.&&d<W+3.){float k=d/${TL},l=abs(fract(k+.5)-.5)*${TL};c=mix(c,vec3(.72),(1.-smoothstep(.55-aa*.5,.55+aa,l))*.82*min(1.,.9/aa+.25));}
  /* خط النهاية وعلامات البداية */
  if(d>0.&&d<W&&p.y<0.){float l=abs(p.x-430.);l=min(l,abs(p.x+floor(d/${TL})*24.-300.));c=mix(c,vec3(.75),1.-smoothstep(.8,.8+aa,l));}
  /* حفرة الوثب ومنطقة الرمل ورا المرمى */
  float pit=max(abs(q.x-330.)-75.,abs(p.y-598.)-13.);if(p.y>0.){c=mix(c,vec3(.62),1.-smoothstep(2.,2.+aa,abs(pit)));c=mix(c,${glc('#cdb98c')}*(.8+.3*g),1.-smoothstep(-aa,aa,pit));}
  float sd=length((q-vec2(850.,150.))*vec2(1.,.8))-62.+n*16.;c=mix(c,${glc('#c4b189')}*(.75+.35*n)*(.9+.2*g),(1.-smoothstep(-6.,6.,sd))*.9);
  diffuseColor.rgb=c*(1.-.3*uWet);}`)};
const floor=add(new THREE.PlaneGeometry(3700,2170),floorM,0,-.7,0);floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;
