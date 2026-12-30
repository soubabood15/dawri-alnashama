'use strict';
/* ============ جسم اللاعب وقت الاحتفال ============
   تسجيلات بشر حقيقيين (cel-data.js) + حركات مرسومة بمفاتيح على منحنى ناعم للي ما إلها تسجيل (انزلاق الركب، السجدة).
   كل انتقال بيبدأ من آخر وضعية ظهرت على الشاشة، وبعدها بنحسب أوطى نقطة بالجسم عشان ما يدخل بالأرض ولا يطير فوقها */
const CQ={};for(const k in CELQ)CQ[k]={...CELQ[k],q:bin16(CELQ[k].q)};
const MIRB=[0,1,2,3,7,8,9,4,5,6,13,14,15,10,11,12];
/* المفاتيح: نفس أرقام q بـ pose */
const both=(a,b,c)=>({7:a,10:a,8:b,11:b,9:c,12:c}),legs_=(h,k,f)=>({3:h,5:h,4:k,6:k,17:f,18:f});
const AUTH={
 slide:{gr:1,k:[[0,{0:.2,1:0,14:0,13:.1,...legs_(-.75,1.2,-.3),...both(.35,-.7,.45),15:.1,16:.1}],[.2,{0:.02,13:0,...legs_(-.6,1.75,.5),...both(.2,-.5,.95),15:.17,16:.17}],[.42,{0:-.24,1:.03,13:-.18,14:.06,...legs_(-.42,1.95,.95),...both(-.15,-.35,1.3),15:.22,16:.2}],[.85,{0:-.34,1:-.03,13:-.36,14:-.07,...legs_(-.36,1.96,1),...both(-.3,-.22,1.5)}],[1.25,{0:-.22,1:0,13:-.2,14:0,...legs_(-.26,1.84,1),...both(-.75,-1.2,.85)}],[1.5,{0:.12,13:.2,...legs_(-.2,1.78,1),...both(-.75,-2.05,.3)}],[1.72,{0:-.2,13:-.34,...legs_(-.22,1.8,1),...both(-.95,-1.55,.62)}],[2,{0:-.1,13:-.22,14:.1,...both(-1.75,-1.05,.12)}],[2.3,{0:-.2,13:-.34,14:-.04,...legs_(-.2,1.78,1),...both(-2.6,-.42,-.3)}],[2.6,{0:-.16,13:-.3,14:.03,...both(-2.68,-.36,-.34)}]]},
 sujud:{gr:1,k:[[0,{0:.08,1:0,14:0,13:.12,...legs_(-.15,.3,-.1),...both(-.1,-.35,.16),15:.07,16:.07}],[.35,{0:.42,13:.2,...legs_(-.95,1.6,-.1),...both(-.35,-.6,.24)}],[.62,{0:.3,13:.2,...legs_(-.3,1.85,.75),...both(-.55,-.7,.2),15:.09,16:.09}],[.85,{0:.62,13:.2,...legs_(-.42,1.95,.95),...both(-1.3,-.6,.16)}],[1.25,{0:2.2,13:.5,...legs_(-.62,2.0,1),...both(-2.35,-1.25,.38)}],[1.5,{0:2.34,13:.62,...legs_(-.66,2.02,1),...both(-2.45,-1.35,.4)}],[2.25,{0:2.34,13:.62,...legs_(-.66,2.02,1),...both(-2.45,-1.35,.4)}],[2.65,{0:.55,13:.05,...legs_(-.5,2.05,1),...both(-1.1,-1,.1)}],[2.9,{0:-.05,13:-.3,...legs_(-.42,2.05,1),...both(-.72,-1.72,.14)}],[3.1,{0:-.08,13:-.34,...both(-.75,-1.74,.14)}]]},
 open:{k:[[0,{0:.04,1:0,14:0,13:.04,...legs_(-.16,.3,-.14),...both(-.1,-.7,.4),15:.13,16:.13}],[.22,{0:.1,13:.08,...legs_(-.2,.36,-.16),7:-.35,10:-.3,8:-.95,11:-1.05,9:.6,12:.52}],[.5,{0:-.13,13:-.24,14:.06,...legs_(-.08,.12,-.04),7:.12,10:.16,8:-.42,11:-.5,9:1.02,12:.94}],[.85,{0:-.2,1:.03,13:-.33,14:-.05,7:.02,10:.1,8:-.3,11:-.36,9:1.2,12:1.1}],[1.15,{0:-.14,1:-.03,13:-.22,14:.05,...legs_(-.11,.18,-.07),7:-.06,10:-.02,8:-.52,11:-.46,9:1.04,12:1.12}],[1.4,{0:-.19,13:-.32,7:.04,10:.08,8:-.34,11:-.38,9:1.17,12:1.06}]]},
 wings:{up:1,k:[[0,{1:0,...both(-.2,-.5,.7),13:-.05}],[.3,{1:.1,7:-.05,10:-.05,8:-.12,11:-.16,9:1.32,12:1.6,13:-.12}],[.75,{1:-.12,8:-.16,11:-.1,9:1.62,12:1.34,13:-.2}],[1.2,{1:.1,8:-.1,11:-.18,9:1.36,12:1.6,13:-.2}],[1.6,{1:0,...both(-.15,-.25,1.4),13:-.22}]]},
 runcam:{up:2,k:[[0,{10:-.9,11:-1.2,12:.3,13:-.1}],[.25,{10:-2.5,11:-.7,12:-.2,13:-.16}],[.45,{10:-2.2,11:-1.25,12:-.05}],[.65,{10:-2.75,11:-.35,12:-.26,13:-.2}],[.85,{10:-2.5,11:-.7,12:-.2}]]},
 sad0:{up:3,k:[[0,{13:.1,...both(-.4,-.8,.4)}],[.6,{0:.02,13:.3,...both(-1.8,-2,.6)}],[2.2,{0:.1,13:.42,...both(-1.84,-2.03,.6)}],[3.1,{0:.12,13:.45,...both(-.75,-1.75,.55)}],[3.6,{0:.13,13:.44,...both(-.15,-.6,.3)}],[4.2,{0:.13,13:.42,...both(-.05,-.25,.14)}],[9,{0:.13,13:.4,...both(-.05,-.25,.14)}]]},
 sad1:{up:3,k:[[0,{13:.1}],[.7,{0:.15,13:.48,14:.08,...both(-.02,-.2,.12)}],[3,{0:.17,13:.5,14:-.06,...both(-.05,-.22,.13)}],[9,{0:.15,13:.4,14:.05,...both(-.02,-.2,.12)}]]},
 sad2:{up:3,st:1,k:[[0,{13:.1}],[.8,{0:.78,13:-.1,...legs_(-.4,.62,-.2),...both(-1.0,-.2,-.06)}],[4,{0:.84,13:.12,...legs_(-.42,.65,-.2),...both(-1.04,-.2,-.06)}],[9,{0:.8,13:0,...legs_(-.4,.62,-.2),...both(-1.0,-.2,-.06)}]]}};
