'use strict';
/* ============ الحركة ============
   الركض والركل من تسجيل بشر حقيقيين (moves-data.js). النص الفوقاني بينلعب من التسجيل، والرجلين بيمشوا على مسار القدم المسجّل
   بس مشدود على سرعة اللاعب الفعلية، فالقدم بتلزق بالأرض وما بتزحلق */
/* وضعيات الأرض مكتوبة على مجسم وركه أعلى بهالفرق */const HOLD=18.46-BJ.hL[1];
const UBN=['pel','sp','ch','head','aL','eL','wL','aR','eR','wR'],LBN=['hL','kL','fL','hR','kR','fR'],bin16=b=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);const a=new Int16Array(u.buffer),o=new Float32Array(a.length);for(let i=0;i<a.length;i++)o[i]=a[i]/32767;return o};
const CL=['walk','jog','run','fast'].map(k=>({...RUNS[k],q:bin16(RUNS[k].q)})),KC={...MOVES.kick,q:bin16(MOVES.kick.q)},FT=[0,0,0,0],LC={a:0,b:0,w:0,L:0,d:.2,x:0};
/* نخلط بين أقرب تسجيلين للسرعة */
/* vb = سرعة أبطأ بالتغيّر، لاختيار شكل الحركة بس. طول الخطوة من السرعة الحقيقية */
function gaitAt(v,vb=v){let i=0;while(i<2&&vb>CL[i+1].v)i++;const A=CL[i],B=CL[i+1],w=clamp((vb-A.v)/(B.v-A.v),0,1);LC.v=v;LC.a=i;LC.b=i+1;LC.w=w;LC.x=smooth(108,176,vb);LC.L=strideL(v)*(LC.an?LC.an.str:1);LC.d=lerp(lerp(A.d,B.d,w),.22,LC.x);return LC.L}
/* مسار الكاحل المسجّل (قدام، ارتفاع، ميل القدم، جانبي) مشدود على طول الخطوة الفعلي، فالقدم بتمشي بسرعة الأرض بالزبط وهي داعسة */
const ftAt=(C,u,j)=>{const f=u*32,i=Math.floor(f)&31,t=f-Math.floor(f),a=C.ft[(i+31)&31][j],b=C.ft[i][j],c=C.ft[(i+1)&31][j],d=C.ft[(i+2)&31][j];return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))};
function foot(t){t-=Math.floor(t);const A=CL[LC.a],B=CL[LC.b],w=LC.w,x=LC.x,m=j=>lerp(ftAt(A,t,j),ftAt(B,t,j),w);FT[0]=lerp(ftAt(A,t,0)/A.L,ftAt(B,t,0)/B.L,w)*LC.L;FT[1]=ANK+Math.max(-.05,m(1))*(.55+.45*smooth(8,26,LC.v));FT[2]=m(2);FT[3]=m(3);
 /* سبرنت: الكعب بيطلع أعلى والركبة بتندفع لقدام أكثر من التسجيل */
 const e=(t-LC.d)/(1-LC.d),bp=(c,w_)=>{const q=(e-c)/w_;return q>-1&&q<1?(1-q*q)**2:0},hl=e>0?bp(.36,.36):0,kn=e>0?bp(.68,.32):0;FT[1]+=x*(.9*hl+1.5*kn);FT[0]+=x*1.2*kn;if(LC.an)FT[1]+=smooth(30,90,LC.v)*(LC.an.heel*1.7*hl+LC.an.knee*2.1*kn)}
