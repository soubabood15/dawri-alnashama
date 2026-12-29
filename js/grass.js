'use strict';
/* ============ العشب والمضمار: كل شي محسوب بالـ shader، فالخطوط بتضل حادة من أي مسافة ============ */
const glc=h=>{const c=new THREE.Color(h);return`vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`};
const NOISE=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.5+vn(p*2.03+7.1)*.3+vn(p*4.1+3.7)*.2;}
`;
/* تشويش جاهز بصورة بدل ما ينحسب لكل بكسل: R ناعم، G أخشن */
const cloud=tex(256,256,(g,w,h)=>{const d=g.createImageData(w,h),grid=n=>{const a=[...Array(n*n)].map(R);return(x,y)=>{x=x/w*n;y=y/h*n;const i=x|0,j=y|0,s=t=>t*t*(3-2*t),u=s(x-i),v=s(y-j),q=(a_,b_)=>a[(b_%n)*n+a_%n];return lerp(lerp(q(i,j),q(i+1,j),u),lerp(q(i,j+1),q(i+1,j+1),u),v)}},A=[8,16,32].map(grid),B=[8,16,32].map(grid);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const o=(y*w+x)*4,f=L=>255*(L[0](x,y)*.5+L[1](x,y)*.3+L[2](x,y)*.2);d.data[o]=f(A);d.data[o+1]=f(B);d.data[o+3]=255}g.putImageData(d,0,0)},false);cloud.wrapS=cloud.wrapT=THREE.RepeatWrapping;
/* نسيج الشفرات. R = الإضاءة، G = الاصفرار، B = ارتفاع الشفرة (بيستعمل لطبقات العمق) */
const blades=tex(1024,1024,(g,w,h)=>{g.fillStyle='rgb(70,90,20)';g.fillRect(0,0,w,h);g.lineCap='round';
 const n=TOUCH?15000:26000;for(let i=0;i<n;i++){const x=R()*w,y=R()*h,a=R()*6.283,l=16+R()*26,lit=90+R()*120+i/n*30,yel=R()<.07?230:60+R()*90,top=110+R()*145,bend=(R()-.5)*.9;
  let px=x,py=y;for(let s=0;s<3;s++){const an=a+bend*s,qx=px+Math.cos(an)*l/3,qy=py+Math.sin(an)*l/3;g.strokeStyle=`rgb(${lit*(.55+s*.24)|0},${yel|0},${top*(.35+s*.32)|0})`;g.lineWidth=3.6-s*.9;
   for(const ox of qx<44?[0,w]:qx>w-44?[0,-w]:[0])for(const oy of qy<44?[0,h]:qy>h-44?[0,-h]:[0]){g.beginPath();g.moveTo(px+ox,py+oy);g.lineTo(qx+ox,qy+oy);g.stroke()}px=qx;py=qy}}},false);
blades.wrapS=blades.wrapT=THREE.RepeatWrapping;blades.anisotropy=Math.min(TOUCH?8:16,gl.capabilities.getMaxAnisotropy());
const GW=PW+128,GD=PH+128,SHELLS=TOUCH?0:4;
function grassGeo(layers,from){const p=[],n=[],l=[],ix=[];layers.forEach((k,i)=>{const y=k*1.8;for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]]){p.push(a*GW/2,y,b*GD/2);n.push(0,1,0);l.push(k)}const o=i*4;ix.push(o,o+2,o+1,o,o+3,o+2)});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('lay',new THREE.Float32BufferAttribute(l,1));g.setIndex(ix);return g}
const grassU={uWet:{value:0}},grassM=new THREE.MeshLambertMaterial();grassM.onBeforeCompile=s=>{Object.assign(s.uniforms,grassU);s.uniforms.uB={value:blades};s.uniforms.uC={value:cloud};
 s.vertexShader='attribute float lay;varying float vLay;varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLay=lay;vW=(modelMatrix*vec4(position,1.)).xyz;');
 s.fragmentShader='uniform float uWet;uniform sampler2D uB,uC;varying float vLay;varying vec3 vW;\n'+NOISE+`
 float bx(vec2 p,vec2 b){vec2 d=abs(p)-b;return abs(length(max(d,0.))+min(max(d.x,d.y),0.));}
 float lines(vec2 p){vec2 q=abs(p),F=vec2(${HX.toFixed(1)},${HY.toFixed(1)});float d=bx(p,F);
  if(q.y<F.y)d=min(d,q.x);
  float r=length(p);d=min(d,min(abs(r-173.),max(r-1.2,0.)));
  d=min(d,bx(q-vec2(F.x-156.,0.),vec2(156.,381.)));d=min(d,bx(q-vec2(F.x-52.,0.),vec2(52.,173.)));
  float a=length(q-vec2(F.x-208.,0.));d=min(d,max(a-.9,0.));if(q.x<F.x-312.)d=min(d,abs(a-173.));
  if(q.x<F.x&&q.y<F.y)d=min(d,abs(length(q-F)-19.));return d;}
 `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 {vec2 p=vW.xz;vec3 b=texture2D(uB,p/60.,-.6).rgb;
  if(vLay>0.&&b.b<vLay*.94)discard;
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
  c*=mix(.80,1.16,vLay);
  /* لمعة الشفرات باتجاه الشمس لما تطّلع من زاوية واطية */
  vec3 vv=normalize(cameraPosition-vW),hv=normalize(vv+vec3(-.483,.759,.44));float gz=pow(1.-max(vv.y,0.),3.);c+=vec3(.30,.33,.16)*(pow(max(hv.y,0.),24.)*.05+gz*.16)*lit*(.6+.8*b.g);
  /* المطر بيغمّق العشب وبيلمّعه */
  if(uWet>0.){float pd=smoothstep(.50,.78,big*.6+mid*.4);c*=mix(1.,.74,uWet);c+=uWet*vec3(.62,.70,.78)*(gz*.55+pow(max(hv.y,0.),60.)*.35)*(.25+pd)*(.5+.5*b.r);}
  diffuseColor.rgb*=c;}`)};
const pitch=add(grassGeo([0]),grassM);pitch.receiveShadow=true;
/* الترتيب من فوق لتحت، عشان الطبقة المخفية ما تنحسب.
   طبقات رقيقة فوق الأرض بتعطي العشب سماكة وعمق. بتنطفي لحالها على الأجهزة البطيئة */
const turf=SHELLS?add(grassGeo([...Array(SHELLS)].map((_,i)=>1-i/SHELLS)),grassM):null;if(turf){turf.receiveShadow=true;turf.renderOrder=.1;pitch.renderOrder=.2}
/* المضمار: قياس 400 متر الحقيقي (نص قطر 36.5م، 8 حارات)، وحواليه بلاط */
const TS=521,TR=452,TL=15.1,floorM=new THREE.MeshLambertMaterial();floorM.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
 s.fragmentShader='varying vec3 vW;\n'+NOISE+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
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
  diffuseColor.rgb=c;}`)};
const floor=add(new THREE.PlaneGeometry(3700,2170),floorM,0,-.7,0);floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;
