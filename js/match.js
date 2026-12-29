'use strict';
/* ============ المحاكاة ============ */
const UNITS_PER_METER=12.4;
const PW=Math.round(110*UNITS_PER_METER),PH=840,CY=PH/2,HX=PW/2,HY=PH/2,GH=66,BAR=46,GRAV=430,DT=1/60;
const FORM=[[.035,.5],[.2,.86],[.16,.63],[.16,.37],[.2,.14],[.31,.5],[.41,.7],[.41,.3],[.56,.86],[.56,.14],[.6,.5]],NUM=[1,2,4,5,3,6,8,10,7,11,9],ST=10,MATE=7;
let G=null;
const inp={x:0,y:0,run:false,passHit:false,shootHeld:false,shootRel:false,shootHit:false};
const sgn=t=>t===0?1:-1, goalX=t=>t===0?PW:0;      /* الفريق 0 بهاجم باتجاه x الموجب */
function newMatch(o){
 const squads=[squad(o.me),squad(o.opp)];const mk=(t,tm)=>FORM.map((f,i)=>({t,i,...squads[t][i],gk:i===0,x:0,y:0,vx:0,vy:0,fx:sgn(t),fy:0,stun:0,slide:0,sx:0,sy:0,cd:0,run:0,dive:0,dvy:0,think:R()*.3,ownT:0,wob:R()*9,skin:['#d9a47c','#c68d63','#a8714a','#e0b08a'][(i*7+tm.s)%4],hair:['#14100d','#22170f','#14100d','#2e1f14'][(i*5+tm.s)%4],hs:(i*3+tm.s)%4,beard:(i*5+tm.s)%3,size:.965+((i*37+tm.s)%8)*.01,ax:0,ay:0}));
 const A=T(o.me),B=T(o.opp);let kb={a:B.a,b:B.b,p:B.p};if(cdist(A.a,B.a)<120){kb=cdist(A.a,B.b)<120?{a:'#f4f4f0',b:B.a,p:'solid'}:{a:B.b,b:B.a,p:'solid'}}
 G={o,teams:[A,B],kits:[{a:A.a,b:A.b,p:A.p},kb],pl:[mk(0,A),mk(1,B)],lv:LEVELS[o.lv],auto:!!o.auto,
  ball:{x:HX,y:CY,z:0,vx:0,vy:0,vz:0,own:null,last:null,spin:0,shot:0,to:null},ctrl:null,score:[0,0],goals:[],half:1,t:0,hl:o.len*30,state:'',st:0,
  charge:0,stam:1,swT:0,shake:0,stats:{sh:[0,0],on:[0,0],pos:[0,0]},excite:0,paused:false,time:0};
 G.all=[...G.pl[0],...G.pl[1]];G.k=[1+(A.s-77)*.004,(1+(B.s-77)*.004)*G.lv.spd];
 kickoff(0,true);return G}
const homeXY=(p,b)=>{const f=FORM[p.i],s=sgn(p.t),rel=p.t===0?b.x/PW:1-b.x/PW,has=G.poss===p.t;
 let hx=f[0]+(rel-.5)*.6+(has?.09:-.05);if(p.i===ST)hx=Math.max(hx,.36);if(p.i<5)hx=Math.min(hx,p.i===2||p.i===3?.54:.68);hx=clamp(hx,.09,.9);
 let hy=(p.t?1-f[1]:f[1])*.86+.07+(b.y/PH-.5)*.3;p.wob+=DT*.5;hx+=Math.sin(p.wob*1.3)*.022;hy+=Math.cos(p.wob)*.03;
 return[p.t===0?hx*PW:PW-hx*PW,clamp(hy,.05,.95)*PH]};
function kickoff(t,first){
 for(const p of G.all){const f=FORM[p.i],hx=Math.min(f[0],.46)*PW;p.x=p.t===0?hx:PW-hx;p.y=(p.t?1-f[1]:f[1])*PH;p.vx=p.vy=p.slide=p.stun=p.dive=p.cd=0;p.fx=sgn(p.t);p.fy=0}
 const k=G.pl[t][ST],m=G.pl[t][MATE];k.x=PW/2-sgn(t)*9;k.y=CY;m.x=PW/2-sgn(t)*70;m.y=CY+46;const o=G.pl[1-t][ST];o.x=PW/2+sgn(t)*112;for(const q of G.all)if(q.t!==t&&q!==o&&!q.gk&&hyp(q.x-HX,q.y-HY)<112)q.x=HX+sgn(t)*150;
 const b=G.ball;Object.assign(b,{x:PW/2,y:CY,z:0,vx:0,vy:0,vz:0,shot:0,to:null});G.poss=t;own(k);G.state='kickoff';G.first=!!first;G.st=first?2.6:1.2;setCtrl()}
