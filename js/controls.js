'use strict';
/* ============ التحكم ============ */
const K={},key=e=>e.code;let joy={x:0,y:0,id:null},tRun=false;
const PASS=['Space','KeyJ','KeyZ'],SHOOT=['KeyK','KeyX','Enter'],RUN=['ShiftLeft','ShiftRight','KeyL'];
const playing=()=>G&&!G.auto&&!G.paused&&!$('#hud').classList.contains('hide')&&!$('#ui').innerHTML;
addEventListener('keydown',e=>{const c=key(e);if(c==='Escape'||c==='KeyP'){if(G&&!G.auto&&['play','dead','kickoff','goal','replay'].includes(G.state)){G.paused?resume():pause()}return}
 if(!playing())return;if(/^(Arrow|Space|Enter)/.test(c))e.preventDefault();if(e.repeat)return;K[c]=1;if(PASS.includes(c))inp.passHit=true;if(SHOOT.includes(c)){inp.shootHeld=true;inp.shootHit=true}});
addEventListener('keyup',e=>{const c=key(e);K[c]=0;if(SHOOT.includes(c)&&inp.shootHeld){inp.shootHeld=false;inp.shootRel=true}});
addEventListener('blur',()=>{for(const k in K)K[k]=0;inp.shootHeld=false});
function readKeys(){let a=(K.ArrowRight||K.KeyD?1:0)-(K.ArrowLeft||K.KeyA?1:0),b=(K.ArrowDown||K.KeyS?1:0)-(K.ArrowUp||K.KeyW?1:0);if(a&&b){a*=.707;b*=.707}if(!a&&!b){a=joy.x;b=joy.y}inp.x=port?-b:a;inp.y=port?a:b;inp.run=tRun||RUN.some(k=>K[k])}
const zone=$('#zone'),stick=$('#stick'),knob=$('#knob');let jc=[0,0];
zone.addEventListener('pointerdown',e=>{if(joy.id!==null)return;joy.id=e.pointerId;try{zone.setPointerCapture(e.pointerId)}catch(_){}const r=zone.getBoundingClientRect();jc=[clamp(e.clientX,62,r.right-20),clamp(e.clientY,r.top+58,innerHeight-62)];stick.style.cssText=`left:${jc[0]-58}px;top:${jc[1]-r.top-58}px;bottom:auto`;jm(e)});
const jm=e=>{if(e.pointerId!==joy.id)return;let a=e.clientX-jc[0],b=e.clientY-jc[1];const d=hyp(a,b),m=46;if(d>m){a*=m/d;b*=m/d}joy.x=a/m;joy.y=b/m;knob.style.transform=`translate(${a}px,${b}px)`};
const ju=e=>{if(e.pointerId!==joy.id)return;joy={x:0,y:0,id:null};knob.style.transform='';stick.style.cssText=''};
zone.addEventListener('pointermove',jm);zone.addEventListener('pointerup',ju);zone.addEventListener('pointercancel',ju);
const tb=(id,dn,up)=>{const e=$(id);e.addEventListener('pointerdown',v=>{v.preventDefault();try{e.setPointerCapture(v.pointerId)}catch(_){}e.classList.add('dn');dn()});const u=()=>{if(e.classList.contains('dn')){e.classList.remove('dn');up&&up()}};e.addEventListener('pointerup',u);e.addEventListener('pointercancel',u)};
tb('#tPass',()=>inp.passHit=true);tb('#tShoot',()=>{inp.shootHeld=true;inp.shootHit=true},()=>{if(inp.shootHeld){inp.shootHeld=false;inp.shootRel=true}});tb('#tRun',()=>tRun=true,()=>tRun=false);$('#rep').onclick=endReplay;
setInterval(()=>{if(!G||G.auto)return;const m=G.ball.own&&G.ball.own.t===0;$('#tPass').textContent=m?'تمرير':'تبديل';$('#tShoot').textContent=m?'تسديد':'قطع'},120);
addEventListener('touchstart',()=>{if(!TOUCH){TOUCH=true;$('#touch').classList.remove('hide')}},{passive:true});
document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('gesturestart',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(G&&!G.auto&&!G.paused&&['play','dead','kickoff','goal','replay'].includes(G.state))pause();if(S.ac)S.ac.suspend()}else if(S.ac)S.ac.resume()});
$('#bPause').onclick=()=>pause();$('#bSnd').onclick=()=>{S.init();S.toggle()};sndIcon();