const qA=new THREE.Quaternion(),qB=new THREE.Quaternion(),qC=new THREE.Quaternion(),qD=new THREE.Quaternion(),setQ=(q,a,o)=>q.set(a[o],a[o+1],a[o+2],a[o+3]);
const sampQ=(C,n,NB,b,u,out)=>{const f=(u-Math.floor(u))*n,i=Math.floor(f)%n,j=(i+1)%n;setQ(out,C,(i*NB+b)*4);setQ(qD,C,(j*NB+b)*4);return out.slerp(qD,f-Math.floor(f))};
/* w = وزن الجسم، wa = وزن الذراعين (بينزل لما الذراع مشغولة بحركة ثانية) */
function mocapUpper(r,u,w,wa,yaw){for(let b=0;b<10;b++){const k=b>6?wa*(1-(r.wr||0)):b>3?wa:w;if(k<.01)continue;sampQ(CL[LC.a].q,32,10,b,u,qA);sampQ(CL[LC.b].q,32,10,b,u,qB);qA.slerp(qB,LC.w);if(LC.x>.02&&(b===4||b===7||b===5||b===8)){/* مرجحة أقوى للذراع بالسبرنت */sampQ(CL[LC.b].q,32,10,b,u+.5,qB);qB.slerp(qA,.5);qC.copy(qB).invert().multiply(qA);if(qC.w<0)qC.set(-qC.x,-qC.y,-qC.z,-qC.w);qC.set(qC.x*(1+.55*LC.x),qC.y*(1+.15*LC.x),qC.z*(1+.15*LC.x),qC.w).normalize();qA.copy(qB).multiply(qC)}/* ميلان لقدام مع السرعة، والراس بيضل مرفوع */{const ln=.02+.09*LC.x;if(b===1)qA.multiply(qC.set(Math.sin(ln),0,0,Math.cos(ln)));else if(b===3)qA.multiply(qC.set(-Math.sin(ln*.8),0,0,Math.cos(ln*.8)))}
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
function pose(r,p,dt,ball){useDm(r.dm);LC.an=r.an||null;
 const live=dt>.0005,raw=p.spd||0;r.v=lerp(r.v??raw,raw,Math.min(1,dt*12));const v=r.v,a=smooth(30,115,v),sp=smooth(130,175,v),on=smooth(3,11,v),t=G.time+r.i*1.7,ph=p.run,c=Math.cos(ph),s=Math.sin(ph);
 const ty=Math.atan2(p.fx,p.fy);let d=ty-(r.ry??ty);d=Math.atan2(Math.sin(d),Math.cos(d));const ry0=r.ry??ty;/* لفّة الجسم إلها وزن: بتبدا وبتوقف بنعومة، وما بتتعدى سرعة إنسان */if(live){const n=Math.max(1,Math.ceil(dt*120)),h=dt/n;let w=r.ry===undefined?0:r.rw||0,e=d;for(let i=0;i<n;i++){w+=(e*420-w*41)*h;w=clamp(w,-8.5,8.5);e-=w*h}r.rw=w;r.ry=ry0+d-e}else{r.rw=0;r.ry=ry0}
 if(live){const ac=clamp((raw-(r.pv??raw))/dt/520,-1,1),om=clamp((r.ry-ry0)/dt,-6,6);r.ac=lerp(r.ac||0,ac,Math.min(1,dt*7));r.bk=lerp(r.bk||0,clamp(-om*v*.00092,-.32,.32),Math.min(1,dt*7))}r.pv=raw;
 /* اتجاه الحركة نسبة للجسم: بيسمح بالمشي الجانبي ولورا وهو مواجه الكرة */
 const n=hyp(p.vx||0,p.vy||0),fw=n>3?(p.vx*p.fx+p.vy*p.fy)/n:1,lt=n>3?(p.vx*p.fy-p.vy*p.fx)/n:0;
 r.vb=live?lerp(r.vb??v,v,Math.min(1,dt*5)):r.vb??v;const L=gaitAt(v,r.vb),uu=ph/6.28319,hyc=(()=>{const f=(uu-Math.floor(uu))*32,i=Math.floor(f)%32,j=(i+1)%32,q=f-Math.floor(f);return lerp(lerp(CL[LC.a].hy[i],CL[LC.a].hy[j],q),lerp(CL[LC.b].hy[i],CL[LC.b].hy[j],q),LC.w)})(),live_=G.state==='play'||G.state==='replay'?1:0,by=lerp(-.25-.75*live_+Math.sin(t*1.5)*.05,hyc-.15-.25*sp,on),hip=HIP+by;
 foot(uu);const lz=FT[0]*fw*on,lx=FT[0]*lt*on,ly=lerp(ANK,FT[1],on),lp=FT[2]*on*Math.max(.2,fw),ls=FT[3]*on,A=leg(lz,ly,hip);foot(uu+.5);const rz=FT[0]*fw*on,rx=FT[0]*lt*on,ryy=lerp(ANK,FT[1],on),rp=FT[2]*on*Math.max(.2,fw),rs_=FT[3]*on,B2=leg(rz,ryy,hip);
 const am=lerp(.34,.72,a)+.16*sp,el=lerp(.3,1.35,a)+.18*sp,lean=on*lerp(.03,.13,a)+.07*sp;
 let k=60,q=[lean,0,by,A[0],A[1],B2[0],B2[1],on*(.1*a+am*c)+.03,-lerp(.22,el-.28*a*c,on),.12+.05*a,on*(.1*a-am*c)+.03,-lerp(.22,el+.28*a*c,on),.12+.05*a,-lean*.4+Math.sin(t)*.03,on*c*lerp(.08,.2,a),.05*(1-on)+(lx+ls)/hip,.05*(1-on)-(rx-rs_)/hip,lp-A[0]-A[1],rp-B2[0]-B2[1],-on*c*lerp(.07,.13,a),on*s*lerp(.035,.06,a),0];
 if(on<.5){const b=1-on*2;q[7]+=Math.sin(t*1.1)*.05*b;q[10]-=Math.sin(t*1.1)*.05*b;q[1]+=Math.sin(t*.55)*.025*b;q[15]-=.04*b;q[16]-=.04*b;q[9]-=.12*b;q[12]-=.12*b;q[0]+=.10*b*live_;q[8]-=.25*b*live_;q[11]-=.25*b*live_}
 /* الراس بيلحق الكرة */
 if(ball&&!p.ce){let h=Math.atan2(ball.x-p.x,ball.y-p.y)-r.ry;h=Math.atan2(Math.sin(h),Math.cos(h));if(Math.abs(h)<2.2)q[21]=clamp(h,-1.05,1.05);const bd=hyp(ball.x-p.x,ball.y-p.y);if(bd<34)q[13]+=.32*(1-bd/60)}
 /* الجسم بيسبق اللفّة: الراس أول، بعده الصدر */
 r.ld=lerp(r.ld||0,clamp(d,-1.1,1.1)*on,Math.min(1,dt*10));if(!p.gk){q[14]+=r.ld*.3;q[21]=clamp((ball&&ball.own===G.act[r.i]?q[21]*.35:q[21])+r.ld*.7,-1.1,1.1)}
 /* وقفة لاعب جاهز: ركب مرخية، وزنه بينتقل من رجل لرجل، وذراعين مرخيين مش عمودين */
 /* الحارس: واقف عادي والكرة بعيدة، وبينزل لوقفة الاستعداد لما يقرب الخطر */
 if(p.gk){const o=ball&&ball.own,bd=ball?hyp(ball.x-p.x,ball.y-p.y):999,e=p.hold||!ball||o&&o.t===p.t||G.state==='menu'?0:smooth(430,250,bd)*(1-.75*smooth(45,110,v));r.ge=lerp(r.ge||0,e,live?Math.min(1,dt*6):1)}
 if(on<.99&&!p.ref&&live_&&!(p.gk&&r.ge>.98)){const b=(1-on)*(p.gk?1-r.ge:1),sw=Math.sin(t*1.25+r.i)*.6+Math.sin(t*.53+r.i*2.1)*.4,br=Math.sin(t*2.1),o=ball&&ball.own===G.act[r.i],h2=hip-.34*b,g=leg(lz+.7*b*(o?-1:.4),ly,h2),e=leg(rz-.5*b*(o?-1.6:.4),ryy,h2);q[2]-=.34*b;q[3]=lerp(q[3],g[0],b);q[4]=lerp(q[4],g[1],b);q[5]=lerp(q[5],e[0],b);q[6]=lerp(q[6],e[1],b);q[17]=lerp(q[17],-g[0]-g[1],b);q[18]=lerp(q[18],-e[0]-e[1],b);q[0]+=(.035+br*.012)*b;q[1]+=sw*.05*b;q[20]+=sw*.07*b;q[14]+=sw*.06*b;q[7]+=(-.12+sw*.07)*b;q[10]+=(-.12-sw*.07)*b;q[8]-=(.26+sw*.08)*b;q[11]-=(.26-sw*.08)*b;q[9]-=.03*b;q[12]-=.03*b;q[15]+=(.05-sw*.04)*b;q[16]+=(.05+sw*.04)*b}
 let act=0;const K=p.gk&&!p.ce?gkRead(r,p,ball,dt):null,Kw=K?K.w:0;
 if(p.gk&&r.ge>.01&&!p.hold){const e=r.ge,dn=2.0*e,g=leg(lz,ly,hip-dn),h=leg(rz,ryy,hip-dn),m=(i,x)=>q[i]=lerp(q[i],x,e);m(0,.30);q[2]=lerp(q[2],by-dn,e);m(3,g[0]);m(4,g[1]);m(5,h[0]);m(6,h[1]);m(17,lp-g[0]-g[1]);m(18,rp-h[0]-h[1]);m(9,.46);m(12,.46);m(7,-.4);m(10,-.4);m(8,-.95);m(11,-.95);q[15]+=.16*e;q[16]+=.16*e;q[13]-=.18*e}
 if(Kw>0&&!p.hold&&!(p.dive>0)&&!(p.fallk>0)){/* واقف: بينزل للكرة الواطية، بيميل عليها، وبينط للعالية */const lo=Kw*smooth(17,6,K.z),dn=2.2+6.4*lo,g=leg(lz+1.6*lo,ly,hip-dn),h=leg(rz-1.4*lo,ryy,hip-dn),sd=clamp(K.l/26,-1,1)*Kw;q[2]=by-dn+K.up*Kw;q[3]=g[0];q[4]=g[1];q[5]=h[0];q[6]=h[1];q[17]=lp-g[0]-g[1];q[18]=rp-h[0]-h[1];q[0]=lerp(.34,1.02,lo);q[1]+=sd*.34*(1-lo*.4);q[13]-=.35*lo;q[2]-=Math.abs(sd)*.8;k=28}
 if(p.hold){q[7]=q[10]=-.85;q[8]=q[11]=-1.25;q[9]=q[12]=-.22}
 if(p.wind&&p.spd<60){q[0]=lerp(q[0],.02,.6);q[9]=.8;q[12]=.4;q[14]-=.28}
 const old=(o,kk)=>{for(let i=0;i<17;i++)q[i]=o[i];q[17]=clamp(-(q[3]+q[4])*.75,-.35,.75);q[18]=clamp(-(q[5]+q[6])*.75,-.35,.75);q[19]=q[20]=0;k=kk;act=1};
 const dvR=p.dive>0||p.fallk>0;
 if(p.fall>0){/* الوقعة بتطول وبتقصر مع قوة الضربة. من ورا: بيتعثر لقدام وبينزل على إيديه وبطنه. من قدام: بيوقع عضهره */const u=p.fall/(p.fT||1.5)*1.5;if(!p.fb)u>1.18?old([.8,.2*(p.bs||0),-6,-.7,1.1,.25,.9,-1.5,-.5,.45,-1.6,-.5,.45,.1,0,.1,.1],15):u>.55?old([1.5,.12*(p.bs||0),-15.4,.04,.22,.1,.6,-2.5,-1.15,.4,-2.3,-1.3,.45,-.1,0,.1,.16],13):u>.25?old([.95,0,-11.5,-1.15,1.95,-.35,1.9,-1.3,-.35,.3,-1.3,-.35,.3,-.2,0,.12,.12],12):old([.5,0,-6,-1.2,1.65,-.2,1.5,-.6,-.6,.3,-.7,-.5,.3,0,0,.1,.1],12);else u>1.2?old([.75,.25,-7,-.5,1.2,.2,.8,-1.2,-.5,.5,-1.2,-.5,.5,.2,0,.1,.1],14):u>.4?old([-1.3,.3,-15,-.75,1.25,-.12,.3,-.5,-1.1,.5,.3,-.5,.7,.6,.15,.1,.14],11):old([.8,0,-9,-1.5,2.05,-.5,1.7,-.5,-.5,.4,-.4,-.6,.4,.1,0,.1,.1],11)}
 else if(p.slide>0)old([-1.12,0,-14.4,-1.05,2.3,-.42,.06,.8,-.5,.7,.7,-.4,.7,.55,0,.1,.12],24);
 else if(dvR){/* ارتماء: دفعة، طيران ممدود عند ارتفاع الكرة، هبوط عالجنب، وقيام */const s=(p.dv||1)*(p.fx>0?1:-1),T=p.dive>0?p.dT:.9,z=p.dh||10,up=clamp(T/.2,0,1),dn=smooth(.34,.62,T),ro=lerp(z>30?1.05:1.42,1.5,dn),hp=lerp(lerp(15,clamp(z*.8,6,26),up),4.6,dn);
  /* كرة بعيدة = إيد وحدة ممدودة للآخر (اللي عالأرض للواطية، واللي فوق للعالية)، وقريبة = الثنتين */
  const L_=s<0,top=z>28,one=!p.hold&&!(K&&K.w>.02&&Math.abs(K.l)<=20),rL=L_!==top;r.oh=one?rL?1:-1:0;
  const lie=[.02,ro*up*s,hp-18.4-ro*up*2.4,L_?-.1:-.75*up,L_?.18:1.15,L_?-.75*up:-.1,L_?1.15:.18,one?rL?-3.02:-1.75:-2.95,one&&!rL?-.75:-.1,L_?.05:.16,one?rL?-1.75:-3.02:-2.95,one&&rL?-.75:-.1,L_?.16:.05,-.25,0,.08,.08];
  if(p.dive<=0){/* القومة: على جنبه، بيدفش الأرض بإيده وبيلم ركبه، ركبة ونص، وبعدها وقوف */const u=1-clamp(p.fallk/GKUP,0,1),nat=q.slice(0,17),F=(a,b)=>L_?[a,b]:[b,a],
    [a1,a2]=F([-.35,-.35,.95],[-1.15,-.7,.15]),[l1,l2]=F([-1.35,2.15],[-1.0,1.95]),[c1,c2]=F([-.15,-.25,.35],[-.75,-1.0,.2]),[m1,m2]=F([.12,1.72],[-1.5,1.62]),
    push=[.55,.85*s,-13.6,...l1,...l2,...a1,...a2,.1,0,.1,.1],knee=[.42,.12*s,-9.6,...m1,...m2,...c1,...c2,-.15,0,.1,.1],
    w1=smooth(.12,.40,u),w2=smooth(.40,.66,u),w3=smooth(.68,1,u),o=lie.map((x,i)=>lerp(lerp(lerp(x,push[i],w1),knee[i],w2),nat[i],w3)),f1=q[17],f2=q[18];if(p.hold){o[7]=o[10]=lerp(o[7],-.85,w1);o[8]=o[11]=lerp(o[8],-1.25,w1);o[9]=o[12]=-.2*w1}old(o,20);q[17]=lerp(q[17],f1,w3);q[18]=lerp(q[18],f2,w3);if(u>.12)r.oh=0}
  else{old(lie,T<.22?22:15)}}
 if(!dvR)r.oh=0;
 else if(p.stun>.1)old([.5,.08,-3.2,-.85,1.35,-.15,.95,-.6,-.7,.45,-.4,-.7,.45,.25,0,.08,.08],12);
 if(p.jump>0&&!act){/* قفزة الراسية */const u=1-clamp(p.jump/.5,0,1),h=Math.sin(u*Math.PI),nod=smooth(.25,.5,u)*(1-smooth(.6,1,u)),hh=clamp((p.jz||34)-32,1,10);q[2]=by+h*hh;q[0]=lerp(-.22,.34,nod);q[13]=lerp(-.25,.42,nod);q[3]=-.25*h;q[4]=.95*h;q[5]=.1*h;q[6]=1.2*h;q[17]=q[18]=.5*h;q[7]=-.7;q[10]=-.7;q[8]=q[11]=-1.35;q[9]=q[12]=.55;if(p.gk&&inOwn(p)){q[7]=q[10]=-2.9;q[8]=q[11]=-.2;q[9]=q[12]=.05}k=26}
 if(p.thr>0&&!act){const u=p.thr>=.5?0:1-p.thr/.35,w=smooth(0,.5,u);q[7]=q[10]=lerp(-3.25,-1.75,w);q[8]=q[11]=lerp(-1.0,-.2,w);q[9]=q[12]=-.12;q[0]=lerp(-.22,.3,w);k=24}
 /* استلام: الفخذ بيرتفع للكرة، أو القدم بتتراجع معها وبتمتص سرعتها */if(p.thg>0&&!act){const e=smooth(0,.12,p.thg)*(1-smooth(.34,.42,p.thg));q[5]=lerp(q[5],-1.38,e);q[6]=lerp(q[6],1.5,e);q[18]=lerp(q[18],.35,e);q[3]=lerp(q[3],-.06,e);q[4]=lerp(q[4],.16,e);q[0]=lerp(q[0],.02,e);q[9]=lerp(q[9],.75,e);q[12]=lerp(q[12],.6,e);q[13]=lerp(q[13],.4,e);k=26}
 else if(p.trap>0&&!act&&!(p.chest>0)&&v<120){const e=smooth(0,.16,p.trap),d=smooth(.3,.12,p.trap);q[5]=lerp(q[5],lerp(-.62,-.12,d),e*.8);q[6]=lerp(q[6],lerp(.2,.42,d),e*.8);q[18]=lerp(q[18],-.15,e*.8);q[4]=lerp(q[4],.36,e*.7);q[3]=lerp(q[3],-.2,e*.7);q[0]+=.07*e;q[2]-=.8*e;q[9]+=.22*e;q[12]+=.22*e;k=30}
 if(p.chest>0&&!act){q[0]=-.24;q[9]=q[12]=.75;q[7]=q[10]=-.3;q[13]=.45;k=20}
 if(p.tak>0&&!act&&!(p.kickT>0)){/* قطع بالرجل: خطوة طويلة ومدّة رجل */const e=smooth(0,.14,p.tak)*(1-smooth(.34,.45,p.tak));k=Math.max(k,34);q[0]=lerp(q[0],.1,e);q[5]=lerp(q[5],-1.12,e);q[6]=lerp(q[6],.16,e);q[18]=lerp(q[18],.1,e);q[2]=lerp(q[2],-3.6,e);q[3]=lerp(q[3],-.05,e);q[4]=lerp(q[4],1.05,e);q[17]=lerp(q[17],-.4,e);q[9]=lerp(q[9],.7,e);q[12]=lerp(q[12],.6,e)}
 /* فرملة ولفّة: رجل بتنغرز قدام باتجاه الركض القديم والثانية تحت الجسم، الثنتين عالأرض، والحوض نازل. الاتجاه بينحفظ من أول اللفّة */
 {const w=!act&&!p.gk?smooth(.12,.6,p.trn||0):0;if(w>0&&!(r.te>.02)&&n>20){r.tx=p.vx/n;r.ty=p.vy/n;r.tl=lz*fw+lx*lt>=rz*fw+rx*lt?0:1}r.te=r.tx===undefined?0:lerp(r.te||0,w,live?Math.min(1,dt*(w>(r.te||0)?16:9)):1);if(r.te<.01)r.te=0;
  if(r.te>0&&!act){const e=r.te,F_=r.tx*p.fx+r.ty*p.fy,T_=r.tx*p.fy-r.ty*p.fx,h2=hip-2.3,far=5.6*(1-.35*Math.abs(T_)),nr=-1.8,a1=r.tl?nr:far,a2=r.tl?far:nr,g=leg(F_*a1,ANK,h2),h=leg(F_*a2,ANK,h2);
   q[2]=lerp(q[2],by-2.3,e);q[3]=lerp(q[3],g[0],e);q[4]=lerp(q[4],g[1],e);q[5]=lerp(q[5],h[0],e);q[6]=lerp(q[6],h[1],e);q[15]=lerp(q[15],Math.max(-.08,.12+T_*a1/h2),e);q[16]=lerp(q[16],Math.max(-.08,.12-T_*a2/h2),e);q[17]=lerp(q[17],-g[0]-g[1],e);q[18]=lerp(q[18],-h[0]-h[1],e);
   q[0]+=.14*e;q[9]+=.34*e;q[12]+=.34*e;q[8]-=.25*e;q[11]-=.25*e;k=Math.max(k,24)}}
 /* مهارات المبارزة */
 if(p.mk&&!act){const u=clamp(p.mt/MOVES1[p.mk].T,0,1),e=Math.sin(u*Math.PI);if(p.mk==='step'){const s=p.ms>0;q[1]-=.24*e*p.ms;q[s?5:3]-=.75*e;q[s?6:4]+=.55*e;q[s?16:15]+=.55*Math.sin(u*6.283);q[2]-=2.2*e;q[9]+=.5*e;q[12]+=.5*e}else if(p.mk==='roul'){q[2]-=1.8*e;q[9]=q[12]=.95;q[3]-=.35*Math.sin(u*12.6);q[5]+=.35*Math.sin(u*12.6);q[4]+=.4*e;q[6]+=.4*e}else if(p.mk==='drag'){q[0]-=.16*e;q[5]-=.7*e;q[6]+=.5*e;q[18]+=.5*e;q[2]-=1.6*e}else{q[5]+=.7*e;q[6]+=1.3*e;q[0]+=.2*e}k=30}
 if(p.trip&&p.stun<=.05)p.trip=0;if(p.trip&&p.stun>.1){old([.62,.35,-6.5,-.9,1.6,.35,.6,-1.3,-.4,.9,-.3,-.5,1.0,.1,0,.25,.1],15)}
 if(p.bump>0&&!act){/* كتف بكتف: ميلان وذراع للتوازن */const e=smooth(0,.16,p.bump),s=clamp(p.bs||0,-1,1);q[1]+=s*.17*e;q[14]+=s*.22*e;q[9]=lerp(q[9],.85,e*(s>0?1:.4));q[12]=lerp(q[12],.85,e*(s>0?.4:1));q[8]=lerp(q[8],-.9,e*.5);q[11]=lerp(q[11],-.9,e*.5);k=Math.max(k,26)}
 if(p.ref&&p.sig>0){const w=smooth(0,.3,p.sig);if(p.sk==='yellow'||p.sk==='red'||p.sk==='flag'){q[10]=lerp(q[10],-3.0,w);q[11]=-.08;q[12]=.12}else if(p.sk==='pen'){q[10]=lerp(q[10],-1.05,w);q[11]=-.05}else{const s=(p.sd||1)*(p.fy>0?1:-1);if(s>0){q[9]=1.5*w;q[7]=0;q[8]=-.05}else{q[12]=1.5*w;q[10]=0;q[11]=-.05}}k=14}
 const ca=p.ce&&!act?celAuth(r,p,q):0;if(ca)k=ca===1?20:12;else if(!p.ce)r.cg=0;
 r.k=act?k:lerp(r.k??k,k,Math.min(1,dt*7));const z=1-Math.exp(-dt*r.k),P=r.p;for(let i=0;i<22;i++)P[i]+=(q[i]-P[i])*(i===21?1-Math.exp(-dt*9):z);const B=r.B,lie=P[0]<-.4;
 r.root.position.set(p.x-HX,0,p.y-HY);r.root.rotation.y=r.ry+(p.spin||0);const up=act?0:1;B.root.rotation.set(clamp((r.ac||0)*.19,-.21,.17)*up,0,(r.bk||0)*up);
 B.body.position.y=P[2]+(Math.abs(P[1])>.2?Math.abs(P[1])*2.4:0)-(LUP-HOLD)*smooth(4,13,-P[2]);/* نازل على بطنه: الجسم كله بيميل من الحوض */const lf=p.fall>0&&!p.fb?smooth(.95,1.3,P[0]):0,pr=lie?P[0]:P[0]*lerp(.4,1,lf);B.pel.rotation.set(pr,P[19]-(act?P[14]*.6:0),P[1]+P[20]);B.sp.rotation.set(lie?.25:P[0]*lerp(.35,-.1,lf),P[14]*.6-P[19]*.5,-P[20]*.8);B.ch.rotation.set(lie?.25:P[0]*lerp(.25,-.12,lf),P[14]*.7-P[19]*.5,-P[20]*.4);B.head.rotation.set(P[13]-P[0]*.5,P[21]-P[14]*1.1,-(r.bk||0)*.6*up);
 const u=lie?0:pr*(1-lf);B.hL.rotation.set(P[3]-u,-P[19]*.8,P[15]-P[20]);B.kL.rotation.set(P[4],0,0);B.fL.rotation.set(clamp(P[17],-.6,1.1),0,0);B.hR.rotation.set(P[5]-u,-P[19]*.8,-P[16]-P[20]);B.kR.rotation.set(P[6],0,0);B.fR.rotation.set(clamp(P[18],-.6,1.1),0,0);
 B.aL.rotation.set(P[7],-.28*a*up,P[9]);B.eL.rotation.set(P[8],0,0);B.aR.rotation.set(P[10],.28*a*up,-P[12]);B.eR.rotation.set(P[11],0,0);B.wL.quaternion.identity();B.wR.quaternion.identity();
 const busy=act||ca===1||p.hold||p.thr>0||p.jump>0||p.chest>0||p.gk&&r.ge>.4||p.ref&&p.sig>0,fwd_=Math.max(0,fw),wT=busy?0:on*fwd_,wA=busy||ca===2||p.tak>0?0:on*fwd_*(1-.55*smooth(0,.16,p.bump||0));r.wu=lerp(r.wu??wT,wT,live?Math.min(1,dt*12):1);r.wa=lerp(r.wa??wA,wA,live?Math.min(1,dt*12):1);r.wr=lerp(r.wr??0,ca===3?1:0,Math.min(1,dt*10));
 if(r.wu>.01){mocapUpper(r,uu,r.wu,r.wa,(P[21])*r.wu);qA.set(0,0,0,1);/* الفخذ باتجاه الأرض مهما لف الحوض */for(const h of['hL','hR']){const f=h==='hL'?3:5;qB.set(Math.sin(P[f]/2),0,0,Math.cos(P[f]/2));qC.setFromAxisAngle(ZX,h==='hL'?P[15]-.05:-P[16]+.05);qC.multiply(qB);qB.copy(B.pel.quaternion).invert().multiply(qC);B[h].quaternion.slerp(qB,r.wu)}}
 /* الركلة المسجّلة فوق الركض */
 const K_=kickPh(r,p),kt=K_[0],kw_=kt<1&&!act&&!p.gk?K_[1]:0;r.kw=live?lerp(r.kw||0,kw_,Math.min(1,dt*34)):kw_;if(r.kw>.01&&kt<1){const h=mocapKick(r,kt,r.kw);B.body.position.y=lerp(B.body.position.y,h,r.kw);
  /* التسديدة القوية بتكمّل: الرجل بتطلع لفوق، الجذع بيرجع شوي، والذراع المعاكسة بتنفتح للتوازن */
  const fo=smooth(.6,.92,p.kickP||0)*smooth(0,.15,kt)*(1-smooth(.2,.44,kt));if(fo>.01){B.hR.rotateX(-.62*fo);B.kR.rotateX(.16*fo);B.sp.rotateX(-.10*fo);B.ch.rotateY(.22*fo);B.aL.rotateZ(.55*fo);B.aL.rotateX(-.35*fo)}}
 if(r.an)DZ.style(r,p,dt,{on,a,v,ph,act,kt,ball,lie});
 if(p.ce&&!act||r.cb<1||r.ex&&Math.abs(r.ex[0])>.01)celFinish(r,act?{...p,ce:''}:p,dt);else{if(r.last){r.last=null;r.ckey='';r.cb=1}handAim(r,p,dt)}
 /* زحلقة وارتماء وقيام: ولا نقطة من الجسم بتنزل تحت العشب */if(act||r.ag>0){r.ag=act?.3:r.ag-dt;const m=celLow(r);if(m<0)B.body.position.y-=m}
 shoulders(r);r.root.updateMatrixWorld(true);if(ball)kickFeet(r,p,ball,K_,act||p.gk,dt);feet(r,p,uu,v,on,!act&&!p.ce&&r.kw<.05&&!(p.tak>0)&&!(p.jump>0)&&!(p.mk),dt,ball);
 toes(r);if(G.state==='goal'&&!r.last&&!p.ce)celKeep(r);arms(r,p,K,dt)}
/* آخر وضعية قبل ما يبدأ الاحتفال */const celKeep=r=>{r.keep=r.keep||CBN.map(()=>new THREE.Quaternion());CBN.forEach((n,i)=>r.keep[i].copy(r.B[n].quaternion));r.keepy=r.B.body.position.y;r.kt=G.time};
const ZX=new THREE.Vector3(0,0,1);
/* تثبيت القدم: من لحظة ما تدعس لحد ما ترتفع، بتضل بنفس النقطة على العشب والرجل بتنحسب عليها. ورجل اللمسة بتطلع لعند الكرة نفسها */
const fH=new THREE.Vector3(),fK=new THREE.Vector3(),fA=new THREE.Vector3(),fT=new THREE.Vector3(),fX=new THREE.Vector3(),fu=new THREE.Vector3(),fw_=new THREE.Vector3(),LEGN=[['hL','kL','fL'],['hR','kR','fR']],FMAX=6.5;
function legTo(r,n){/* عظمتين بالعالم: الركبة أول، وبعدها الفخذ، واتجاه القدم بيضل زي ما هو */const B=r.B,h=B[n[0]],k=B[n[1]],f=B[n[2]],a=fK.distanceTo(fH),b=fA.distanceTo(fK),D=clamp(fT.distanceTo(fH),(a+b)*.35,(a+b)*.997),D0=fA.distanceTo(fH),an=d=>Math.PI-Math.acos(clamp((a*a+b*b-d*d)/(2*a*b),-1,1)),dk=an(D)-an(D0);
 f.getWorldQuaternion(qC);fX.setFromMatrixColumn(k.matrixWorld,0).normalize();qA.setFromAxisAngle(fX,dk);fu.copy(fA).sub(fK).applyQuaternion(qA).add(fK).sub(fH).normalize();fw_.copy(fT).sub(fH).normalize();qB.setFromUnitVectors(fu,fw_);
 k.rotateX(dk);h.parent.getWorldQuaternion(qD);qA.copy(qD).invert().multiply(qB).multiply(qD);h.quaternion.premultiply(qA);h.updateMatrixWorld(true);k.getWorldQuaternion(qA);f.quaternion.copy(qA.invert().multiply(qC))}
function feet(r,p,uu,v,on,ok,dt,ball){const F=r.ft||(r.ft=[0,1].map(()=>({on:0,c:0,x:0,z:0,ox:0,oz:0,s:0})));if(!ok||p.x!==p.x){for(const q of F){q.on=0;q.ox=q.oz=q.s=0}return}
 const own_=ball&&ball.own===G.act[r.i]&&!p.gk&&v>18;
 r.gy=Math.min(...LEGN.map(n=>{const m=r.B[n[2]].matrixWorld;return Math.min(fX.set(0,-SOLE,-1).applyMatrix4(m).y,fu.set(0,-SOLE,TOEZ).applyMatrix4(m).y)}));r.gy=clamp(r.gy,-1,1.2);
 for(let i=0;i<2;i++){const q=F[i],n=LEGN[i],u=uu+i*.5-Math.floor(uu+i*.5),idle=v<7;fA.setFromMatrixPosition(r.B[n[2]].matrixWorld);/* نقطة التلامس: الكعب أو المشط، الأوطى فيهم */const fm=r.B[n[2]].matrixWorld;fX.set(0,-SOLE,-1).applyMatrix4(fm);fu.set(0,-SOLE,TOEZ).applyMatrix4(fm);const c=fu.y<fX.y+.15?1:0,g=c?fu:fX;let lift=0,st=idle?q.s<=0:g.y<r.gy+.75&&(u<.55||r.te>.35);
  if(q.s>0){q.s-=dt;lift=Math.sin(clamp(q.s/.2,0,1)*Math.PI)*1.8;if(!idle)q.s=0}
  if(st){if(!q.on||q.c!==c||Math.hypot(q.x-g.x,q.z-g.z)>24){q.on=1;q.c=c;q.x=g.x+q.ox;q.z=g.z+q.oz}q.ox=q.x-g.x;q.oz=q.z-g.z;const m=Math.hypot(q.ox,q.oz);/* واقف: القدم بتخطي لمكانها إذا بعدت أو إذا صارت على جهة الرجل الثانية، فالرجلين ما بيتقاطعوا */const la=((q.x-r.root.position.x)*Math.cos(r.root.rotation.y)-(q.z-r.root.position.z)*Math.sin(r.root.rotation.y))*(i?-1:1);if(m>(idle?2.6:FMAX)||idle&&la<.9&&m>.5){if(idle&&F[1-i].s<=0){q.s=.2;q.on=0}else{const w=Math.min(1,FMAX/m);q.ox*=w;q.oz*=w;q.x=g.x+q.ox;q.z=g.z+q.oz}}}
  else{q.on=0;const w=Math.exp(-dt*(idle?14:16));q.ox*=w;q.oz*=w}
  fT.set(fA.x+q.ox,fA.y+lift,fA.z+q.oz);
  if(own_&&(i===1||p.spd<137)&&u>.66&&u<.99){/* الدفشة: وجه البوت بيوصل لورا الكرة بالزبط */const w=Math.sin((u-.66)/.33*Math.PI)*.85,bx=ball.x-HX-p.fx*5.6-fT.x,bz=ball.y-HY-p.fy*5.6-fT.z,m=Math.hypot(bx,bz)||1,c=Math.min(m,6)/m*w;fT.x+=bx*c;fT.z+=bz*c;fT.y-=Math.max(0,fA.y-ANK-1.6)*w*.6}
  if(Math.abs(fT.x-fA.x)+Math.abs(fT.z-fA.z)+Math.abs(fT.y-fA.y)<.04)continue;fH.setFromMatrixPosition(r.B[n[0]].matrixWorld);fK.setFromMatrixPosition(r.B[n[1]].matrixWorld);legTo(r,n)}}

/* ============ الذراعين: الإيد ما بتدخل بالجسم، وإيدين الحارس بتروح على الكرة ============ */
const HOLDP=[1.2,6.5];/* الكرة بالنسبة لعظمة الصدر: ارتفاع، لقدام */
const ARMN=[['aL','eL','wL',1],['aR','eR','wR',-1]],aP=new THREE.Vector3(),aD=new THREE.Vector3(),aT=new THREE.Vector3(),aS=new THREE.Vector3(),aX=new THREE.Vector3(),aI=new THREE.Matrix4(),cM_=new THREE.Matrix4(),aQ1=new THREE.Quaternion(),aQ2=new THREE.Quaternion();
/* وين الكرة رح تعبر من جنب الحارس، وبعد كم */
function gkRead(r,p,b,dt){const K=r.gk||(r.gk={w:0,x:0,y:0,z:0,l:0,up:0,vx:0,vy:0,vz:0,hold:0,s:0}),L=r.gb||(r.gb={x:0,y:0,z:0,ok:0});if(!b)return null;if(dt<.0006)return K;
 const j=L.ok&&hyp(b.x-L.x,b.y-L.y)<60;if(j){K.vx=(b.x-L.x)/dt;K.vy=(b.y-L.y)/dt;K.vz=(b.z-L.z)/dt}else K.vx=K.vy=K.vz=0;L.x=b.x;L.y=b.y;L.z=b.z;L.ok=1;K.hold=0;
 if(p.hold){K.hold=1;K.x=b.x;K.y=b.y;K.z=b.z;K.l=0;K.up=0;K.w=Math.min(1,K.w+dt*14);K.s=0;return K}
 const dx=b.x-p.x,tt=(Math.abs(dx)-8.5)/Math.max(1,Math.abs(K.vx)),in_=K.vx*dx<0&&Math.abs(K.vx)>110&&tt<(p.dive>0?.7:.5)&&Math.abs(dx)<330;let w=0;
 if(in_){const t=Math.max(0,tt),y=b.y+K.vy*t,z=Math.max(0,b.z+K.vz*t-.5*GRAV*t*t);if(Math.abs(y-p.y)<(p.dive>0?84:62)&&z<62&&inOwn(p)){K.x=b.x+K.vx*t;K.y=y;K.z=z;K.l=(y-p.y)*(p.fx>0?-1:1);K.up=clamp(z+BALLV-40*r.root.scale.y,0,9);w=p.dive>0?smooth(.62,.24,tt):smooth(.40,.13,tt);K.s=.22}}
 if(!w&&K.s>0){K.s-=dt;w=K.w}K.w=w>K.w?Math.min(w,K.w+dt*16):Math.max(w,K.w-dt*5);return K}
function armRot(r,b,from,to){qB.setFromUnitVectors(from,to);b.parent.getWorldQuaternion(qD);qA.copy(qD).invert().multiply(qB).multiply(qD);b.quaternion.premultiply(qA);b.updateMatrixWorld(true)}
function armTo(r,n,T,w){const B=r.B,a=B[n[0]],e=B[n[1]],h=B[n[2]];aQ1.copy(a.quaternion);aQ2.copy(e.quaternion);fH.setFromMatrixPosition(a.matrixWorld);fK.setFromMatrixPosition(e.matrixWorld);fA.set(0,-1.9,.15).applyMatrix4(h.matrixWorld);
 const l1=fK.distanceTo(fH),l2=fA.distanceTo(fK),D=clamp(T.distanceTo(fH),(l1+l2)*.3,(l1+l2)*.995),D0=fA.distanceTo(fH),an=d=>Math.PI-Math.acos(clamp((l1*l1+l2*l2-d*d)/(2*l1*l2),-1,1));e.rotateX(-(an(D)-an(D0)));e.updateMatrixWorld(true);fA.set(0,-1.9,.15).applyMatrix4(h.matrixWorld);
 armRot(r,a,fu.copy(fA).sub(fH).normalize(),fw_.copy(T).sub(fH).normalize());if(w<1){a.quaternion.copy(aQ1.slerp(a.quaternion,w));e.quaternion.copy(aQ2.slerp(e.quaternion,w));a.updateMatrixWorld(true)}}
function arms(r,p,K,dt){const B=r.B;if(!K||!K.hold)r.hb=0;
 if(K&&K.w>.02){const sc=r.root.scale.y;aT.set(K.x-HX,K.z+BALLV,K.y-HY);aX.setFromMatrixColumn(B.ch.matrixWorld,0).normalize();aS.setFromMatrixPosition(B.aL.matrixWorld).add(fH.setFromMatrixPosition(B.aR.matrixWorld)).multiplyScalar(.5);
  if(!K.hold){/* الإيدين ورا الكرة من جهة المرمى */aD.copy(aT).sub(aS);const far=aD.length()-11.6*sc;if(far>0){/* آخر سنتيمترات: الجسم كله بيمتد */const m=Math.min(far,p.dive>0||p.fallk>0?10:5)*K.w;aD.normalize();r.root.position.addScaledVector(aD,m);r.root.position.y=clamp(r.root.position.y,0,4);r.root.updateMatrixWorld(true)}
   aD.normalize();aP.crossVectors(aD,fX.set(Math.sign(K.vx)||1,0,0));if(aP.length()<.3)aP.copy(aX);aP.normalize();if(aP.dot(aX)<0)aP.negate();aX.copy(aP);aT.addScaledVector(fX,1.3)}
  else{/* ماسكها: الكرة والإيدين قدام الصدر مهما لف أو مشى. وهو بالأرض بتضل عند إيديه الممدودين */const up=!(p.dive>0||p.fallk>GKUP*.62);r.hb=clamp((r.hb||0)+(up?dt*7:-dt*9),0,1);const e=r.hb*r.hb*(3-2*r.hb);
   aP.set(0,HOLDP[0],HOLDP[1]).applyMatrix4(B.ch.matrixWorld);aT.lerp(aP,e);(r.hpos||(r.hpos=new THREE.Vector3())).copy(aT);aT.y-=.4}
  for(const n of ARMN){const oh=K.hold?0:r.oh||0;if(oh&&n[3]!==oh)continue;fT.copy(aT).addScaledVector(aX,oh?0:n[3]*(K.hold?2.35:1.75));armTo(r,n,aP.copy(fT),K.w)}}
 /* جذع بيضاوي: أي نقطة من الساعد أو الكف جوّاه بتنطرد لبرا */
 for(const n of ARMN){const a=B[n[0]];for(let it=0;it<3;it++){let bw=0;aI.copy(B.sp.matrixWorld).invert();const pel=cM_.copy(B.pel.matrixWorld).invert();
   for(let j=0;j<5;j++){aP.set(0,j===0?-1.2:j===1?-3:j===2?0:j===3?-1.7:-3.1,.1).applyMatrix4(B[j<2?n[1]:n[2]].matrixWorld);aD.copy(aP).applyMatrix4(aI);let m=B.sp;if(aD.y<-2.2){aD.copy(aP).applyMatrix4(pel);aD.y-=1.6;aD.z+=.5;m=B.pel}if(aD.y<-6||aD.y>7)continue;const rx=(m===B.pel?4.2:3.75)*r.dm.tw,rz_=3.05*r.dm.td,x=aD.x/rx,z=(aD.z-1)/rz_,d=Math.hypot(x,z);if(d<1&&1-d>bw){bw=1-d;aT.copy(aP);const g=Math.hypot(x/rx,z/rz_)||1;/* قدام الصدر بتنطرد لقدام، وغير هيك للجنب */aS.set(x/rx/g+(Math.abs(x)<.12?n[3]*.3:0),0,z/rz_/g).normalize().transformDirection(m.matrixWorld)}}
   if(bw<.015)break;aS.multiplyScalar(bw*3.2);fH.setFromMatrixPosition(a.matrixWorld);armRot(r,a,fu.copy(aT).sub(fH).normalize(),fw_.copy(aT).add(aS).sub(fH).normalize())}}}