function own(p){const b=G.ball;b.own=p;b.last=p.t;b.lastP=p;b.shot=0;b.to=null;b.vx=b.vy=b.vz=0;p.ownT=0;p.think=.12+R()*G.lv.think;G.poss=p.t;if(p.t===0){if(!p.gk){if(G.ctrl!==p){G.ctrl=p;G.charge=0;inp.shootHeld=inp.shootHeld&&false}}else{G.ctrl=near(0,p.x+150,p.y)}}}
function near(t,x,y,ex){let r=null,d=1e9;for(const p of G.pl[t]){if(p.gk||p===ex)continue;const q=hyp(p.x-x,p.y-y)+(p.stun>0?90:0);if(q<d){d=q;r=p}}return r}
function setCtrl(){const b=G.ball;G.ctrl=b.own&&b.own.t===0&&!b.own.gk?b.own:near(0,b.x,b.y)}
function release(p,vx,vy,vz){const b=G.ball;b.own=null;b.vx=vx;b.vy=vy;b.vz=vz;b.z=Math.max(b.z,1);b.last=p.t;b.lastP=p;p.cd=.38;p.kickT=.38;p.kickP=clamp(hyp(vx,vy)/520,.45,1);{const n=hyp(vx,vy)||1;if((vx*p.fx+vy*p.fy)/n>-.4&&!p.gk){p.fx=vx/n;p.fy=vy/n}}b.to=null;b.shot=0;b.rx=0}
function laneBlock(p,q){let w=1e9;const dx=q.x-p.x,dy=q.y-p.y,L=dx*dx+dy*dy;for(const o of G.pl[1-p.t]){const u=((o.x-p.x)*dx+(o.y-p.y)*dy)/L;if(u<.08||u>1.02)continue;w=Math.min(w,hyp(p.x+dx*u-o.x,p.y+dy*u-o.y))}return w}
function passTarget(p,dx,dy){let best=null,bs=-1e9;for(const q of G.pl[p.t]){if(q===p||q.gk)continue;const ex=q.x-p.x,ey=q.y-p.y,d=hyp(ex,ey);if(d<28)continue;const c=(ex*dx+ey*dy)/d;const s=c*300-Math.abs(d-150)*.32+Math.min(laneBlock(p,q),40)*1.2;if(c>.2&&s>bs){bs=s;best=q}}
 if(!best)for(const q of G.pl[p.t]){if(q===p||q.gk)continue;const d=hyp(q.x-p.x,q.y-p.y),s=-d*.5+Math.min(laneBlock(p,q),40)*2;if(d>24&&s>bs){bs=s;best=q}}return best}
function pass(p,q,err=0){
 const b=G.ball,d0=hyp(q.x-b.x,q.y-b.y),v0=clamp(d0*.95+175,235,560),tt=clamp(-Math.log(Math.max(.3,1-.95*d0/v0))/.95,.15,1.2);let tx=clamp(q.x+q.vx*tt*.85,14,PW-14)+(R()-.5)*err,ty=clamp(q.y+q.vy*tt*.85,14,PH-14)+(R()-.5)*err;
 const dx=tx-b.x,dy=ty-b.y,d=hyp(dx,dy)||1,lob=d>330||(laneBlock(p,q)<16&&d>130);
 if(lob){const v=clamp(d*1.05,190,430),tm=d/v;release(p,dx/d*v,dy/d*v,GRAV*tm/2)}else{const v=clamp(d*.95+175,240,560);release(p,dx/d*v,dy/d*v,0)}
 for(const o of G.pl[1-p.t])if(!o.gk&&hyp(o.x-b.x,o.y-b.y)<26)o.cd=Math.max(o.cd,.2);
 b.to=q;G.qP=G.qS=0;S.kick(.25);if(p.t===0){G.ctrl=q;G.swT=.8}}
