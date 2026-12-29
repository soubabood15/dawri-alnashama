'use strict';
/* ============ الأونلاين 11 ضد 11: السيرفر هو الحكم، والجهاز بيبعث أوامر بس ============
   الجهاز بيتوقّع حركتك فوراً، ولما توصل لقطة السيرفر بيرجّع الحالة وبيعيد أوامرك اللي لسا ما وصلت، والفرق بيختفي بنعومة */
const NET={ws:null,on:false,st:'off',seq:0,pend:[],sh:null,off:[],rtt:0,q:null,prof:null,lb:null,
 url(){return(location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws'},
 send(o){if(this.ws&&this.ws.readyState===1)this.ws.send(JSON.stringify(o))},
 connect(){if(this.ws&&this.ws.readyState<2)return;if(!/^http/.test(location.protocol)){this.fail();return}
  let w;try{w=new WebSocket(this.url())}catch(e){this.fail();return}this.ws=w;const id=store.get('net',{});
  w.onopen=()=>this.send({t:'hi',id:id.id,tok:id.tok,name:ME.name,club:sel.me});
  w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}const f=this['r_'+m.t];f&&f.call(this,m)};
  w.onclose=()=>{if(this.ws!==w)return;this.ws=null;const was=this.on;this.on=false;if(G&&G.net)this.lost();else if(!was||this.q){this.q=null;this.fail()}}},
 fail(){this.st='fail';if(scr==='online')online()},
 lost(){if(!this.lostT)this.lostT=performance.now();$('#net').textContent=tr('الاتصال انقطع، عم نرجع…');if(performance.now()-this.lostT>22000){this.lostT=0;G.net=false;G.state='end';show(`<h2>انقطع الاتصال</h2><p class="lead">ما قدرنا نرجع عالمباراة بالوقت، فانحسبت خسارة.</p>${btn('menu','القائمة')}`,1);return}setTimeout(()=>{if(G&&G.net&&!this.ws)this.connect()},1200)},
 leave(){if(this.q){this.send({t:'x'});this.q=null}if(G&&G.net){this.send({t:'quit'});G.net=false;setWeather(store.get('weather','clear'))}this.lostT=0;$('#net').textContent=''},
 r_me(m){this.on=true;this.st='on';if(m.tok)store.set('net',{id:m.id,tok:m.tok});this.prof=m.p;if(scr==='online'&&!this.q&&!(G&&G.net))online()},
 r_err(m){const T_={code:'ما في غرفة بهالكود.',busy:'السيرفر مليان هلأ. جرّب بعد شوي.',old:'فتحت اللعبة من مكان ثاني بنفس الحساب.'};this.q=null;this.msg=T_[m.c]||'';if(scr==='online'&&!(G&&G.net))online()},
 r_code(m){this.q='room';this.code=m.c;online()},
 r_p(m){this.send({t:'o',n:m.n});this.rtt=m.r||this.rtt},
 r_go(m){this.q=null;this.lostT=0;$('#net').textContent='';const re=m.re&&G&&G.net;this.pend=[];this.off=[];this.seq=m.seq||0;this.mode=m.mode;if(!re){setWeather(m.wet?'rain':'clear');scr='net';start({me:m.clubs[0],opp:m.clubs[1],lv:1,len:m.len,vs:true,side:m.side,wet:m.wet,net:true});G.net=true;G.who=m.names;side(G.me);
   const v=$('#vs');v.innerHTML=[0,1].map(i=>`<div class="s${i}" style="--k:${G.kits[i].a};--i:${ink(G.kits[i].a)}"><b>${tr(G.teams[i].n)}</b><span>${esc(m.names[i])}<small>${m.mode==='ranked'?tr('تصنيف')+' '+m.elo[i]:''}</small></span></div>`).join('');v.className='';void v.offsetWidth;v.className='on'}this.sh=newShadow();this.got=false},
 r_wait(m){$('#net').textContent=tr('الخصم انقطع. بنستناه')+' '+m.s},r_back(){$('#net').textContent=''},
 r_s(m){if(!G||!G.net||!this.sh)return;const A=G.act,b=G.ball,old=A.map(p=>[p.x,p.y]),ob=[b.x,b.y,b.z],st=G.state,first=!this.got;this.got=true;mergeState(this.sh,m);while(this.pend.length&&this.pend[0].s<=m.a)this.pend.shift();
  S.mute=true;loadState(this.sh);if(G.score.join()!==this.sc){this.sc=G.score.join();hud()}for(const q of this.pend)this.sim(q);S.mute=false;side(G.me);(G.evq=G.evq||[]).push(...(m.e||[]));
  if(first||G.state!==st&&(G.state==='set'||G.state==='kickoff')){G.cut=true;this.off=[];savePrev();return}
  for(let i=0;i<=A.length;i++){const p=i<A.length?A[i]:b,o=i<A.length?old[i]:ob,e=this.off[i]||(this.off[i]=[0,0,0]),dx=o[0]-p.x,dy=o[1]-p.y,dz=i===A.length?o[2]-p.z:0,pv=i===A.length?PREV.b:PREV[i];if(hyp(dx,dy)>90){e[0]=e[1]=e[2]=0;if(pv){pv.x=p.x;pv.y=p.y}continue}e[0]+=dx;e[1]+=dy;e[2]+=dz;if(pv){pv.x-=dx;pv.y-=dy;if(dz)pv.z-=dz}}},
 sim(q){applyBits(G.U[G.me].inp,q.x,q.y,q.b);step(DT)},
 step(){if(!this.got||!this.on)return;if(this.pend.length<60){const q={s:++this.seq,x:Math.round(dev.x*100)/100,y:Math.round(dev.y*100)/100,b:devBits()};this.pend.push(q);this.send({t:'i',...q});this.sim(q);side(G.me)}else clrI(dev);for(const e of this.off)if(e)for(let i=0;i<3;i++)e[i]*=.86},
 smooth(vw){const n=G.act.length;for(let i=0;i<=n;i++){const e=this.off[i],o=i===n?vw.ball:vw.all[i];if(e&&o){o.x+=e[0];o.y+=e[1];if(i===n)o.z=Math.max(0,o.z+e[2])}}},
 r_end(m){if(!G||!G.net)return;G.net=false;G.state='end';G.score=m.sc;G.goals=m.goals;G.stats=m.stats;hud();this.prof=m.p;const win=m.w===G.me,dr=m.w===2,x=m.w<0?(UNL='',0):logMatch(m.sc[G.me],m.sc[1-G.me],G.who[1-G.me],m.mode==='ranked'?'مصنّفة':'ودية',dr?0:win?1:-1),g=G;$('#net').textContent='';
  setTimeout(()=>{if(G!==g)return;setWeather(store.get('weather','clear'));scr='online';show(`<h2>${m.w<0?'المباراة ما انحسبت':dr?'تعادل':win?'مبروك الفوز!':'حظ أوفر، المرة الجاي'}</h2>${m.why==='left'?`<p class="lead">${win?'الخصم طلع من المباراة.':'انحسبت خسارة لأنك طلعت.'}</p>`:''}<p class="xpg">+${x} XP${m.mode==='ranked'?` · تصنيفك ${m.p.r} <bdi dir="ltr">(${m.d>=0?'+':''}${m.d})</bdi>`:''}</p>${m.un?'<p class="list">لعبتوا ضد بعض كثير اليوم، فهالمباراة ما غيّرت التصنيف.</p>':''}${UNL}${summary()}<div class="row">${btn('online','مباراة ثانية')}${btn('menu','القائمة',1)}</div>`,1)},1300)},
 r_lb(m){this.lb=m;if(scr==='lb')board1()}};
