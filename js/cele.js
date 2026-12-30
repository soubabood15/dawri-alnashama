'use strict';
/* ============ الاحتفال بالهدف: مين بيحتفل، وين، وشو الحركة ============
   هالملف بيشتغل عند اللاعب وعند السيرفر بنفس الشكل، فالاثنين بيشوفوا نفس الاحتفال بنفس اللحظة.
   ct = ثواني حقيقية من الهدف، cq = ثواني الحركة نفسها (بتبطّئ بالتصوير البطيء) */
const CRUN=1.5,CLOCK=1.2,CWIPE=.3,CSLOTS=['pass','shoot','thru','lob','skill'];
/* seg: [مقطع، مدة، معكوس]. v = سرعة الدخول. slow = وين بيبطّئ التصوير. lv = المستوى اللي بيفتحه */
const CELS={
 slide:{n:'انزلاق عالركب',lv:1,v:172,seg:[['slide',2.6]],slow:[.35,.9]},
 arms:{n:'فرد الذراعين',lv:1,v:155,seg:[['wings',1.6],['open',1.1]],slow:[1.75,2.3]},
 pump:{n:'قبضة الفوز',lv:1,v:22,seg:[['pump',1.22],['pump',1.22,1]],slow:[.55,1]},
 jump:{n:'قفزة وقبضة بالهوا',lv:1,v:66,seg:[['jump',.78],['pump',1.22],['open',.6]],slow:[.3,.62]},
 cam:{n:'ركضة للكاميرا',lv:1,v:150,seg:[['runcam',.85],['cheer',1.77]],slow:[1.1,1.55]},
 sujud:{n:'سجدة شكر',lv:1,v:30,seg:[['sujud',3.1]],slow:[0,0]},
 spin:{n:'لفّة بالهوا',lv:2,v:20,seg:[['spin',.95],['open',1.3]],slow:[.28,.62]},
 hype:{n:'رقصة الحماس',lv:3,v:40,seg:[['excite',1.99],['pump',1.2,1]],slow:[0,0]},
 wheel:{n:'عجلة',lv:4,v:60,seg:[['wheel',1.75],['pump',1.2]],slow:[.55,.95]},
 flip:{n:'شقلبة لورا',lv:6,v:10,seg:[['flip',1.05],['cheer',1.75]],slow:[.38,.75]},
 /* حركات الزملاء والخصم */
 m0:{seg:[['cheer',1.77],['cheer',1.77,1]]},m1:{seg:[['pump',1.3],['cheer',1.8,1]]},m2:{seg:[['cheer',1.9,1],['pump',1.25,1]]},s0:{seg:[['sad0',9]]},s1:{seg:[['sad1',9]]},s2:{seg:[['sad2',9]]}};
const CELIDS=Object.keys(CELS).filter(k=>CELS[k].n),CELDEF=['slide','arms','pump','jump','cam'];
for(const k in CELS)CELS[k].T=CELS[k].seg.reduce((s,q)=>s+q[1],0);
/* اختيارات اللاعب لخمس أزرار. أي اسم غريب بيرجع للأصلي */
const celSlots=(a,lv=99)=>CELDEF.map((d,i)=>Array.isArray(a)&&CELIDS.includes(a[i])&&CELS[a[i]].lv<=lv?a[i]:d);
/* المقطع الحالي: [رقمه، وقت داخله] */
function celSeg(id,t){const s=CELS[id].seg;if(!CELS[id].n)t%=CELS[id].T;let i=0;while(i<s.length-1&&t>=s[i][1])t-=s[i++][1];return[i,Math.min(t,s[i][1])]}
const celTab=(a,f)=>{f=clamp(f,0,a.length-1.001);const i=f|0;return lerp(a[i],a[i+1],f-i)};
/* سرعة الجسم بهاللحظة: قدّام، جنب، واللفّة، وسرعة تغيّر الاتجاه */
function celVel(id,t){const[i,u]=celSeg(id,t),[c,L,mir]=CELS[id].seg[i],M=CELM[c],s=mir?-1:1;
 if(M){const n=M.z.length-1,f=u/L*n,k=n/L;return[(celTab(M.z,f+.5)-celTab(M.z,f-.5))*k,(celTab(M.x,f+.5)-celTab(M.x,f-.5))*k*s,M.y?celTab(M.y,f)*6.28319/Math.abs(M.y[n])*s:0,0]}
 if(c==='slide')return[176*(1-sstep(.05,1.25,u)),0,0,0];
 if(c==='wings')return[155*(1-sstep(.95,1.6,u)),0,0,1.15*Math.sin(u*3.7)*(1-sstep(1.1,1.6,u))];
 if(c==='runcam')return[150*(1-sstep(.4,.85,u)),0,0,0];return[0,0,0,0]}