/* كل رقم منحنى لحاله: ميل ناعم عند كل مفتاح وبدون تجاوز */
for(const n in AUTH){const A=AUTH[n],T={};for(const[t,o]of A.k)for(const i in o)(T[i]=T[i]||[]).push([t,o[i],0]);for(const i in T){const a=T[i];for(let j=1;j<a.length-1;j++){const l=(a[j][1]-a[j-1][1])/(a[j][0]-a[j-1][0]),r=(a[j+1][1]-a[j][1])/(a[j+1][0]-a[j][0]);a[j][2]=l*r>0?2*l*r/(l+r):0}}A.T=T}
const curve=(a,t)=>{if(t<=a[0][0])return a[0][1];let i=0;while(i<a.length-1&&t>a[i+1][0])i++;if(i===a.length-1)return a[i][1];const A=a[i],B=a[i+1],h=B[0]-A[0],u=(t-A[0])/h,v=u*u,w=v*u;return(2*w-3*v+1)*A[1]+(w-2*v+u)*h*A[2]+(3*v-2*w)*B[1]+(w-v)*h*B[2]};
/* الحركة المرسومة: بتعدّل q. بترجع 0 تسجيل أو ولا إشي، 1 الجسم كله، 2 الذراعين، 3 ذراع يمين */
function celAuth(r,p,q){const[i,u]=celSeg(p.ce,p.cq),s=CELS[p.ce].seg[i],A=AUTH[s[0]];r.cg=0;if(!A)return 0;const w=A.up===3?1-smooth(18,60,p.spd):1;for(const j in A.T)q[j]=lerp(q[j],curve(A.T[j],u),w);if(A.gr)r.cg=1;else if(s[0]==='open'||A.st)r.cg=w>.9?2:0;return A.up===2?3:A.up?w>.5?2:0:1}
/* التسجيل: 16 عظمة مباشرة */
function celClip(r,p){const[i,u]=celSeg(p.ce,p.cq),[c,L,mir]=CELS[p.ce].seg[i],C=CQ[c];if(!C)return false;const f=clamp(u/L,0,1)*(C.n-1),a=Math.min(C.n-2,f|0),w=f-a;
 for(let b=0;b<16;b++){const k=mir?MIRB[b]:b;setQ(qA,C.q,(a*16+k)*4);setQ(qB,C.q,((a+1)*16+k)*4);qA.slerp(qB,w);if(mir)qA.set(qA.x,-qA.y,-qA.z,qA.w);r.B[b<10?UBN[b]:LBN[b-10]].quaternion.copy(qA)}
 r.B.body.position.y=lerp(C.hy[a],C.hy[a+1],w);
 /* قبضة اليمين لفوق وهو طاير */if(c==='jump'||c==='spin'){const e=c==='jump'?smooth(.1,.4,u)*(1-smooth(.62,.78,u)):0;if(e>0){qB.setFromEuler(CE.set(-2.85,0,-.12));r.B.aR.quaternion.slerp(qB,e);qB.setFromEuler(CE.set(-.4,0,0));r.B.eR.quaternion.slerp(qB,e)}}
 return true}
