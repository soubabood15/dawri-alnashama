'use strict';
/* ============ قماش اللبس: القميص والشورت والكم بيتحركوا لحالهم فوق الجسم ============
   24 نقطة لكل لاعب مربوطة بنوابض بالجسم: 10 عند طرف القميص، 10 عند الخصر، نقطة لكل كم ونقطة لكل رجل شورت.
   بتتأخر عن الجسم، بتنزل بالجاذبية وبتندفع بالهوا، والـ shader بيحرّك القماش حسبها وبيرسم الثنيات */
const CLK=10,CLN=24,CLP=(()=>{const a=[];const P=(b,x,y,z,k,sag,out,inn,n)=>a.push({b,x,y,z,k,sag,out,inn,n});
 for(let i=0;i<CLK;i++){const t=i/CLK*6.28319;P('pel',Math.sin(t)*3.9,16.2,.75+Math.cos(t)*2.35,120,1.1,2.5,.22,1)}
 for(let i=0;i<CLK;i++){const t=i/CLK*6.28319;P('sp',Math.sin(t)*3.2,20.6,.75+Math.cos(t)*2.35,260,.6,1.1,.3,1)}
 P('aL',4.5,23.4,.5,170,.75,1.1,1.1,0);P('aR',-4.5,23.4,.5,170,.75,1.1,1.1,0);P('hL',2.3,12.8,.6,210,.4,.85,.85,0);P('hR',-2.3,12.8,.6,210,.4,.85,.85,0);return a})();
/* لكل رأس: وين مكانه بين الأعمدة، وقديش القماش رخو عنده. aC = عمود، طرف، خصر، ثنيات / aE = نقطة إضافية ووزنها */
function clothAttr(g,P,W,I,nBase,tee,sho){const n=P.length/3,C=new Float32Array(n*4),E=new Float32Array(n*2),ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},iL=12,iR=15;
 for(const v of new Set(tee)){const x=P[v*3],y=P[v*3+1],z=P[v*3+2];let arm=0;for(let j=0;j<4;j++)if(I[v*4+j]===iL||I[v*4+j]===iR)arm+=W[v*4+j];const body=1-ss(.25,.7,arm)*ss(3.1,3.7,Math.abs(x)),t=Math.atan2(x,z-.75)/6.28319;
  C[v*4]=(t-Math.floor(t))*CLK;C[v*4+1]=body*ss(20.6,16.2,y);C[v*4+2]=body*ss(26,20.6,y)*(1-ss(20.6,16.2,y));C[v*4+3]=1;E[v*2]=x>0?20:21;E[v*2+1]=(1-body)*ss(26.6,23.2,y)}
 for(const v of new Set(sho)){const x=P[v*3],y=P[v*3+1];C[v*4+3]=2;E[v*2]=x>0?22:23;E[v*2+1]=ss(15.4,12.6,y)}
 g.setAttribute('aC',new THREE.Float32BufferAttribute(C,4));g.setAttribute('aE',new THREE.Float32BufferAttribute(E,2))}
const CLV=`attribute vec4 aC;attribute vec2 aE;uniform vec3 uC[${CLN}];uniform float uCT,uV;varying vec3 vB;varying float vK;
vec3 cage(){float f=floor(aC.x),u=aC.x-f;u=u*u*(3.-2.*u);int i=int(f)%${CLK},j=(i+1)%${CLK};return mix(uC[i],uC[j],u)*aC.y+mix(uC[i+${CLK}],uC[j+${CLK}],u)*(aC.z+aC.y*.35)+uC[int(aE.x+.5)]*aE.y;}
`,CLV2=`#include <skinning_vertex>
 {vec3 o_=cage(),n_=normalize(objectNormal);/* ما بيدخل جوّا الجسم */float in_=dot(n_,o_)+(aC.w>1.5?.05:.2);if(in_<0.)o_-=n_*in_;float fr=aC.y+aC.z*.5+aE.y*.7,a_=atan(position.x,position.z-.75);transformed+=o_+n_*aC.y*.16;/* قصّة رياضية: صدر أعرض شوي، خصر أقرب للجسم، وطرف شورت أوسع. */
 if(aC.w>.5&&aC.w<1.5){
  float chest=smoothstep(20.,24.,position.y)*(1.-smoothstep(25.,28.,position.y));
  float torso=1.-smoothstep(3.4,4.6,abs(position.x));
  transformed+=n_*torso*(.24*chest-.12*aC.z);
 }else if(aC.w>1.5){
  float hem=1.-smoothstep(12.5,15.8,position.y);
  transformed+=n_*.29*hem;
  transformed.y-=.48*hem;
 }
 /* كتف نازل طبيعي، مش مخدة */{float s_=smoothstep(2.7,3.5,abs(position.x))*smoothstep(24.2,26.,position.y)*step(aC.w,1.5);transformed-=n_*.25*s_;}
 /* موجات بتمشي بالقماش مع السرعة */float w_=sin(position.y*1.7+uCT*15.+a_*2.)*.6+sin(position.y*.9+uCT*9.-a_*3.)*.4;transformed+=normalize(objectNormal)*w_*fr*uV*uV*.2;vB=position;vK=aC.w;}`,
