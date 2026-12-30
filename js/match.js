'use strict';
/* ============ المحاكاة ============
   المتر = 18.9 وحدة (نفس مقياس أجسام اللاعبين). الملعب 105×68م، والمرمى 7.32×2.44م */
const UNITS_PER_METER=18.9;
const PW=Math.round(105*UNITS_PER_METER),PH=Math.round(68*UNITS_PER_METER),CY=PH/2,HX=PW/2,HY=PH/2,GH=69,BAR=46,DT=1/60;
const BOXD=312,BOXW=381,SIXD=104,SIXW=173,SPOT=208,R915=173,BALLR=2.5;
/* فيزيا الكرة: جاذبية، احتكاك العشب (نسبي + ثابت)، مقاومة الهوا */
const sstep=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
const GRAV=205,CG=24,KA=.13;let KG=.42;/* المطر بيقلّل احتكاك العشب */
const G_wet=()=>typeof setWeather==='function'&&WEATHER==='rain';
const FORM=FORMS['433'],frm=p=>FORMS[G.fm[p.t]][p.i],MU=PW/105,NUM=[1,2,4,5,3,6,8,10,7,11,9],ST=10,MATE=7;
let G=null;
/* عشوائية ببذرة جوا حالة المباراة: السيرفر والجهاز بيطلعوا بنفس النتيجة */
const rnd=()=>{if(!G)return R();let a=G.seed=(G.seed+0x6D2B79F5)|0;a=Math.imul(a^a>>>15,1|a);a=a+Math.imul(a^a>>>7,61|a)^a;return((a^a>>>14)>>>0)/4294967296};
/* dev = أزرار هالجهاز. inp = أوامر الفريق اللي عم نحسبه هلأ (نفس dev بالمباراة العادية) */
const mkInp=()=>({x:0,y:0,sx:0,sy:0,run:false,mod:false,passHit:false,passHeld:false,thruHit:false,thruHeld:false,lobHeld:false,lobRel:false,lobHit:false,shootHeld:false,shootRel:false,shootHit:false,swHit:false,swHeld:false,skillHit:false,skillHeld:false}),dev=mkInp();let inp=dev;
const clrI=i=>{i.passHit=i.thruHit=i.lobHit=i.lobRel=i.shootHit=i.shootRel=i.swHit=i.skillHit=false},clearHits=()=>{if(G&&G.vs){clrI(G.U[0].inp);clrI(G.U[1].inp)}else clrI(inp)};
/* لاعب حقيقي بكل فريق (G.vs): لكل فريق حالة تحكم خاصة فيه، وside(t) بتبدّل بينهم. بدون vs الفريق دايماً 0 وما بتعمل إشي */
const UF=['ctrl','charge','chK','stam','swT','qP','qS','qT','qL'],side=t=>{if(!G.vs||G.ut===t||t>1)return;const a=G.U[G.ut],b=G.U[t];for(const k of UF){a[k]=G[k];G[k]=b[k]}G.ut=t;inp=b.inp},eachSide=f=>{if(!G.vs)return f();const u=G.ut;side(0);f();side(1);f();side(u)};
const isCtrl=p=>!G.auto&&(p===G.ctrl||!!G.vs&&p===G.U[1-G.ut].ctrl);
const sgn=t=>t===0?1:-1,goalX=t=>t===0?PW:0,fwd=(t,x)=>t===0?x:PW-x,act=t=>G.on[t];      /* الفريق 0 بهاجم باتجاه x الموجب */
const isUser=p=>!G.auto&&(G.vs||p.t===0)&&(!G.leg||p===G.leg),lvOf=p=>(G.vs||p.t===0)&&!G.auto?LEVELS[1]:G.lv;
function newMatch(o){
 KG=(o.wet??G_wet())?.33:.42;inp=dev;
 const squads=[full(o.me),full(o.opp)],lus=[0,1].map(t=>{const l=o.lu&&o.lu[t];return okXI(l,squads[t])?l:{fm:o.vs||!t&&!o.auto?'433':CLUBF[t?o.opp:o.me],xi:XI0}});
 const idn=(e,tm,i=e.pid)=>({...e,tone:[0,1,2,1,0,2,3,1][(i*5+tm.s)%8],wide:.97+((i*13+tm.s)%7)*.012,hair:['#1a1512','#2a1d14','#15110f','#3a2819'][(i*5+tm.s)%4],hs:(i*3+tm.s)%4,beard:(i*5+tm.s)%3,size:.965+((i*37+tm.s)%8)*.01});
 const mk=(t,tm)=>lus[t].xi.map((d,i)=>({t,i,...idn(squads[t][d],tm),gk:i===0,x:0,y:0,vx:0,vy:0,fx:sgn(t),fy:0,stun:0,slide:0,sx:0,sy:0,cd:0,run:0,dive:0,dvy:0,dh:0,fall:0,jump:0,bump:0,bs:0,thr:0,tak:0,rn:0,yc:0,off:false,think:rnd()*.3,ownT:0,wob:rnd()*9,fe:1,sk:1,sh:1,pa:1}));
 const A=T(o.me),B=T(o.opp);let kb={a:B.a,b:B.b,p:B.p};if(cdist(A.a,B.a)<120){kb=cdist(A.a,B.b)<120?{a:'#f4f4f0',b:B.a,p:'solid'}:{a:B.b,b:B.a,p:'solid'}}
 G={o,teams:[A,B],kits:[{a:A.a,b:A.b,p:A.p},kb],pl:[mk(0,A),mk(1,B)],lv:LEVELS[o.lv],auto:!!o.auto,
  ball:{x:HX,y:CY,z:0,vx:0,vy:0,vz:0,own:null,last:null,spin:0,cu:0,shot:0,to:null},ctrl:null,score:[0,0],goals:[],half:1,t:0,hl:o.len*30,state:'',st:0,
  charge:0,chK:'',stam:1,swT:0,shake:0,stats:{sh:[0,0],on:[0,0],pos:[0,0],ps:[0,0],pc:[0,0],fo:[0,0],co:[0,0],yc:[0,0],rc:[0,0],of:[0,0],sv:[0,0]},excite:0,paused:false,time:0,line:[HX,HX],call:0,seed:R()*2147483647|0,ut:0,me:o.side||0,vs:!!o.vs};if(o.vs){G.lv=LEVELS[1];G.U=[0,1].map(()=>({ctrl:null,charge:0,chK:'',stam:1,swT:0,qP:0,qS:0,qT:0,qL:0,inp:mkInp()}));inp=G.U[0].inp}
 G.fm=lus.map(l=>l.fm);G.bench=[A,B].map((tm,t)=>squads[t].filter(e=>!lus[t].xi.includes(e.pid)).map(e=>idn(e,tm)));G.sub=[null,null];G.nsub=[0,0];G.dl=[0,0];for(const t of[0,1])G.pl[t].forEach(fitPos);
 G.all=[...G.pl[0],...G.pl[1]];G.on=[G.pl[0].slice(),G.pl[1].slice()];
 G.refs=[0,1,2].map(i=>({ref:1,t:2,i,x:HX,y:i?i===1?-16:PH+16:HY-90,vx:0,vy:0,fx:0,fy:i===1?1:-1,run:0,spd:0,slide:0,dive:0,stun:0,fall:0,jump:0,bump:0,thr:0,tak:0,kickT:0,sig:0,sk:'',tone:i,wide:1,size:1,hs:i,beard:i%3,hair:'#1a1512'}));
 G.act=[...G.all,...G.refs];G.k=o.vs?[1,1]:[1+(A.s-77)*.003,(1+(B.s-77)*.003)*G.lv.spd];G.cs=o.cs||[celSlots(typeof store!=='undefined'&&store.get('cel',null)),CELDEF];
 if(o.leg)legInit(o.leg);
 kickoff(0,true);return G}
/* كن أسطورة: صفات خاصة بتغيّر اللعب فعلاً */
/* الخانة الرابعة: g للحارس بس، o للاعبي الملعب بس */
const PERK={bolt:['انطلاقة البرق','أسرع بالسبرنت',p=>{p.sk+=.028}],cannon:['رجل مدفع','تسديدك أقوى وأدق',p=>{p.sh*=.88;p.pwr=1.09},'o'],vision:['عين الصقر','باصاتك أدق وبيجوك زملاءك أكثر',p=>{p.pa*=.7;p.vis=1},'o'],glue:['الكورة لازقة','أصعب يقطعوها منك',p=>{p.dr*=1.2},'o'],wall:['قاطع الطريق','بتقطع كرات أكثر',p=>{p.df*=1.25},'o'],tower:['ملك الهوا','بتوصل للكرات العالية قبلهم',p=>{p.hd=4},'o'],lungs:['رئة حديد','سبرنت أطول وتعب أقل',p=>{p.en*=1.35}],
 cat:['قفزة القط','ارتماءك أسرع وأبعد',p=>{p.dvs*=1.12;p.rc+=3},'g'],magnet:['إيدين مغناطيس','بتمسك الكورة بدل ما ترتد',p=>{p.hn+=.25},'g'],launch:['رمية بعيدة','توزيعك أدق وأبعد',p=>{p.pa*=.6},'g']};
/* كن أسطورة: اللاعب بيلبس مكان لاعب من التشكيلة. لما يقعد عالدكة بيرجع الأصلي مكانه */
const LLOOK=['hst','fa','size','wide','boot','ls','gl'],LFACE=['num','name','sn','tone','hs','hair','beard',...LLOOK],legFace=()=>{if(typeof kitUp==='function')kitUp()};
function legInit(l){const p=G.leg=G.pl[0][l.pos];G.lo=l;G.fit=l.en??100;G.trd=0;G.hy=0;G.hyT=0;G.cm=l.mood??50;G.oop=0;G.hx=null;G.subW='';G.slo=1;G.tr=l.trust??50;G.creq=null;G.creqT=22;G.ck='';G.lpop=[];G.lr={r:6,g:0,a:0,ps:0,tk:0,sh:0,ls:0,cq:0,sv:0,cl:0,gc:0,min:0,on:0};
 if(l.start===false){G.bn={why:l.why||'trust',at:52+rnd()*20};G.auto=true;p.dr=p.df=1}else legWear(p)}
function legWear(p){const l=G.lo,s=l.sk;p.o0=LFACE.map(k=>p[k]);Object.assign(p,{num:l.num,name:l.name,sn:shortN(l.name),tone:l.tone,hs:l.hs??0,hair:l.hair,beard:l.beard});for(const k of LLOOK)if(l[k]!==undefined)p[k]=l[k];p.sk=.93+s.spd*.0016;p.pa=1.5-s.pas*.011;p.en=s.sta/65;p.sh=p.gk?1:1.5-s.sho*.011;p.dr=p.gk?1:s.dri/70;p.df=p.gk?1:s.def/65;
 if(p.gk){/* الحارس: التسديد = ردة الفعل، المراوغة = المسك، الدفاع = الارتماء */p.rc=(s.sho-50)*.13;p.hn=(s.dri-50)*.008;p.dvs=112+s.def*.95}
 for(const k of l.pk||[])if(PERK[k]&&PERK[k][3]!==(p.gk?'o':'g'))PERK[k][2](p);p.b0=[p.sk,p.pa,p.sh]}
/* دخول بديل من الدكة */
function legIn(){let p=G.leg;if(p.off){p=act(0).filter(q=>!q.gk).sort((a,b)=>Math.abs(a.i-p.i)-Math.abs(b.i-p.i))[0];G.leg=p}const nm=p.name;G.auto=false;G.bn=null;G.lr.on=minute();legWear(p);legFace();setCtrl();clearHits();if(S.mute)S.mute=false;G.cut=true;toast('تبديل: دخلت إنت<small>بدل '+nm+'</small>',2200);S.crowd(.5,.2)}
/* طلوع من الملعب: تعب، أداء سيء، طلب منك، أو طرد */
function legOut(why){const p=G.leg;G.creq=null;G.subW='';G.hyT=0;if(why!=='red'){const o=p.o0;LFACE.forEach((k,i)=>p[k]=o[i]);p.dr=p.df=1;for(const k of['b0','en','pwr','vis','hd','rc','hn','dvs'])delete p[k];p.sk=p.sh=p.pa=1;legFace();toast('تبديل: طلعت إنت<small>ودخل '+p.name+'</small>',2200)}G.auto=true;G.charge=0;G.chK='';G.bn={out:why};G.cut=true}
/* التبديل بيصير لما توقف الكرة أو بين الشوطين */
function legSubs(){const c=G.bn;if(c){if(!c.out&&minute()>=c.at-(G.score[0]<G.score[1]?12:0)&&act(0).length>1&&(!G.leg.gk||!G.leg.off))legIn();return}if(!G.auto&&G.subW&&!G.leg.off)legOut(G.subW)}
/* كل خطوة لعب: التعب، الحماس، الجمهور، والالتزام بالمركز */
function legTick(dt){const p=G.leg,l=G.lr,b=G.ball;if(p.off)return;if((inp.swHit&&G.chK!=='shoot'||inp.thruHit&&!(b.own&&b.own.t===0)&&!(b.to&&b.to.t===0))&&G.hy>=100)legSurge();legCoach(dt);l.min+=dt;const q=clamp((p.spd||0)/178,0,1.05);G.fit=clamp(G.fit-dt*21/G.hl*(.3+1.4*q*q*q)/(.45+.55*p.en),0,100);const t=G.trd=sstep(45,5,G.fit),h=(G.hyT-=dt)>0;
 p.sk=p.b0[0]*(1-.1*t)+(h?.045:0);p.pa=p.b0[1]*(1+.5*t)*(h?.7:1);p.sh=p.b0[2]*(1+.4*t)*(h?.75:1);
 if(!p.gk){const o=b.own,x=G.hx=homeXY(p,b);if(p.i<6&&o&&o.t===1&&hyp(p.x-x[0],p.y-x[1])>330&&hyp(p.x-b.x,p.y-b.y)>150){if((G.oop+=dt)>6){G.oop=-14;rate(p,-.12,'oop')}}else if(G.oop>0)G.oop=Math.max(0,G.oop-dt)}
 if(!G.subW&&minute()>=58){if(G.fit<11)G.subW='tired';else if(l.r<5.2&&G.tr<45)G.subW='bad';if(G.subW)G.lpop.push([0,'sub'])}}
/* الحماس: بيتعبّى من لعبك الحلو، ولما يكمل بيعطيك دفعة 9 ثواني */
function legSurge(){if(!G.leg||G.auto||G.hy<100||G.hyT>0)return;G.hyT=9;G.hy=0;G.stam=1;G.fit=Math.min(100,G.fit+5);G.excite=1;S.roar&&S.roar(.5);G.lpop.push([0,'hy'])}
/* طلب الكرة: pass على رجله، thru بالمساحة، lob عالية، shoot بيقول لزميله يسدد. الثقة بتقرر إذا بيردّوا */
function legCall(k){if(G.call>0&&G.ck===k)return;const o=G.ball.own,q=G.leg,d=hyp(q.x-o.x,q.y-o.y);G.ck=k;G.call=0;if(o.gk)return;
 if(k==='shoot'){if(hyp(goalX(0)-o.x,CY-o.y)<520){G.call=1.2;G.lpop.push([0,'cSh'])}else G.lpop.push([0,'cFar']);return}
 if(isOff(q)){G.lpop.push([0,'cOff']);return}const lane=laneBlock(o,q),open=openAt(0,q.x,q.y);if(k==='pass'&&lane<10||d<45||rnd()>.35+G.tr*.006+(open>60?.2:0)+(q.vis?.12:0)){G.lpop.push([0,lane<10?'cCl':'cNo']);return}G.call=1.6;G.lpop.push([0,'cYes'])}
/* طلب المدرب: مهمة قصيرة بوقت أثناء اللعب */
const CREQ={ps:['مرّر 3 باصات صح',3,45],tk:['اقطع كورة',1,45],sh:['سدّد على المرمى',1,45],sv:['بدّه منك تصدّي',1,60],nc:['ما تخلّيهم يسجلوا',1,40]};
function legCoach(dt){const l=G.lr;if(G.leg.off)return;if(G.creq){const c=G.creq,nc=c.k==='nc';c.t-=dt;if(nc&&l.gc>c.b)c.t=0;if(nc?c.t<=0&&l.gc===c.b:l[c.k]-c.b>=CREQ[c.k][1]){G.creq=null;l.cq++;rate(G.leg,.25,'cq');G.tr=clamp(G.tr+5,0,100);G.creqT=22+rnd()*14}else if(c.t<=0){G.creq=null;G.tr=clamp(G.tr-2,0,100);G.lpop.push([0,'cqX']);G.creqT=22+rnd()*14}}
 else if((G.creqT-=dt)<=0&&G.hl-G.t>20){const i=G.leg.i,L=i>7?['sh','ps','sh']:i>4?['ps','tk','sh']:i?['tk','ps','nc']:['nc','sv','ps'],k=L[rnd()*3|0];G.creq={k,b:k==='nc'?l.gc:l[k],t:CREQ[k][2]}}}
