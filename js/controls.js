'use strict';
/* ============ التحكم: كيبورد، لمس، ويد بلايستيشن ============ */
const K={},key=e=>e.code;let joy={x:0,y:0,id:null},tRun=false,PAD={on:false,x:0,y:0,run:false,mod:false,b:[]};
const KEYS={pass:['Space','KeyJ','KeyZ'],thru:['KeyI','KeyV'],lob:['KeyL','KeyC'],shoot:['KeyK','KeyX','Enter'],sw:['KeyQ','Tab'],skill:['KeyF']},RUN=['ShiftLeft','ShiftRight'],MOD=['KeyE','AltLeft'];
const act_=(n,on)=>{if(on){dev[n+'Hit']=true;dev[n+'Held']=true}else if(dev[n+'Held']){dev[n+'Held']=false;dev[n+'Rel']=true}};
const LIVE=['play','dead','set','kickoff','goal','replay'],playing=()=>G&&!G.auto&&!G.paused&&!$('#hud').classList.contains('hide')&&!$('#ui').innerHTML;
addEventListener('keydown',e=>{const c=key(e);if(c==='Escape'||c==='KeyP'&&!/INPUT/.test(e.target.tagName)){if(G&&(!G.auto||G.bn&&!G.demo)&&LIVE.includes(G.state)){G.paused?resume():pause()}return}
 if(!playing())return;if(G.vs&&!G.net&&/^(Shift|Alt)/.test(c))e.preventDefault();if(/^(Arrow|Space|Enter|Tab|Alt)/.test(c))e.preventDefault();if(e.repeat)return;K[c]=1;for(const n in KEYS)if(KEYS[n].includes(c))act_(n,true)});
addEventListener('keyup',e=>{const c=key(e);K[c]=0;for(const n in KEYS)if(KEYS[n].includes(c))act_(n,false)});
const dropAll=()=>{for(const k in K)K[k]=0;for(const n in KEYS)dev[n+'Held']=false;clearHits()};addEventListener('blur',dropAll);
function readKeys(){let a=(K.ArrowRight||K.KeyD?1:0)-(K.ArrowLeft||K.KeyA?1:0),b=(K.ArrowDown||K.KeyS?1:0)-(K.ArrowUp||K.KeyW?1:0);if(a&&b){a*=.707;b*=.707}if(!a&&!b){a=joy.x;b=joy.y}if(!a&&!b){a=PAD.x;b=PAD.y}dev.sx=a;dev.sy=b;dev.x=-a*CF.z-b*CF.x;dev.y=a*CF.x-b*CF.z;dev.run=tRun||joy.run||PAD.run||RUN.some(k=>K[k]);dev.mod=PAD.mod||MOD.some(k=>K[k])}
/* يد البلايستيشن (وأي يد ثانية بترتيب standard): ✕0 ○1 □2 △3 L1=4 R1=5 L2=6 R2=7 Options=9 */
const PB={0:'pass',1:'lob',2:'shoot',3:'thru',4:'sw'};
function buzz(p,ms=120){const g=PAD.on&&navigator.getGamepads&&navigator.getGamepads()[PAD.i];try{g&&g.vibrationActuator&&g.vibrationActuator.playEffect('dual-rumble',{duration:ms,strongMagnitude:clamp(p,0,1),weakMagnitude:clamp(p*.7,0,1)}).catch(()=>{})}catch(e){}}
function pollPad(){if(!navigator.getGamepads)return;let g=null;for(const q of navigator.getGamepads())if(q&&q.connected&&q.buttons.length>9){g=q;break}
 if(!g){if(PAD.on){PAD={on:false,x:0,y:0,run:false,mod:false,b:[]};if(playing()&&G.state!=='replay')pause()}return}
 if(!PAD.on){PAD.on=true;PAD.i=g.index;PAD.b=g.buttons.map(b=>b.pressed);const n=$('#pad');n.textContent='يد التحكم جاهزة 🎮';n.className='on';setTimeout(()=>n.className='',2600)}
 let x=g.axes[0]||0,y=g.axes[1]||0;const m=hyp(x,y),dz=.18;if(m<dz)x=y=0;else{const k=Math.min(1,(m-dz)/(.95-dz))/m;x*=k;y*=k}const B=i=>!!(g.buttons[i]&&(g.buttons[i].pressed||g.buttons[i].value>.4));if(!x&&!y){x=(B(15)?1:0)-(B(14)?1:0);y=(B(13)?1:0)-(B(12)?1:0);if(x&&y){x*=.707;y*=.707}}
 if(playing()){const r=hyp(g.axes[2]||0,g.axes[3]||0)>.6;if(r!==PAD.rs){PAD.rs=r;act_('skill',r)}}
 const live=playing(),was=PAD.b,now=g.buttons.map((_,i)=>B(i)),dn=i=>now[i]&&!was[i];
 if(live){PAD.x=x;PAD.y=y;PAD.run=B(5);PAD.mod=B(7);for(const i in PB)if(now[i]!==!!was[i])act_(PB[i],now[i]);if(dn(9))pause()}
 else{PAD.x=PAD.y=0;PAD.run=PAD.mod=false;padMenu(x,y,dn)}PAD.b=now}