/* القميص دايماً فوق الشورت، والشورت فوق الفخذ: بنقرّبهم للكاميرا بالعمق بس */CLV3=`#include <project_vertex>
 {float bi_=aC.w<.5?0.:aC.w>1.5?mix(.28,-.6,smoothstep(15.4,16.8,position.y)):mix(1.15,.12,smoothstep(18.,20.,position.y));vec4 q_=projectionMatrix*(mvPosition+vec4(0.,0.,bi_,0.));gl_Position.z=q_.z/q_.w*gl_Position.w;}`;
/* الثنيات: ارتفاع القماش محسوب من لفّة الجذع وانحناءته، ومنه الميل والعتمة */
const CLF=`uniform vec4 uW;varying vec3 vB;varying float vK;
/* ثنية وحدة: حرف رفيع وقاع عريض */float rg(float x){x=1.-abs(fract(x)*2.-1.);x=x*x*(3.-2.*x);return x*sqrt(x+.02);}
float fold(vec3 p){float y=p.y,sd=uW.w,u=p.x+p.z*.55,q=p.x-p.z*.55;float w1=vn(vec2(u*.5+sd,y*.34)),w2=vn(vec2(q*.8-sd,y*.62+3.)),m1=smoothstep(.38,.72,vn(vec2(u*.42-sd,y*.26+9.))),m2=smoothstep(.35,.7,vn(vec2(q*.45+sd,y*.3+21.)));float h=0.;
 if(vK<1.5){float arm=smoothstep(3.3,3.9,abs(p.x))*smoothstep(21.5,23.,y),lo=smoothstep(25.,18.,y),side=smoothstep(.6,2.6,abs(p.x));
  /* ستارة نازلة من الصدر */h+=rg(u*.36+w1*1.3)*(.05+.10*lo)*(.3+.7*side)*(.3+.7*m1);
  /* لفّ الجذع بيشد القماش بالورب */float t=clamp(uW.x,-1.,1.),k=t>0.?1.:-1.;h+=rg((p.x*k+p.z*.4)*.26+y*.30+w1*1.1)*abs(t)*.24*smoothstep(27.5,24.,y)*(.25+.75*m2);
  /* انحناء: ثنيات عرضية عند الخصر */h+=rg(y*.46+w1*1.5+abs(p.x)*.10)*(.03+.22*clamp(uW.y,0.,1.))*smoothstep(23.,20.5,y)*smoothstep(15.6,17.5,y)*(.3+.7*m1);
  /* من الإبط لتحت بالورب */h+=rg((abs(p.x)*.62-y*.42)*.62+w2*.8)*.13*exp(-pow((y-23.2)*.42,2.))*smoothstep(1.2,3.,abs(p.x))*(.4+.6*m2);
  h=mix(h,rg((y+p.z*.35)*.55+w2*1.2)*.11*(.4+.6*m2),arm);}
 else{float x=abs(p.x);h=rg(x*.34+p.z*.22+w1*1.2+y*.08)*.09*(.3+.7*m1)+rg(x*.32+y*.42+w2*1.1)*(.05+.20*uW.z)*smoothstep(12.4,15.,y)*(.3+.7*m2);}
 return h+(w2-.5)*.03;}
`,CLFN=`#include <normal_fragment_maps>
 float fh_=0.;if(vK>.5){fh_=fold(vB);vec3 sx_=dFdx(-vViewPosition),sy_=dFdy(-vViewPosition),r1_=cross(sy_,normal),r2_=cross(normal,sx_);float dt_=dot(sx_,r1_);vec2 dh_=vec2(dFdx(fh_),dFdy(fh_))*1.05;vec3 gr_=sign(dt_)*(dh_.x*r1_+dh_.y*r2_);normal=normalize(abs(dt_)*normal-gr_*faceDirection);
  /* نسيج القماش عن قرب */float px_=fwidth(vB.y),nr_=1.-smoothstep(.012,.05,px_);if(nr_>0.){vec2 q_=vec2(atan(vB.x,vB.z-.75)*3.1,vB.y)*26.;normal=normalize(normal+vec3(sin(q_.x*3.14)*cos(q_.y*3.14),cos(q_.x*3.14)*sin(q_.y*3.14),0.)*.10*nr_);}}`;