const rate=(p,v,k)=>{if(G.leg&&p===G.leg&&!G.auto){G.tr=clamp(G.tr+v*5,0,100);if(G.hyT<=0)G.hy=clamp(G.hy+(v>0?v*42+1.5:v*25),0,100);{const o=G.cm;G.cm=clamp(o+v*(v>0?9:14),0,100);if(v>=.35&&S.roar)S.roar(.25);if(o<82&&G.cm>=82)toast('الجمهور بغنّي باسمك!',1500);else if(o>=20&&G.cm<20){toast('الجمهور بصفّر عليك',1500);S.boo&&S.boo()}}if(G.lpop)G.lpop.push([v,k||'']);G.lr.r=clamp(G.lr.r+v,3,10);if(k&&k in G.lr&&k!=='cq')G.lr[k]++}};
/* خط الدفاع المشترك: كم متر بعيد عن مرمانا حسب مكان الكرة. بيطلع وبينزل سوا، وما بيغرق جوا المنطقة إلا إذا الكرة وصلتها */
const lineT=(t,x,has)=>{const m=fwd(t,x)/MU;return MU*(has?clamp(14+(m-15)*.53,8,54):m<32?Math.max(5.5,m*.6):Math.min(47,19.2+(m-32)*.5))};
function homeXY(p,b){const f=frm(p),rel=fwd(p.t,b.x)/PW,has=G.poss===p.t,D=G.state==='play'?G.dl[p.t]:lineT(p.t,b.x,has),wing=p.i===1||p.i===4,back=wing||f[0]<.26;
 let x;if(back)x=D+(f[0]-.16)*PW*(has?1.1:.35)+(has&&wing?5*MU:0);
 else if(has)x=Math.max(D+7*MU,(f[0]+(rel-.5)*.62+.07)*PW);
 else x=D+(f[0]-.16)*76*MU;
 if(p.i===ST)x=Math.max(x,.36*PW);
 let hy=(p.t?1-f[1]:f[1])*(has?.9:.72)+(has?.05:.14)+(b.y/PH-.5)*(has?.2:.36);p.wob+=DT*.5;x+=Math.sin(p.wob*1.3)*(back?.3:1.5)*MU;hy+=Math.cos(p.wob)*.02;
 x=clamp(x,.05*PW,.93*PW);if(has)x=Math.min(x,G.line[p.t]-8);return[p.t===0?x:PW-x,clamp(hy,.04,.96)*PH]}
/* خط التسلل: ثاني آخر مدافع، أو الكرة، أو نص الملعب */
function offLine(){for(const t of[0,1]){const D=lineT(t,G.ball.x,G.poss===t);G.dl[t]=G.state==='play'?G.dl[t]+clamp(D-G.dl[t],-6.5*MU*DT,4*MU*DT):D;let a=0,b=0;for(const q of act(1-t)){const f=fwd(t,q.x);if(f>a){b=a;a=f}else if(f>b)b=f}G.line[t]=Math.max(b,HX,fwd(t,G.ball.x))}}
function kickoff(t,first){if(!first){if(G.leg)legSubs();subs()}
 const reset=p=>{p.vx=p.vy=p.slide=p.stun=p.dive=p.cd=p.fall=p.jump=p.bump=p.thr=p.tak=p.rn=p.lng=p.kw=p.spin=0;p.ce=''};
 for(const p of G.all){if(p.off)continue;const f=frm(p),hx=Math.min(f[0],.455)*PW;p.x=p.t===0?hx:PW-hx;p.y=(p.t?1-f[1]:f[1])*PH;reset(p);p.fx=sgn(p.t);p.fy=0}
 const k=G.pl[t][ST].off?act(t)[act(t).length-1]:G.pl[t][ST],m=G.pl[t][MATE];k.x=HX-sgn(t)*9;k.y=CY;if(m!==k&&!m.off){m.x=HX-sgn(t)*110;m.y=CY+90}
 for(const q of act(1-t))if(!q.gk&&hyp(q.x-HX,q.y-HY)<R915+6)q.x=HX+sgn(t)*(R915+12);
 G.refs[0].x=HX+20;G.refs[0].y=HY-120;G.refs[1].x=HX+200;G.refs[2].x=HX-200;for(const r of G.refs){r.vx=r.vy=0;r.sig=0}
 const b=G.ball;Object.assign(b,{x:HX,y:CY,z:0,vx:0,vy:0,vz:0,cu:0,shot:0,to:null});G.poss=t;G.rs=null;G.offs=null;own(k);G.state='kickoff';G.first=!!first;G.st=first?2.6:1.2;setCtrl();offLine()}
/* الحارس جوّا منطقته؟ بس هون بيستعمل إيديه (b.hd)، وبرّاها بيلعب برجله مثل أي لاعب */
const inOwn=p=>Math.abs(p.x-goalX(1-p.t))<=BOXD&&Math.abs(p.y-CY)<=BOXW;
function own(p){const b=G.ball,pv=b.lastP;if(G.offs){if(p===G.offs)return offside(p);G.offs=null}b.hd=p.gk&&inOwn(p)?1:0;
 if(b.to&&pv&&pv!==p&&pv.t===p.t&&b.last===p.t){G.stats.pc[p.t]++;rate(pv,.07,'ps');G.asT=G.time;G.as=pv}else if(b.to&&b.last!==p.t&&pv)rate(pv,-.08);
 if(pv&&pv.t!==p.t){if(p===G.leg){if(!p.gk)rate(p,.12,'tk');else if(!b.shot)rate(p,b.own?.3:.12,'cl')}G.as=null}
 b.own=p;b.last=p.t;b.lastP=p;b.shot=0;b.to=null;b.cu=0;b.vx=b.vy=b.vz=0;p.ownT=0;p.think=.15+rnd()*lvOf(p).think;G.poss=p.t;if(p===G.leg||!G.leg||p.t)G.call=0;
 side(p.t);if(p.t===G.ut&&!G.leg){if(!p.gk){if(G.ctrl!==p){G.ctrl=p;G.charge=0;G.chK=''}}else G.ctrl=near(p.t,p.x+sgn(p.t)*220,p.y)}}
function near(t,x,y,ex){let r=null,d=1e9;for(const p of act(t)){if(p.gk||p===ex)continue;const q=hyp(p.x-x,p.y-y)+(p.stun>0||p.fall>0?140:0);if(q<d){d=q;r=p}}return r}
function setCtrl(){const b=G.ball;if(G.leg){G.ctrl=G.leg;return}eachSide(()=>{G.ctrl=b.own&&b.own.t===G.ut&&!b.own.gk?b.own:near(G.ut,b.x,b.y)})}
function release(p,vx,vy,vz,cu=0){const b=G.ball;b.own=null;b.vx=vx;b.vy=vy;b.vz=vz;b.cu=cu;b.z=Math.max(b.z,.5);b.last=p.t;b.lastP=p;p.cd=.38;p.kickT=.45;p.kw=0;p.kf=null;p.kickP=clamp(hyp(vx,vy)/560,.4,1);if(p.gk)p.kc=0;b.to=null;b.shot=0;b.rx=0;G.offs=null}
/* ---------- حركة الكرة: دالة وحدة للكل (الكرة نفسها، توقع اللاعب، وتوقع الحارس) ---------- */
function fly(s,h){
 if(s.cu){const a=s.cu*h,c=Math.cos(a),n=Math.sin(a),x=s.vx*c-s.vy*n;s.vy=s.vx*n+s.vy*c;s.vx=x;s.cu*=Math.exp(-(s.z>.6?.55:2.6)*h)}
 s.x+=s.vx*h;s.y+=s.vy*h;
 if(s.z>.02||s.vz>0){s.z+=s.vz*h;s.vz-=GRAV*h;const k=Math.exp(-KA*h);s.vx*=k;s.vy*=k;
  if(s.z<=0){s.z=0;const v=-s.vz;if(v>26){s.vz=v*(v>150?.5:.58);/* النطّة الواطية بتزحلق عالعشب وما بتخسر سرعة كثير */const f=1-.2*Math.min(1,v/95);s.vx*=f;s.vy*=f;s.hit=v}else s.vz=0}}
 else{const v=hyp(s.vx,s.vy);if(v>0){const n=Math.max(0,v*Math.exp(-KG*h)-CG*h)/v;s.vx*=n;s.vy*=n}}}
const bs_={},copyB=()=>{const b=G.ball;bs_.x=b.x;bs_.y=b.y;bs_.z=b.z;bs_.vx=b.vx;bs_.vy=b.vy;bs_.vz=b.vz;bs_.cu=b.cu;return bs_};
/* سرعة التمريرة الأرضية اللي بتوصل المسافة d بسرعة va، ومعها الوقت */
function rollV(d,va){let v=va+KG*d+30,T=0;const c=CG/KG;for(let i=0;i<4;i++){T=Math.log((v+c)/(va+c))/KG;v=va+KG*d+CG*T}return[Math.min(v,640),T]}
/* الباص القوي: الكرة بترتفع عن العشب، بتنزل، بتنط نطّة أو ثنتين وبتوصل لتحت. L من 0 لـ1 قوة الضربة.
   بنجرّب الطيران نفسه (fly) لحد ما نلاقي السرعة اللي بتوصل المسافة d بسرعة va */
const dv_={};function driveV(d,va,L){const t0=(.66+.38*L)*d/(va+.3*d+60),top=Math.min(10+33*L,GRAV*t0*t0/8);let best=null;
 for(const m of[1,.84,.7]){const vz=Math.sqrt(2*GRAV*top*m);let lo=150,hi=760,T=0,z=0;for(let i=0;i<10;i++){const v=(lo+hi)/2,s=dv_;s.x=s.y=s.vy=s.cu=0;s.z=.5;s.vx=v;s.vz=vz;T=0;while(s.x<d&&s.vx>va*.6&&T<3){fly(s,1/60);T+=1/60}z=s.z;if(s.x>=d&&s.vx>=va)hi=v;else lo=v}
  const c=z+(1-m)*5;if(!best||c<best[3])best=[hi,T,vz,c]}return best}
/* وين ومتى بيقدر اللاعب يوصل للكرة؟ */
function meet(p,sp,reach=10){const s=copyB(),h=.04;for(let t=0;t<3.2;t+=h){if(s.z<30&&hyp(s.x-p.x,s.y-p.y)-reach<=sp*t)return[s.x,s.y,t,s.z];fly(s,h)}return[s.x,s.y,3.2,0]}
/* ---------- التمرير ---------- */
function laneBlock(p,q){let w=1e9;const dx=q.x-p.x,dy=q.y-p.y,L=dx*dx+dy*dy||1;for(const o of act(1-p.t)){const u=((o.x-p.x)*dx+(o.y-p.y)*dy)/L;if(u<.06||u>1.02)continue;w=Math.min(w,hyp(p.x+dx*u-o.x,p.y+dy*u-o.y))}return w}
const openAt=(t,x,y)=>{let m=1e9;for(const o of act(1-t))m=Math.min(m,hyp(o.x-x,o.y-y));return m};
const isOff=q=>fwd(q.t,q.x)>G.line[q.t]+5&&fwd(q.t,q.x)>HX;
function passTarget(p,dx,dy,kind='ground',pw=.5){const n=hyp(dx,dy)||1;dx/=n;dy/=n;const want=kind==='lob'?300+pw*650:kind==='thru'?300+(pw||0)*160:220+(pw||0)*330;let best=null,bs=-1e9;
 for(const q of act(p.t)){if(q===p||q.gk&&kind!=='ground')continue;const ex=q.x-p.x,ey=q.y-p.y,d=hyp(ex,ey);if(d<40)continue;const c=(ex*dx+ey*dy)/d;if(c<.35)continue;
  const s=c*520-Math.abs(d-want)*(kind==='lob'?.42:.26)+(kind==='lob'?0:Math.min(laneBlock(p,q),50)*1.4)-(isOff(q)?90:0)-(q.gk?120:0)+(kind==='thru'?(q.x-p.x)*sgn(p.t)*.12:0);if(s>bs){bs=s;best=q}}
 if(!best&&kind==='ground')for(const q of act(p.t)){if(q===p||q.gk)continue;const d=hyp(q.x-p.x,q.y-p.y),s=-d*.5+Math.min(laneBlock(p,q),50)*2;if(d>30&&s>bs){bs=s;best=q}}return best}
/* kind: ground قصيرة، thru بينية للمساحة، lob رفعة، cross عرضية على الراس */
/* قبل كل ركلة في رجوع رجل قصير، وبعدها بتنضرب الكرة */
/* p.pre = الوقت اللي مضى والزر مضغوط: بينخصم من التحضير، فالكرة بتطلع أسرع بعد ما ترفع إصبعك */
function strike(p,w,tx,ty,fn){if(p.pre>0)w=Math.max(w>.18?.11:.075,w-p.pre);p.pre=0;p.kw=p.ownT<.12?Math.min(w,.1):w;p.kf=fn;const n=hyp(tx,ty)||1;p.kx=tx/n;p.ky=ty/n;p.kq=0;/* الباص بيطلع عالجنب بدون ما يلف كل جسمه، والتسديدة بدها جسمه مواجه */p.kc=w>.18?.96:.5;p.kickP=clamp(w*5,.7,1)}
function pass(p,q,kind='ground',o={}){
 if(!o.now&&!p.gk&&G.ball.own===p){strike(p,kind==='lob'||kind==='cross'?.17:.13,q.x-p.x,q.y-p.y,()=>pass(p,q,kind,{...o,now:1}));if(p.t===G.ut)G.qP=G.qS=G.qT=G.qL=0;return}
 const b=G.ball,s=sgn(p.t),hx=o.dx,hy=o.dy,err=(o.err??6)*(p===G.leg?p.pa:1);let tx,ty,T,v,vz=0,cu=0,L=0;const d0=hyp(q.x-b.x,q.y-b.y);
 if(kind==='ground'&&(d0>620||(o.auto&&laneBlock(p,q)<15&&d0>240)))kind='lob';
 if(kind==='ground'){tx=q.x;ty=q.y;for(let i=0;i<3;i++){[v,T]=rollV(hyp(tx-b.x,ty-b.y),d0<200?150:175);tx=q.x+q.vx*T*.8;ty=q.y+q.vy*T*.8}
  L=Math.max(o.pw||0,.75*sstep(270,540,d0));if(L>.12&&d0>130){const dr=()=>driveV(hyp(tx-b.x,ty-b.y),170+80*(o.pw||0),L);[v,T,vz]=dr();tx=q.x+q.vx*T*.8;ty=q.y+q.vy*T*.8;[v,T,vz]=dr()}else L=0}
 else if(kind==='thru'){let ux=o.dx??s,uy=o.dy??0;ux=ux*.55+s*.75;uy*=.55;const n=hyp(ux,uy)||1;ux/=n;uy/=n;T=1;for(let i=0;i<4;i++){const rd=clamp(158*T,70,300)*(1+.3*(o.pw||0));tx=q.x+ux*rd;ty=q.y+uy*rd;tx=clamp(tx,40,PW-40);ty=clamp(ty,30,PH-30);[v,T]=rollV(hyp(tx-b.x,ty-b.y),120);T=clamp(T,.5,1.9)}
  {const d=hyp(tx-b.x,ty-b.y);L=Math.max(o.pw||0,.6*sstep(320,560,d));if(!o.air&&L>.12&&d>150)[v,T,vz]=driveV(d,120+45*(o.pw||0),L);else L=0}
  if(o.air){const d=hyp(tx-b.x,ty-b.y);T=Math.sqrt(2*d*.62/GRAV);v=d*KA/(1-Math.exp(-KA*T));vz=.5*GRAV*T}}
 else{const cr=kind==='cross',tan=cr?.5:.62;T=Math.sqrt(2*Math.max(d0,120)*tan/GRAV);const l=cr?.75:.85;tx=q.x+q.vx*T*l;ty=q.y+q.vy*T*l;if(cr){tx=o.tx??tx;ty=o.ty??ty}const d=hyp(tx-b.x,ty-b.y);T=Math.sqrt(2*Math.max(d,120)*tan/GRAV);v=d*KA/(1-Math.exp(-KA*T));vz=((cr?33:14)+.5*GRAV*T*T)/T;if(cr)cu=(b.y<CY?-1:1)*s*.22}
 /* المساعدة بتصلّح زاوية العصا لحد معيّن بس */if(o.hp!==undefined&&(hx||hy)){const X=tx-b.x,Y=ty-b.y,A=Math.atan2(hy,hx);let a=Math.atan2(Y,X)-A;a=Math.atan2(Math.sin(a),Math.cos(a));if(Math.abs(a)>o.hp){const d=hyp(X,Y),q=A+Math.sign(a)*o.hp;tx=b.x+Math.cos(q)*d;ty=b.y+Math.sin(q)*d}}
 tx=clamp(tx,16,PW-16)+(rnd()-.5)*err*(1+d0/500);ty=clamp(ty,16,PH-16)+(rnd()-.5)*err*(1+d0/500);
 let dx=tx-b.x,dy=ty-b.y;const d=hyp(dx,dy)||1;dx/=d;dy/=d;if(cu){const a=-cu*T*.42,c=Math.cos(a),n=Math.sin(a),x=dx*c-dy*n;dy=dx*n+dy*c;dx=x}
 const off=!o.free&&isOff(q);if(o.thr){v=clamp(d*1.25,130,330);const t=d/v;b.z=37;vz=(12-37+.5*GRAV*t*t)/t;p.thr=.35}
 release(p,dx*v,dy*v,vz,cu);if(o.thr)p.kickT=0;if(off)G.offs=q;
 for(const e of act(1-p.t))if(!e.gk&&hyp(e.x-b.x,e.y-b.y)<24)e.cd=Math.max(e.cd,.18);
 /* خد وهات: اللي مرّر بيكمل ركض لقدام وبيطلبها */if(!o.free&&p.i>4&&p!==G.leg&&kind!=='cross'&&fwd(p.t,p.x)>PW*.42&&rnd()<.5)p.rn=1.5;
 b.to=q;b.kind=kind;G.stats.ps[p.t]++;G.qP=G.qS=G.qT=G.qL=0;S.kick(kind==='ground'||kind==='thru'?.25+.35*L:.55);if(p.t===G.ut&&!G.leg){G.ctrl=q;G.swT=.9}}
