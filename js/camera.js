'use strict';
/* علامات */
const flat=(g,c,o=1)=>{const m=add(g,new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,fog:false,toneMapped:false}),0,.7,0);m.rotation.x=-Math.PI/2;return m};
const ring=flat(new THREE.RingGeometry(11,14,32),'#f8cf1d',.95),pring=flat(new THREE.RingGeometry(11.5,13.4,28),'#ffffff',.75),cone=add(new THREE.ConeGeometry(4.6,8,4),new THREE.MeshBasicMaterial({color:'#f8cf1d',fog:false,toneMapped:false}));cone.rotation.x=Math.PI;
/* ظل التلامس تحت القدم: ناعم ودايماً موجود، بيثبّت اللاعب عالأرض */
const softT=tex(64,64,g=>{const r=g.createRadialGradient(32,32,1,32,32,32);r.addColorStop(0,'rgba(0,0,0,1)');r.addColorStop(.45,'rgba(0,0,0,.5)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,64,64)});
const blobs=rigs.map(()=>{const m=flat(new THREE.PlaneGeometry(17,17),'#000',.5);m.material.map=softT;return m}),bblob=flat(new THREE.CircleGeometry(3.4,14),'#000',.38);
/* الإعادة */
const REC=[],snap=()=>({b:[G.ball.x,G.ball.y,G.ball.z],s:G.ball.shot,p:G.all.map(p=>({t:p.t,gk:p.gk,x:p.x,y:p.y,fx:p.fx,fy:p.fy,run:p.run,spd:p.spd,vx:p.vx,vy:p.vy,kickP:p.kickP,slide:p.slide,dive:p.dive,dvy:p.dvy,stun:p.stun,kickT:p.kickT,hold:p.gk&&G.ball.own===p}))});
function record(){REC.push(snap());if(REC.length>215)REC.shift()}
function replayAt(f){const i=clamp(Math.floor(f),0,REC.length-2),u=clamp(f-i,0,1),a=REC[i],b=REC[i+1];return{ball:{x:lerp(a.b[0],b.b[0],u),y:lerp(a.b[1],b.b[1],u),z:lerp(a.b[2],b.b[2],u),shot:a.s},all:a.p.map((p,j)=>({...p,x:lerp(p.x,b.p[j].x,u),y:lerp(p.y,b.p[j].y,u),run:lerp(p.run,b.p[j].run,u)}))}}
/* نعومة الحركة: المحاكاة 60 خطوة بالثانية والشاشة إلها إيقاعها، فبنرسم موقع بين آخر خطوتين */
const VW={ball:{},all:[]},PREV=[];let alpha=1;
function savePrev(){G.all.forEach((p,i)=>{const o=PREV[i]||(PREV[i]={});o.x=p.x;o.y=p.y;o.run=p.run;o.p=p});const o=PREV.b||(PREV.b={});o.x=G.ball.x;o.y=G.ball.y;o.z=G.ball.z;o.g=G}
function between(){const near=(o,p)=>Math.abs(o.x-p.x)+Math.abs(o.y-p.y)<30,B=PREV.b,b=G.ball,ok=B&&B.g===G;Object.assign(VW.ball,b);if(ok&&near(B,b)){VW.ball.x=lerp(B.x,b.x,alpha);VW.ball.y=lerp(B.y,b.y,alpha);VW.ball.z=lerp(B.z,b.z,alpha)}
 G.all.forEach((p,i)=>{const o=PREV[i],w=Object.assign(VW.all[i]||(VW.all[i]={}),p);if(ok&&o.p===p&&near(o,p)){w.x=lerp(o.x,p.x,alpha);w.y=lerp(o.y,p.y,alpha);w.run=lerp(o.run,p.run,alpha)}});return VW}
/* الكاميرا */
const cp=new V(0,300,600),ct=new V(),np=new V(),nt=new V();let cut=true,cmode='';
function camera(dt,vw){const b=vw.ball,bx=b.x-HX,bz=b.y-HY;let mode='play',fov=port?58:36,k=3.6;
 if(G.demo){mode='demo';const a=G.time*.055+.6;fov=port?62:44;np.set(Math.cos(a)*700,165+30*Math.sin(a*2),Math.sin(a)*500);nt.set(bx*.25,30,bz*.25-20)}
 else if(G.state==='replay'){const s=goalX(G.scT)?1:-1,sd=G.rside;mode='rep'+(G.rf>G.rcut?2:1);fov=port?56:40;if(mode==='rep1'){np.set(clamp(bx-s*150,-HX+30,HX-30),44,clamp(bz+sd*150,-HY,HY));nt.set(bx+s*40,16,bz);k=5}else{np.set(s*(HX+84),72,sd*96);nt.set(lerp(s*(HX-60),bx,.75),14,bz*.8);k=6}}
 else if(G.state==='goal'){const c=G.sc||G.pl[G.scT][ST];mode='cel';fov=port?52:34;const s=Math.sign(c.y-HY)||1;if(G.st>2){mode='play'}else{const u=goalX(G.scT)?1:-1;const ex=u*(HX+34)-(c.x-HX),ez=s*(HY+42)-(c.y-HY),eD=Math.hypot(ex,ez)||1,eK=Math.min(1,125/eD);np.set(c.x-HX+ex*eK,29,c.y-HY+ez*eK);nt.set(c.x-HX,24,c.y-HY);fov=port?50:38;k=5}}
 if(mode==='play'){if(port){const tx=clamp(bx,-HX+170,HX-190);np.set(tx-335,420,clamp(bz*.8,-HY+130,HY-130));nt.set(tx+34,0,clamp(bz*.8,-HY+130,HY-130))}else{const f=W/H>1.95?.84:1,o=b.own,tx=clamp(bx+(o?o.fx*45:clamp((b.vx||0)*.12,-60,60)),-HX+190,HX-190),tz=clamp(bz*.72,-HY+110,HY-190);np.set(tx*.96,232*f,tz+452*f);nt.set(tx,0,tz-42)}
  if(G.state==='kickoff'&&G.first&&G.st>.9){mode='intro';np.set(-210,46,250);nt.set(40,42,-60)}}
 if(mode!==cmode){const soft=(cmode==='intro'&&mode==='play');if(!soft)cut=true;cmode=mode}
 if(cut){cp.copy(np);ct.copy(nt);cut=false}else{const q=1-Math.exp(-dt*k);cp.lerp(np,q);ct.lerp(nt,q)}
 camr.position.copy(cp);if(G.shake>.3&&!RM.matches){camr.position.x+=(R()-.5)*G.shake*.5;camr.position.y+=(R()-.5)*G.shake*.5}camr.lookAt(ct);if(Math.abs(camr.fov-fov)>.01){camr.fov=fov;camr.updateProjectionMatrix()}
 if(turf)turf.visible=Q.lvl<1&&camr.position.y<150;const lx=clamp(ct.x,-HX+300,HX-300),lz=clamp(ct.z,-HY+260,HY-260);const sc=sun.shadow.camera,e=camr.position.y<110&&!G.demo?300:470;if(sc.right!==e){sc.left=-e;sc.right=e;sc.top=e*.92;sc.bottom=-e*.92;sc.updateProjectionMatrix()}
 const px=e*2/sun.shadow.mapSize.x,py=e*1.84/sun.shadow.mapSize.y,qx=lx*SX.x+lz*SX.z,qy=lx*SY.x+lz*SY.z,rx=Math.round(qx/px)*px-qx,ry=Math.round(qy/py)*py-qy;pv.set(lx,0,lz).addScaledVector(SX,rx).addScaledVector(SY,ry);sun.target.position.copy(pv);sun.position.set(pv.x-330,pv.y+520,pv.z+300)}
const SZ=new V(-330,520,300).normalize(),SX=new V(0,1,0).cross(SZ).normalize(),SY=SZ.clone().cross(SX);
const RM=matchMedia('(prefers-reduced-motion:reduce)'),bq=new THREE.Quaternion(),ax=new V(),lb=new V(),pv=new V(),bar=$('#pw'),barI=$('#pwi'),cnE=$('#cn'),tEl=$('#touch');
function render(dt){
 if(!G)return;const rep=G.state==='replay',vw=rep?replayAt(G.rf):between(),b=vw.ball,rdt=rep?dt*.6:G.paused||G.hold?0:dt;
 vw.all.forEach((p,i)=>{p.hold=rep?p.hold:p.gk&&b.own===p;p.wind=!rep&&!G.auto&&G.all[i]===G.ctrl&&G.charge>0;const cel=!rep&&G.state==='goal'&&p.t===G.scT&&!p.gk?(G.all[i]===G.sc?2:1):0;pose(rigs[i],p,rdt||.0001,cel,b);blobs[i].position.set(p.x-HX,2,p.y-HY)});clothT.value=G.time;
 
 pv.set(b.x-HX,b.z+3.1,b.y-HY);ax.set(pv.z-lb.z,0,-(pv.x-lb.x));const ds=ax.length();if(ds>.01&&ds<60){bq.setFromAxisAngle(ax.normalize(),ds/3.1);ballM.quaternion.premultiply(bq)}lb.copy(pv);ballM.position.copy(pv);bblob.visible=!gl.shadowMap.enabled||b.z>6;bblob.position.set(pv.x,2.1,pv.z);
 trP.unshift(pv.clone());if(trP.length>10)trP.pop();trail.forEach((m,i)=>{m.visible=!!b.shot&&!!trP[i+1]&&trP[i+1].distanceTo(pv)<140;if(m.visible)m.position.copy(trP[i+1])});
 const ui0=!G.auto&&!rep&&G.state!=='goal'&&G.state!=='end',c0=G.ctrl,c=c0&&!rep?vw.all[c0.t*11+c0.i]:c0;tEl.style.visibility=rep||G.state==='goal'?'hidden':'';ring.visible=cone.visible=ui0&&!!c;pring.visible=false;if(ui0&&c){ring.position.set(c.x-HX,2.4,c.y-HY);cone.position.set(c.x-HX,45+Math.sin(G.time*5)*1.4,c.y-HY);cone.rotation.y=G.time*2;
  if(b.own===c0&&G.state==='play'){const m=hyp(inp.x,inp.y),q=passTarget(c0,m>.2?inp.x:c.fx,m>.2?inp.y:c.fy);if(q){pring.visible=true;pring.position.set(q.x-HX,2.4,q.y-HY)}}}
 crowdU.t.value=G.time;crowdU.e.value=lerp(crowdU.e.value,G.state==='goal'?1:clamp(G.excite,0,1)*.5,.08);
 nets.forEach((n,i)=>{const on=(i?b.x>PW+2:b.x<-2)&&Math.abs(b.y-HY)<GH&&b.z<BAR;if(on){n.k=Math.min(1,n.k+.2);n.y=b.z-BAR/2;n.z=b.y-HY}else n.k*=.94;if(n.k>.01||n.d){const A=n.m.geometry.attributes.position,B=n.base;for(let j=0;j<A.count;j++){const y=B[j*3+1]-n.y,z=B[j*3+2]-n.z;A.array[j*3]=B[j*3]+n.k*15*Math.exp(-(y*y+z*z)/420)}A.needsUpdate=true;n.d=n.k>.01}});
 camera(Math.max(dt,.0001),vw);gl.render(scene,camr);
 const nk=ui0&&c?c.num+c.name:'';if(nk!==cnE.k){cnE.k=nk;cnE.style.display=nk?'':'none';if(nk)cnE.innerHTML='<b>'+c.num+'</b>'+c.name;cnE.className=TOUCH?'t':''}
 const show=ui0&&c&&(G.charge>0||G.stam<.98);bar.style.display=show?'':'none';if(show){pv.set(c.x-HX,56,c.y-HY).project(camr);bar.style.transform=`translate(${(pv.x*.5+.5)*W-27}px,${(.5-pv.y*.5)*H-8}px)`;const q=G.charge>0?G.charge:G.stam;barI.style.width=q*100+'%';barI.style.background=G.charge>0?(q>.82?'#e8352c':'#f8cf1d'):(q<.25?'#e8352c':'#fff');bar.style.height=G.charge>0?'8px':'4px'}
 mini()}
/* الجودة بتنزل بالتدريج وبدون ما نعيد تجميع الـ shaders بنص اللعب (كانت تعمل تجميدة) */
function quality(d){if(Q.lock||G.paused||document.hidden)return;if(gl.shadowMap.autoUpdate===false&&(Q.fr=(Q.fr||0)+1)%2===0)gl.shadowMap.needsUpdate=true;if(d>.09||performance.now()<Q.t0)return;Q.slow=clamp(Q.slow+(d>.0225?1:-.7),0,70);if(Q.slow>=70&&Q.lvl<3){Q.lvl++;Q.slow=0;Q.t0=performance.now()+1500;Q.cap=Math.min(Q.cap,[0,1.25,1,.8][Q.lvl]);if(Q.lvl===2)gl.shadowMap.autoUpdate=false;if(Q.lvl===3)crowdMesh.thin(.5);size()}}

/* تحضير كل شي قبل القائمة: بنرسم المشهد كامل مرة وحدة، عشان ما يتحمّل إشي بنص المباراة */
function warm(){const off=[];scene.traverse(o=>{if(o.frustumCulled&&(o.isMesh||o.isSprite)){o.frustumCulled=false;off.push(o)}});const t=turf&&turf.visible;if(turf)turf.visible=true;trail.forEach(m=>m.visible=true);pring.visible=true;gl.render(scene,camr);if(turf)turf.visible=t;off.forEach(o=>o.frustumCulled=true)}