/* وين ومتى بيقدر اللاعب يوصل للكرة؟ بنمشي مع مسار الكرة لأول نقطة بيلحقها */
function meet(p,sp,reach=9){const b=G.ball;let z=b.z,vz=b.vz,x=b.x,y=b.y,vx=b.vx,vy=b.vy;const h=.04;for(let t=0;t<2.4;t+=h){if(z<24&&hyp(x-p.x,y-p.y)-reach<=sp*t)return[x,y,t];const k=Math.exp(-(z>1.5?.16:.95)*h);x+=vx*h;y+=vy*h;z+=vz*h;vz-=GRAV*h;if(z<=0){z=0;if(vz<-45){vz*=-.52;vx*=.82;vy*=.82}else vz=0}vx*=k;vy*=k}return[x,y,2.4]}
function kickDir(p,dx,dy,pw){const n=hyp(dx,dy)||1,v=260+pw*240;release(p,dx/n*v,dy/n*v,70+pw*110);S.kick(.6)}
function shoot(p,ch,aim,noise){ /* aim -1..1 على عرض المرمى */
 const b=G.ball,gx=goalX(p.t),d=Math.abs(gx-b.x),v=390+ch*300;let press=0;for(const o of G.pl[1-p.t])if(hyp(o.x-p.x,o.y-p.y)<32)press=1;
 const ty=CY+aim*(GH-9)+(R()-.5)*noise*(10+d*.10+press*22+Math.max(0,ch-.8)*90),dx=gx-b.x,dy=ty-b.y,D=hyp(dx,dy),tm=D/(v*.93);
 const tz=ch<.82?4+ch*36*(.6+R()*.5):34+(ch-.82)*150*(.5+R());
 release(p,dx/D*v,dy/D*v,clamp((tz+.5*GRAV*tm*tm)/tm,0,330));b.shot=p.t+1;b.rx=0;G.stats.sh[p.t]++;S.kick(1);G.excite=1;G.shake=Math.max(G.shake,ch*3)}
function moveP(p,tx,ty,sp,dt,arrive=8){const dx=tx-p.x,dy=ty-p.y,d=hyp(dx,dy);let v=sp*Math.min(1,d/arrive);if(d<2)v=0;steer(p,d?dx/d*v:0,d?dy/d*v:0,dt)}
/* لف الجسم بسرعة دوران محدودة بدل ما ينقلب فجأة */
function face(p,dx,dy,dt,rate=9){const n=hyp(dx,dy);if(n<.01)return;const a=Math.atan2(p.fy,p.fx);let d=Math.atan2(dy,dx)-a;d=Math.atan2(Math.sin(d),Math.cos(d));const m=a+clamp(d*Math.min(1,dt*13),-rate*dt,rate*dt);p.fx=Math.cos(m);p.fy=Math.sin(m)}
function steer(p,vx,vy,dt){const a=Math.min(1,dt*(p===G.ctrl&&!G.auto?9.5:7));p.vx+=(vx-p.vx)*a;p.vy+=(vy-p.vy)*a;const s=hyp(p.vx,p.vy);const b=G.ball;if(b.own!==p&&(p.gk?p.dive<=0:s<55))face(p,b.x-p.x,b.y-p.y,dt,6);else if(s>14)face(p,p.vx,p.vy,dt,11)}
function startSlide(p){if(p.slide>0||p.stun>0)return;const b=G.ball,dx=b.x-p.x,dy=b.y-p.y,d=hyp(dx,dy)||1;p.sx=d<95?dx/d:p.fx;p.sy=d<95?dy/d:p.fy;p.slide=.36;S.tone(260,90,.16,.12,'sawtooth')}
function toast(h,ms=1200,goal){const e=$('#toast');e.innerHTML=h;e.className='on'+(goal?' goal':'');clearTimeout(toast.t);toast.t=setTimeout(()=>e.className=goal?'goal':'',ms)}
function restart(kind,t,x,y){G.state='dead';G.st=kind==='gk'?.9:1.25;G.rs={kind,t,x,y};G.poss=t;const b=G.ball;b.shot=0;b.to=null;
 toast({throw:'رمية تماس',corner:'ركنية!',gk:'ركلة مرمى'}[kind]+'<small>'+G.teams[t].n+'</small>',950);S.whistle(1);
 G.rs.p=kind==='gk'?G.pl[t][0]:near(t,x,y);b.own=null;if(t===0&&kind!=='gk')G.ctrl=G.rs.p}
function goal(t){const og=G.ball.lastP&&G.ball.lastP.t!==t,p=G.ball.lastP;G.score[t]++;const m=minute();G.goals.push({t,num:p?p.num:'',nm:p?p.name:'',og,m});G.state='goal';G.st=3.1;G.sc=og?null:p;G.scT=t;G.shake=9;G.poss=t;
 toast('غوووول!<small>'+G.teams[t].n+' · '+(p?p.name:'')+(og?' (بالخطأ)':'')+' · د'+m+'</small>',2700,true);S.whistle(1);S.crowd(t===0||G.auto?.95:.45,.05);hud()}