function kickDir(p,dx,dy,pw,now){if(!now&&!p.gk&&G.ball.own===p){strike(p,.16,dx,dy,()=>kickDir(p,dx,dy,pw,1));return}const n=hyp(dx,dy)||1,v=250+pw*220;release(p,dx/n*v,dy/n*v,70+pw*70);S.kick(.6)}
/* ---------- التسديد ---------- aim من -1 لـ1 على عرض المرمى. o.fin لف (R2)، o.chip فوق الحارس (L1) */
function shoot(p,ch,aim,noise,o={}){
 if(!o.now&&!o.head&&G.ball.own===p){strike(p,.2,goalX(p.t)-p.x,CY+aim*GH-p.y,()=>shoot(p,ch,aim,noise,{...o,now:1}));return}
 const b=G.ball,gx=goalX(p.t),d=Math.abs(gx-b.x),s=sgn(p.t);let v=((o.fin?350:400)+ch*(o.fin?170:290))*(p.pwr||1),press=0;for(const e of act(1-p.t))if(hyp(e.x-p.x,e.y-p.y)<34)press=1;
 const turn=1-(p.fx*(gx-p.x)+p.fy*(CY-p.y))/(hyp(gx-p.x,CY-p.y)||1);noise*=(p===G.leg?p.sh:1)*(1+clamp(turn,0,1.2)*.7);
 const G2=()=>rnd()+rnd()-1,ty=CY+aim*(GH-8)+G2()*noise*(12+d*.13+press*16+Math.max(0,ch-.8)*70)*(o.fin?.72:1);let dx=gx-b.x,dy=ty-b.y;const D=hyp(dx,dy);
 let tz=ch<.8?3+ch*38*(.55+rnd()*.6):30+(ch-.8)*170*(.4+rnd());tz+=G2()*noise*d*.07;if(o.fin)tz=8+ch*30+G2()*noise*6;
 let T=D*(1+KA*D/v/2)/v,cu=0;if(o.chip){T=Math.max(.75,Math.sqrt(2*D*.75/GRAV));v=D*KA/(1-Math.exp(-KA*T));tz=22}
 dx/=D;dy/=D;if(o.fin){cu=clamp((ty>b.y?1:-1)*.62,-.62,.62)*(d<120?.4:1);const a=-cu*T*.44,c=Math.cos(a),n=Math.sin(a),x=dx*c-dy*n;dy=dx*n+dy*c;dx=x}
 release(p,dx*v,dy*v,clamp(((o.head?Math.min(tz,24)-b.z:tz)+.5*GRAV*T*T)/T,o.head?-120:0,260),cu);b.shot=p.t+1;b.rx=0;const k=G.pl[1-p.t][0];/* الحارس بيقرأ رجعة الرجل، فبيتحرك أبكر */k.err=G2()*lvOf(k).kerr*.92;k.lk=lvOf(k).react*.89*(.75+rnd()*.5);G.stats.sh[p.t]++;if(p===G.leg)G.lr.sh++;S.kick(1);G.excite=1;G.shake=Math.max(G.shake,ch*3)}
/* ---------- حركة اللاعب ---------- */
function moveP(p,tx,ty,sp,dt,arrive=10){const dx=tx-p.x,dy=ty-p.y,d=hyp(dx,dy);let v=sp*Math.min(1,d/arrive);if(d<2.5)v=0;steer(p,d?dx/d*v:0,d?dy/d*v:0,dt)}
function face(p,dx,dy,dt,rate_=9){const n=hyp(dx,dy);if(n<.01)return;const a=Math.atan2(p.fy,p.fx);let d=Math.atan2(dy,dx)-a;d=Math.atan2(Math.sin(d),Math.cos(d));const m=a+clamp(d*Math.min(1,dt*13),-rate_*dt,rate_*dt);p.fx=Math.cos(m);p.fy=Math.sin(m)}
/* تسارع وفرملة حقيقيين: كل ما زادت السرعة صارت اللفة أوسع، وتغيير الاتجاه بياخد وقت */
/* كن أسطورة: لاعبك إله وزن حقيقي. انطلاقة بالتدريج، لفّة أوسع كل ما أسرع، وللرجوع بيفرمل وبيغرز رجله وبعدها بينطلق */
function steerLeg(p,vx,vy,dt){const s0=hyp(p.vx,p.vy),w0=hyp(vx,vy),b=G.ball,A=Math.atan2,wr=q=>A(Math.sin(q),Math.cos(q)),a0=s0>16?A(p.vy,p.vx):A(p.fy,p.fx),sl=p.bump>0?.55:1;
 if(w0<8){const s=Math.max(0,s0-dt*(s0>90?350:250)*sl);p.vx=Math.cos(a0)*s;p.vy=Math.sin(a0)*s;p.trn=Math.max(s0>95?.45:0,(p.trn||0)-dt*3);/* واقف: راسه بيلحق الكرة، وجسمه بيلف عليها على مهله وبس إذا صارت بعيد عن وجهه */if(s<8&&b.own!==p){const g=Math.abs(wr(A(b.y-p.y,b.x-p.x)-A(p.fy,p.fx)));if(b.to===p)face(p,b.x-p.x,b.y-p.y,dt,4.5);else if(g>.9||p.tb&&g>.15){p.tb=1;face(p,b.x-p.x,b.y-p.y,dt,2.4)}else p.tb=0}return}p.tb=0;
 const ta=A(vy,vx),d=wr(ta-a0),ad=Math.abs(d);
 if(ad>1.9&&s0>50){/* قطع: فرملة على رجل وحدة والجسم بيلف قبل ما ينطلق */const s=s0-dt*(b.own===p?330:390)*sl;p.trn=Math.min(1,(p.trn||0)+dt*9);p.vx=Math.cos(a0)*s;p.vy=Math.sin(a0)*s;face(p,vx,vy,dt,5.2);return}
 const w=lerp(6.4,3.7,sstep(30,165,s0))*(b.own===p?.95:1),a=a0+clamp(d,-w*dt,w*dt),lim=w0*(1-.42*sstep(.35,1.7,ad)*sstep(70,150,s0))*(1-.6*sstep(.9,2.3,ad)*sstep(70,40,s0)),up=lerp(360,115,clamp(s0/178,0,1))*(.8+.2*p.sk),s=s0<lim?Math.min(lim,s0+up*sl*dt):Math.max(lim,s0-300*dt);
 p.trn=Math.max(sstep(.7,1.9,ad)*sstep(60,130,s0)*.7,(p.trn||0)-dt*3.4);p.vx=Math.cos(a)*s;p.vy=Math.sin(a)*s;face(p,lerp(Math.cos(a),vx/w0,.35),lerp(Math.sin(a),vy/w0,.35),dt,lerp(6.6,5.6,sstep(60,165,s0)))}
/* الكرة بعيدة عن رجله: بيلحقها قبل ما يكمّل لوين بده */
function steer(p,vx,vy,dt){const o_=G.ball;if(o_.own===p&&!o_.hd&&G.state==='play'){p.wx=vx;p.wy=vy;const dx=o_.x-p.x,dy=o_.y-p.y,d=hyp(dx,dy)||1,f=clamp(p.spd/172,0,1),R0=REACH+5*f,w=sstep(R0,R0+9,d);if(w>0){const m=hyp(vx,vy),cx=dx/d,cy=dy/d,q=m||1,x=lerp(vx/q,cx,w),y=lerp(vy/q,cy,w),n=hyp(x,y)||1,t=Math.max(m,lerp(m,Math.min(178,hyp(o_.vx,o_.vy)+45),w));vx=x/n*t;vy=y/n*t}}
 if(p===G.leg&&!G.auto&&G.state!=='goal')return steerLeg(p,vx,vy,dt);const b_=G.ball.own,s0=hyp(p.vx,p.vy),u=isCtrl(p),a=dt*(u?lerp(9.5,5.6,clamp((s0-60)/115,0,1)):lerp(7.5,4.8,clamp((s0-60)/115,0,1)))*(p.bump>0?.55:1);/* الجسم إله وزن: ما بيقلب اتجاهه فجأة. بيفرمل وهو بيلف جسمه، وبعدها بينطلق */
 const w0=hyp(vx,vy),tr=s0>40&&w0>25?sstep(.15,-.75,(p.vx*vx+p.vy*vy)/(s0*w0)):0;p.trn=Math.max(tr,(p.trn||0)-dt*3.2);
 let ax=(vx-p.vx)*Math.min(1,a),ay=(vy-p.vy)*Math.min(1,a);const am=hyp(ax,ay),lim=(u?880:600)*lerp(1,u?b_===p?.62:.74:b_===p?.5:.6,p.trn)*dt;if(am>lim){ax*=lim/am;ay*=lim/am}p.vx+=ax;p.vy+=ay;const s=hyp(p.vx,p.vy),b=G.ball;
 if(p.trn>.25&&w0>25&&(b.own===p||s>30)){face(p,vx,vy,dt,7.2);return}
 if(b.own!==p&&(p.gk?p.dive<=0:s<58))face(p,b.x-p.x,b.y-p.y,dt,6);else if(s>14)face(p,p.vx,p.vy,dt,lerp(12,6.5,clamp((s-60)/115,0,1)))}
function startSlide(p){if(p.slide>0||p.stun>0||p.fall>0||p.jump>0)return;const b=G.ball,lx=b.own?b.own.vx*.16:b.vx*.12,ly=b.own?b.own.vy*.16:b.vy*.12,dx=b.x+lx-p.x,dy=b.y+ly-p.y,d=hyp(dx,dy)||1;p.sx=d<130?dx/d:p.fx;p.sy=d<130?dy/d:p.fy;p.fx=p.sx;p.fy=p.sy;p.slide=.55;p.sv=clamp(hyp(p.vx,p.vy)+70,170,250);p.hitF=0;S.tone(260,90,.2,.12,'sawtooth')}
/* قطع بالرجل: خطوة وحدة سريعة ومدّة رجل على الكرة. إذا ما صابت، بتتأخر لحظة */
/* ---------- الاحتكاك ---------- */
/* سرعة اصطدام o بـ p: كم واحد فيهم داخل عالثاني */
const impact=(o,p)=>{const dx=p.x-o.x,dy=p.y-o.y,d=hyp(dx,dy)||1;return Math.max(0,((o.vx-p.vx)*dx+(o.vy-p.vy)*dy)/d)};
/* رجل المدافع لازم تمر بجسم اللاعب عشان توصل الكرة؟ */
const through=(o,p,b)=>{const dx=b.x-o.x,dy=b.y-o.y,l=dx*dx+dy*dy||1,u=((p.x-o.x)*dx+(p.y-o.y)*dy)/l;return u>.05&&u<1&&hyp(o.x+dx*u-p.x,o.y+dy*u-p.y)<5.5},FOULV=60;
/* فقدان توازن: على قد الضربة وباتجاهها */
function knock(o,p,st){const c=impact(o,p),dx=p.x-o.x,dy=p.y-o.y,d=hyp(dx,dy)||1;p.vx+=dx/d*c*.25;p.vy+=dy/d*c*.25;p.stun=Math.max(p.stun,st);p.bump=.3;p.cd=.55;p.bs=(dx*p.fy-dy*p.fx)/d;if(c>70||st>.4)p.trip=1}
function tackle(p){if(p.lng>0||p.slide>0||p.stun>0||p.fall>0||p.jump>0||p.cd>.3)return;const b=G.ball,l=.12,ox=b.own?b.own.vx:b.vx,oy=b.own?b.own.vy:b.vy,dx=b.x+ox*l-p.x,dy=b.y+oy*l-p.y,d=hyp(dx,dy)||1;if(d<75){p.sx=dx/d;p.sy=dy/d}else{p.sx=p.fx;p.sy=p.fy}p.fx=p.sx;p.fy=p.sy;p.lng=.3;p.tak=.45;p.hitF=0;p.sv=clamp(hyp(p.vx,p.vy)*.6+75+Math.min(d,50),110,215)}
function toast(h,ms=1200,goal){if(typeof S!=="undefined"&&S.mute)return;h=typeof tr==="function"?tr(h):h;const e=$('#toast');e.innerHTML=h;e.className='on'+(goal?' goal':'');clearTimeout(toast.t);toast.t=setTimeout(()=>e.className=goal?'goal':'',ms)}
const minute=()=>Math.min(G.half*45,Math.floor((G.half-1)*45+G.t/G.hl*45)+1);
/* ---------- التوقفات: خطأ، تسلل، ركنية، تماس، ركلة مرمى، جزاء ---------- */
const RSN={throw:'رمية تماس',corner:'ركنية!',gk:'ركلة مرمى',free:'ركلة حرة',pen:'ركلة جزاء!',off:'تسلل!'};
const noMoves=()=>{for(const p of G.all){p.mk='';p.spin=0}};
function restart(kind,t,x,y,msg,st){if(G.net||G.state!=='play')return;const b=G.ball;G.state='dead';G.st=st??1.15;G.poss=t;b.shot=0;b.to=null;b.own=null;G.offs=null;eachSide(()=>{G.charge=0;G.chK=''});noMoves();
 const k=kind==='off'?'free':kind;G.rs={kind:k,t,x,y};if(kind==='corner')G.stats.co[t]++;toast((msg||RSN[kind])+'<small>'+G.teams[t].n+'</small>',msg?1700:1000);S.whistle(1);
 const r=G.refs[0];r.sig=1.6;r.sk=kind==='pen'?'pen':'dir';r.sd=sgn(t);if(kind==='off'||kind==='throw'){const l=G.refs[y<CY?1:2],m=kind==='off'?G.refs[t===1?1:2]:l;m.sig=1.8;m.sk='flag'}}
