'use strict';
/* ============ الجمهور: تسجيلات ملاعب حقيقية (المصادر والرخص بـ snd/CREDITS.md) ============ */
/* bed/calm حلقتين للخلفية، ch غناء، g هدف، o فرصة ضاعت، w تصفير، a تصفيق، cl تصفيق بيتسارع */
const FANS={raw:{},buf:{},on:false,vol:store.get('crv',1),v:.03,vt:.4,hot:0,ch:null,chT:6,chN:-1,chS:0,cd:{},st:'',g:null,sh:null,po:0,
 async load(){if(this.busy)return;this.busy=true;const a=S.ac,get=async n=>{const r=await fetch(typeof SNDD!=='undefined'?SNDD[n]:`snd/${n}.m4a`);if(!r.ok)throw r.status;return r.arrayBuffer()},dec=b=>new Promise((y,n)=>{const p=a.decodeAudioData(b,y,n);if(p&&p.catch)p.catch(n)});this.dec=dec;
  try{for(const n of['bed','calm'])this.buf[n]=await dec(await get(n));this.start();
   for(const n of['g2','o1','a1','g1','o2','w2','cl','g3','o3','w1','a2','o4'])this.buf[n]=await dec(await get(n));
   for(const n of['ch1','ch2','ch3','ch4'])this.raw[n]=await get(n)}catch(e){this.err=String(e)}},
 start(){const a=S.ac,c=this.out=a.createDynamicsCompressor();c.threshold.value=-15;c.ratio.value=4;c.attack.value=.01;c.release.value=.35;this.mg=a.createGain();this.mg.gain.value=this.vol;c.connect(this.mg).connect(S.m);
  this.fx=a.createGain();this.fx.connect(c);this.lp={};
  /* نفس التسجيل من مكانين مختلفين يمين ويسار: مدرج عريض بدون ملف ستيريو */
  for(const[n,end]of[['bed',40.5],['calm',37.5]]){const g=this.lp[n]=a.createGain();g.gain.value=0;g.connect(c);for(const s of[-1,1]){const q=a.createBufferSource();q.buffer=this.buf[n];q.loop=true;q.loopStart=.5;q.loopEnd=end;q.connect(this.pan(s*.75)).connect(g);q.start(0,s<0?1:end/2)}}
  this.on=true;S.cr.gain.setTargetAtTime(0,a.currentTime,.8)},
 pan(x){const a=S.ac;if(a.createStereoPanner){const p=a.createStereoPanner();p.pan.value=x;return p}return a.createGain()},
 /* صوت لمرة وحدة. key = ما ينعاد قبل cd ثواني */
 play(n,g=1,o={}){const a=S.ac;if(!this.on||!this.buf[n]&&!o.buf||S.mute||!G||G.demo||a.state!=='running')return null;const now=a.currentTime;if(o.key){if(now<(this.cd[o.key]||0))return null;this.cd[o.key]=now+(o.cd||2)}
  const s=a.createBufferSource(),e=a.createGain(),t=now+(o.at||0);s.buffer=o.buf||this.buf[n];s.playbackRate.value=o.rate||.97+R()*.06;e.gain.value=g;let h=s;if(o.far){const f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=o.far;h=h.connect(f)}h.connect(e).connect(this.pan(o.pan??R()*.8-.4)).connect(this.fx);s.start(t);return{s,e,n,end:t+s.buffer.duration/s.playbackRate.value}},
 fade(h,t=.5){if(!h)return;const n=S.ac.currentTime;h.e.gain.cancelScheduledValues(n);h.e.gain.setTargetAtTime(0,n,t/3);try{h.s.stop(n+t*1.6)}catch{}},
 ooh(k=1){if(this.play('o'+(1+(R()*4|0)),.85*k,{key:'ooh',cd:1.6}))this.hot=Math.max(this.hot,.35*k)},
 whis(k=1,long){if(this.play(long?'w1':'w2',.7*k,{key:'w',cd:long?9:7}))this.hot=Math.max(this.hot,.12)},
 clap(k=1,long=1){this.play(long?'a1':'a2',.8*k,{key:'a',cd:3})},
 goal(k){if(!this.on||!this.buf.g2)return false;this.fade(this.ch,.5);this.fade(this.cl,.4);this.ch=this.cl=null;
  if(k>.6){this.play('g2',.82*k,{pan:-.45});this.play('g1',.82*k,{pan:.45});this.play('g3',.4*k,{pan:0,at:.12});this.hot=1;this.chT=6.5;this.chN=0;this.big=1}
  else{this.play('g3',.5,{pan:.75,far:2600});this.play('w1',.45,{at:2.2,pan:-.3});this.hot=0;this.chT=14}return true},
 /* الغناء بينفك وقته ووقت ما يخلص بينمسح من الذاكرة */
 async chant(){const a=S.ac,away=!this.big&&this.chS%3===2,n=this.chN=(this.chN+1+(R()*2|0))%4,raw=this.raw['ch'+(n+1)],m=G;if(!raw)return;this.chT=1e9;this.chS++;let b;try{b=await this.dec(raw.slice(0))}catch{return}
  if(G!==m||G.paused||!['play','set','dead','kickoff','replay'].includes(G.state)){this.chT=3;return}const h=G.net?G.me:0,df=G.score[h]-G.score[1-h];
  this.ch=this.play('',away?.32:this.big?.95:.6+clamp(df,-2,2)*.09,{buf:b,rate:.98+R()*.04,pan:away?.7:-.35+R()*.3,far:away?2200:0});this.big=0;this.chT=this.ch?b.duration+(5+R()*9)*(df<-1?2.2:1):4},
 /* كل فريم */
 tick(d){if(!this.on||!G)return;const a=S.ac,now=a.currentTime,b=G.ball,live=!G.demo&&!G.paused&&!G.hold;this.hot=Math.max(0,this.hot-d*.16);
  if((this.tq=(this.tq||0)-d)<=0){this.tq=.1;const v=Math.min(1,this.v+(live?this.hot*.6:0)),x=clamp((v-.12)/.45,0,1);this.lp.calm.gain.setTargetAtTime(v<.06?.09:.42-.2*x,now,this.vt);this.lp.bed.gain.setTargetAtTime(v<.06?.012:.1+.5*x*x*(3-2*x),now,this.vt);this.fx.gain.setTargetAtTime(live?1:G.demo?0:.12,now,.25)}
  if(G!==this.g){this.g=G;this.fade(this.ch,.6);this.fade(this.cl,.3);this.ch=this.cl=null;this.st='';this.sh=null;this.chT=7;this.chN=R()*4|0;this.chS=0;this.big=0}
  if(!live)return;const h=G.net?G.me:0,s=G.state,r=G.rs;
  /* تسديدة خلصت بدون هدف وقريبة من المرمى */
  if(s==='play'&&b.shot)this.sh=b.shot-1;else if(this.sh!=null){const t=this.sh,gx=t?0:PW;this.sh=null;if(s!=='goal'&&Math.abs(b.x-gx)<330&&Math.abs(b.y-CY)<330){this.ooh(t===h?1:.55);if(t!==h&&s==='play')this.play('a2',.7,{key:'a',cd:3,at:.7})}}
  if(s!==this.st){const p=this.st;this.st=s;
   if(!p&&(s==='kickoff'||s==='play')){this.play('o4',.7);this.play('a1',.8);this.hot=.5}
   if((s==='dead'||s==='set')&&r&&p!=='dead'){if(r.kind==='pen'){if(r.t===h){this.ooh(1);this.hot=.7}else this.whis(1,1)}
    else if(r.kind==='corner'){if(r.t===h&&!this.cl)this.cl=this.play('cl',.85,{key:'cl',cd:20,pan:-.2})}
    else if(r.kind==='free'){if(r.t===h&&R()<.75)this.whis(.7)}}
   if(s==='play'&&this.cl){this.fade(this.cl,2.2);this.cl=null}
   if(s==='half'){this.fade(this.ch,2);this.ch=null;this.clap(.9)}
   if(s==='end'){this.fade(this.ch,1);this.ch=null;this.chT=1e9;const f=G.score[h]-G.score[1-h];if(f>0){this.play('g3',.7);this.play('a1',.8,{at:1.5})}else if(f<0)this.whis(.9,1);else this.clap(.8)}}
  if(s==='play'){/* الخصم ماسك الكرة كثير */if(b.own&&b.own.t!==h){this.po+=d;if(this.po>9){this.po=0;if(R()<.6)this.whis(.38)}}else if(b.own)this.po=0}
  if((this.chT-=d)<=0&&(s==='play'||s==='replay'||s==='kickoff'))this.chant()},
 setVol(v){this.vol=v;store.set('crv',v);if(this.mg)this.mg.gain.setTargetAtTime(v,S.ac.currentTime,.1)}};
{const boo=S.boo,roar=S.roar,post=S.post,crowd=S.crowd,init=S.init;
 S.init=function(){init.call(this);if(this.ac)FANS.load()};
 S.crowd=function(v,t=.4){if(G&&G.demo)v=.03;FANS.v=v;FANS.vt=t;if(!FANS.on)crowd.call(this,v,t)};
 S.boo=function(){FANS.on&&FANS.buf.w1?FANS.whis(1,1):boo.call(this)};
 S.roar=function(k=1){if(FANS.on&&FANS.buf.o4){FANS.ooh(.55+.4*k);if(k>.4)FANS.clap(.7,0)}else roar.call(this,k)};
 S.post=function(){post.call(this);FANS.sh=null;FANS.ooh(1)}}
/* الصفحة بالخلفية: اسكت */
document.addEventListener('visibilitychange',()=>{const a=S.ac;if(!a)return;if(document.hidden)a.suspend();else if(a.state!=='running')a.resume()});