const CE=rigs[0].B.root.rotation.clone(),CBN=[...UBN,...LBN],cV=new THREE.Vector3(),CPT=[['fL',0,-SOLE,-1],['fL',0,-SOLE,TOEZ+.8],['fR',0,-SOLE,-1],['fR',0,-SOLE,TOEZ+.8],['kL',0,-.2,1.05],['kR',0,-.2,1.05],['wL',0,-.7,0],['wR',0,-.7,0],['wL',0,-3.1,.1],['wR',0,-3.1,.1],['eL',0,0,-.6],['eR',0,0,-.6],['head',0,2.6,2.75],['head',0,4.1,.6]];
function celLow(r){shoulders(r);r.root.updateMatrixWorld(true);let m=1e9;for(const[b,x,y,z]of CPT){cV.set(x,y,z).applyMatrix4(r.B[b].matrixWorld);if(cV.y<m)m=cV.y}return m/r.root.scale.y}
/* اليدين: لكل مقطع مفاتيح [الوقت، شكل اليد (1 قبضة، -1 مفتوحة)، لفّة الكف (+ لقدام، - لورا)، ثني الرسغ لورا] */
const HND={slide:[[0,.7,0,0],[.35,-.9,1.35,.2],[1.15,-.9,1.35,.2],[1.4,1,0,0],[1.75,1,0,0],[2.1,-.85,.5,.1]],wings:[[0,.4,0,0],[.3,-.9,.25,.08]],open:[[0,.2,.3,0],[.4,-.85,1.35,.2]],pump:[[0,1,0,0]],jump:[[0,.8,0,0]],runcam:[[0,1,0,0]],cheer:[[0,1,0,0]],spin:[[0,.7,0,0]],excite:[[0,-.35,0,0]],
 sujud:[[0,0,0,0],[.7,-.5,-.6,0],[1.1,-1,-1.35,.35],[2.3,-1,-1.35,.35],[2.75,-.7,1.35,0]],wheel:[[0,0,0,0],[.25,-1,0,1.4],[1.2,-1,0,1.4],[1.5,.6,0,0]],flip:[[0,-.4,0,0],[.3,1,0,0]],sad0:[[0,0,0,0],[.6,-.5,.7,0,1],[2.3,-.5,.7,0,1],[3.2,-.3,0,0,0],[4,0,0,0]],sad1:[[0,0,0,0]],sad2:[[0,0,0,0],[.8,-.4,-1.2,.3]]};