function offside(p){if(G.net)return;G.stats.of[p.t]++;const b=G.ball;b.own=null;restart('off',1-p.t,clamp(p.x,30,PW-30),clamp(p.y,30,PH-30))}
/* sev من سرعة الاحتكاك ونوعه: فوق .55 إنذار، فوق .86 طرد. c = سرعة الضربة، وبتحدد كيف بيوقع */
function foul(o,v,sev,hit=90){if(G.net)return;if(G.state!=='play')return;const x=clamp(v.x,20,PW-20),y=clamp(v.y,20,PH-20),t=v.t,pen=fwd(t,x)>PW-BOXD&&Math.abs(y-CY)<BOXW;G.stats.fo[o.t]++;rate(o,-.2);
 v.fall=v.fT=clamp(.85+hit/190,1,1.9);v.fx||=1;{const dx=v.x-o.x,dy=v.y-o.y,d=hyp(dx,dy)||1;v.fb=(dx*v.fx+dy*v.fy)/d<-.35?1:0;v.bs=(dx*v.fy-dy*v.fx)/d;v.vx+=dx/d*hit*.3;v.vy+=dy/d*hit*.3}o.fc=(o.fc||0)+1;o.slide=0;o.stun=.5;let card='';const last=fwd(t,x)>PW-520&&!act(o.t).some(q=>!q.gk&&q!==o&&fwd(t,q.x)>fwd(t,x));
 if(sev>.86||(last&&sev>.42))card='r';else if(sev>.55||o.fc>2&&!o.yc)card='y';
 if(card==='y'){o.yc++;G.stats.yc[o.t]++;if(o.yc>1)card='r2'}
 const nm=o.name,c=card==='y'?'<i class="cd y"></i>إنذار':card?'<i class="cd r"></i>طرد!':'';
 restart(pen?'pen':'free',t,pen?(t===0?PW-SPOT:SPOT):x,pen?CY:y,(pen?'ركلة جزاء!':c||'خطأ')+(c?'<small>'+(pen?c+' · ':'')+nm+'</small>':''),card?2.6:pen?2.2:1.7);
 if(card){const r=G.refs[0];r.sig=2.4;r.sk=card==='y'?'yellow':'red';r.at=o}
 if(card&&card!=='y'){G.stats.rc[o.t]++;rate(o,-1.5);G.rs.exp=o}}
/* ---------- الدكة والتبديلات ---------- */
/* كل إشي بيخص اللاعب نفسه (مش مكانه بالملعب). التبديل بيحطه بمكان ثاني، فالرسم والشبكة ما بيتغيّروا */
const IDK=[...LFACE,'pid','role','dz','str','dts','celp'];
/* لاعب بغير مركزه: أبطأ شوي وأقل دقة */
function fitPos(p){if(p===G.leg)return;const w=p.role!==SROLE(p.i);p.sk=w?.97:1;p.pa=w?1.15:1;p.sh=w&&p.i>7?1.1:1}
const tired=p=>p===G.leg?1:.92+.08*p.fe;
/* xi = رقم اللاعب بالقائمة لكل خانة. بيرجّع عدد اللي دخلوا، أو -1 إذا ما بزبط */
function applyXI(t,xi){const P=G.pl[t],B=G.bench[t],rec=new Map(),nw=[];for(const p of P)rec.set(p.pid,{o:p,k:IDK.map(k=>p[k]),off:p.off,yc:p.yc,fe:p.fe});for(const b of B)rec.set(b.pid,{b,k:IDK.map(k=>b[k]),off:false,yc:0,fe:1});
 for(const d of xi){const r=rec.get(d);if(!r||r.b&&r.b.out)return -1;if(r.b)nw.push(r)}
 const lv=P.filter(p=>!xi.includes(p.pid));if(lv.some(p=>p.off||p===G.leg)||nw.length>MAXS-G.nsub[t])return -1;
 const gone=lv.map(p=>{const o={out:true};IDK.forEach(k=>o[k]=p[k]);return o}),names=nw.map((r,i)=>[r.b.name,gone[i].name]);
 P.forEach((p,i)=>{if(p.pid===xi[i])return;const r=rec.get(xi[i]);IDK.forEach((k,j)=>{if(r.k[j]===undefined)delete p[k];else p[k]=r.k[j]});p.off=r.off;p.yc=r.yc;p.fe=r.fe;if(p.off){p.x=HX;p.y=-400}fitPos(p)});
 G.bench[t]=[...B.filter(b=>!xi.includes(b.pid)),...gone];G.nsub[t]+=nw.length;G.on[t]=P.filter(p=>!p.off);G.as=null;G.cut=true;legFace();setCtrl();
 if(names.length)toast('تبديل '+G.teams[t].n+'<small>'+names.map(n=>'دخل '+n[0]+' وطلع '+n[1]).join('<br>')+'</small>',2400);return nw.length}
/* مدرب الكمبيوتر: بيطلّع أكثر واحد تعبان وبيدخّل واحد من نفس المركز */
function aiSubs(t){const m=minute(),n=G.nsub[t];if(m<57||n>=MAXS||n>=(m<72?2:4)||rnd()>.55)return;
 const o=act(t).filter(p=>!p.gk&&p!==G.leg&&p.fe<.8).sort((a,b)=>a.fe-b.fe+(b.yc-a.yc)*.06).find(p=>G.bench[t].some(b=>!b.out&&b.role===p.role));if(!o)return;
 const b=G.bench[t].find(b=>!b.out&&b.role===o.role);applyXI(t,G.pl[t].map(p=>p===o?b.pid:p.pid))}
/* بينادى لما توقف الكرة. الأونلاين بدون تبديلات لهلأ */
function subs(){if(G.net||G.demo||G.edt||G.vs&&G.srv)return;for(const t of[0,1]){if(G.sub[t]){const x=G.sub[t];G.sub[t]=null;if(applyXI(t,x)<0)toast('ما زبط التبديل',1500)}else if(G.auto||(G.leg?1:t===1&&!G.vs))aiSubs(t)}}
function sendOff(o){o.off=true;G.on[o.t]=G.on[o.t].filter(q=>q!==o);o.x=HX;o.y=-400;if(G.leg===o&&!G.auto)legOut('red');if(G.ctrl===o)setCtrl()}
/* ترتيب اللاعبين للكرة الثابتة */
function setup(){const r=G.rs,b=G.ball,t=r.t,s=sgn(t),gx=goalX(t),D=Math.abs(gx-r.x);if(r.exp){sendOff(r.exp);r.exp=null}
 for(const q of G.all){q.stun=q.slide=q.dive=q.fall=q.jump=q.bump=q.tak=q.kickT=q.rn=q.lng=q.kw=q.wl=q.wj=q.fb=0;q.kf=null;q.vx=q.vy=0;q.cd=0}
 Object.assign(b,{x:r.x,y:r.y,z:0,vx:0,vy:0,vz:0,cu:0,own:null,shot:0,to:null,last:t});
 const box=r.kind==='corner'||(r.kind==='free'&&D<620),kick=r.kind==='gk'?G.pl[t][0]:G.leg&&t===0&&!G.auto&&!G.leg.off&&((r.kind==='pen'||r.kind==='free'&&D<620)&&(G.leg.i>4||G.leg.i&&G.tr>=75)||r.kind==='corner'&&G.leg.i>5&&G.leg.i<10)?G.leg:r.kind==='pen'?(G.pl[t][ST].off?near(t,r.x,r.y):G.pl[t][ST]):r.kind==='corner'||(r.kind==='free'&&D<620)?[7,6,8,9,5].map(i=>G.pl[t][i]).find(q=>!q.off):near(t,r.x,r.y);r.p=kick;
 let n=0,m=0;const wall=r.kind==='free'&&D<620?(D<420?4:3):0,wd=hyp(gx-r.x,CY-r.y)||1,wx=(gx-r.x)/wd,wy=(CY+(r.y<CY?-34:34)-r.y)/wd;
 for(const q of G.all){if(q.off)continue;if(q===kick)continue;if(q.gk){const own0=goalX(1-q.t);q.x=own0+sgn(q.t)*(q.t===t?120:r.kind==='pen'?3:14);q.y=CY+(q.t===t?0:r.kind==='corner'?0:wall?(r.y<CY?14:-14):0);q.fx=sgn(q.t);q.fy=0;continue}
  let[x,y]=homeXY(q,{x:r.x,y:r.y});
  if(r.kind==='pen'){const w=(q.i*97+q.t*50)%700;x=gx-s*(BOXD+16+(q.i%3)*14);y=CY-350+w}
  else if(box&&q.t===t){if(q.i===2||q.i===3||q.i>=5){x=gx-s*(95+(n*53)%150);y=CY+((n*71)%250)-120;n++}else{x=HX+s*(q.i===1?120:-40);y=CY+(q.i===1?-160:160)}}
  else if(box){if(wall&&m<wall&&q.i>=5){const o=(m-(wall-1)/2)*12.5;x=r.x+wx*R915-wy*o;y=r.y+wy*R915+wx*o;q.wl=1}else if(q.i!==ST){x=gx-s*(62+(m*47)%150);y=CY+((m*67)%230)-110}else{x=HX+s*60}m++}
  else if(r.kind==='throw'&&q.t===t){const k=act(t).filter(e=>e!==kick&&!e.gk).sort((a,c)=>hyp(a.x-r.x,a.y-r.y)-hyp(c.x-r.x,c.y-r.y)).indexOf(q);if(k>=0&&k<3){x=r.x+[s*130,-s*120,s*20][k];y=r.y+(r.y<CY?1:-1)*[90,110,190][k]}}
  if(q.t!==t&&r.kind!=='gk'){const dx=x-r.x,dy=y-r.y,d=hyp(dx,dy)||1,md=r.kind==='throw'?70:R915;if(d<md){x=r.x+dx/d*md;y=r.y+dy/d*md}}
  if(r.kind==='gk'&&q.t!==t)x=t===0?Math.max(x,BOXD+40):Math.min(x,PW-BOXD-40);
  q.x=clamp(x,12,PW-12);q.y=clamp(y,12,PH-12);const fx=r.x-q.x,fy=r.y-q.y,f=hyp(fx,fy)||1;q.fx=fx/f;q.fy=fy/f}
 spread();const tx=r.kind==='throw'?0:gx-r.x,ty=r.kind==='throw'?(r.y<CY?1:-1):CY-r.y,l=hyp(tx,ty)||1,back=r.kind==='throw'?0:r.kind==='pen'?46:34;kick.fx=tx/l;kick.fy=ty/l;kick.x=r.x-kick.fx*back;kick.y=r.y-kick.fy*back;if(r.kind==='throw'){kick.thr=9;b.z=38}
 const rf=G.refs[0];rf.x=clamp(r.x-s*110,30,PW-30);rf.y=clamp(r.y+(r.y<CY?150:-150),30,PH-30);if(r.kind==='pen'){rf.x=r.x-s*20;rf.y=CY-150}rf.vx=rf.vy=0;
 b.lastP=kick;if(!G.leg)eachSide(()=>{G.ctrl=t===G.ut&&!kick.gk?kick:near(G.ut,r.x,r.y,kick)});G.state='set';G.st=0;G.kick=null;G.setWait=isUser(kick)||((G.vs||t===0)&&!G.auto&&!G.leg)?11:1.1+rnd()*.7;G.cut=true;clearHits();offLine()}
const spread=()=>{for(let k=0;k<3;k++)for(let i=0;i<22;i++)for(let j=i+1;j<22;j++){const p=G.all[i],q=G.all[j];if(p.off||q.off||p.gk||q.gk)continue;const dx=q.x-p.x,dy=q.y-p.y,d=hyp(dx,dy);if(d<12&&(p.wl||0)+(q.wl||0)<2){const m=(12.5-d)/2,u=d>.1?dx/d:1,v=d>.1?dy/d:0;p.x-=u*m;p.y-=v*m;q.x+=u*m;q.y+=v*m}}for(const q of G.all)q.wl=0};
function stepSet(dt){const r=G.rs,p=r.p,b=G.ball,u=!G.auto&&(G.vs||p.t===0)&&(!G.leg||p===G.leg);side(p.t);G.st+=dt;const D=hyp(goalX(p.t)-r.x,CY-r.y),m=hyp(inp.x,inp.y);
 for(const q of G.all){if(q.off||q===p)continue;if(q.gk&&q.t!==p.t){moveP(q,goalX(1-q.t)+sgn(q.t)*(r.kind==='pen'?3:14),q.y,60,dt)}else if(r.kind==='corner'||r.kind==='free'){q.wob+=dt*2;steer(q,Math.sin(q.wob*2+q.i)*16*(D<620?1:0),Math.cos(q.wob*1.7+q.i*2)*16*(D<620?1:0),dt)}else steer(q,0,0,dt);q.x+=q.vx*dt;q.y+=q.vy*dt;anim(q,dt)}
 if(!G.kick){let k=null;
  if(u){if(m>.3&&r.kind!=='pen')face(p,inp.x,inp.y,dt,4);
   const kind=G.chK||(inp.shootHeld?'shoot':inp.lobHeld?'lob':'');if(inp.shootHeld||inp.lobHeld){G.chK=kind;G.charge=Math.min(1,G.charge+dt/.95)}
   const lane=m>.25?[inp.x,inp.y]:[p.fx,p.fy];
   if(inp.passHit)k={k:'pass',a:lane};else if(inp.thruHit)k={k:'thru',a:lane};else if(G.chK==='lob'&&(inp.lobRel||G.charge>=1))k={k:'lob',pw:G.charge,a:lane};else if(G.chK==='shoot'&&(inp.shootRel||G.charge>=1))k={k:r.kind==='free'&&D<700||r.kind==='pen'?'shoot':'lob',pw:Math.max(.15,G.charge),aim:inp.y,fin:inp.mod,a:lane};
   if(k&&r.kind==='pen'){k.k='shoot';k.pw=clamp(k.pw??.5,.3,1);k.aim=inp.y}}
  if(!k&&G.st>G.setWait)k=aiSet(p,r,D);
  if(k){G.kick=k;G.kt=r.kind==='throw'?.28:.42;G.charge=0;G.chK='';if(r.kind==='pen'){const g=G.pl[1-p.t][0],oi=G.vs?G.U[1-p.t].inp:inp,mg=g===G.leg&&!G.auto,lk=(G.vs||p.t===1)&&!G.auto&&(!G.leg||mg)&&Math.abs(oi.y)>.3?Math.sign(oi.y):0;g.guess=lk||mg?lk:(rnd()<.4?0:rnd()<.5?-1:1)}}}
 else{G.kt-=dt;const k=G.kick;if(r.kind!=='throw'){const dx=b.x-p.x,dy=b.y-p.y,d=hyp(dx,dy);const v=Math.max(0,d-9)/Math.max(G.kt,.03);p.vx=dx/(d||1)*Math.min(v,150);p.vy=dy/(d||1)*Math.min(v,150);p.x+=p.vx*dt;p.y+=p.vy*dt}
  if(r.kind!=='throw'){p.kw=Math.max(.001,G.kt<.26?G.kt:0);p.kickP=1}
  if(G.kt<=0){G.state='play';p.kw=0;p.vx*=.3;p.vy*=.3;G.setT=G.time;const o={free:r.kind==='throw'||r.kind==='gk'||r.kind==='corner',err:isUser(p)?5:12*lvOf(p).noise,thr:r.kind==='throw'};G.kick=null;p.thr=0;b.own=null;
   if(k.k==='shoot'){/* الحائط بينط مع الركلة */if(r.kind==='free')for(const q of G.all)if(q.wl&&!q.off){q.jump=.55;q.jz=42;q.wj=1}const aim=Math.abs(k.aim||0)>.2?clamp(k.aim*1.2,-1,1)*.88:r.kind==='pen'?(rnd()<.5?-.6:.6):b.y<CY?.7:-.7;shoot(p,k.pw,aim,r.kind==='pen'?.55:lvOf(p).noise*.75,{fin:r.kind==='free'})}
   else{const pw=k.pw??.5,kind=k.k==='pass'?'ground':k.k;let q;if(r.kind==='corner'&&kind==='lob'||r.kind==='free'&&D<620&&kind==='lob'){const s=sgn(p.t),gx=goalX(p.t),tx=gx-s*(75+rnd()*70),ty=b.y+(CY-b.y)*(.55+pw*.75);q=near(p.t,tx,ty,p);pass(p,q,'cross',{...o,tx:lerp(tx,q.x,.5),ty:lerp(ty,q.y,.5)})}
    else{q=k.q||passTarget(p,k.a[0],k.a[1],kind,pw)||near(p.t,b.x+p.fx*200,b.y+p.fy*200,p);pass(p,q,kind==='lob'&&o.thr?'ground':kind,{...o,dx:k.a[0],dy:k.a[1]})}}
   G.poss=p.t;return}}
 if(r.kind==='throw')p.thr=1;anim(p,dt)}