/* اللي بيحكيه الحكم والمعلّق بيوصل من السيرفر، عشان ما يطلع هدف ما صار */
const NSND=new Set(['whistle','crowd','post','roar']);
function netEvents(){for(const e of G.evq){if(e[0]==='toast')toast(e[1],e[2],e[3]);else if(e[0]==='shake')G.shake=e[1];else if(NSND.has(e[0]))S[e[0]](...e.slice(1).map(Number))}G.evq.length=0}
/* ---------- لاعبين على نفس الجهاز ---------- */
const pads=()=>navigator.getGamepads?[...navigator.getGamepads()].filter(g=>g&&g.connected&&g.buttons.length>9):[];
const camXY=(a,b)=>{const m=Math.max(1,hyp(a,b));return[(-a*CF.z-b*CF.x)/m,(a*CF.x-b*CF.z)/m]};
function padTo(i,g){let x=g.axes[0]||0,y=g.axes[1]||0;const m=hyp(x,y),B=n=>!!(g.buttons[n]&&(g.buttons[n].pressed||g.buttons[n].value>.4));if(m<.18){x=B(15)-B(14);y=B(13)-B(12)}else{const k=Math.min(1,(m-.18)/.77)/m;x*=k;y*=k}let b=(B(5)?RUNB:0)|(B(7)?MODB:0)|(hyp(g.axes[2]||0,g.axes[3]||0)>.6?32:0);[0,3,1,2,4].forEach((n,k)=>{if(B(n))b|=1<<k});applyBits(i,...camXY(x,y),b)}
const KP=[{d:['KeyW','KeyS','KeyA','KeyD'],b:['KeyF','KeyT','KeyH','KeyG','KeyQ','KeyR'],run:'ShiftLeft',mod:'KeyE'},{d:['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'],b:['KeyJ','KeyI','KeyL','KeyK','KeyU','KeyP'],run:'ShiftRight',mod:'KeyO'}];
function keysTo(i,m){const k=c=>K[c]?1:0;let b=(k(m.run)?RUNB:0)|(k(m.mod)?MODB:0);m.b.forEach((c,n)=>{if(k(c))b|=1<<n});applyBits(i,...camXY(k(m.d[3])-k(m.d[2]),k(m.d[1])-k(m.d[0])),b)}
function localInput(){const P=pads(),[a,b]=[G.U[0].inp,G.U[1].inp];if(P.length>1){padTo(a,P[0]);padTo(b,P[1])}else if(P.length){applyBits(a,...camXY((K.ArrowRight||K.KeyD?1:0)-(K.ArrowLeft||K.KeyA?1:0),(K.ArrowDown||K.KeyS?1:0)-(K.ArrowUp||K.KeyW?1:0)),HB.reduce((s,n,k)=>s|(KEYS[n].some(c=>K[c])?1<<k:0),(RUN.some(c=>K[c])?RUNB:0)|(MOD.some(c=>K[c])?MODB:0)));padTo(b,P[0])}else{keysTo(a,KP[0]);keysTo(b,KP[1])}clrI(dev)}
/* ---------- شاشات الأونلاين ---------- */
function online(){scr='online';menuScene();const p=NET.prof;let h='';
 if(!NET.on&&NET.st==='fail')h=`<p class="lead">سيرفر المباريات مش شغّال على هالرابط. شغّله من جهازك بالأمر npm run online، وافتح الرابط اللي بيطبعه.</p><div class="row go">${btn('retry','جرّب مرة ثانية')}${btn('menu','رجوع',1)}</div>`;
 else if(!NET.on){h=`<p class="lead">عم نتصل بالسيرفر…</p><div class="row go">${btn('menu','رجوع',1)}</div>`;NET.connect()}
 else if(NET.q)h=`<p class="lead">${NET.q==='room'?'ابعث هالكود لصاحبك، وبتبدأ المباراة أول ما يدخل.':NET.q==='ranked'?'عم ندوّر على خصم قريب من تصنيفك…':'عم ندوّر على خصم…'}</p>${NET.q==='room'?`<div class="code" dir="ltr">${NET.code}</div>`:'<div class="srch"><i></i></div>'}<div class="row go">${btn('qx','إلغاء',1)}</div>`;
 else h=`${p?`<div class="nums"><div><b>${p.r}</b><span>تصنيفك</span></div><div><b>${p.w}</b><span>فوز</span></div><div><b>${p.d}</b><span>تعادل</span></div><div><b>${p.l}</b><span>خسارة</span></div></div>`:''}${NET.msg?`<p class="lead warn">${NET.msg}</p>`:''}<nav class="mn">${btn('qr','مباراة مصنّفة')}${btn('qc','مباراة ودية',1)}${btn('mk','غرفة مع صاحبك',1)}${btn('lb','الترتيب',1)}</nav><div class="or"><span>ناديك</span>${TEAMS.map(t=>`<button class="chip" data-a="oclub" data-v="${t.id}" aria-pressed="${sel.me===t.id}">${t.n}</button>`).join('')}</div><div class="or"><input class="fld" id="jc" dir="ltr" maxlength="5" placeholder="${tr('كود الغرفة')}" autocomplete="off">${btn('jn','ادخل',1)}</div><div class="row go">${btn('menu','رجوع',1)}</div>`;
 NET.msg='';show(`<h2>أونلاين</h2>${h}`);ui.firstChild.classList.add('live','dm')}