const minute=()=>Math.min(G.half*45,Math.floor((G.half-1)*45+G.t/G.hl*45)+1);
function aiOwner(p,dt){
 const b=G.ball,s=sgn(p.t),gx=goalX(p.t),lv=p.t===0&&!G.auto?LEVELS[1]:G.lv,D=hyp(gx-p.x,CY-p.y);p.think-=dt;
 let press=1e9;for(const o of G.pl[1-p.t]){if(o.gk)continue;const d=hyp(o.x-p.x,o.y-p.y);if(d<press)press=d}
 if(p.think<=0){p.think=lv.think*(.7+R()*.6);
  const ang=Math.abs(p.y-CY)/(Math.abs(gx-p.x)+30);
  if(D<255&&ang<1.5&&R()<(D<130?.85:D<190?.45:.16)*(press<30?1.2:1)){const gk=G.pl[1-p.t][0];shoot(p,.35+R()*.42,(gk.y>CY?-1:1)*(.45+R()*.5)*(R()<.8?1:-1),lv.noise);return}
  if(press<52||R()<.2){let best=null,bs=-1e9;for(const q of G.pl[p.t]){if(q===p||q.gk)continue;const d=hyp(q.x-p.x,q.y-p.y);if(d<45||d>420)continue;let op=1e9;for(const o of G.pl[1-p.t])op=Math.min(op,hyp(o.x-q.x,o.y-q.y));
    const sc=(q.x-p.x)*s*.55+Math.min(op,90)*1.1+Math.min(laneBlock(p,q),40)*2.2-d*.18+R()*30;if(sc>bs){bs=sc;best=q}}
   if(best&&(bs>70||press<30)){pass(p,best,lv.noise*22);return}
   if(press<26&&p.t===0?p.x<260:p.x>PW-260&&press<26){kickDir(p,s,(R()-.5)*1.2,.8);return}}}
 let ax=(gx-s*60-p.x)/D,ay=(CY+(p.i%2?1:-1)*40-p.y)/D;for(const o of G.pl[1-p.t]){const dx=p.x-o.x,dy=p.y-o.y,d=hyp(dx,dy);if(d<75&&dx*s<18){const w=(75-d)/75;ay+=(dy>=0?1:-1)*w*1.25;ax-=s*w*.15}}
 if(p.y<34)ay=Math.max(ay,.3);if(p.y>PH-34)ay=Math.min(ay,-.3);
 const n=hyp(ax,ay)||1,v=118*G.k[p.t];steer(p,ax/n*v,ay/n*v,dt)}
function keeper(p,dt){
 const b=G.ball,own0=p.t===0?0:PW,s=sgn(p.t),lv=p.t===0&&!G.auto?LEVELS[1]:G.lv;
 if(b.own===p){p.think-=dt;steer(p,s*20,0,dt);p.ownT+=0;if(p.ownT>1.15||(p.t===0&&!G.auto&&p.ownT>.25&&inp.passHit)){let q=null;if(p.t===0&&!G.auto&&(inp.x||inp.y))q=passTarget(p,inp.x,inp.y);
   if(!q){let bs=-1e9;for(const m of G.pl[p.t]){if(m.gk)continue;let op=1e9;for(const o of G.pl[1-p.t])op=Math.min(op,hyp(o.x-m.x,o.y-m.y));const sc=Math.min(op,130)+Math.min(laneBlock(p,m),50)-hyp(m.x-p.x,m.y-p.y)*.1+R()*20;if(sc>bs){bs=sc;q=m}}}
   inp.passHit=false;pass(p,q,10)}return}
 const toward=b.vx*-s>90&&!b.own;
 if(toward){const tm=(own0+s*10-b.x)/b.vx,py=b.y+b.vy*tm;if(tm>0&&tm<1.3&&Math.abs(py-CY)<GH+26){b.rx+=dt;if(b.rx>lv.react){const dy=py-p.y,v=lv.dive;if(Math.abs(dy)>16&&tm<.55&&p.dive<=0){p.dive=.6;p.dvy=Math.sign(dy)}
    p.vy=clamp(dy/Math.max(tm,.05),-v,v);p.vx=clamp((own0+s*12-p.x)*3,-120,120);return}}}
 let out=20;const o=b.own;const db=Math.abs(b.x-own0);
 if(o&&o.t!==p.t&&db<190&&Math.abs(b.y-CY)<150)out=clamp(db*.36,20,64);
 if(!o&&hyp(b.x-own0,b.y-CY)<115&&hyp(b.vx,b.vy)<190){moveP(p,b.x,b.y,150,dt);return}
 moveP(p,own0+s*out,CY+clamp((b.y-CY)*.3,-46,46),lv.dive*.62,dt)}