function aiSet(p,r,D){const s=sgn(p.t);if(r.kind==='pen')return{k:'shoot',pw:.4+rnd()*.35,aim:(rnd()<.5?-1:1)*(.5+rnd()*.35)};if(r.kind==='free'&&D<480&&Math.abs(r.y-CY)<330&&rnd()<.7)return{k:'shoot',pw:.45+rnd()*.3,aim:(rnd()<.5?-1:1)*(.5+rnd()*.4)};
 if(r.kind==='corner'||r.kind==='free'&&D<620)return{k:'lob',pw:.2+rnd()*.6,a:[0,0]};
 let q=null,bs=-1e9;for(const e of act(p.t)){if(e===p||e.gk||isOff(e)&&r.kind==='free')continue;const d=hyp(e.x-r.x,e.y-r.y);if(r.kind==='throw'&&d>330)continue;const sc=Math.min(openAt(p.t,e.x,e.y),140)+Math.min(laneBlock(p,e),50)-d*.12+(e.x-r.x)*s*.08+rnd()*30;if(sc>bs){bs=sc;q=e}}
 const far=r.kind==='gk'&&rnd()<.45;if(far){const l=act(p.t).filter(e=>e.i>5);q=l[rnd()*l.length|0]}q||=near(p.t,r.x,r.y,p);return{k:far?'lob':'pass',q,a:[s,0]}}
/* ---------- هدف ---------- */
function goal(t){if(G.net)return;const lp=G.ball.lastP,og=lp&&lp.t!==t,p=lp;G.score[t]++;const m=minute(),as=!og&&G.as&&G.as!==p&&G.as.t===t&&G.time-G.asT<9?G.as:null;G.goals.push({t,num:p?p.num:'',nm:p?p.name:'',as:as?as.name:'',og,m});G.state='goal';G.st=0;G.sc=og?null:p;G.scT=t;G.shake=9;noMoves();G.poss=t;G.offs=null;
 if(!og&&p)rate(p,1.1,'g');if(as)rate(as,.7,'a');if(G.leg&&!G.auto){const i=G.leg.i;if(t)G.lr.gc++;G.lr.r=clamp(G.lr.r+(t===0?.12:i?i<5?-.22:-.15:-.3),3,10);G.cm=clamp(G.cm+(t?-3:4),0,100)}
 G.gi={nm:p?p.name:'',num:p?p.num:'',og:og?1:0,as:as?as.name:'',m};startCel(t);S.whistle(1);hud()}
/* الشبك بيوقف الكرة بمرونة: بتغرز فيه حسب قوتها، بترجع شوي، وبتنزل عالأرض. وما بتقدر تخترقه */
function netBall(b,dt){b.x+=b.vx*dt;b.y+=b.vy*dt;b.z=Math.max(0,b.z+b.vz*dt);b.vz-=GRAV*dt;if(b.z<=0&&b.vz<0){b.vz=b.vz<-30?-b.vz*.45:0;b.vx*=.9;b.vy*=.9}
 const s=G.scT===0?1:-1,gx=goalX(G.scT),dep=Math.max(10,36-b.z*.42),o=(b.x-gx)*s,sy=Math.sign(b.y-CY),side_=Math.abs(b.y-CY)-(GH-4),top=b.z-(BAR-6),damp=k=>{const q=Math.exp(-k*dt);b.vx*=q;b.vy*=q;b.vz*=q};
 if(o>dep){const q=o-dep;b.vx-=s*q*300*dt;damp(9);if(q>13){b.x=gx+s*(dep+13);if(b.vx*s>0)b.vx=0}}if(o<4&&b.vx*s<0)b.vx*=-.3;
 if(side_>0){b.vy-=sy*side_*300*dt;damp(7);if(side_>6){b.y=CY+sy*(GH+2);if(b.vy*sy>0)b.vy=0}}if(top>0){b.vz-=top*260*dt;damp(5);if(top>5){b.z=BAR-1;b.vz=Math.min(0,b.vz)}}
 b.vx*=Math.exp(-1.2*dt);b.vy*=Math.exp(-1.2*dt)}
/* ---------- الذكاء: صاحب الكرة ---------- */
function thruSpot(p,q){const s=sgn(p.t),x=q.x+s*170,y=q.y+(CY-q.y)*.12;if(fwd(p.t,x)>PW-60||isOff(q))return-1e9;let me=170/160,op=1e9;for(const o of act(1-p.t))op=Math.min(op,(hyp(o.x-x,o.y-y)-10)/(o.gk?150:150));return(op-me)*190+Math.min(laneBlock(p,{x,y}),45)*1.6+fwd(p.t,x)*.03}
function aiOwner(p,dt){
 const b=G.ball,s=sgn(p.t),gx=goalX(p.t),lv=lvOf(p),D=hyp(gx-p.x,CY-p.y),dx0=Math.abs(gx-p.x);p.think-=dt;
 let press=1e9;for(const o of act(1-p.t)){if(o.gk)continue;const d=hyp(o.x-p.x,o.y-p.y);if(d<press)press=d}
 if(G.leg&&p.t===0&&G.call>0&&p.ownT>.25){const q=G.leg,d=hyp(q.x-p.x,q.y-p.y);if(G.ck==='shoot'){if(D<520){G.call=0;shoot(p,.45+rnd()*.35,(rnd()<.5?-1:1)*(.4+rnd()*.45),lv.noise);return}}
  else if(!q.off&&d>45&&!isOff(q)&&(G.ck==='lob'||laneBlock(p,q)>10)){const box=Math.abs(gx-q.x)<320&&Math.abs(p.y-CY)>200,k=G.ck==='lob'?(box?'cross':'lob'):G.ck==='thru'?'thru':d>520?'lob':'ground';G.call=0;pass(p,q,k,{err:7,pw:k==='ground'&&d>240?.5:0});return}}
 if(p.think<=0){p.think=lv.think*(.7+rnd()*.6);
  const ang=Math.abs(p.y-CY)/(dx0+40);
  if(D<440&&ang<1.7&&rnd()<(D<200?.85:D<300?.42:.10)*(press<36?1.15:1)){const gk=G.pl[1-p.t][0],far=(gk.y>CY?-1:1);shoot(p,.3+rnd()*.45,far*(.45+rnd()*.5)*(rnd()<.8?1:-1),lv.noise,{fin:D<330&&rnd()<.35});return}
  /* عرضية من الطرف */
  if(dx0<430&&Math.abs(p.y-CY)>270&&rnd()<.5){const c=act(p.t).filter(q=>q!==p&&!q.gk&&Math.abs(gx-q.x)<300&&Math.abs(q.y-CY)<190);if(c.length){const q=c[rnd()*c.length|0];pass(p,q,'cross',{err:lv.noise*26,tx:q.x+s*28,ty:q.y});return}}
  if(press<56||rnd()<(G.leg&&p.t===0?.34:.2)){let best=null,bs=-1e9,kind='ground';for(const q of act(p.t)){if(q===p||q.gk||isOff(q))continue;const d=hyp(q.x-p.x,q.y-p.y);if(d<60||d>640)continue;
    const sc=(q.x-p.x)*s*.34+Math.min(openAt(p.t,q.x,q.y),130)*.85+Math.min(laneBlock(p,q),50)*2.1-d*.14+rnd()*34-(d>430?25:0)+(q===G.leg?26:0);if(sc>bs){bs=sc;best=q;kind='ground'}
    if(q.i>5&&(q.x-p.x)*s>-60&&d<520){const t=thruSpot(p,q)+rnd()*30+30;if(t>bs){bs=t;best=q;kind='thru'}}}
   if(best&&(bs>95||press<36)){pass(p,best,kind,{err:lv.noise*22,auto:1});return}
   if(press<36&&fwd(p.t,p.x)<420){kickDir(p,s,(rnd()-.5)*1.2,.9);return}}}
 let ax=(gx-s*80-p.x)/D,ay=(CY+(p.i%2?1:-1)*60-p.y)/D;if((p.i===8||p.i===9)&&dx0>330)ay*=.15;for(const o of act(1-p.t)){const dx=p.x-o.x,dy=p.y-o.y,d=hyp(dx,dy);if(d<100&&dx*s<18){const w=(100-d)/100;ay+=(dy>=0?1:-1)*w*1.35;ax-=s*w*.2}}
 if(p.y<44)ay=Math.max(ay,.3);if(p.y>PH-44)ay=Math.min(ay,-.3);
 const n=hyp(ax,ay)||1,v=(press>110?152:136)*G.k[p.t];steer(p,ax/n*v,ay/n*v,dt)}
/* ---------- الحارس ---------- */
const GKUP=.85;/* ثواني القيام بعد الارتماء */
function predict(px){const s=copyB(),dir=Math.sign(px-s.x)||1;for(let t=0;t<1.8;t+=1/60){if((px-s.x)*dir<=0)return[s.y,s.z,t];fly(s,1/60)}return null}
function keeper(p,dt){
 const b=G.ball,own0=goalX(1-p.t),s=sgn(p.t),lv=lvOf(p),B=b.own;p.fallk=(p.fallk||0)-dt;
 if(p.dive>0){p.dT+=dt;const f=p.dT<.32?1:Math.max(0,1-(p.dT-.32)*3.2);p.vy=p.dvy*f;p.vx*=.93;return}
 if(p.fallk>0){steer(p,0,0,dt);return}
 if(p===G.leg&&!G.auto)return keeperCtl(p,dt);
 if(B===p){p.think-=dt;const u=p.t===G.ut&&!G.auto&&!G.leg;steer(p,p.ownT<.7?s*45:0,0,dt);
  let k=null;if(u&&p.ownT>.3){const a=[inp.x||s,inp.y];if(inp.passHit||inp.thruHit)k={q:passTarget(p,a[0],a[1]),k:'ground'};else if(inp.lobRel||inp.shootRel)k={q:passTarget(p,a[0],a[1],'lob',.6),k:'lob'}}
  const pr_=b.hd?0:act(1-p.t).reduce((a,o)=>Math.min(a,hyp(o.x-p.x,o.y-p.y)),999);if(!k&&p.ownT>(b.hd?u?5:1.5:pr_<95?.12:.7)){let q=null,bs=-1e9;for(const m of act(p.t)){if(m.gk)continue;const sc=Math.min(openAt(p.t,m.x,m.y),170)+Math.min(laneBlock(p,m),60)-hyp(m.x-p.x,m.y-p.y)*.09+rnd()*30;if(sc>bs){bs=sc;q=m}}k={q,k:!b.hd&&pr_<70||hyp(q.x-p.x,q.y-p.y)>420?'lob':'ground'}}
  if(k&&k.q){b.z=2;pass(p,k.q,k.k,{err:12})}return}
 /* تسديدة: ردة فعل، توقّع نقطة العبور، خطوة جانبية أو ارتماء */
 if(b.shot&&b.shot-1!==p.t&&b.vx*-s>60){b.rx+=dt;const q=predict(p.x);if(q&&b.rx>(p.lk||lv.react)){let[y,z,tm]=q;const gs=G.time-(G.setT||-9)<1.2&&p.guess?p.guess:0;if(gs){y=CY+gs*44;z=12}else y+=(p.err||0)*clamp(tm*3,0,1);const dy=y-p.y,ady=Math.abs(dy);
   if(ady<GH*1.7&&Math.abs(y-CY)<GH+7&&z<BAR+7){if((ady>13||z>40)&&inOwn(p)){const need=.14+Math.max(0,ady-24)/lv.dive;if(tm<=need+.06||gs){p.dive=.82;p.dT=0;p.dh=clamp(z,3,46);p.dv=Math.sign(dy)||1;p.dvy=clamp((ady-26)/Math.max(tm,.1),0,lv.dive)*p.dv;p.guess=0;return}}
    p.vy=clamp(dy*7,-95,95);p.vx*=.9;return}}
  steer(p,0,0,dt);return}
 p.guess=0;
 /* كرة ورا الدفاع: بيطلع من منطقته إذا بيوصلها قبل المهاجم */
 {const gd=PW-fwd(1-p.t,b.x);if(!B&&!mate_(p)&&!b.shot&&b.z<34&&gd<560&&gd>BOXD-30){const m=meet(p,158,12),md=PW-fwd(1-p.t,m[0]);if(md<520&&m[2]<2.2){let ot=9;for(const o of act(1-p.t))if(hyp(o.x-m[0],o.y-m[1])<420)ot=Math.min(ot,meet(o,168,12)[2]);if(m[2]<ot-.06){moveP(p,m[0],m[1],162,dt,4);return}}}}
 const inBox=fwd(1-p.t,b.x)>PW-BOXD+20&&Math.abs(b.y-CY)<BOXW-60,mate=b.to&&b.to.t===p.t;
 if(!B&&!mate&&inBox||!B&&b.to===p){const m=meet(p,150,16);let ot=9;for(const o of act(1-p.t))ot=Math.min(ot,hyp(o.x-m[0],o.y-m[1])/160);if(b.to===p||m[2]<ot-.05||hyp(b.x-own0,b.y-CY)<110){moveP(p,m[0],m[1],158,dt,4);return}}
 if(!B&&!mate&&b.z>20&&fwd(1-p.t,b.x)>PW-620){const s2=copyB();let t=0;while(t<2.5&&!(s2.z<48&&s2.vz<0)){fly(s2,.04);t+=.04}if(hyp(s2.x-own0,s2.y-CY)<150&&hyp(s2.x-p.x,s2.y-p.y)/135<t+.1){moveP(p,s2.x,s2.y,142,dt,4);return}}
 /* انفراد: بيطلع يضيّق الزاوية */
 if(B&&B.t!==p.t&&inBox){const cover=act(p.t).some(q=>!q.gk&&hyp(q.x-B.x,q.y-B.y)<46&&fwd(1-p.t,q.x)>fwd(1-p.t,B.x)-10),d=hyp(b.x-own0,b.y-CY);if(!cover&&d<330){const g=clamp(d*.55,30,150);moveP(p,own0+(b.x-own0)/d*g,CY+(b.y-CY)/d*g,150,dt);return}}
 const dx=b.x-own0,dy=b.y-CY,d=hyp(dx,dy)||1,o=d>900?150:clamp(d*.15,16,88);moveP(p,own0+s*Math.max(9,Math.abs(dx)/d*o),CY+clamp(dy/d*o*1.15,-GH+20,GH-20),d<500?112:80,dt,14)}
const mate_=p=>{const q=G.ball.to;return!!q&&q.t===p.t&&q!==p};
/* مكان الحارس الطبيعي: على الخط بين الكرة ونص المرمى */
const gkHome=p=>{const b=G.ball,own0=goalX(1-p.t),dx=b.x-own0,dy=b.y-CY,d=hyp(dx,dy)||1,o=d>900?150:clamp(d*.15,16,88);return[own0+sgn(p.t)*Math.max(9,Math.abs(dx)/d*o),CY+clamp(dy/d*o*1.15,-GH+20,GH-20)]};
/* كن أسطورة: إنت الحارس. العصا بتحركك، تسديد = ارتماء باتجاه العصا، تمرير (مطوّل) = اطلع عالكرة.
   اتجاه العصا بيختار الزاوية: شمال أو يمين، ومعها لقدام = فوق، لورا = تحت. ووقت الصد: لقدام = صدّة لقدام، لورا = بتطلع برّا.
   بيقدر يطلع من المربع، بس برّاه بيلعب برجله. إذا تركت العصا بيرجع لمكانه لحاله. والكرة بإيدك: تمرير رمية، ورفعة أو تسديد بتشوتها بعيد */