function board1(){scr='lb';menuScene();const l=NET.lb,[y,q]=l?l.season.split('-Q'):[];show(`<h2>الترتيب</h2>${l?`<p class="lead">الموسم ${q} · ${y}</p>${l.top.length?`<table class="hs"><thead><tr><th>#</th><th>اللاعب</th><th>فوز</th><th>تعادل</th><th>خسارة</th><th>تصنيف</th></tr></thead><tbody>${l.top.map((p,i)=>`<tr class="${p.me?'me':''}"><td>${i+1}</td><td>${esc(p.n)}</td><td>${p.w}</td><td>${p.d}</td><td>${p.l}</td><td><b>${p.r}</b></td></tr>`).join('')}</tbody></table>`:'<p class="lead">ما حدا لعب مصنّفة هالموسم. كون الأول.</p>'}`:'<p class="lead">عم نجيب الترتيب…</p>'}<div class="row go">${btn('online','رجوع')}</div>`);ui.firstChild.classList.add('live','dm')}
const goQ=m=>{NET.q=m;NET.send({t:'q',m,club:sel.me,cel:myCels()});online()};
const NACT={online,retry(){NET.st='off';online()},qr:()=>goQ('ranked'),qc:()=>goQ('casual'),mk(){NET.send({t:'room',club:sel.me,cel:myCels()})},jn(){NET.send({t:'join',c:$('#jc').value.trim().toUpperCase(),club:sel.me,cel:myCels()})},qx(){NET.send({t:'x'});NET.q=null;online()},lb(){NET.lb=null;NET.send({t:'lb'});board1()},oclub(v){sel.me=v;if(sel.opp===v)sel.opp=TEAMS.find(t=>t.id!==v).id;store.set('sel',sel);const q=ui.querySelector('.screen').scrollTop;online();ui.querySelector('.screen').scrollTop=q}};