/* التنقل بالقوائم باليد */
let padT=0;function padMenu(x,y,dn){const u=$('#ui'),L=[...u.querySelectorAll('button:not(:disabled),input')];if(!L.length)return;if(dn(9)&&G&&G.paused&&!G.auto){resume();return}
 let c=L.includes(document.activeElement)?document.activeElement:null;if(dn(0)&&c){c.click();return}if(dn(1)){const b=u.querySelector('[data-a=resume],[data-a=menu],[data-a=leg]');if(b)b.click();return}
 const t=performance.now();if(Math.abs(x)<.5&&Math.abs(y)<.5){padT=0;return}if(t<padT)return;padT=t+(padT?170:330);if(!c){L[0].focus();return}
 const r=c.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,h=Math.abs(x)>Math.abs(y);let best=null,bd=1e9;for(const e of L){if(e===c)continue;const q=e.getBoundingClientRect(),dx=q.left+q.width/2-cx,dy=q.top+q.height/2-cy,f=h?dx*Math.sign(x):dy*Math.sign(y),o=Math.abs(h?dy:dx);if(f<8)continue;const d=f+o*2.2;if(d<bd){bd=d;best=e}}if(best){best.focus();best.scrollIntoView({block:'nearest'})}}
const zone=$('#zone'),stick=$('#stick'),knob=$('#knob');let jc=[0,0];
zone.addEventListener('pointerdown',e=>{if(joy.id!==null)return;joy.id=e.pointerId;try{zone.setPointerCapture(e.pointerId)}catch(_){}const r=zone.getBoundingClientRect();jc=[clamp(e.clientX,62,r.right-20),clamp(e.clientY,r.top+58,innerHeight-62)];stick.style.cssText=`left:${jc[0]-58}px;top:${jc[1]-r.top-58}px;bottom:auto`;jm(e)});
const jm=e=>{if(e.pointerId!==joy.id)return;let a=e.clientX-jc[0],b=e.clientY-jc[1];const d=hyp(a,b),m=46;joy.run=d>m*1.05;/* العصا لآخرها = سبرنت */if(d>m){a*=m/d;b*=m/d}joy.x=a/m;joy.y=b/m;knob.style.transform=`translate(${a}px,${b}px)`};
const ju=e=>{if(e.pointerId!==joy.id)return;joy={x:0,y:0,id:null};knob.style.transform='';stick.style.cssText=''};
zone.addEventListener('pointermove',jm);zone.addEventListener('pointerup',ju);zone.addEventListener('pointercancel',ju);
const tb=(id,dn,up)=>{const e=$(id);e.addEventListener('pointerdown',v=>{v.preventDefault();try{e.setPointerCapture(v.pointerId)}catch(_){}e.classList.add('dn');dn()});const u=()=>{if(e.classList.contains('dn')){e.classList.remove('dn');up&&up()}};e.addEventListener('pointerup',u);e.addEventListener('pointercancel',u)};
/* ثلاث أزرار A B C (كل الأطوار ما عدا كن أسطورة). بالهجوم: A ضغطة = تمرير، مطوّلة = بينية. B تسديد. C رفعة.
   بالدفاع: A مطوّلة = ضغط، ضغطة سريعة = تبديل لاعب. B قطع. C زحلقة. والسحب عاليمين = مهارة */