function keeperDive(p,sd,q,k){const ok=q&&Math.sign(q[0]-p.y)===sd,a=ok?Math.abs(q[0]-p.y):0,up=inp.x>.3?1:inp.x<-.3?-1:0;p.dive=.82;p.dT=0;p.dv=sd;p.dh=ok?clamp(q[1],up>0?22:3,up<0?22:46):up>0?36:up<0?7:14;p.dvy=sd*(ok?clamp((a-20)/Math.max(q[2],.1),15,p.dvs*k):p.dvs*.8);p.vx*=.3;G.slo=1;S.tone(240,110,.16,.08,'sawtooth')}
function keeperCtl(p,dt){const b=G.ball,B=b.own,m=hyp(inp.x,inp.y),ix=m>.15?inp.x/Math.max(1,m):0,iy=m>.15?inp.y/Math.max(1,m):0,go=(x,y)=>{const h=B===p&&b.hd,w=h?BOXW-8:HY-6;if(p.x>(h?BOXD-8:PW-60)&&x>0)x=0;if(p.x<6&&x<0)x=0;if(p.y>CY+w&&y>0||p.y<CY-w&&y<0)y=0;steerLeg(p,x,y,dt);if(B!==p&&!inp.passHeld)face(p,b.x-p.x,b.y-p.y,dt,9)};G.slo=1;
 if(B===p){const v=b.hd?92:inp.run?158:128;go(ix*v,iy*v);let k=null;const a=m>.2?[inp.x,inp.y]:[p.fx,p.fy];
  if(p.ownT>.25){if(inp.passHit||inp.thruHit)k={q:passTarget(p,a[0],a[1]),k:'ground'};else if(inp.lobHit||inp.shootHit){G.chK='lob';G.charge=0}
   if(G.chK==='lob'){G.charge=Math.min(1,G.charge+dt/.85);if(!(inp.lobHeld||inp.shootHeld)||G.charge>=1)k={q:passTarget(p,a[0],a[1],'lob',G.charge),k:'lob'}}
   if(b.hd&&p.ownT>6&&!k){G.lpop.push([0,'gkT']);k={q:near(0,p.x+260,p.y),k:'ground'}}}
  if(k){G.charge=0;G.chK='';k.q||=near(0,p.x+(k.k==='lob'?520:240),p.y+a[1]*150);if(k.q){b.z=2;pass(p,k.q,k.k,{err:11})}}return}
 G.charge=0;G.chK='';const shot=b.shot===2&&b.vx<-60,q=!B&&b.vx<-40?predict(p.x):null,on=q&&Math.abs(q[0]-CY)<GH+7&&q[1]<BAR+7,sd=Math.abs(inp.y)>.25?Math.sign(inp.y):0;
 G.aim=shot&&on?q:null;if(shot&&on)G.slo=[.5,.6,.75,1][G.o.lv];
 if(shot&&p.guess){const g=p.guess;p.guess=0;keeperDive(p,g,q,1);return}if(!shot&&!B)p.guess=0;
 if(inp.shootHit&&!inOwn(p)){tackle(p);return}
 if(inp.shootHit){keeperDive(p,sd||(q?Math.sign(q[0]-p.y):Math.sign(b.y-p.y))||1,q,sd?1:.7);return}
 const mate=b.to&&b.to.t===0||B&&B.t===0;
 if(inp.passHeld&&!mate){const w=B?[b.x+B.vx*.18,b.y+B.vy*.18]:meet(p,165,14);moveP(p,clamp(w[0],4,HX),clamp(w[1],8,PH-8),165,dt,4);return}
 if(m>.15){const v=inp.run?164:138;go(ix*v,iy*v);return}
 if(shot&&on){p.vy=clamp((q[0]-p.y)*4,-52,52);p.vx*=.9;return}
 if(!B&&(b.to===p||!mate&&hyp(b.x,b.y-CY)<105&&b.z<30)){const w=meet(p,150,14);moveP(p,Math.min(w[0],BOXD-8),w[1],140,dt,4);return}
 const h=gkHome(p);moveP(p,h[0],h[1],88,dt,14)}
/* ---------- الحكّام ---------- */
function referee(dt){const b=G.ball,r=G.refs[0];for(const q of G.refs)q.sig-=dt;
 let tx=clamp(b.x-sgn(G.poss)*150,60,PW-60),ty=clamp(b.y+(b.y>CY?-140:140),80,PH-80);if(r.sig>0&&r.at){tx=r.at.x+26;ty=r.at.y+14}else if(G.state==='dead'&&G.rs){tx=G.rs.x-sgn(G.rs.t)*70;ty=G.rs.y+(G.rs.y<CY?70:-70)}if(r.sig<=0)r.at=null;
 for(const p of G.all){const d=hyp(p.x-r.x,p.y-r.y);if(d<30&&d>.1){tx+=(r.x-p.x)/d*30;ty+=(r.y-p.y)/d*30}}const d=hyp(tx-r.x,ty-r.y);moveP(r,tx,ty,d>260?158:d>90?118:d>25?58:0,dt,20);
 for(const i of[1,2]){const l=G.refs[i],t=i===1?0:1,x=t===0?Math.max(HX,G.line[0]):Math.min(HX,PW-G.line[1]);moveP(l,l.sig>0?l.x:clamp(x,20,PW-20),i===1?-16:PH+16,Math.abs(x-l.x)>90?150:90,dt,16)}
 for(const q of G.refs){q.x+=q.vx*dt;q.y+=q.vy*dt;anim(q,dt)}}
/* ---------- خطوة المباراة ---------- */
function step(dt){
 if(!G||G.paused)return;G.time+=dt;const b=G.ball;G.shake*=.9;G.excite*=.985;eachSide(()=>{G.swT-=dt});G.call-=dt;
 if(G.state==='half'&&G.srv&&(G.st+=dt)>4)nextHalf();if(G.state==='end'||G.state==='half')return;if(G.state==='menu'){if(G.ed)G.ed(dt);else anim(G.pl[0][ST],dt);return}
 if(G.state!=='replay')referee(dt);
 if(G.state==='goal'){if(G.ct<.9&&!G.srv&&!G.net)record();stepCel(dt);return}
 if(G.state==='replay'){G.rf+=G.rf>REC.length-80?.42:.75;if(G.rf>=REC.length-1||inp.passHit||inp.shootHit||inp.swHit)endReplay();return}
 if(G.state==='kickoff'){clearHits();G.st-=dt;for(const p of G.all)anim(p,dt);if(G.st<=0){G.state='play';if(b.own)b.own.safe=1.3;S.whistle(1)}return}
 if(G.state==='dead'){G.st-=dt;fly(b,dt);b.vx*=.97;b.vy*=.97;b.x=clamp(b.x,-90,PW+90);b.y=clamp(b.y,-58,PH+58);for(const q of G.all){if(q.off)continue;timers(q,dt);if(q.fall>0||q.stun>0||q.dive>0){q.vx*=.9;q.vy*=.9}else if(G.rs.kind!=='pen'&&q.i>4&&!q.gk){const h=homeXY(q,G.rs);moveP(q,h[0],h[1],62,dt,30)}else steer(q,0,0,dt);q.x+=q.vx*dt;q.y+=q.vy*dt;anim(q,dt)}bodies(dt);if(G.st<=0&&!G.net){if(G.leg&&!(G.rs.exp===G.leg))legSubs();if(!G.rs.exp)subs();setup()}return}
 if(G.state==='set'){stepSet(dt);if(G.state==='set')clearHits();if(G.state!=='play')return}
 /* ---- لعب ---- */
 G.t+=dt;G.stats.pos[G.poss]+=dt;offLine();if(!G.net&&!(G.vs&&G.srv))for(const p of G.all)if(!p.off)p.fe=Math.max(0,p.fe-dt/(2*G.hl)*(p.gk?.08:.16+.42*Math.pow(hyp(p.vx,p.vy)/150,1.5)));if(G.leg){if(!G.auto)legTick(dt);else if(G.bn&&!G.bn.out&&minute()>G.bn.at+7&&hyp(b.x-G.leg.x,b.y-G.leg.y)>450)legSubs()}
 const user=!G.auto,cs=G.vs?(side(0),[G.ctrl,G.U[1].ctrl]):[G.ctrl,G.ctrl],ch=[0,1].map(t=>act(t).filter(p=>!p.gk&&p.stun<=0&&p.fall<=0).map(p=>[p,hyp(p.x-b.x,p.y-b.y)]).sort((m,n)=>m[1]-n[1]).map(z=>z[0]));
 for(const p of G.all){if(p.off)continue;side(p.t);const c=cs[p.t];timers(p,dt);if(b.own===p)p.ownT+=dt;
  if(p.fall>0){p.vx*=.9;p.vy*=.9;continue}
  if(p.slide>0){p.slide-=dt;const v=p.sv*clamp(p.slide/.4,.15,1);p.vx=p.sx*v;p.vy=p.sy*v;if(p.slide<=0&&b.own!==p)p.stun=.5;continue}
  if(p.stun>0){steer(p,p.vx*.6,p.vy*.6,dt);continue}
  if(p.gk&&!(p.lng>0)){keeper(p,dt);continue}
  if(p.kw>0){if(b.own!==p){p.kw=0;p.kf=null}else if(hyp(b.x-p.x,b.y-p.y)>REACH+3&&1){/* الرجل لسا ما وصلت الكرة: بيلحقها، وإذا طوّلت بتنلغى الركلة */p.kq=(p.kq||0)+dt;if(p.kq>.7){p.kw=0;p.kf=null}else steer(p,p.vx,p.vy,dt);continue}else{p.kw-=dt;if(p.fx*p.kx+p.fy*p.ky<p.kc)face(p,p.kx,p.ky,dt,10);p.vx*=.985;p.vy*=.985;if(p.kw<=0){const f=p.kf;p.kf=null;p.kw=0;f&&f();if(G.state!=='play')return}continue}}
  if(p.lng>0){p.lng-=dt;p.vx=p.sx*p.sv;p.vy=p.sy*p.sv;p.sv*=.95;if(p.lng<=0){p.stun=Math.max(p.stun,b.own===p?0:.24)}continue}
  if(p.jump>0){p.vx*=.985;p.vy*=.985;continue}
  if(p.mk){stepMove(p,dt);continue}
  if(user&&p===c&&!p.off){userCtl(p,dt);continue}
  if(b.own===p){aiOwner(p,dt);if(G.state!=='play')return;continue}
  aiMove(p,ch,c,user,dt)}
 clearHits();
 for(const p of G.all){if(p.off)continue;p.x=clamp(p.x+p.vx*dt,p.gk?1:-10,p.gk?PW-1:PW+10);p.y=clamp(p.y+p.vy*dt,-10,PH+10);anim(p,dt)}
 bodies(dt);if(G.state!=='play')return;ballStep(dt);if(!G.auto&&!G.srv&&!G.net)record();
 eachSide(()=>{if(user&&!G.leg&&G.state==='play'&&!(b.own&&b.own.t===G.ut)&&G.swT<=0&&!inp.passHeld&&!(b.to&&b.to===G.ctrl&&b.last===G.ut)){const n=near(G.ut,b.x+b.vx*.25,b.y+b.vy*.25),c2=G.ctrl;if(n&&n!==c2&&c2.slide<=0&&hyp(c2.x-b.x,c2.y-b.y)>hyp(n.x-b.x,n.y-b.y)+85){G.ctrl=n;G.swT=.6;G.charge=0;G.chK=''}}});side(G.me);
 const dg=Math.min(b.x,PW-b.x);S.crowd(.13+(dg<350?(350-dg)/350*.2:0)+G.excite*.22,.5);
 if(G.t>=G.hl&&!G.net&&G.state==='play'&&!b.shot&&b.z<20){if(G.half===1){G.state='half';G.st=0;S.whistle(2);G.auto&&!G.show?nextHalf():showHalf()}else{G.state='end';S.whistle(3);S.crowd(.3);if(G.show!==0)endMatch()}}}
function timers(p,dt){p.cd-=dt;p.stun-=dt;p.jump-=dt;p.fall-=dt;p.bump-=dt;p.tak-=dt;p.rn-=dt;p.chest=(p.chest||0)-dt;p.thg=(p.thg||0)-dt;p.trap=(p.trap||0)-dt;if(p.thr<5)p.thr-=dt;p.safe=(p.safe||0)-dt;if(p.dive>0){p.dive-=dt;if(p.dive<=0){p.fallk=GKUP;p.cd=.2}}}
/* تحرك بدون كرة */
function aiMove(p,ch,c,user,dt){const b=G.ball,k=G.k[p.t]*p.sk*tired(p),sp=140*k,fast=163*k,r=ch[p.t].indexOf(p);let h;
 if(!b.own){const recv=b.to===p,cu=user&&p.t===G.ut&&!G.leg,first=cu?(b.to?-1:(r===0||(r===1&&ch[p.t][0]===c)?r:-1)):0;
  if(recv||(b.to&&b.to.t===p.t?false:r===first||(r===1&&!cu&&hyp(b.x-p.x,b.y-p.y)<130))){const m=meet(p,fast);moveP(p,clamp(m[0],4,PW-4),clamp(m[1],4,PH-4),m[2]<.25?sp:fast,dt,5);return}h=homeXY(p,b);
  /* هجوم الصندوق على العرضية */
  if(b.kind==='cross'&&b.last===p.t&&p.i>=6&&Math.abs(goalX(p.t)-b.x)<520){h[0]=goalX(p.t)-sgn(p.t)*(70+(p.i*37)%90);h[1]=CY+((p.i*61)%200)-100}}
 else if(b.own.t===p.t){h=homeXY(p,b);const s=sgn(p.t),o=b.own;
  if(p.i>5&&p.rn<=0&&rnd()<dt*(p.i>7?.46:.2)&&fwd(p.t,o.x)>PW*.3)p.rn=1.7+rnd()*.8;
  if(p.rn>0){const x=Math.min(G.line[p.t]-9,fwd(p.t,p.x)+190);h[0]=p.t===0?x:PW-x;h[1]=p.y+(p.i===ST?Math.sin(p.wob*3)*60:(CY-p.y)*.12);moveP(p,h[0],h[1],fast,dt,16);return}
  if(Math.abs(goalX(p.t)-o.x)<480&&p.i>=6&&Math.abs(o.y-CY)>230){h[0]=goalX(p.t)-s*(100+(p.i*43)%130);h[1]=CY+((p.i*61)%220)-110;const f=Math.min(fwd(p.t,h[0]),G.line[p.t]-6);h[0]=p.t===0?f:PW-f}
  const e=near(1-p.t,h[0],h[1]);if(e&&hyp(e.x-h[0],e.y-h[1])<48)h[1]+=(h[1]>e.y?1:-1)*46;
  /* دعم قريب لصاحب الكرة */
  if(r===1&&hyp(o.x-p.x,o.y-p.y)>190&&p.i>4){h[0]=lerp(h[0],o.x-s*60,.45);h[1]=lerp(h[1],o.y+(p.y>o.y?130:-130),.45)}}
 else{const o=b.own,gx=goalX(1-p.t),cu=user&&p.t===G.ut&&!G.leg,pr=cu?(ch[p.t][0]===c?ch[p.t][1]:ch[p.t][0]):ch[p.t][0],pr2=cu?null:ch[p.t][1];
  if((p===pr||p===pr2)&&!o.gk){const dx=gx-o.x,dy=CY-o.y,d=hyp(dx,dy)||1,hot=(cu?inp.passHeld:p===pr);
   if(hot){const g=hyp(o.x-p.x,o.y-p.y),lead=clamp(g/300,0,.5),goalSide=(p.x-o.x)*dx+(p.y-o.y)*dy>0;h=goalSide?[b.x+o.vx*lead+dx/d*8,b.y+o.vy*lead+dy/d*8]:[o.x+o.vx*(.25+lead)+dx/d*36,o.y+o.vy*(.25+lead)+dy/d*36];moveP(p,h[0],h[1],g>60?fast:sp*1.06,dt,5);
    if((p.t===1||!cu)&&g<36&&rnd()<dt*1.5*(.6+G.lv.steal*.3)){tackle(p);return}
    if(G.o.lv>0&&(p.t===1||!cu)&&g<48&&g>24&&rnd()<dt*.3*(.5+G.o.lv*.5)&&!(p.yc&&rnd()<.8))startSlide(p);return}
   const q=cu?64:85;h=[o.x+dx/d*q,o.y+dy/d*q]}
  else{h=homeXY(p,b);let mk=null,md=150;for(const q of act(1-p.t)){if(q.gk||q===o)continue;const d=hyp(q.x-h[0],q.y-h[1]);if(d<md){md=d;mk=q}}const bk=p.i<5||frm(p)[0]<.26,far=fwd(p.t,b.x)>24*MU;if(mk){h[0]=lerp(h[0],mk.x+(gx-mk.x)*.09,bk&&far?.25:.6);h[1]=lerp(h[1],mk.y+(CY-mk.y)*.09,.6)}
   if(mk&&mk.rn>0)h[0]=mk.x+(gx-mk.x)*.1;
   /* الخط ما بينكسر: المدافع بيلحق اللي ركض وراه، بس مش أكثر من كم متر ورا زملاءه والكرة بعيدة */if(bk&&far){const l=G.dl[p.t]-(mk&&mk.rn>0?5:2)*MU;if(fwd(p.t,h[0])<l)h[0]=p.t===0?l:PW-l}}}
 /* السرعة بتتدرّج مع البعد عن مكانه: مشي، هرولة، ركض. ولما يوصل بيوقف وبيستنى، مش كل شوي خطوة */
 const d=hyp(h[0]-p.x,h[1]-p.y);p.rest=d<(p.rest?28:9);if(p.rest){steer(p,0,0,dt);return}moveP(p,h[0],h[1],lerp(lerp(sp*.4,sp*.95,sstep(16,72,d)),fast,sstep(100,155,d)),dt,20)}