function step(dt){
 if(!G||G.paused)return;G.time+=dt;const b=G.ball;G.shake*=.9;G.excite*=.985;G.swT-=dt;
 if(G.state==='end'||G.state==='half')return;
 if(G.state==='goal'){G.st-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=.9;b.vy*=.9;b.z=Math.max(0,b.z+b.vz*dt);b.vz-=GRAV*dt;const gx=goalX(G.scT);b.x=clamp(b.x,gx===0?-28:PW+3,gx===0?-3:PW+28);b.y=clamp(b.y,CY-GH+6,CY+GH-6);
  for(const p of G.all){if(p.t===G.scT&&!p.gk){const c=G.sc||G.pl[p.t][ST];if(p===c)moveP(p,clamp(gx-sgn(p.t)*60,40,PW-40),p.y<CY?26:PH-26,130,dt);else moveP(p,c.x+Math.cos(p.i*1.4)*24,c.y+Math.sin(p.i*1.4)*20,145,dt)}else steer(p,0,0,dt);p.x+=p.vx*dt;p.y+=p.vy*dt;anim(p,dt)}
  if(G.st>2.35)record();if(G.st<=0){S.crowd(.16);if(G.auto||REC.length<60)kickoff(1-G.scT);else{G.state='replay';G.rf=Math.max(0,REC.length-190);G.rcut=REC.length-105;G.rside=R()<.5?-1:1;$('#rep').classList.remove('hide');inp.passHit=inp.shootHit=false}}return}
 if(G.state==='replay'){G.rf+=G.rf>REC.length-75?.42:.75;if(G.rf>=REC.length-1||inp.passHit||inp.shootHit)endReplay();return}
 if(G.state==='kickoff'){G.st-=dt;for(const p of G.all)anim(p,dt);if(G.st<=0){G.state='play';if(b.own)b.own.safe=1.3;S.whistle(1)}return}
 if(G.state==='dead'){G.st-=dt;const r=G.rs,p=r.p,f=Math.min(1,dt*6);b.vx*=.9;b.vy*=.9;b.x=lerp(b.x,r.x,f);b.y=lerp(b.y,r.y,f);b.z*=.85;
  for(const q of G.all){q.stun=q.slide=q.dive=0;if(q===p){const s=sgn(q.t);q.x=lerp(q.x,r.x-(r.kind==='throw'?0:s*8),f);q.y=lerp(q.y,r.y,f);q.vx=q.vy=0;q.fx=r.kind==='throw'?0:s;q.fy=r.kind==='throw'?(r.y<CY?1:-1):0;if(r.kind==='corner'){q.fx=0;q.fy=r.y<CY?1:-1}}
   else if(q.gk)keeper(q,dt);else{const h=homeXY(q,{x:r.x,y:r.y});if(r.kind==='corner'){if(q.t===r.t?(q.i===2||q.i===3||q.i>5):q.i!==ST){const e=q.i<5?q.i:q.i-2;h[0]=goalX(r.t)-sgn(r.t)*(55+(e*47)%125+(q.t===r.t?0:-16));h[1]=CY+(e-4.4)*30}}
     if(q.t!==r.t){const dx=h[0]-r.x,dy=h[1]-r.y,d=hyp(dx,dy)||1;if(d<95){h[0]=r.x+dx/d*95;h[1]=r.y+dy/d*95}}moveP(q,h[0],clamp(h[1],12,PH-12),215,dt)}
   if(q!==p){q.x+=q.vx*dt;q.y+=q.vy*dt}anim(q,dt)}
  if(G.st<=0){G.state='play';b.x=r.x;b.y=r.y;own(p);p.x=r.x;p.y=r.y;p.think=.5;p.safe=.9}return}
 /* ---- لعب ---- */
 G.t+=dt;G.stats.pos[G.poss]+=dt;
 const c=G.ctrl,user=!G.auto;
 const ch={0:[],1:[]};for(const t of[0,1])ch[t]=G.pl[t].filter(p=>!p.gk&&p.stun<=0).map(p=>[p,hyp(p.x-b.x,p.y-b.y)]).sort((m,n)=>m[1]-n[1]).map(z=>z[0]);
 for(const p of G.all){
  p.cd-=dt;p.stun-=dt;p.dive-=dt;p.safe=(p.safe||0)-dt;if(b.own===p)p.ownT+=dt;
  if(p.slide>0){p.slide-=dt;p.vx=p.sx*265;p.vy=p.sy*265;if(p.slide<=0&&b.own!==p)p.stun=.42;continue}
  if(p.stun>0){steer(p,0,0,dt);continue}
  if(p.gk){keeper(p,dt);continue}
  if(user&&p===c){userCtl(p,dt);continue}
  if(b.own===p){aiOwner(p,dt);continue}
  const sp=(G.state==='play'?132:120)*G.k[p.t],r=ch[p.t].indexOf(p);let h;
  if(!b.own){const recv=b.to===p,first=user&&p.t===0?(b.to?-1:(r===0||(r===1&&ch[0][0]===c)?r:-1)):0;
   if(recv||(b.to&&b.to.t===p.t?false:r===first)){if(recv||!b.to||hyp(b.x-p.x,b.y-p.y)<150){const m=meet(p,sp*(recv?1.05:.98));moveP(p,clamp(m[0],4,PW-4),clamp(m[1],4,PH-4),sp*1.1,dt,4);continue}const tm=clamp(hyp(b.x-p.x,b.y-p.y)/260,0,.9);moveP(p,clamp(b.x+b.vx*tm*.8,6,PW-6),clamp(b.y+b.vy*tm*.8,6,PH-6),sp*1.08,dt,4);continue}h=homeXY(p,b)}
  else if(b.own.t===p.t){h=homeXY(p,b);const o=near(1-p.t,h[0],h[1]);if(o&&hyp(o.x-h[0],o.y-h[1])<34)h[1]+=(h[1]>o.y?1:-1)*30}
  else{const o=b.own,gx=goalX(1-p.t);
   const pr=user&&p.t===0?(ch[0][0]===c?ch[0][1]:ch[0][0]):ch[p.t][0];
   if(p===pr&&!o.gk){if(user&&p.t===0){const dx=gx-o.x,dy=CY-o.y,d=hyp(dx,dy)||1;h=[o.x+dx/d*52,o.y+dy/d*52]}else{h=[b.x+o.vx*.12,b.y+o.vy*.12];moveP(p,h[0],h[1],sp*1.02,dt,4);if(G.o.lv>0&&hyp(b.x-p.x,b.y-p.y)<34&&R()<dt*.35*G.o.lv)startSlide(p);continue}}
   else{h=homeXY(p,b);let mk=null,md=95;for(const q of G.pl[1-p.t]){if(q.gk||q===o)continue;const d=hyp(q.x-h[0],q.y-h[1]);if(d<md){md=d;mk=q}}if(mk){h[0]=lerp(h[0],mk.x+(gx-mk.x)*.09,.6);h[1]=lerp(h[1],mk.y+(CY-mk.y)*.09,.6)}}}
  moveP(p,h[0],h[1],sp*(hyp(h[0]-p.x,h[1]-p.y)>60?1:.72),dt,24)}
 inp.passHit=false;inp.shootRel=false;inp.shootHit=false;
 for(const p of G.all){p.x=clamp(p.x+p.vx*dt,p.gk?2:-6,p.gk?PW-2:PW+6);p.y=clamp(p.y+p.vy*dt,-6,PH+6);anim(p,dt)}
 for(let i=0;i<G.all.length;i++)for(let j=i+1;j<G.all.length;j++){const p=G.all[i],q=G.all[j],dx=q.x-p.x,dy=q.y-p.y,d=hyp(dx,dy);if(d<13&&d>.01){const m=(13-d)/2;p.x-=dx/d*m;p.y-=dy/d*m;q.x+=dx/d*m;q.y+=dy/d*m}}
 ballStep(dt);if(!G.auto)record();
 if(user&&G.state==='play'&&!(b.own&&b.own.t===0)&&G.swT<=0&&!(b.to&&b.to===G.ctrl&&b.last===0)){const n=near(0,b.x,b.y),c2=G.ctrl;if(n!==c2&&c2.slide<=0&&hyp(c2.x-b.x,c2.y-b.y)>hyp(n.x-b.x,n.y-b.y)+58){G.ctrl=n;G.swT=.45;G.charge=0}}
 const dg=Math.min(b.x,PW-b.x);S.crowd(.13+(dg<230?(230-dg)/230*.2:0)+G.excite*.22,.5);
 if(G.t>=G.hl&&G.state==='play'&&!b.shot){if(G.half===1){G.state='half';S.whistle(2);G.auto&&!G.show?nextHalf():showHalf()}else{G.state='end';S.whistle(3);S.crowd(.3);if(G.show!==0)endMatch()}}}