const hTab=(a,t)=>{let i=0;while(i<a.length-1&&t>a[i+1][0])i++;if(i===a.length-1)return a[i].slice(1);const w=smooth(a[i][0],a[i+1][0],t);return[1,2,3,4].map(k=>lerp(a[i][k]||0,a[i+1][k]||0,w))};
function handAim(r,p,dt){const h=r.hv||(r.hv=[0,0,0,0]);let t;if(p.ce){const[i,u]=celSeg(p.ce,p.cq);t=hTab(HND[CELS[p.ce].seg[i][0]],u)}else t=[p.gk?-.45:.6*smooth(60,150,p.spd||0),0,0];const w=Math.min(1,dt*11);for(let k=0;k<4;k++)h[k]+=((t[k]||0)-h[k])*w;if(Math.abs(h[3])>.01){/* لفّة الكتف */r.B.aL.rotation.y+=h[3];r.B.aR.rotation.y-=h[3]}
 if(Math.abs(h[1])+Math.abs(h[2])<.01)return;for(const[s,g]of[['L',1],['R',-1]]){qA.setFromEuler(CE.set(0,h[1]*.5*g,0));r.B['e'+s].quaternion.multiply(qA);qB.setFromEuler(CE.set(0,0,h[2]*g));r.B['w'+s].quaternion.multiply(qA).multiply(qB)}}
/* آخر مرحلة: دمج من الوضعية السابقة، ثبات على الأرض، وملامح الوجه */
function celFinish(r,p,dt){const B=r.B,id=p.ce||'',key=id?id+celSeg(id,p.cq)[0]:'';if(!r.cs)r.cs=CBN.map(()=>new THREE.Quaternion());
 if(key!==(r.ckey||'')){const o=r.last||(r.kt>G.time-.2?r.keep:null);if(o){o.forEach((q,i)=>r.cs[i].copy(q));r.csy=r.last?r.lasty:r.keepy;r.cb=0}else r.cb=1;r.cd=id?CELS[id].n&&key.endsWith('0')?.2:.28:.35;r.ckey=key}
 if(id)celClip(r,p);
 if(r.cb<1){r.cb=Math.min(1,r.cb+dt/(r.cd||.25));const w=r.cb*r.cb*(3-2*r.cb);CBN.forEach((n,i)=>{qA.copy(r.cs[i]).slerp(B[n].quaternion,w);B[n].quaternion.copy(qA)});B.body.position.y=lerp(r.csy,B.body.position.y,w)}
 if(!r.last)r.last=CBN.map(()=>new THREE.Quaternion());CBN.forEach((n,i)=>r.last[i].copy(B[n].quaternion));handAim(r,p,dt);
 if(id&&CELS[id].n||r.cg){const m=celLow(r);if(r.cg){r.gw=Math.min(1,(r.gw||0)+dt*7);B.body.position.y-=m*(m<0?1:r.gw)}else{r.gw=0;if(m<0)B.body.position.y-=m}if(CELS[id]&&CELS[id].n)B.body.updateMatrixWorld(true)}else r.gw=0;
 r.lasty=B.body.position.y;
 const E=r.ex||(r.ex=[0,0,0]),h=!id?0:id[0]==='s'&&!CELS[id].n?-1:1,sj=id==='sujud',yell=h>0&&!sj?.45+.4*Math.sin(G.time*3.1+r.i)*Math.sin(G.time*1.7+r.i*2):0,z=Math.min(1,dt*5);E[0]+=((h>0?.95:h*.6)-E[0])*z;E[1]+=(Math.max(0,yell)-E[1])*z;E[2]+=((h>0?.7:h*.5)-E[2])*z}
/* ملامح لكل لاعب لحاله، بدون مادة جديدة: ثلاث خانات فاضية بمصفوفة العظام */
for(const r of rigs)r.m.onBeforeRender=()=>{const e=r.m.bindMatrixInverse.elements,E=r.ex;/* وجه مرتاح: زوايا التم مش نازلة */e[3]=(E?E[0]:0)*.9+.04;e[7]=E?E[1]:0;e[11]=E?E[2]:0;const h=Math.round((clamp(r.hv?r.hv[0]:0,-1,1)+1)*60);e[15]=h+128*h};