/* ---------- التلامس بين الأجسام ---------- */
function bodies(dt){const A=G.act;for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const p=A[i],q=A[j];if(p.off||q.off)continue;const dx=q.x-p.x;if(dx>14||dx<-14)continue;const dy=q.y-p.y,d=hyp(dx,dy);if(d>=13||d<.01)continue;
  const low=p.fall>0||q.fall>0||p.dive>0||q.dive>0||p.slide>0||q.slide>0,nx=dx/d,ny=dy/d,mv=(p.vx-q.vx)*nx+(p.vy-q.vy)*ny;
  if(low){if(d<9){const m=(9-d)/2;p.x-=nx*m;p.y-=ny*m;q.x+=nx*m;q.y+=ny*m}continue}
  if(p.ref||q.ref){/* الحكم هو اللي بيزيح، وما بيعطّل حدا */const r_=p.ref?p:q,e=p.ref?-1:1,m=13-d;r_.x+=nx*m*e;r_.y+=ny*m*e;continue}
  const wp=p.gk||p.wide>1.02?.4:.5,m=13-d;p.x-=nx*m*wp;p.y-=ny*m*wp;q.x+=nx*m*(1-wp);q.y+=ny*m*(1-wp);
  if(mv>0){/* نقل الزخم: كتف بكتف */const J=mv*.62;p.vx-=nx*J*wp;p.vy-=ny*J*wp;q.vx+=nx*J*(1-wp);q.vy+=ny*J*(1-wp);
   if(mv>28&&p.t!==q.t){for(const[a,e]of[[p,1],[q,-1]]){a.bump=.32;a.bs=(nx*a.fy-ny*a.fx)*e;a.bf=(nx*a.fx+ny*a.fy)*e}
    if(mv>48&&G.state==='play'){const o=G.ball.own;if(o===p||o===q){const h=o===p?q:p,back=(o.x-h.x)*o.fx+(o.y-h.y)*o.fy>4;if(!h.ref&&h.t!==o.t){if(o.kw>0&&mv>125||back&&mv>140){foul(h,o,mv/420+(back?.14:0),mv);return}if(mv>72)knock(h,o,.26)}}}}}}}
function endReplay(){if(G.state!=='replay')return;$('#rep').classList.add('hide');clearHits();inp.shootHeld=inp.lobHeld=false;kickoff(1-G.scT);G.cut=true}
function nextHalf(){G.half=2;G.t=0;if(G.leg){G.fit=Math.min(100,G.fit+6)}kickoff(1);G.cut=true}
function anim(p,dt){p.kickT=(p.kickT||0)-dt;const s=hyp(p.vx,p.vy);p.run+=6.28319*s*dt/(strideL(s)*(p.str||1));p.spd=s}
/* طول الخطوتين حسب السرعة: مشي 1.4م، ركض 3.6م، سبرنت 4.4م */
const strideL=v=>8+.72*v-.0017*v*v;
/* ---------- تحكم المستخدم ---------- */
function userShoot(p,c,o={}){const s=sgn(p.t),m=hyp(inp.x,inp.y),D=PW-fwd(p.t,p.x);if(D>860||(m>.3&&inp.x*s<-.6&&D>200)){kickDir(p,m>.2?inp.x:p.fx,m>.2?inp.y:p.fy,c);return}
 const gk=G.pl[1-p.t][0],aim=Math.abs(inp.y)>.25?clamp(inp.y*1.25,-1,1)*.88:(gk.y>CY?-.6:.6);shoot(p,c,aim,.8,{fin:inp.mod,chip:inp.swHeld,...o})}
/* مساعدة التمرير: 0 عالية، 1 عادية، 2 قليلة (أقصى تصحيح للاتجاه بالراديان) */
const HELP=[1.2,.3,.1];let AIDP=1;
function userPass(p,kind,pw=.5,o={}){const m=hyp(inp.x,inp.y),dx=m>.2?inp.x:p.fx,dy=m>.2?inp.y:p.fy,s=sgn(p.t),gx=PW-fwd(p.t,p.x);
 if(kind==='lob'&&gx<470&&Math.abs(p.y-CY)>230&&(m<.25||dx*s>-.3)){const tx=goalX(p.t)-s*(70+rnd()*50),ty=p.y+(CY-p.y)*(.6+pw*.75);const q=near(p.t,tx,ty,p);if(q&&hyp(q.x-tx,q.y-ty)<300){pass(p,q,'cross',{err:16,tx:lerp(tx,q.x+s*18,.55),ty:lerp(ty,q.y,.6),...o});return}}
 const q=passTarget(p,dx,dy,kind,pw);if(q)pass(p,q,kind,{pw:kind==='lob'?0:pw,err:kind==='lob'?20:7,dx,dy,hp:HELP[G.vs?1:AIDP],air:kind==='thru'&&inp.swHeld,...o});else kickDir(p,dx,dy,kind==='lob'?pw:.2+pw*.5)}
function userCtl(p,dt){
 const b=G.ball,m=hyp(inp.x,inp.y),mine=b.own===p,run=inp.run&&G.stam>.02&&m>.2;let ix=m>.15?inp.x/Math.max(1,m):0,iy=m>.15?inp.y/Math.max(1,m):0;
 /* كن أسطورة: ميلة خفيفة للعصا = مشي عادي، وكل ما زادت بيسرّع بالتدريج */if(G.leg&&m>.15&&m<1){const g=(.2+.8*Math.pow((m-.15)/.85,1.25))/m;ix*=g;iy*=g}
 G.stam=clamp(G.stam+(run?-dt*.13/(p.en||1):dt*.11*(1-.55*(G.trd||0))),0,1);if(G.stam<=.02)inp.tired=1.2;inp.tired=(inp.tired||0)-dt;
 const v=(run&&inp.tired<=0?178:134)*(mine?.925:1)*G.k[p.t]*p.sk*tired(p),opp=b.own&&b.own.t!==p.t;
 const inc=!b.own&&b.to===p,bd=hyp(b.x-p.x,b.y-p.y);G.qP=(G.qP||0)-dt;G.qS=(G.qS||0)-dt;G.qT=(G.qT||0)-dt;G.qL=(G.qL||0)-dt;
 /* باص جاي عليه: بيروح ياخذه لحاله، وزر الاتجاه بيعدّل شوي بس. وكرة سايبة قريبة: بيميل عليها */
 if(inc||(!b.own&&bd<130&&!b.shot)){const q=meet(p,v*1.02),dx=q[0]-p.x,dy=q[1]-p.y,d=hyp(dx,dy),ux=d>1?dx/d:0,uy=d>1?dy/d:0;let w=1;if(m>.15){const dot=(inp.x*ux+inp.y*uy)/m;w=inc?.9:b.lastP===p&&bd<90?.92:dot>-.35?.65:0}
  const need=d<3?0:Math.min(1,d/9),iw=m>.15?1-w:0,vv=inc?Math.max(v,150):v;steer(p,(ux*need*w+ix*iw)*vv*1.05,(uy*need*w+iy*iw)*vv*1.05,dt)}
 else if(opp&&inp.passHeld&&!b.own.gk){/* ضغط: بيلاحق حامل الكرة وبيحاول يقطع */const o=b.own,l=clamp(bd/300,0,.45),dx=goalX(1-p.t)-o.x,dy=CY-o.y,d=hyp(dx,dy)||1,tx=b.x+o.vx*l+dx/d*7,ty=b.y+o.vy*l+dy/d*7;moveP(p,tx,ty,Math.max(v,150*G.k[p.t]),dt,5);}
 else steer(p,ix*v,iy*v,dt);
 if(mine){const pend=G.qP>0?'pass':G.qT>0?'thru':G.qL>0?'lob':G.qS>0?'shoot':'';if(pend){G.qP=G.qT=G.qL=G.qS=0;if(pend==='shoot')userShoot(p,.5);else userPass(p,pend==='pass'?'ground':pend,pend==='lob'?.5:inp[pend+'Held']?.7:0);G.charge=0;G.chK='';return}
    if(inp.skillHit&&startMove(p))return;
  /* كبسة سريعة = باص عادي. ضغطة مطوّلة = باص قوي بيرتفع وبينزل */
  const k0=inp.shootHit?'shoot':inp.lobHit?'lob':inp.passHit?'pass':inp.thruHit?'thru':'';if(k0){G.chK=k0;G.charge=0}
  if(G.chK){const held=inp[G.chK+'Held'],ps=G.chK==='pass'||G.chK==='thru',rel=!ps&&inp[G.chK+'Rel'];if(held)G.charge=Math.min(1,G.charge+dt/(ps?.6:.85));
   if(rel||!held||G.charge>=1){const c=Math.max(.12,G.charge),k=G.chK;p.pre=G.charge*(ps?.6:.85);G.charge=0;G.chK='';k==='shoot'?userShoot(p,c):k==='lob'?userPass(p,'lob',c):userPass(p,k==='pass'?'ground':'thru',clamp((c-.24)/.7,0,1))}}
 }else{G.charge=0;G.chK='';
  /* ضغطة قبل ما توصل الكرة = لعبة من أول لمسة (وبالهوا = راسية) */
  if(inc||(!b.own&&bd<150)){if(inp.passHit)G.qP=.8;if(inp.thruHit)G.qT=.8;if(inp.lobRel)G.qL=.8;if(inp.shootRel)G.qS=.8;if(inc)return}
  if(G.leg&&b.own&&b.own.t===0){const k=inp.passHit?'pass':inp.thruHit?'thru':inp.lobHit?'lob':inp.shootHit?'shoot':'';if(k)legCall(k);return}
  if(inp.shootHit&&(opp||!b.own&&bd<60))tackle(p);if(inp.lobHit)startSlide(p);
  if((inp.swHit||(inp.thruHit&&opp))&&!G.leg){const n=near(p.t,b.x,b.y,p);if(n){G.ctrl=n;G.swT=1.2}}}}
/* ---------- الكرة مع اللاعبين ---------- */
function headBall(p){const b=G.ball,s=sgn(p.t),gx=goalX(p.t),D=hyp(gx-p.x,CY-p.y),u=isUser(p)&&p===G.ctrl,lv=lvOf(p);p.jump=.5;p.jz=b.z;p.cd=.5;
 const shotW=u?G.qS>0:D<270&&Math.abs(p.y-CY)<210&&rnd()<.8;
 if(shotW){const a=u&&Math.abs(inp.y)>.25?clamp(inp.y*1.2,-1,1)*.85:(rnd()<.5?-1:1)*(.3+rnd()*.55);shoot(p,.05,a,lv.noise*1.25,{head:1});b.vx*=.86;b.vy*=.86;p.kickT=0;G.qS=0;return}
 let q=null;if(u&&(G.qP>0||G.qT>0||G.qL>0))q=passTarget(p,hyp(inp.x,inp.y)>.2?inp.x:p.fx,hyp(inp.x,inp.y)>.2?inp.y:p.fy);else if(fwd(p.t,p.x)>480&&rnd()<.6){let bd=1e9;for(const e of act(p.t)){if(e===p||e.gk)continue;const d=hyp(e.x-p.x-s*60,e.y-p.y);if(d>50&&d<bd&&d<330){bd=d;q=e}}}
 if(q){const d=hyp(q.x-b.x,q.y-b.y)||1,v=clamp(d*1.1,130,260),t=d/v,z=b.z;release(p,(q.x-b.x)/d*v,(q.y-b.y)/d*v,(6-z+.5*GRAV*t*t)/t);b.z=z;b.to=q;p.kickT=0;G.stats.ps[p.t]++;if(p.t===G.ut&&!G.leg)G.ctrl=q;G.qP=G.qT=G.qL=0;S.kick(.3);return}
 const z=b.z,a=(rnd()-.5)*1.3;release(p,s*Math.cos(a)*215,Math.sin(a)*215+(p.y<CY?-40:40),70);b.z=z;p.kickT=0;S.kick(.35)}
/* الصدّة: لقدام، أو فوق العارضة، أو برّا القائم. لورا دايماً محسوبة إنها ما تدخل المرمى. إنت بتختار بالعصا، والكمبيوتر حسب مكان الكرة */
function parry(p,l){const b=G.ball,s=sgn(p.t),w=p.dive>0?p.dv:b.y>p.y?1:-1,me=p===G.leg&&!G.auto,dl=Math.abs(b.x-goalX(1-p.t))+6,hi=b.z>30,back=hi?'over':'post';let k=me&&inp.x>.35?'front':me&&inp.x<-.35?back:hi?(rnd()<.6?back:'front'):l>17&&rnd()<.75?back:'front';
 const sy=Math.sign(b.y-CY)||w,need=Math.max(4,GH+10-Math.abs(b.y-CY));if(k==='post'&&!me&&sy!==w&&need>50)k='front';
 if(k==='over'){const vx=clamp(dl/.3,55,150),t=dl/vx;b.vx=-s*vx;b.vy=w*(15+rnd()*30);b.vz=(BAR+9-b.z)/t+.5*GRAV*t}
 else if(k==='post'){const vx=Math.min(55+rnd()*45,dl*250/need);b.vx=-s*vx;b.vy=sy*Math.max(need/(dl/vx)*1.2,90+rnd()*60);b.vz=20+rnd()*25}
 else{b.vx=s*(90+rnd()*120);b.vy=w*(50+rnd()*150);b.vz=(hi?70:35)+rnd()*50}
 b.cu=0;p.cd=.5;b.last=p.t;b.lastP=p;b.shot=0;b.to=null;S.kick(.5);toast(k==='front'?'صدّها لقدام!':k==='over'?'طلّعها فوق العارضة!':'طلّعها برّا القائم!',800)}
function save(p,sp,l){const b=G.ball,s=sgn(p.t);if(b.shot&&b.shot-1!==p.t){G.stats.on[b.shot-1]++;G.stats.sv[p.t]++;G.excite=1;if(b.lastP)rate(b.lastP,.15)}const shot=b.shot;
 if(shot&&p===G.leg)rate(p,.42,'sv');if(shot&&(rnd()<clamp((sp-250)/420,.05,.72)+(l>24?.5:l>18?.3:0)-(p.hn||0))){parry(p,l);return}
 if(shot)toast('مسكها الحارس',700);own(p);S.kick(.2)}
/* المراوغة: كل لمسة بتدفع الكرة لقدام، بتسبق اللاعب وبتبطّئ لحد ما يلحقها، وبعدها لمسة ثانية. L = كم الكرة قدامه، Lv = سرعتها بالنسبة إله */
const FOOT=9.5;
/* اللمسة مربوطة بالخطوة: الرجل اليمين بتدفش الكرة كل ما تطلع لقدام (u = كم مضى من الخطوة من آخر لمسة)، والكرة بتسبقه وبيلحقها مع الخطوة اللي بعدها */
const TAPU=.38;
/* الكرة جسم مستقل: بتتدحرج لحالها، واللاعب بيغيّر سرعتها بس لما رجله توصلها (مع كل خطوة، أو لما بده يلف أو يوقف).
   b.tt = من متى آخر لمسة، b.tn = رقم الخطوة، b.du = في لمسة مستنية الرجل توصل. بعيدة أكثر من LOSE = فلتت منه */