function endReplay(){if(G.state!=='replay')return;$('#rep').classList.add('hide');inp.passHit=inp.shootHit=inp.shootHeld=inp.shootRel=false;kickoff(1-G.scT)}
function nextHalf(){G.half=2;G.t=0;kickoff(1)}
function anim(p,dt){p.kickT=(p.kickT||0)-dt;const s=hyp(p.vx,p.vy);p.run+=6.28319*s*dt/strideL(s);p.spd=s}
/* طول الخطوتين حسب السرعة: مشي 1.4م، ركض 3.6م، سبرنت 4.4م */
const strideL=v=>16+.39*v;
function userCtl(p,dt){
 const b=G.ball,m=hyp(inp.x,inp.y),mine=b.own===p,run=inp.run&&G.stam>.02&&m>.2;
 G.stam=clamp(G.stam+(run?-dt*.27:dt*.2),0,1);if(G.stam<=.02)inp.tired=.8;inp.tired=(inp.tired||0)-dt;
 const v=(run&&inp.tired<=0?172:134)*(mine?.93:1.03)*G.k[0];
 const inc=!b.own&&b.to===p,bd=hyp(b.x-p.x,b.y-p.y);G.qP=(G.qP||0)-dt;G.qS=(G.qS||0)-dt;
 /* باص جاي عليه: بيروح ياخذه لحاله، وزر الاتجاه بيعدّل شوي بس. وكرة سايبة قريبة: بيميل عليها */
 if(inc||(!b.own&&bd<85&&!b.shot)){const q=meet(p,v*1.02),dx=q[0]-p.x,dy=q[1]-p.y,d=hyp(dx,dy),ux=d>1?dx/d:0,uy=d>1?dy/d:0;let w=1;if(m>.15){const dot=(inp.x*ux+inp.y*uy)/m;w=inc?.88:dot>-.35?.65:0}
  const need=d<3?0:Math.min(1,d/9),iw=m>.15?1-w:0;steer(p,(ux*need*w+(m>.15?inp.x/Math.max(1,m):0)*iw)*v*1.06,(uy*need*w+(m>.15?inp.y/Math.max(1,m):0)*iw)*v*1.06,dt)}
 else if(m>.15)steer(p,inp.x/Math.max(1,m)*v,inp.y/Math.max(1,m)*v,dt);
 else steer(p,0,0,dt);
 if(mine){
  if(G.qS>0){G.qS=0;G.charge=.5;inp.shootRel=true;inp.shootHeld=false}
  if(inp.passHit||G.qP>0){G.qP=0;const dx=m>.2?inp.x:p.fx,dy=m>.2?inp.y:p.fy,q=passTarget(p,dx,dy);if(q)pass(p,q,6);else kickDir(p,dx,dy,.25);G.charge=0;inp.shootHeld=false;return}
  if(inp.shootHeld)G.charge=Math.min(1,G.charge+dt/.85);
  if(inp.shootRel||G.charge>=1&&!inp.shootHeld){const c=Math.max(.12,G.charge);G.charge=0;const D=PW-p.x;if(D>540||(m>.3&&inp.x<-.6&&D>140)){kickDir(p,m>.2?inp.x:p.fx,m>.2?inp.y:p.fy,c)}
   else{const gk=G.pl[1][0];const aim=Math.abs(inp.y)>.25?clamp(inp.y*1.25,-1,1)*.86:(gk.y>CY?-.55:.55);shoot(p,c,aim,.75)}}
 }else{G.charge=0;
  /* ضغطة قبل ما توصل الكرة = لعبة من أول لمسة */
  if(inc){if(inp.passHit)G.qP=.7;if(inp.shootRel)G.qS=.7;return}
  if(inp.shootHit)startSlide(p);
  if(inp.passHit){const n=near(0,b.x,b.y,p);if(n){G.ctrl=n;G.swT=1}}}}