for(const k of CELIDS){let d=0;for(let t=0;t<CELS[k].T;t+=.02)d+=celVel(k,t)[0]*.02;CELS[k].D=d}
const celSlow=(id,q)=>{const[a,b]=CELS[id].slow;return b?1-.6*sstep(a,a+.1,q)*(1-sstep(b-.08,b,q)):1};
function startCel(t){let p=G.sc;const b=G.ball;if(!p||p.off||p.gk&&act(t).length>3&&Math.abs(p.x-b.x)>700){let bd=1e9;for(const q of act(t))if(!q.gk){const d=hyp(q.x-b.x,q.y-b.y);if(d<bd){bd=d;p=q}}}
 G.cp=p;G.ct=G.cq=G.cw=G.skp=0;G.cel='';G.cs=G.cs||[CELDEF,CELDEF];
 /* وين يركض: مساحة فاضية، قريب من الزاوية، ومع اتجاهه */
 const gx=goalX(t),X0=75,Y0=62,ca=Math.atan2((p.y<CY?Y0:PH-Y0)-p.y,gx-sgn(t)*95-p.x),va=hyp(p.vx,p.vy)>30?Math.atan2(p.vy,p.vx):ca;let bs=-1e9;
 for(let i=0;i<24;i++){const a=i*.2618,c=Math.cos(a),s=Math.sin(a),rx=c>0?(PW-X0-p.x)/c:c<0?(X0-p.x)/c:1e9,ry=s>.001?(PH-Y0-p.y)/s:s<-.001?(Y0-p.y)/s:1e9,room=clamp(Math.min(rx,ry),0,460);let v=room/460*2.4+.9*Math.cos(a-ca)+.7*Math.cos(a-va);for(const q of act(1-t)){const u=(q.x-p.x)*c+(q.y-p.y)*s;if(u>0&&u<room&&Math.abs((q.x-p.x)*s-(q.y-p.y)*c)<26)v-=.3}if(v>bs){bs=v;G.cx=p.x+c*room;G.cy=p.y+s*room}}
 const L=act(t).filter(q=>q!==p&&!q.gk).sort((a,c)=>hyp(a.x-p.x,a.y-p.y)-hyp(c.x-p.x,c.y-p.y));for(const q of G.all){q.cr=9;q.ce='';q.cq=0;q.spin=0;q.trip=0}L.slice(0,5).forEach((q,i)=>q.cr=i);p.cr=-1}