const LOSE=54,REACH=FOOT+8,rollTo=(D,T)=>{const c=CG/KG;return Math.max(0,(D+c*T)*KG/(1-Math.exp(-KG*T))-c)};
function dribble(b,p,f,dt){/* مشي وهرولة: لمسة مع كل خطوة. سبرنت: لمسة كل خطوتين */const st=f>.8?1:2,q=Math.floor((p.run/6.28319-TAPU)*st)/st,dx=b.x-p.x,dy=b.y-p.y,d=hyp(dx,dy);if(b.dp!==p){b.dp=p;b.tn=q;b.du=0;b.tt=b.tt||0}b.tt+=dt;b.pr=p.run;if(q!==b.tn){b.tn=q;b.du=1}
 if(d>LOSE){/* فلتت الكرة */b.own=null;b.dp=null;b.to=null;b.shot=0;p.safe=0;if(p===G.leg)rate(p,-.05);return}
 const v=hyp(p.vx,p.vy),near_=d<REACH+7*f&&b.z<15;
 if(p.kw>0||p.mk||f<.1&&d<REACH+6){/* واقف، بيحضّر ركلة، أو مهارة: الكرة تحت سيطرة باطن رجله */if(near_||d<REACH+6){const k=p.kw>0?1/Math.max(p.kw,.05):p.mk?14:7,a=Math.min(1,dt*(p.kw>0?26:p.mk?24:12)),g=p.kw>0?0:0;b.vx=lerp(b.vx,p.vx+(p.x+p.fx*(FOOT+g)-b.x)*k,a);b.vy=lerp(b.vy,p.vy+(p.y+p.fy*(FOOT+g)-b.y)*k,a);const n=hyp(b.vx-p.vx,b.vy-p.vy);if(n>210){b.vx=p.vx+(b.vx-p.vx)*210/n;b.vy=p.vy+(b.vy-p.vy)*210/n}b.du=0;b.tt=0}}
 else if(near_&&b.tt>.1){const wx=p.wx??p.vx,wy=p.wy??p.vy,w=hyp(wx,wy),bv=hyp(b.vx,b.vy),ux=w>12?wx/w:p.fx,uy=w>12?wy/w:p.fy,cs=bv>20?(b.vx*ux+b.vy*uy)/bv:1,
   T=v>25?clamp(strideL(v)*(p.str||1)/v/st,.2,.75):.35,dr=(p===G.leg?clamp(1.25-.25*p.dr,.75,1.15):1)*(p.dts||1),sharp=1-sstep(.2,.95,cs),lead=FOOT-1+(1.5*sstep(.3,.75,f)+6*sstep(.78,1,f))*dr*(1-sharp),cx=wx-p.vx,cy=wy-p.vy,cl=Math.min(1,(sharp>.3?300:70)*T/(hyp(cx,cy)||1)),
   /* وين رح يكون هو بعد T بتسارعه الحقيقي، ووين لازم تكون الكرة قدامه */ex=p.x+(p.vx+cx*cl*.5)*T,ey=p.y+(p.vy+cy*cl*.5)*T,gx=ex+ux*lead-b.x,gy=ey+uy*lead-b.y,D=hyp(gx,gy)||1,V0=Math.min(rollTo(D,T),270),
   /* الكرة ماشية غلط عن خطه؟ لمسة تصحيح بدون ما يستنى الخطوة */off=hyp(b.vx-gx/D*V0,b.vy-gy/D*V0);
  if(b.du||b.tt>.14&&off>lerp(48,62,f)){const er=(rnd()-.5)*(.05+.08*f+.4*sharp*sstep(.45,1,f))*dr,V=V0*(1+(rnd()-.4)*.2*sharp*f),c=Math.cos(er),n=Math.sin(er);b.vx=(gx*c-gy*n)/D*V;b.vy=(gx*n+gy*c)/D*V;b.du=0;b.tt=0;b.cu=0;if(b.z>2)b.vz=Math.min(b.vz,0)}}
 fly(b,dt);if(b.hit)b.hit=0}
/* اللمسة الأولى: القدم أو الفخذ أو الصدر بتاخد سرعة الكرة، واللي بيضل بيحدد وين بتروح. الكرة القوية والعالية أصعب */
function control(p,sp){const b=G.ball,ix=b.vx,iy=b.vy,z=b.z;own(p);if(b.own!==p)return;const u=isCtrl(p),m=u?hyp(inp.x,inp.y):0,v=hyp(p.vx,p.vy),ux=m>.2?inp.x/m:v>20?p.vx/v:p.fx,uy=m>.2?inp.y/m:v>20?p.vy/v:p.fy,hard=sstep(190,430,hyp(ix-p.vx,iy-p.vy)),sk=(p===G.leg?p.pa:1)*(openAt(p.t,p.x,p.y)<26?1.25:1),e=(.05+.17*hard+(z>10?.05:0))*sk,g=(8+44*hard+(z>10?10:0))*sk,go=m>.2||v>20?16+.1*v:0;
 b.vx=p.vx*.85+ux*go+ix*e+(rnd()-.5)*g;b.vy=p.vy*.85+uy*go+iy*e+(rnd()-.5)*g;b.vz=z>10?-12:0;b.dp=null;b.tt=0;p.trap=.3;if(z>=21)p.chest=.42;else if(z>10)p.thg=.42}
function ballStep(dt){
 const b=G.ball;
 if(b.own){const p=b.own;b.last=p.t;b.lastP=p;p.touch=(p.touch||0)-dt;
  /* المراوغة: لمسة مع كل خطوة، وبالسبرنت الكرة بتبعد أكثر */
  const f=clamp(p.spd/172,0,1);if(p.gk&&!b.hd&&p.ownT>.15&&inOwn(p))b.hd=1;
  if(p.gk&&b.hd){const k=Math.min(1,dt*(p.touch>0?10:lerp(17,12,f)));const d=p.dive>0||p.fallk>GKUP*.62;/* ماسكها وهو بالأرض: عند إيديه الممدودين */const up_=p.fallk>0&&!d?1-p.fallk/(GKUP*.62):1;/* بتتحرك معه أول، عشان ما تتأخر وتصير ورا جسمه */b.x+=p.vx*dt;b.y+=p.vy*dt;b.x=lerp(b.x,p.x+p.fx*(d?4:6.4+1.6*(1-up_)),k);b.y=lerp(b.y,p.y+p.fy*6.4+(d?(p.dv||1)*17:0),k);b.z=lerp(b.z,d?4:6+14*up_*up_,k)}
  else{dribble(b,p,f,dt);if(b.own!==p){side(G.me);setCtrl();return}}
  if(!(p.gk&&b.hd)&&p.ownT>.22){for(const o of act(1-p.t)){if(o.stun>0||o.cd>0||o.fall>0||o.jump>0)continue;const d=hyp(o.x-b.x,o.y-b.y),dp=hyp(o.x-p.x,o.y-p.y)||1;if(d>34)continue;
    side(o.t);const behind=((p.x-o.x)*p.fx+(p.y-o.y)*p.fy)/dp,hide=((b.x-p.x)*(o.x-p.x)+(b.y-p.y)*(o.y-p.y))/(dp*(hyp(b.x-p.x,b.y-p.y)||1));
    const thr=through(o,p,b);
    if(o.slide>0){if(o.hitF)continue;if(d<19&&!thr){/* وصل الكرة قبل الرجل: قطعة نظيفة، واللاعب بيتعثر */o.hitF=1;knock(o,p,.5);S.tone(120,60,.1,.3);if(o===G.leg)rate(o,.15,'tk');if(rnd()<.4){o.slide=0;o.stun=.18;own(o);o.safe=.4}else{b.own=null;b.vx=o.sx*170+(rnd()-.5)*60;b.vy=o.sy*170+(rnd()-.5)*60;b.vz=20;b.last=o.t;b.lastP=o;b.to=null}return}
      if(dp<15){o.hitF=1;const c=impact(o,p);if(c>70){foul(o,p,c/420+.14+(behind>.4?.22:0),c);return}knock(o,p,.35)}continue}
    if(o.lng>0&&p.mk&&p.safe>0&&d<22&&!o.hitF){/* المهارة خلّت القطع يفوت */o.hitF=1;o.lng=0;o.stun=.6;o.trip=1;G.excite=1;continue}
    if(o.lng>0){if(d<20&&!o.hitF&&p.safe<=0){o.hitF=1;const c=impact(o,p);/* الرجل مرّت بجسم اللاعب قبل الكرة */if(thr&&c>85){foul(o,p,c/420+(behind>.4?.2:0),c);return}
      const win=clamp((isUser(o)?.8:.45+G.lv.steal*.1)*(thr?.3:1)*(d>13?.75:1)*(.85+.3*sstep(12,26,hyp(b.x-p.x,b.y-p.y)))*(o===G.leg?o.df:1)/(p===G.leg?Math.max(.8,p.dr):1),.1,.95);if(rnd()<win){knock(o,p,.34);S.tone(130,60,.1,.3);if(rnd()<.72){own(o);o.safe=.4;o.lng=0}else{b.own=null;b.vx=o.sx*130+(rnd()-.5)*90;b.vy=o.sy*130+(rnd()-.5)*90;b.vz=15;b.last=o.t;b.lastP=o;b.to=null}return}}continue}
    if(p.safe>0)continue;let q=0;if(o.gk){if(d<26&&o.dive<=0)q=6}else if(d<17){q=isUser(o)&&o===G.ctrl?(inp.passHeld?2.4:.9)*(o.df||1):(G.vs||o.t===0)&&!G.auto?.95:G.lv.steal*.75;q*=hide<-.15?.22:hide<.3?.7:1.25;if(f>.85)q*=1.25;if(behind>.3)q*=.72;if(p===G.leg)q/=Math.max(.7,p.dr)}
    if(q&&rnd()<q*dt*.55){o.tak=.4;const c=impact(o,p);if(!o.gk&&thr&&c>FOULV){foul(o,p,c/420+(behind>.4?.2:0),c);return}knock(o,p,.28);p.bs=.8;own(o);o.safe=.35;S.tone(120,60,.1,.3);if(G.state!=='play')return;return}}}
  if(b.x>PW+BALLR||b.x<-BALLR||b.y<-BALLR||b.y>PH+BALLR){if(!(p.gk&&b.hd)){b.own=null;out()}else{b.x=clamp(b.x,1,PW-1)}}
  return}
 const sp0=hyp(b.vx,b.vy),n=clamp(Math.ceil(sp0*dt/4),1,4);for(let i=0;i<n;i++){const px=b.x;fly(b,dt/n);if(touch(dt/n,px)||G.state!=='play'||b.own)break}
 if(b.hit>60){S.tone(110,60,.06,.08);b.hit=0}if(b.shot&&hyp(b.vx,b.vy)<120)b.shot=0}
function touch(dt,px){const b=G.ball,sp=hyp(b.vx,b.vy);
 /* القائم والعارضة: ارتداد حقيقي حسب مكان الضربة */
 const gx=b.x<HX?0:PW,ex=b.x-gx;if(Math.abs(ex)<6&&b.z<BAR+6){const dy=Math.abs(b.y-CY),sy=Math.sign(b.y-CY)||1;let nx=0,ny=0,nz=0,d=9;
  if(b.z<BAR&&Math.abs(dy-GH)<4){ny=(dy-GH)*sy;nx=ex;d=hyp(nx,ny)}if(d>=BALLR+1.3&&dy<GH+1&&Math.abs(b.z-BAR)<4){nx=ex;ny=0;nz=b.z-BAR;d=hyp(nx,nz)}
  if(d<BALLR+1.3){d=d||1;nx/=d;ny/=d;nz/=d;const vn=b.vx*nx+b.vy*ny+b.vz*nz;if(vn<0){b.vx-=1.6*vn*nx;b.vy-=1.6*vn*ny;b.vz-=1.6*vn*nz;b.vx*=.86;b.vy*=.86;b.cu=0;if(sp>170){S.post();toast(nz?'بالعارضة!':'بالقائم!',800);G.excite=1;G.shake=5}b.shot=0;return false}}}
 for(const p of G.all){if(p.off||p.stun>0||p.cd>0||p.fall>0)continue;side(p.t);const dx=b.x-p.x,dy=b.y-p.y;if(Math.abs(dx)>40||Math.abs(dy)>46)continue;
  if(p.gk&&(p.dive>0||p.fallk>.25)&&!inOwn(p))continue;
  if(p.gk&&inOwn(p)){const adx=Math.abs(dx);
   if(p.dive>0){const l=dy*p.dv,e=Math.min(1,p.dT/.22);if(adx<8+sp*dt&&l>-8&&l<9+29*e+(p.rc||0)&&Math.abs(b.z-p.dh)<13){save(p,sp,l);return true}}
   else if(!(p.fallk>.25)){if(adx<9+sp*dt&&Math.abs(dy)<(b.shot?12.5+(p.rc||0)*.5:17)&&b.z<(b.shot?47:58)){if(b.to&&b.to.t===p.t&&b.last===p.t&&!b.shot){own(p);return true}if(b.z>38)p.jump=.4,p.jz=b.z;save(p,sp,Math.abs(dy));return true}}continue}
  const d=hyp(dx,dy),mine=b.to===p,mate=b.to&&b.to.t===p.t&&b.last===p.t,ctl=isCtrl(p);
  if(p.slide>0){if(d<17&&b.z<14&&b.last!==p.t){b.vx=p.sx*120;b.vy=p.sy*120;b.shot=0;b.to=null;b.last=p.t;b.lastP=p;p.cd=.4;S.kick(.3);return true}continue}
  /* حائط نطّ: الكرة بتخبط بجسمه وبترتد */if(p.wj&&p.jump>0){if(d<8.5&&b.z<44&&b.last!==p.t&&sp>150){b.vx*=-.25;b.vy=b.vy*.4+(rnd()-.5)*140;b.vz=30+rnd()*40;b.cu=0;b.shot=0;b.to=null;b.last=p.t;b.lastP=p;p.wj=0;S.kick(.5);G.excite=1;return true}continue}
  if(b.z>=25){if(b.z<50&&d<(mine?17:ctl?15:12.5)+(p.hd||0)&&p.jump<=0&&b.vz<60&&!(mate&&!mine)){const al=openAt(p.t,p.x,p.y)>34,want=ctl&&(G.qS>0||G.qP>0||G.qT>0||G.qL>0)||Math.abs(goalX(p.t)-p.x)<260&&!isUser(p);if(mine&&al&&!want&&b.z>=33)continue;if(mine&&b.z<33&&al&&!want){control(p,sp);if(b.own===p)p.touch=.45;return true}if(rnd()<(mine?1:.75)){if(G.offs===p){offside(p);return true}G.offs=null;headBall(p);return true}p.cd=.25}continue}
  if(d<(mine?21:mate?13:ctl?16.5:13)){
   if(sp>400&&!mine){if(b.last!==p.t&&d<9&&rnd()<.6){b.vx*=-.22;b.vy=b.vy*.4+(rnd()-.5)*170;b.vz=40+rnd()*50;b.cu=0;b.last=p.t;b.lastP=p;b.shot=0;b.to=null;p.cd=.3;S.kick(.4);return true}p.cd=.12;continue}
   if(sp>400&&b.shot)continue;const first=isUser(p)&&(G.qP>0||G.qS>0||G.qT>0||G.qL>0);control(p,sp);if(b.own!==p)return true;if(mine||mate)p.safe=Math.max(p.safe||0,.3);p.touch=first?0:.3;const k=sp>330?.7:.86;p.vx*=k;p.vy*=k;return true}}
 /* برا الملعب أو هدف */
 if(b.x<-BALLR||b.x>PW+BALLR){const L=b.x<0,dy=Math.abs(b.y-CY);if(dy<GH&&b.z<BAR&&(L?px>=-BALLR-.1:px<=PW+BALLR+.1)){if(b.shot)G.stats.on[b.shot-1]++;goal(L?1:0);return true}out();return true}
 if(b.y<-BALLR||b.y>PH+BALLR){out();return true}return false}
function out(){const b=G.ball,t=1-b.last;if(b.x<0||b.x>PW){const def=b.x<0?0:1;if(b.last===def)restart('corner',1-def,b.x<0?5:PW-5,b.y<CY?5:PH-5);else restart('gk',def,b.x<0?SIXD-8:PW-SIXD+8,CY+(b.y<CY?-60:60))}else restart('throw',t,clamp(b.x,14,PW-14),b.y<CY?-1:PH+1)}
