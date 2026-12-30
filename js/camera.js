'use strict';
/* علامات */
const flat=(g,c,o=1)=>{const m=add(g,new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,fog:false,toneMapped:false}),0,.7,0);m.rotation.x=-Math.PI/2;return m};
const ring=flat(new THREE.RingGeometry(9.2,10.6,48),'#f8cf1d',.8),pring=flat(new THREE.RingGeometry(9.4,10.3,40),'#ffffff',.5),ring2=flat(new THREE.RingGeometry(9.2,10.6,48),'#5fd0ff',.85),cone=add(new THREE.ConeGeometry(2.3,3.6,4),new THREE.MeshBasicMaterial({color:'#f8cf1d',fog:false,toneMapped:false}));cone.rotation.x=Math.PI;
/* ظل التلامس تحت القدم: ناعم ودايماً موجود، بيثبّت اللاعب عالأرض */
const softT=tex(64,64,g=>{const r=g.createRadialGradient(32,32,1,32,32,32);r.addColorStop(0,'rgba(0,0,0,1)');r.addColorStop(.45,'rgba(0,0,0,.5)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64)});
const blobs=rigs.map(()=>{const m=flat(new THREE.PlaneGeometry(19,19),'#000',.55);m.material.map=softT;return m}),bblob=flat(new THREE.CircleGeometry(2.7,14),'#000',.38);
/* الإعادة */
const PK=['t','i','gk','ref','off','x','y','fx','fy','run','spd','vx','vy','kickP','kw','slide','dive','dv','dT','dh','fallk','fall','stun','kickT','jump','jz','thr','tak','bump','bs','trn','spin','mk','mt','ms','trip','chest','thg','trap','fT','fb','sig','sk','sd'];
const REC=[],snap=()=>({b:[G.ball.x,G.ball.y,G.ball.z],s:G.ball.shot,p:G.act.map(p=>{const o={hold:p.gk&&G.ball.own===p&&!!G.ball.hd};for(const k of PK)o[k]=p[k];return o})});
function record(){REC.push(snap());if(REC.length>250)REC.shift()}
function replayAt(f){const i=clamp(Math.floor(f),0,REC.length-2),u=clamp(f-i,0,1),a=REC[i],b=REC[i+1];return{ball:{x:lerp(a.b[0],b.b[0],u),y:lerp(a.b[1],b.b[1],u),z:lerp(a.b[2],b.b[2],u),shot:a.s},all:a.p.map((p,j)=>({...p,x:lerp(p.x,b.p[j].x,u),y:lerp(p.y,b.p[j].y,u),run:lerp(p.run,b.p[j].run,u)}))}}
/* نعومة الحركة: المحاكاة 60 خطوة بالثانية والشاشة إلها إيقاعها، فبنرسم موقع بين آخر خطوتين */
const VW={ball:{},all:[]},PREV=[];let alpha=1;
function savePrev(){G.act.forEach((p,i)=>{const o=PREV[i]||(PREV[i]={});o.x=p.x;o.y=p.y;o.run=p.run;o.p=p});const o=PREV.b||(PREV.b={});o.x=G.ball.x;o.y=G.ball.y;o.z=G.ball.z;o.g=G}
function between(){const v=between_();if(G.net)NET.smooth(v);return v}
function between_(){const near=(o,p)=>Math.abs(o.x-p.x)+Math.abs(o.y-p.y)<30,B=PREV.b,b=G.ball,ok=B&&B.g===G;Object.assign(VW.ball,b);if(ok&&near(B,b)){VW.ball.x=lerp(B.x,b.x,alpha);VW.ball.y=lerp(B.y,b.y,alpha);VW.ball.z=lerp(B.z,b.z,alpha)}
 G.act.forEach((p,i)=>{const o=PREV[i],w=Object.assign(VW.all[i]||(VW.all[i]={}),p);if(ok&&o.p===p&&near(o,p)){w.x=lerp(o.x,p.x,alpha);w.y=lerp(o.y,p.y,alpha);w.run=lerp(o.run,p.run,alpha)}});return VW}
/* الكاميرا */
const cp=new V(0,300,600),ct=new V(),np=new V(),nt=new V();let cut=true,cmode='';
/* ارتفاع، بُعد، وين بتطّلع */const CAMS=[[282,500,22],[250,610,52],[320,700,46]];/* 3 = Dynamic Wide: واسعة من فوق خط التماس، بتسبق اللعبة وبتميل صوب المرمى لما الكرة تقرب منه. CW = الارتفاع والتقريب والزاوية من 0 لـ10 */
if(!store.get('camv',0)){store.set('camv',1);store.set('cam',3)}let CAMN=clamp(store.get('cam',3)|0,0,3);const CW=Object.assign({h:5,z:5,a:5},store.get('camw',{})),WD={x:0,z:0,v:0,ok:0};
function wideCam(b,bx,bz,dt){const o=b.own,la=o?clamp(o.vx*.55,-85,85):clamp((b.vx||0)*.24,-120,120),q=cut||cmode!=='play'||!WD.ok?1:1-Math.exp(-dt*3.2);WD.v=lerp(WD.v,la,q===1?1:1-Math.exp(-dt*1.6));WD.x=lerp(WD.x,bx+WD.v,q);WD.z=lerp(WD.z,bz,q);WD.ok=1;
 const x=clamp(WD.x,-HX+230,HX-230),e=smooth(.42,.86,Math.abs(x)/HX),h=lerp(190,430,CW.h/10),d=lerp(690,560,CW.h/10)-e*50,tz=clamp(WD.z*.62,-HY+230,HY-300),yaw=CW.a/10*.42;
 np.set(x*(1-yaw*(.35+.65*e)),h,tz+d);nt.set(x+Math.sign(x)*e*26,0,tz-14);return lerp(36,23,CW.z/10)-e*2.2}
/* كاميرات كن أسطورة: 0 واسعة وعالية ورا اللاعب، 1 ورا كتفه، 2 من الجنب */let LCAM=clamp(store.get('lcam',0)|0,0,2);
const lk=new V(1,0,0),CF={x:0,z:-1};let lang=0,LCV=0,LSP=0;
function camera(dt,vw){const b=vw.ball,bx=b.x-HX,bz=b.y-HY;let mode='play',fov=port?47:29,k=3.4;if(G.cut){cut=true;G.cut=false}
 if(G.state==='menu'&&G.ed){mode='edit';[fov,k]=EDT.cam(np,nt,vw.all[ST])}
 else if(G.state==='menu'){mode='menu';const s=LANG==='en'?1:-1,w=Math.sin(G.time*.25)*7;{const q=vw.all[ST],X=q.x-HX,Z=q.y-HY,c=scr==='cels';if(scr==='make'){k=9;const f=CR.zoom();if(port){np.set(X+(f?48:92),f?31:24,Z);nt.set(X,f?21:-6,Z);fov=f?27:49}else{const o=s*(f?6.4:20);np.set(X+(f?46:88),f?32:22,Z+o);nt.set(X,f?29.6:17.5,Z+o);fov=f?20:29}}else if(port){np.set(X+96,27,Z+w);nt.set(X,8,Z);fov=c?52:44}else{np.set(X+(c?112:92),c?21:25,Z+s*24+w);nt.set(X,c?18:22,Z+s*24);fov=c?36:30}}if(scr!=='make')k=scr==='cels'?9:5}
 else if(G.demo){mode='demo';const a=G.time*.05+.6;fov=port?62:42;np.set(Math.cos(a)*980,215+40*Math.sin(a*2),Math.sin(a)*700);nt.set(bx*.3,20,bz*.3-20)}
 else if(G.state==='replay'){const s=goalX(G.scT)?1:-1,sd=G.rside;mode='rep'+(G.rf>G.rcut?2:1);fov=port?56:38;if(mode==='rep1'){np.set(clamp(bx-s*170,-HX+30,HX-30),40,clamp(bz+sd*160,-HY,HY));nt.set(bx+s*46,16,bz);k=5}else{np.set(s*(HX+88),66,sd*104);nt.set(lerp(s*(HX-70),bx,.75),14,bz*.8);k=6}}
 else if(G.state==='goal'&&G.cp){const c=celCam(vw);mode=c.m;if(c.fov){fov=c.fov;k=c.k}}
 else if(G.state==='dead'&&G.refs[0].sig>0&&/yellow|red/.test(G.refs[0].sk)&&G.st<1.7){mode='card';const r=vw.all[22];np.set(r.x-HX+r.fx*105+r.fy*30,34,r.y-HY+r.fy*105-r.fx*30);nt.set(r.x-HX+r.fx*12,25,r.y-HY+r.fy*12);fov=port?52:30;k=6}
 else if(G.leg&&G.bn&&!G.demo){/* من الدكة: عند خط التماس وعينك عالكرة */mode='bench';np.set(clamp(bx*.35,-260,260)-60,30,HY+84);nt.set(bx*.9,8,bz*.7);fov=port?62:40;k=2.6}
 else if(!G.auto&&!(G.leg&&G.leg.gk&&G.rs&&G.rs.t===1)&&(G.state==='set'||G.state==='play'&&cmode==='set'&&G.time-(G.setT||0)<.55)&&G.rs&&(G.rs.kind==='pen'||G.rs.kind==='corner'||G.rs.kind==='free'&&hyp(goalX(G.rs.t)-G.rs.x,CY-G.rs.y)<620)){/* الكرات الثابتة: ورا المنفّذ */
  mode='set';const r=G.rs,gx=goalX(r.t)-HX,x=r.x-HX,z=r.y-HY,tx=r.kind==='corner'?gx-sgn(r.t)*150:gx,tz=0,d=Math.hypot(tx-x,tz-z)||1,ux=(tx-x)/d,uz=(tz-z)/d,B=r.kind==='pen'?190:r.kind==='corner'?170:215,sh_=r.kind==='free'?44:r.kind==='pen'?30:0;/* على جنب المنفّذ، فالسهم والمرمى بيبينوا */np.set(x-ux*B-uz*sh_,r.kind==='corner'?92:66,z-uz*B+ux*sh_);nt.set(x+ux*Math.min(d,260),r.kind==='corner'?10:20,z+uz*Math.min(d,260));fov=port?58:36;k=5}
 else if(G.leg&&!G.leg.off){/* كن أسطورة: كاميرا قريبة ورا كتفه. بتلحق اتجاه ركضه بهدوء، وما بتلف لحالها وإنت واقف */
  mode='leg';const p=vw.all[G.leg.i],dx=b.x-p.x,dy=b.y-p.y,d=hyp(dx,dy)||1,own_=b.own&&b.own.i===p.i&&b.own.t===0,gd=hyp(PW-p.x,CY-p.y)||1,v=p.spd||0,mv=smooth(35,130,v);let ex=(PW-p.x)/gd,ez=(CY-p.y)/gd;const gk_=G.leg.gk;if(gk_&&own_){ex=1;ez*=.2}
  if(!own_){const w=smooth(50,240,d)*.85;ex=lerp(ex,dx/d,w);ez=lerp(ez,dy/d,w)}if(v>30&&p.fx*ex+p.fy*ez>-.35){ex+=p.vx/v*mv*.9;ez+=p.vy/v*mv*.9}
  if(LCAM!==1&&!gk_){/* الاتجاه من المرمى والكرة بس. ركضك ولفّاتك ما بتلف الكاميرا */const w=own_?0:smooth(60,240,d)*.8;ex=PW-p.x+260;ez=(CY-p.y)*.55;const n=hyp(ex,ez)||1;ex=lerp(ex/n,dx/d,w);ez=lerp(ez/n,dy/d,w)}
  const a=Math.atan2(ez,ex);let q=a-lang;q=Math.atan2(Math.sin(q),Math.cos(q));if(cmode!=='leg'){lang=a;LCV=0}else{const W_=LCAM!==1&&!gk_,z_=W_?.16:.1,e=Math.abs(q)<z_?0:q-Math.sign(q)*z_;LCV=lerp(LCV,clamp(e*(W_?1.2:1.9),W_?-.8:-1.5,W_?.8:1.5),Math.min(1,dt*3.2));lang+=LCV*dt}
  const sp=smooth(125,172,v);LSP=lerp(LSP,sp,Math.min(1,dt*2.4));const ux=Math.cos(lang),uz=Math.sin(lang),B=(port?170:114)+LSP*16,sh=port?0:15,st=RM.matches?0:Math.sin(p.run*2)*LSP;np.set(clamp(p.x-HX-ux*B+uz*sh,-HX-95,HX+95),(port?62:47)-LSP*5+(gk_?22:0),clamp(p.y-HY-uz*B-ux*sh,-HY-62,HY+62));nt.set(p.x-HX+ux*85+uz*sh*.5,15+st*.35,p.y-HY+uz*85-ux*sh*.5);fov=(port?60:44)+LSP*7;k=11;
  if(!gk_&&LCAM===0){const D=port?250:205,f=own_?0:Math.min(d,400)*.2,x=p.x-HX,z=p.y-HY,cx=clamp(x-ux*D,-HX-120,HX+95),cz=clamp(z-uz*D,-HY-66,HY+66);/* عند الحدود الكاميرا بتقرب، فبتطلع لفوق بدل ما تلزق باللاعب */const ls=D-Math.min(D,Math.hypot(x-cx,z-cz));np.set(cx,(port?132:96)+ls*.75,cz);const g=1-.95*ls/D;nt.set(x+(ux*58+dx/d*f)*g,6,z+(uz*58+dy/d*f)*g);fov=(port?56:42)+LSP*3;k=7}
  else if(!gk_&&LCAM===2){const f=own_?0:Math.min(d,460)*.42,x=clamp(p.x-HX+(own_?p.fx*40:0)+dx/d*f,-HX+170,HX-170);np.set(x,port?230:172,p.y-HY+dy/d*f*.6+(port?340:300));nt.set(x,0,p.y-HY+dy/d*f*.6-14);fov=port?54:38;k=5}}
 if(mode==='play'){if(port){const tx=clamp(bx,-HX+250,HX-280);np.set(tx-510,640,clamp(bz*.8,-HY+200,HY-200));nt.set(tx+52,0,clamp(bz*.8,-HY+200,HY-200));if(G.me){const x=clamp(bx,-HX+280,HX-250);np.x=x+510;nt.x=x-52}}else{const f=W/H>1.95?.86:1,o=b.own,tx=clamp(bx+(o?o.fx*60:clamp((b.vx||0)*.16,-90,90)),-HX+300,HX-300),tz=clamp(bz*.76,-HY+190,HY-250);if(CAMN===3){fov=wideCam(b,bx,bz,dt)*(W/H>1.95?.9:1);k=7}else{const cm=CAMS[CAMN];np.set(tx*.965,cm[0]*f,tz+cm[1]*f);nt.set(tx,0,tz-cm[2])}}
  if(G.state==='kickoff'&&G.first&&G.st>.9){mode='intro';np.set(-250,50,290);nt.set(50,46,-80)}}
 if(mode!==cmode){const soft=(cmode==='intro'&&mode==='play')||(cmode==='set'&&(mode==='play'||mode==='leg'));if(!soft)cut=true;cmode=mode}
 if(cut){cp.copy(np);ct.copy(nt);cut=false}else{const q=1-Math.exp(-dt*k);cp.lerp(np,q);ct.lerp(nt,q)}
 /* اتجاه الكاميرا = اتجاه "فوق" على العصا */
 if(mode==='leg'||mode==='set'){const x=ct.x-cp.x,z=ct.z-cp.z,d=Math.hypot(x,z)||1,m=hyp(dev.sx||0,dev.sy||0),a=Math.atan2(dev.sy||0,dev.sx||0),ch=Math.abs(Math.atan2(Math.sin(a-CF.a),Math.cos(a-CF.a)))>.3;/* طول ما العصا بنفس الاتجاه، لفّة الكاميرا ما بتحرف ركضك */if(mode==='set'||m<.2||ch||CF.m!==mode||!(CF.t>0)){CF.x=x/d;CF.z=z/d;CF.t=m<.2?0:1;CF.a=a}else{const w=Math.min(1,dt*.55);CF.x=lerp(CF.x,x/d,w);CF.z=lerp(CF.z,z/d,w);const n=Math.hypot(CF.x,CF.z)||1;CF.x/=n;CF.z/=n}CF.m=mode}else{CF.x=port?sgn(G.me):0;CF.z=port?0:-1}
 camr.position.copy(cp);if(G.shake>.3&&!RM.matches){camr.position.x+=(R()-.5)*G.shake*.5;camr.position.y+=(R()-.5)*G.shake*.5}camr.lookAt(ct);if(Math.abs(camr.fov-fov)>.01){camr.fov=fov;camr.updateProjectionMatrix()}
 if(turf)turf.visible=Q.lvl<2&&PRE[Q.pre].turf&&camr.position.y<170;const low=camr.position.y<130&&!G.demo,fx=ct.x,fz=ct.z,lx=clamp(fx,-HX+(low?300:380),HX-(low?300:380)),lz=clamp(fz-(low?0:40),-HY+280,HY-280);const e=low?330:G.demo?800:590;
 if(sun.castShadow)for(const l of[sun]){const h=l.shadow.camera;if(h.right!==e){h.left=-e;h.right=e;h.top=e*.92;h.bottom=-e*.92;h.updateProjectionMatrix()}const px=e*2/l.shadow.mapSize.x,py=e*1.84/l.shadow.mapSize.y,X=l.ax,Y=l.ay,qx=lx*X.x+lz*X.z,qy=lx*Y.x+lz*Y.z;pv.set(lx,0,lz).addScaledVector(X,Math.round(qx/px)*px-qx).addScaledVector(Y,Math.round(qy/py)*py-qy);l.target.position.copy(pv);l.position.copy(pv).add(l.dir)}camr.updateMatrixWorld()}
/* محاور كل كشاف، عشان الظل يتحرك بخطوات بكسل كاملة وما يرجف */
for(const l of[sun]){const z=l.dir.clone().normalize();l.ax=new V(0,1,0).cross(z).normalize();l.ay=z.clone().cross(l.ax)}
/* ---------- تأثير العشب: شفرات بتطير مع السبرنت والركلات والزحلقة، وآثار الزحلقة بتضل عالأرض ---------- */
const FXN=TOUCH?70:170,fxM=new THREE.InstancedMesh(new THREE.PlaneGeometry(.55,2.3),new THREE.MeshLambertMaterial({color:'#fff',side:THREE.DoubleSide}),FXN),fxP=[...Array(FXN)].map(()=>({l:0,x:0,y:0,z:0,a:0,b:0,c:0,r:0,s:1})),fxO=new THREE.Object3D();let fxI=0;fxM.frustumCulled=false;scene.add(fxM);{const c=new THREE.Color();for(let i=0;i<FXN;i++)fxM.setColorAt(i,c.set(['#5d8a34','#4c762b','#79a047','#8a7647'][i%9===8?3:i%3]))}
const MKN=36,mkT=tex(128,32,g=>{const d=g.createImageData(128,32);for(let y=0;y<32;y++)for(let x=0;x<128;x++){const e=Math.min(1,x/18,(127-x)/34)*Math.max(0,1-Math.abs(y-15.5)/15),o=(y*128+x)*4;d.data[o]=74;d.data[o+1]=66;d.data[o+2]=30;d.data[o+3]=255*e*(.35+R()*.65)}g.putImageData(d,0,0)}),mks=[...Array(MKN)].map(()=>{const m=flat(new THREE.PlaneGeometry(1,1),'#fff',.0);m.material.map=mkT;m.visible=false;m.position.y=1.9;return m});let mkI=0;
const spray=(x,z,n,vx,vz,up)=>{for(let i=0;i<n;i++){const q=fxP[fxI++%FXN];q.l=.45+R()*.4;q.x=x+(R()-.5)*7;q.z=z+(R()-.5)*7;q.y=2+R()*2;q.a=vx+(R()-.5)*50;q.c=vz+(R()-.5)*50;q.b=up*(.4+R()*.9);q.r=R()*6;q.s=.6+R()*.9}};
const mark=(x,z,a,l,w,o)=>{const m=mks[mkI++%MKN];m.visible=true;m.position.set(x,1.9,z);m.rotation.z=-a;m.scale.set(l,w,1);m.material.opacity=o;m.t0=G.time;m.g=G};
function grassFx(vw,dt){if(dt>0)vw.all.forEach((p,i)=>{const r=rigs[i];if(p.off||!r.root.visible)return;const x=p.x-HX,z=p.y-HY,st=Math.floor(p.run/3.14159);
  if(st!==r.st){r.st=st;if(p.spd>150&&R()<.35)spray(x,z,1,-p.vx*.12,-p.vy*.12,18)}
  const ks=p.ce==='slide'&&p.spd>28&&p.cq>.2;if(p.slide>0||ks){if(!ks||R()<.3)spray(x+p.fx*(ks?3:9),z+p.fy*(ks?3:9),ks?1:2,p.vx*(ks?.1:.35),p.vy*(ks?.1:.35),ks?26:55);if(!r.sl){r.sl=1;r.sx=x;r.sz=z}}else if(r.sl){r.sl=0;const dx=x-r.sx,dz=z-r.sz,l=hyp(dx,dz);if(l>12&&l<220)mark((x+r.sx)/2,(z+r.sz)/2,Math.atan2(dz,dx),l+14,9,.75)}
  if(p.kickT>.3&&!r.kk){r.kk=1;if(p.kickP>.7)spray(x+p.fx*8,z+p.fy*8,2,p.fx*34,p.fy*34,20);if(p.kickP>.8)mark(x+p.fx*8,z+p.fy*8,Math.atan2(p.fy,p.fx),11,5,.6)}else if(!(p.kickT>0))r.kk=0});
 for(let i=0;i<FXN;i++){const q=fxP[i];if(q.l>0){q.l-=dt;q.b-=170*dt;q.x+=q.a*dt;q.z+=q.c*dt;q.y=Math.max(1.6,q.y+q.b*dt);q.a*=.96;q.c*=.96;q.r+=dt*9}fxO.position.set(q.x,q.y,q.z);fxO.rotation.set(q.r,q.r*1.7,q.r*.6);fxO.scale.setScalar(q.l>0?q.s*Math.min(1,q.l*5):0);fxO.updateMatrix();fxM.setMatrixAt(i,fxO.matrix)}fxM.instanceMatrix.needsUpdate=true;
 for(const m of mks)if(m.visible&&m.g!==G)m.visible=false}
/* بطاقات الحكم ورايات المساعدين */
const cardM=add(new THREE.BoxGeometry(2.1,3,.12),new THREE.MeshLambertMaterial({color:'#ffd800',emissive:'#554400'}),0,-3.4,.6,rigs[22].B.wR);
const flagsM=[23,24].map(i=>{const g=new THREE.Group();rigs[i].B.wR.add(g);g.position.set(0,-2.6,0);add(new THREE.CylinderGeometry(.22,.22,15,6),lam('#dcdcdc'),0,-5,0,g);const f=add(new THREE.PlaneGeometry(7,6,6,2).translate(3.5,0,0),new THREE.MeshLambertMaterial({color:'#ffcf1a',side:THREE.DoubleSide}),0,-9.4,0,g);f.castShadow=true;return g});
function refGear(vw){const r=vw.all[22];cardM.visible=r.sig>0&&/yellow|red/.test(r.sk);if(cardM.visible){const y=r.sk==='yellow';cardM.material.color.set(y?'#ffd800':'#e0101c');cardM.material.emissive.set(y?'#554400':'#500008')}}
/* سهم التوجيه للكرات الثابتة: من الكرة لوين بدك، وبيطول وبيحمرّ مع القوة */
const arrM=(()=>{const g=new THREE.BufferGeometry(),P=[-1.1,0,0, 1.1,0,0, 1.1,0,.8, -1.1,0,.8, -2.9,0,.78, 2.9,0,.78, 0,0,1];g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex([0,2,1,0,3,2,4,6,5]);const m=add(g,new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.85,depthWrite:false,side:THREE.DoubleSide,fog:false,toneMapped:false}));m.visible=false;m.renderOrder=3;return m})();
function aimArrow(){const r=G.rs,p=r&&r.p,on=G.state==='set'&&!G.kick&&!G.auto&&p&&p===G.ctrl&&isCtrl(p);arrM.visible=!!on;if(!on)return;const b=G.ball,D=hyp(goalX(p.t)-r.x,CY-r.y),m=hyp(inp.x,inp.y),sh=r.kind==='pen'||r.kind==='free'&&D<700&&G.chK!=='lob'&&G.chK!=='pass'&&G.chK!=='thru';let dx=p.fx,dy=p.fy;
 if(sh){const a=Math.abs(inp.y)>.2?clamp(inp.y*1.2,-1,1)*.88:r.kind==='pen'?0:b.y<CY?.7:-.7;dx=goalX(p.t)-b.x;dy=CY+a*(GH-8)-b.y}else if(m>.25){dx=inp.x;dy=inp.y}
 const u=G.charge||0;arrM.position.set(b.x-HX,2.6,b.y-HY);arrM.rotation.y=Math.atan2(dx,dy);arrM.scale.set(1.7,1,95+110*u);arrM.material.color.set(u>.82?'#ff4a3c':u>0?'#f8cf1d':'#ffffff')}
const RM=matchMedia('(prefers-reduced-motion:reduce)'),bq=new THREE.Quaternion(),ax=new V(),lb=new V(),pv=new V(),bar=$('#pw'),barI=$('#pwi'),cnE=$('#cn'),tEl=$('#touch');
function render(dt){
 if(!G)return;celView(dt);const rep=G.state==='replay',vw=rep?replayAt(G.rf):between(),b=vw.ball,rdt=rep?dt*.6:G.paused||G.hold?0:dt*CV.k;
 vw.all.forEach((p,i)=>{p.hold=rep?p.hold:p.gk&&!!b.own&&!!b.hd&&b.own===G.act[i];p.wind=!rep&&!G.auto&&G.act[i]===G.ctrl&&G.charge>0&&G.chK!=='pass'&&G.chK!=='thru';const r=rigs[i],near_=cmode==='leg'&&G.act[i]!==G.leg&&LCAM!==2&&hyp(p.x-HX-camr.position.x,p.y-HY-camr.position.z)<46,vis=!p.off&&!near_&&rigView(r,p.x-HX,p.y-HY);if(p.off||near_)r.root.visible=false;blobs[i].visible=vis;/* اللي برا الشاشة ما بننحسب حركته، بس ظله القريب بضل */if(vis){pose(r,p,rdt||.0001,b);blobs[i].position.set(p.x-HX,2,p.y-HY)}else r.ry=undefined;/* الكرة بإيد الحارس بتنرسم بين كفوفه بالزبط */if(vis&&p.hold&&r.hb>0){b.x=r.hpos.x+HX;b.y=r.hpos.z+HY;b.z=r.hpos.y-BALLV}});grassFx(vw,rdt);refGear(vw);
 
 pv.set(b.x-HX,b.z+BALLV,b.y-HY);ax.set(pv.z-lb.z,0,-(pv.x-lb.x));const ds=ax.length();if(ds>.01&&ds<60){bq.setFromAxisAngle(ax.normalize(),ds/BALLV);ballM.quaternion.premultiply(bq)}lb.copy(pv);ballM.position.copy(pv);bblob.visible=NIGHT||b.z>6;bblob.position.set(pv.x,2.1,pv.z);
 const ui0=!G.auto&&!rep&&!(G.ctrl&&G.ctrl.off)&&G.state!=='goal'&&G.state!=='end',c0=G.ctrl,c=c0&&!rep?vw.all[c0.t*11+c0.i]:c0;tEl.style.visibility=rep||G.state==='goal'?'hidden':'';ring.visible=cone.visible=ui0&&!!c;pring.visible=false;{const o=G.vs&&!G.net&&!rep&&G.state!=='goal'&&G.U[1-G.me].ctrl;ring2.visible=!!o;if(o){const q=vw.all[o.t*11+o.i];ring2.position.set(q.x-HX,2.4,q.y-HY)}}if(ui0&&c){ring.position.set(c.x-HX,2.4,c.y-HY);cone.position.set(c.x-HX,47+Math.sin(G.time*5)*1.4,c.y-HY);cone.rotation.y=G.time*2;{const near_=cmode==='set'||cmode==='leg';cone.visible=!near_;ring.scale.setScalar(near_?.62:1);ring.material.opacity=near_?.6:.95}
  if((b.own===c0&&G.state==='play'||G.state==='set'&&G.rs.p===c0&&G.rs.kind!=='pen')){const m=hyp(inp.x,inp.y),q=passTarget(c0,m>.2?inp.x:c.fx,m>.2?inp.y:c.fy,G.chK==='lob'?'lob':G.chK==='thru'?'thru':'ground',G.chK==='pass'||G.chK==='thru'?clamp((G.charge-.24)/.7,0,1):G.charge);if(q){pring.visible=true;pring.position.set(q.x-HX,2.4,q.y-HY)}}}
 crowdU.t.value=G.time-CV.lag;crowdU.e.value=lerp(crowdU.e.value,G.state==='goal'?1:clamp(G.excite,0,1)*.5,.08);
 aimArrow();for(const n of nets)n.m.visible=!(n.s<0&&cmode==='leg'&&G.leg&&G.leg.gk);netsView(b,rdt);
 camera(Math.max(dt,.0001),vw);bladeView();fxView();if(rainMesh.visible){rainU.value=(rainU.value+dt)%60;rainO.value.copy(camr.position).lerp(ct,.35)}draw();
 const nk=ui0&&c?c.num+c.name+(G.leg?G.lr.r.toFixed(1):''):'';if(nk!==cnE.k){cnE.k=nk;cnE.style.display=nk?'':'none';if(nk)cnE.innerHTML='<b>'+c.num+'</b>'+c.name+(G.leg?' <b dir="ltr">'+G.lr.r.toFixed(1)+'</b>':'');cnE.className=G.leg?TOUCH?'t':'':'tag'}
 if(nk&&!G.leg){/* الاسم فوق اللاعب نفسه */pv.set(c.x-HX,54,c.y-HY).project(camr);cnE.style.transform=`translate(${(pv.x*.5+.5)*W}px,${(.5-pv.y*.5)*H}px) translate(-50%,-100%)`}else cnE.style.transform=''
 const show=ui0&&c&&(G.charge>0||G.stam<.98);bar.style.display=show?'':'none';if(show){pv.set(c.x-HX,G.leg?56:51,c.y-HY).project(camr);bar.style.transform=`translate(${(pv.x*.5+.5)*W-27}px,${(.5-pv.y*.5)*H-8}px)`;const q=G.charge>0?G.charge:G.stam;barI.style.width=q*100+'%';barI.style.background=G.charge>0?(q>.82?'#e8352c':'#f8cf1d'):(q<.25?'#e8352c':'#fff');bar.style.height=G.charge>0?'8px':'4px'}
 mini();legView(vw)}
/* الجودة بتنزل بالتدريج وبدون ما نعيد تجميع الـ shaders بنص اللعب (كانت تعمل تجميدة) */
function setQ_(l){const o=Q.lvl;Q.lvl=l;gl.shadowMap.autoUpdate=l<2;gl.shadowMap.needsUpdate=true;if((l===3)!==(o===3))crowdMesh.thin(l===3?.5:1);Q.t0=performance.now()+1200;Q.n=Q.sum=0;size()}
/* بنقيس معدل كل 60 فريم. إذا بطيء بننزل درجة، وإذا نزلنا درجتين وما فرق فالجهاز محدود على 30 فريم (توفير بطارية) وبنرجّع الوضوح. وإذا ارتاح الجهاز بنرجع نطلع */
function quality(d){if(Q.lock||G.paused||document.hidden)return;if(gl.shadowMap.autoUpdate===false&&(Q.fr=(Q.fr||0)+1)%2===0)gl.shadowMap.needsUpdate=true;if(d>.09||performance.now()<Q.t0)return;
 Q.sum+=d;if(++Q.n<60)return;const a=Q.sum/Q.n;Q.sum=Q.n=0;
 if(a>.0195){Q.good=0;if(Q.up){Q.up=0;Q.wait=Math.min(300,Q.wait*3)}if(Q.cap&&a<Q.cap*1.25)return;
  if(Q.bad&&a<Q.ref*.88)Q.bad=0;if(!Q.bad){Q.ref=a;Q.from=Q.lvl}
  if(Q.bad>=2){Q.bad=0;Q.cap=a;setQ_(Q.from);return}
  if(Q.lvl<3){Q.bad++;setQ_(Q.lvl+1)}else if(Q.bad){Q.bad=0;Q.cap=a;setQ_(Q.from)}return}
 Q.bad=0;Q.cap=0;if(a>.0185||!Q.lvl){Q.good=0;return}Q.good+=a*60;if(Q.good>Q.wait){Q.good=0;Q.up=1;setQ_(Q.lvl-1)}}

/* تحضير كل شي قبل القائمة: بنرسم المشهد كامل مرة وحدة، عشان ما يتحمّل إشي بنص المباراة */
function warm(){const off=[];scene.traverse(o=>{if(o.frustumCulled&&(o.isMesh||o.isSprite)){o.frustumCulled=false;off.push(o)}});const t=turf&&turf.visible;if(turf)turf.visible=true;for(const m of blades3)m.visible=true;pring.visible=true;draw();if(turf)turf.visible=t;for(const m of blades3)m.visible=false;off.forEach(o=>o.frustumCulled=true)}