const ABC=()=>G&&!G.leg,abMine=()=>{const o=G.ball.own;return G.state==='set'||o&&o.t===G.me||G.ball.to&&G.ball.last===G.me};let abT=0,abK='',abD=0;
const abDn=()=>{abD=performance.now();clearTimeout(abT);if(!ABC()||!abMine()){abK='pass';act_('pass',true);return}abK='';abT=setTimeout(()=>{abK='thru';act_('thru',true)},210)};
const abUp=()=>{clearTimeout(abT);if(abK){act_(abK,false);if(abK==='pass'&&ABC()&&!abMine()&&performance.now()-abD<190)act_('sw',true),act_('sw',false)}else{act_('pass',true);act_('pass',false)}abK=''};
{let s=null;cv.addEventListener('pointerdown',e=>{if(TOUCH&&playing()&&ABC()&&e.clientX>innerWidth*.45)s=[e.pointerId,e.clientX,e.clientY]});addEventListener('pointermove',e=>{if(s&&e.pointerId===s[0]&&hyp(e.clientX-s[1],e.clientY-s[2])>34){s=null;act_('skill',true);act_('skill',false)}});for(const n of['pointerup','pointercancel'])addEventListener(n,()=>s=null)}
tb('#tPass',abDn,abUp);
for(const[id,n]of[['#tShoot','shoot'],['#tThru','thru'],['#tLob','lob'],['#tSkill','skill']])tb(id,()=>act_(n,true),()=>act_(n,false));tb('#tRun',()=>tRun=true,()=>tRun=false);$('#rep').onclick=endReplay;
setInterval(()=>{if(!G||G.auto||!TOUCH)return;const o=G.ball.own,Z=G.me,m=G.state==='set'||o&&(G.leg?o===G.leg:o.t===Z)||G.ball.to&&G.ball.last===Z,ask=G.leg&&o&&o.t===0,L_=m?['تمرير','تسديد','بينية','رفعة']:ask?['على رجلي','سدّد!','بالمساحة','عالية']:G.leg&&G.leg.gk?['اطلع','ارتماء',G.hy>=100?'حماس':'','']:['ضغط','قطع',G.leg?G.hy>=100?'حماس':'':'تبديل','زحلقة'];if(G.leg&&G.leg.gk&&m){L_[1]=L_[3]='بعيدة';L_[2]='رمية';L_[0]='رمية'}['#tPass','#tShoot','#tThru','#tLob'].forEach((q,i)=>{const e=$(q);const t=tr(L_[i]),k=ABC()&&i!==2?'AB C'[i]:'',h=k?`<b>${k}</b><small>${t}</small>`:t;if(e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h;e.style.opacity=t?'':.25}});$('#touch').classList.toggle('abc',ABC())},120);
addEventListener('touchstart',()=>{if(!TOUCH){TOUCH=true;$('#touch').classList.remove('hide')}},{passive:true});
document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('gesturestart',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(G&&!G.auto&&!G.paused&&LIVE.includes(G.state))pause();if(S.ac)S.ac.suspend()}else if(S.ac)S.ac.resume()});
$('#bPause').onclick=()=>pause();$('#bSnd').onclick=()=>{S.init();S.toggle()};sndIcon();
/* ============ ملء الشاشة: على الجوال بيشتغل لحاله أول ما تبدأ المباراة، وبيقلب الشاشة بالعرض ============
   سفاري الآيفون ما بيسمح لأي موقع بملء الشاشة، والحل فيه: مشاركة ← إضافة للشاشة الرئيسية */
const FS={el:()=>document.fullscreenElement||document.webkitFullscreenElement,app:()=>matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches||navigator.standalone===true,can:()=>{const d=document.documentElement;return!!(d.requestFullscreen||d.webkitRequestFullscreen)},
 async on(){const d=document.documentElement;if(FS.el()||FS.app())return true;try{await(d.requestFullscreen?d.requestFullscreen({navigationUI:'hide'}):d.webkitRequestFullscreen&&d.webkitRequestFullscreen())}catch(e){return false}try{if(TOUCH&&screen.orientation&&screen.orientation.lock)await screen.orientation.lock('landscape')}catch(e){}return!!FS.el()},
 off(){try{(document.exitFullscreen||document.webkitExitFullscreen).call(document)}catch(e){}},
 hint(){const n=$('#pad');n.textContent='لملء الشاشة اضغط الزر المربّع فوق';n.className='on';setTimeout(()=>n.className='',4200)},
 /* الآيفون ما بيسمح بزر ملء الشاشة للمواقع: سحبة لفوق بتخبّي شريط سفاري، والإضافة للشاشة الرئيسية بتشيله نهائي */
 swipe(){if($('#sw'))return;const h=document.documentElement,o=document.createElement('div'),end=()=>{removeEventListener('scroll',on);o.remove();if(scrollY<5)h.classList.remove('sw');size()},on=()=>{if(scrollY>60)setTimeout(end,350)};h.classList.add('sw');o.id='sw';o.innerHTML='<div><b>↑</b><h2>اسحب لفوق</h2><p>شريط المتصفح بيختفي وبتصير اللعبة على كل الشاشة. وإذا لفّيت التلفون بالعرض بتكبر أكثر.</p><p class="lead">لتفتحها دايماً بدون شريط: زر المشاركة، بعدها «إضافة إلى الشاشة الرئيسية».</p><button class="btn alt">تخطي</button></div>';document.body.append(o);o.querySelector('button').onclick=end;addEventListener('scroll',on,{passive:true});if(G&&!G.paused&&!G.auto)pause()},
 toggle(){if(FS.el())FS.off();else if(!FS.can())FS.swipe();else FS.on().then(k=>{if(!k&&TOUCH)FS.swipe()})},
 auto(){if(!TOUCH||FS.app()||FS.el())return;if(FS.can())FS.on();else if(!store.get('fsHint',0)){store.set('fsHint',1);FS.hint()}}};
const fsIcon=()=>{$('#fsP').setAttribute('d',FS.el()?'M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5':'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5');setTimeout(size,60)};
for(const e of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(e,fsIcon);addEventListener('orientationchange',()=>setTimeout(size,250));$('#bFull').onclick=()=>FS.toggle();if(FS.app())$('#bFull').classList.add('hide');