function ballStep(dt){
 const b=G.ball;
 if(b.own){const p=b.own;b.last=p.t;b.lastP=p;p.touch=(p.touch||0)-dt;const k=Math.min(1,dt*(p.touch>0?13:20)),tap=p.gk?6:11+Math.max(0,Math.sin(p.run+.6))*p.spd*.05;b.x=lerp(b.x,p.x+p.fx*tap,k);b.y=lerp(b.y,p.y+p.fy*tap,k);b.z=p.gk?lerp(b.z,14,k):b.z*.8;b.spin+=p.spd*dt*.12;
  if(!p.gk&&p.ownT>.3&&p.safe<=0){for(const o of G.pl[1-p.t]){if(o.stun>0||o.cd>0)continue;const d=hyp(o.x-b.x,o.y-b.y);let rate=0;if(o.gk){if(d<19)rate=7}else if(o.slide>0){if(d<22)rate=14}else if(d<17){rate=o.t===0&&!G.auto?(o===G.ctrl?2.1:.9):(p.t===0||G.auto?G.lv.steal:1.4)}
    if(rate&&R()<rate*dt){p.stun=o.slide>0?.55:.3;p.cd=.5;if(o.slide>0){o.slide=0;o.stun=0}own(o);o.safe=.35;S.tone(120,60,.1,.3);return}}}
  if(p.x>PW+2||p.x<-2||p.y<-2||p.y>PH+2){b.own=null;b.x=clamp(b.x,-6,PW+6);out()}
  return}
 const px=b.x,air=b.z>1.5;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.vz-=GRAV*dt;b.spin+=hyp(b.vx,b.vy)*dt*.12;
 if(b.z<=0){b.z=0;if(b.vz<-45){b.vz*=-.52;b.vx*=.82;b.vy*=.82}else b.vz=0}
 const dr=Math.exp(-(air?.16:.95)*dt);b.vx*=dr;b.vy*=dr;if(b.shot&&hyp(b.vx,b.vy)<130)b.shot=0;
 for(const p of G.all){if(p.stun>0||p.cd>0)continue;const sp=hyp(b.vx,b.vy);
  if(p.gk){const reach=p.dive>0?20:14;const own0=p.t===0?0:PW;if(Math.abs(p.x-own0)>165)continue;if(b.z<BAR+2&&Math.abs(b.x-p.x)<13+sp*dt&&Math.abs(b.y-p.y)<reach){
    if(b.to&&b.to.t===p.t&&b.last===p.t&&!b.shot){own(p);return}
    if(b.shot&&b.shot-1!==p.t){G.stats.on[b.shot-1]++;G.excite=1}
    if(sp>430&&R()<.62){const s=sgn(p.t);b.vx=s*(70+R()*120);b.vy=(b.y>p.y?1:-1)*(90+R()*170);b.vz=60+R()*60;p.cd=.45;b.last=p.t;b.lastP=p;b.shot=0;b.to=null;S.kick(.5);G.stats.par=1;toast('تصدّي!',700);return}
    if(b.shot)toast('مسكها الحارس',700);own(p);S.kick(.2);return}continue}
  const d=hyp(b.x-p.x,b.y-p.y);const mine=b.to===p,mate=b.to&&b.to.t===p.t&&b.last===p.t;if(b.z<(mine?32:24)&&d<(mine?21:mate?14:p===G.ctrl&&!G.auto?17:13.5)){
   if(sp>400&&b.last!==p.t){if(R()<.5){b.vx*=-.25;b.vy=b.vy*.4+(R()-.5)*160;b.vz=70;b.last=p.t;b.lastP=p;b.shot=0;b.to=null;p.cd=.3;S.kick(.4);return}p.cd=.12;continue}
   if(sp>400&&b.shot)continue;own(p);if(mine||mate)p.safe=Math.max(p.safe||0,.5);p.touch=.3;p.vx*=.88;p.vy*=.88;return}}
 /* المرمى */
 const L=b.x<0,Rr=b.x>PW;
 if(L||Rr){const gx=L?0:PW,dy=Math.abs(b.y-CY);
  if(px>=0&&px<=PW){if(b.z<BAR+4&&Math.abs(dy-GH)<4.5||dy<GH&&Math.abs(b.z-BAR)<4.5){b.vx*=-.55;b.x=gx+(L?2:-2);b.vy+=(R()-.5)*90;b.shot=0;S.post();toast('بالعارضة!',800);G.excite=1;G.shake=5;return}
   if(dy<GH&&b.z<BAR){if(b.shot)G.stats.on[b.shot-1]++;goal(L?1:0);return}}
  out();return}
 if(b.y<0||b.y>PH)out()}
function out(){const b=G.ball,t=1-b.last;if(b.x<0||b.x>PW){const def=b.x<0?0:1;if(b.last===def)restart('corner',1-def,b.x<0?6:PW-6,b.y<CY?6:PH-6);else restart('gk',def,b.x<0?56:PW-56,CY+(b.y<CY?-34:34))}else restart('throw',t,clamp(b.x,14,PW-14),b.y<CY?2:PH-2)}