const CANG=[2.55,-2.55,3.14,2.1,-2.1];
function stepCel(dt){const p=G.cp,b=G.ball,t=G.scT;G.ct+=dt;const C=CELS[G.cel],go=G.ct>=CRUN&&C,k=go?celSlow(G.cel,G.cq):1,d=dt*k,hu=isUser(p);
 /* اختيار الاحتفال، والتخطي: لاعبين اثنين لازم يوافقوا الاثنين */
 eachSide(()=>{if(G.auto)return;if(hu&&G.ut===p.t&&G.ct<CLOCK)CSLOTS.forEach((n,i)=>{if(inp[n+'Hit'])G.cel=G.cs[p.t][i]});if(inp.swHit&&G.ct>.4)G.skp|=1<<G.ut;clrI(inp)});
 if(!G.cel&&G.ct>=CLOCK)G.cel=p.celp&&CELS[p.celp]?p.celp:hu?G.cs[p.t][rnd()*5|0]:CELIDS[rnd()*CELIDS.length|0];
 if(G.skp>=(G.vs?3:1)&&!G.cw)G.cw=CWIPE;
 if(go){G.cq+=d;if(!G.cw&&C.T-G.cq<CWIPE)G.cw=CWIPE}
 netBall(b,d);const left=C?Math.max(0,C.D-(go?G.cd||0:0)):40;
 for(const q of G.all){if(q.off)continue;q.stun=q.slide=0;q.fall-=d;q.jump-=d;q.bump-=d;q.tak-=d;
  if(q.dive>0){q.dive-=d;q.dT+=d;q.vy*=.94;if(q.dive<=0)q.fallk=1.2}
  else if(q.fallk>0&&q!==p){q.fallk-=d;steer(q,0,0,d)}
  else if(q===p){q.fall=0;
   if(!go){const x=G.cx-q.x,y=G.cy-q.y,n=hyp(x,y)||1,v=C?lerp(166,C.v,sstep(CRUN-.38,CRUN-.05,G.ct)):166;steer(q,x/n*v*Math.min(1,n/40),y/n*v*Math.min(1,n/40),d);face(q,x,y,d,7);G.ch=Math.atan2(q.fy,q.fx);G.cd=0}
   else{q.ce=G.cel;q.cq=G.cq;const[vz,vx,yaw,w]=celVel(G.cel,G.cq),m=1-Math.exp(-d*(G.cq<.3?14:60));G.ch+=w*d;const c=Math.cos(G.ch),s=Math.sin(G.ch);let gx=c*vz+s*vx,gy=s*vz-c*vx;if(q.x+gx*.2<60||q.x+gx*.2>PW-60)gx=0;if(q.y+gy*.2<48||q.y+gy*.2>PH-48)gy=0;q.vx+=(gx-q.vx)*m;q.vy+=(gy-q.vy)*m;q.fx=c;q.fy=s;q.spin=yaw;G.cd+=vz*d}}
  else if(q.t===t&&!q.gk&&q.cr<9){/* أقرب خمسة بيلحقوه وبيوقفوا وراه بنص دائرة، كل واحد بمكانه */
   if(!q.ce){const a=G.ch+CANG[q.cr],r=q.cr>2?84:58,h=go?left:30,tx=clamp(p.x+Math.cos(G.ch)*h+Math.cos(a)*r,20,PW-20),ty=clamp(p.y+Math.sin(G.ch)*h+Math.sin(a)*r,14,PH-14),D=hyp(tx-q.x,ty-q.y),X=q.x-p.x,Y=q.y-p.y,dd=hyp(X,Y)||1,av=dd<64?120:0;
    if(G.ct>.2+q.cr*.1){const n=D||1,v=166*Math.min(1,D/34);steer(q,(tx-q.x)/n*v+X/dd*av,(ty-q.y)/n*v+Y/dd*av,d)}else steer(q,0,0,d);if(go&&G.cq>.35&&(D<16||D<120&&G.cq>1.6)){q.ce='m'+q.cr%3;q.cq=q.cr*.37}}
   else{q.cq+=d;const X=q.x-p.x,Y=q.y-p.y,n=hyp(X,Y)||1,v=n<50?90:0;steer(q,X/n*v,Y/n*v,d);face(q,-X,-Y,d,5)}}
  else if(q.t===t){if(G.ct>.5+q.i*.06){if(!q.ce&&hyp(q.vx,q.vy)<30){q.ce='m'+q.i%3;q.cq=q.i*.3}}if(q.ce)q.cq+=d;steer(q,0,0,d);face(q,p.x-q.x,p.y-q.y,d,4)}
  else{/* الخصم: بيوقف محبط وبيبعد عن طريقهم */const X=q.x-p.x-Math.cos(G.ch||0)*50,Y=q.y-p.y-Math.sin(G.ch||0)*50,n=hyp(X,Y)||1,v=n<125?110:G.ct>1.1&&q.i%3?20:0;if(n<125)steer(q,X/n*v,Y/n*v,d);else steer(q,-sgn(t)*-v,0,d);if(q.fall<=0&&G.ct>.45+q.i*.05&&!q.gk){if(!q.ce)q.ce='s'+(q.i%3);q.cq+=d}}
  q.x+=q.vx*d;q.y+=q.vy*d;anim(q,d)}
 bodies(d);if(G.cw>0){G.cw-=dt;if(G.cw<=0){if(G.net)G.cw=.001;else endCel()}}}
function endCel(){for(const q of G.all){q.ce='';q.cq=0;q.spin=0}G.cw=0;S.crowd(.16);if(G.auto||G.srv||REC.length<60)kickoff(1-G.scT);else{G.state='replay';G.rf=Math.max(0,REC.length-200);G.rcut=REC.length-112;G.rside=rnd()<.5?-1:1;$('#rep').classList.remove('hide');clearHits()}}