/* المحاكاة */
const cQ=new THREE.Quaternion(),cR=new THREE.Quaternion(),cV1=new THREE.Vector3(),cV2=new THREE.Vector3(),cV3=new THREE.Vector3(),cD=new THREE.Vector3();
function clothStep(r,p,dt){const c=r.cl||(r.cl={x:new Float32Array(CLN*3),v:new Float32Array(CLN*3),a:new Float32Array(CLN*3),o:new Float32Array(CLN*3),ok:0}),U=r.kit.userData.c,B=r.B,sc=r.root.scale.y;if(dt<.0006)return;dt=Math.min(dt,.05);const n=dt>.02?Math.ceil(dt/.017):1,h=dt/n;
 cQ.setFromRotationMatrix(cM.extractRotation(r.root.matrixWorld)).invert();
 for(let i=0;i<CLN;i++){const P=CLP[i],b=B[P.b],J=BJ[P.b],m=b.matrixWorld,k=i*3;cV1.set(P.x-J[0],P.y-J[1],P.z-J[2]).applyMatrix4(m);
  /* الترهّل: القماش بينزل لتحت بالعالم مهما كان اتجاه العظمة */cV2.set(0,-1,0).transformDirection(m);const tx=cV1.x-cV2.x*P.sag,ty=cV1.y+(-1-cV2.y)*P.sag,tz=cV1.z-cV2.z*P.sag;
  if(!c.ok||Math.abs(cV1.x-c.a[k])+Math.abs(cV1.y-c.a[k+1])+Math.abs(cV1.z-c.a[k+2])>14){c.x[k]=tx;c.x[k+1]=ty;c.x[k+2]=tz;c.v[k]=c.v[k+1]=c.v[k+2]=0;c.a[k]=cV1.x;c.a[k+1]=cV1.y;c.a[k+2]=cV1.z}
  const vx=(cV1.x-c.a[k])/dt,vy=(cV1.y-c.a[k+1])/dt,vz=(cV1.z-c.a[k+2])/dt;for(let s=0;s<n;s++){const f=(s+1)/n,ax=c.a[k]+vx*dt*f+tx-cV1.x,ay=c.a[k+1]+vy*dt*f+ty-cV1.y,az=c.a[k+2]+vz*dt*f+tz-cV1.z,d=5.5,w=P.k*.0105;
   c.v[k]+=(P.k*(ax-c.x[k])-d*(c.v[k]-vx)-w*c.v[k])*h;c.v[k+1]+=(P.k*(ay-c.x[k+1])-d*(c.v[k+1]-vy)-w*.5*c.v[k+1])*h;c.v[k+2]+=(P.k*(az-c.x[k+2])-d*(c.v[k+2]-vz)-w*c.v[k+2])*h;for(let j=0;j<3;j++)c.x[k+j]+=c.v[k+j]*h}
  cD.set(c.x[k]-cV1.x,c.x[k+1]-cV1.y,c.x[k+2]-cV1.z);
  if(P.n){/* الجسم تحته: ما بيدخل لجوا */cV3.set(P.x,0,(P.z-.75)*1.5).transformDirection(m);const q=cD.dot(cV3);if(q<-P.inn)cD.addScaledVector(cV3,-P.inn-q)}
  const L=cD.length();if(L>P.out)cD.multiplyScalar(P.out/L);c.x[k]=cV1.x+cD.x;c.x[k+1]=cV1.y+cD.y;c.x[k+2]=cV1.z+cD.z;c.a[k]=cV1.x;c.a[k+1]=cV1.y;c.a[k+2]=cV1.z;cD.applyQuaternion(cQ).multiplyScalar(1/sc);c.o[k]=cD.x;c.o[k+1]=cD.y;c.o[k+2]=cD.z}
 c.ok=1;/* الجيران بيشدوا بعض */for(let i=0;i<CLN;i++){const k=i*3;if(i>=CLK*2){U[i].set(c.o[k],c.o[k+1],c.o[k+2]);continue}const b=i<CLK?0:CLK,l=(b+(i-b+CLK-1)%CLK)*3,q=(b+(i-b+1)%CLK)*3;U[i].set(c.o[k]*.5+(c.o[l]+c.o[q])*.25,c.o[k+1]*.5+(c.o[l+1]+c.o[q+1])*.25,c.o[k+2]*.5+(c.o[l+2]+c.o[q+2])*.25)}
 /* لفّة الجذع وانحناءته للثنيات */const w=r.kit.userData.w,e=Math.min(1,dt*12),s=B.sp.quaternion,t=B.ch.quaternion,tw=2*(s.y+t.y),bn=2*(s.x+t.x)+Math.abs(2*(s.z+t.z));w.x+=(clamp(tw*2.4,-1,1)-w.x)*e;w.y+=(clamp(bn*1.9,0,1)-w.y)*e;w.z+=(clamp(Math.abs(B.hL.quaternion.x-B.hR.quaternion.x)*1.3,0,1)-w.z)*e;w.w=r.i*1.7}
const cM=new THREE.Matrix4();
