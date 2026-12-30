'use strict';
/* ============ عرض الاحتفال: الكاميرا، الشاشة، الجمهور، الإضاءة، والصوت ============
   ولا إشي هون بيغيّر المباراة. كله بينحسب من G.ct و G.cq، فاللاعبين الاثنين بالأونلاين بيشوفوا نفس اللقطة */
const CV={on:false,lag:0,k:1,sd:1,da:0,m:'',w:0,ex:0,bl:0,led:false,hx:new V(),pv:null},goalE=$('#goal'),wipeE=$('#wipe');
/* زاوية عن وجهه، بُعد، ارتفاع، وين بتطّلع، عدسة، ومتى بتقرّب عالوجه */
const CSHOT={slide:[.62,92,9,13,36,.56],arms:[.3,125,19,21,34,.62],pump:[.42,86,15,23,34,.5],jump:[.5,112,11,24,36,.5],cam:[0,70,24,23,40,.62],sujud:[1.25,88,13,10,34,.8],spin:[.4,112,13,22,35,.5],hype:[.35,112,17,18,35,.66],wheel:[.95,128,13,17,36,.64],flip:[1.0,124,12,20,36,.5]};
function celCam(vw){const c=G.cp,p=vw.all[c.t*11+c.i],x=p.x-HX,z=p.y-HY,go=G.ct>=CRUN&&CELS[G.cel];let m,s;
 if(G.ct<.5)return{m:G.leg?'leg':'play'};
 if(!go){m='cRun';const u=sstep(.5,CRUN,G.ct);s=[.55-.2*u,150-22*u,24-6*u,21,port?52:37-5*u]}
 else{s=CSHOT[G.cel]||CSHOT.pump;const T=CELS[G.cel].T,u=G.cq/T;if(u>=s[5]){m='cFace';const v=(u-s[5])/(1-s[5]);s=[.42-.3*v,86-10*v,27,0,port?21:13-1.6*v]}else{m='cAct';const v=u/s[5];s=[s[0]-.22*v,s[1]*(1-.1*v),s[2]+2*v,s[3],port?s[4]+16:s[4]-3*v]}}
 const h=G.ch||0,cam=G.cel==='cam'&&m==='cAct',ax=cam?x+Math.cos(h)*(CELS.cam.D-(G.cd||0)):x,az=cam?z+Math.sin(h)*(CELS.cam.D-(G.cd||0)):z,at=a=>[ax+Math.cos(h+a)*s[1],az+Math.sin(h+a)*s[1]];
 /* بداية كل لقطة: أول زاوية ما فيها لاعب خصم ولا مدرج ولا مرمى بالنص */
 if(CV.m!==m){CV.m=m;let bs=1e9;for(const d of m==='cRun'?[1,-1,0,2.2,-2.2]:[0,.35,-.35,.8,-.8,1.4,-1.4]){for(const sd of[CV.sd,-CV.sd]){const a=sd*s[0]+(m==='cRun'?d*.25:d),[X,Z]=at(a);let c_=Math.abs(d)*.6+(sd===CV.sd?0:.3);if(Math.abs(X)>HX+34||Math.abs(Z)>HY+40)c_+=6;if(Math.abs(X)>HX-8&&Math.abs(Z)<GH+14)c_+=5;const L=hyp(X-x,Z-z);vw.all.forEach((q,i)=>{if(q.off||i===c.t*11+c.i)return;const u=((q.x-HX-x)*(X-x)+(q.y-HY-z)*(Z-z))/L;if(u>12&&u<L+16&&Math.abs((q.x-HX-x)*(Z-z)-(q.y-HY-z)*(X-x))/L<15)c_+=2.5});if(c_<bs){bs=c_;CV.sn=sd;CV.da=m==='cRun'?d*.25:d}}}CV.sd=CV.sn}
 const[X,Z]=at(CV.sd*s[0]+CV.da),t=G.time,hh=m==='cFace'?.35:.7;np.set(clamp(X,-HX-38,HX+38),s[2]+Math.sin(t*1.3)*.5,clamp(Z,-HY-44,HY+44));
 if(m==='cFace'){const r=rigs[c.t*11+c.i];CV.hx.set(0,1.9,.9).applyMatrix4(r.B.head.matrixWorld);nt.copy(CV.hx);nt.y-=1.5;np.y=clamp(CV.hx.y-1,9,34)}else nt.set(x+Math.cos(h)*4,s[3],z+Math.sin(h)*4);
 nt.x+=Math.sin(t*1.7)*hh;nt.y+=Math.sin(t*2.3)*hh*.6;return{m,fov:s[4],k:m==='cFace'?6:m==='cRun'?7:9}}
/* ---------- لوحات الإعلان بتقلب على الهدف ---------- */
const ledT=tex(2048,64,()=>{});ledT.wrapS=THREE.RepeatWrapping;
function ledDraw(){const g=ledT.image.getContext('2d'),k=G.kits[G.scT],a=ink(k.a),n=G.teams[G.scT].n;for(let i=0;i<4;i++){g.fillStyle=i%2?'#0d1114':k.a;g.fillRect(i*512,0,512,64);g.fillStyle=i%2?'#f8cf1d':a;g.font='48px Lalezar,Tahoma';g.textAlign='center';g.textBaseline='middle';g.fillText(tr(i%2?n:'غوووول!'),i*512+256,31)}ledT.needsUpdate=true}
/* ---------- ومضات كاميرات الجمهور ---------- */
const flashU={value:0},flashM=new THREE.MeshBasicMaterial({color:'#fff',transparent:true,depthWrite:false,fog:false,toneMapped:false,blending:THREE.AdditiveBlending});flashM.color.setRGB(5,5.4,6);
flashM.onBeforeCompile=s=>{s.uniforms.uT=crowdU.t;s.uniforms.uF=flashU;s.vertexShader='uniform float uT,uF;varying vec2 vP;\n'+s.vertexShader.replace('#include <project_vertex>','vec4 mvPosition=viewMatrix*modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);float ph=instanceMatrix[3][0]*.713+instanceMatrix[3][2]*1.31,sl=floor(uT*7.+fract(ph)),fr=fract(uT*7.+fract(ph)),o=step(.955,fract(sin(ph+sl*12.99)*4375.5))*uF*(1.-fr);mvPosition.xy+=position.xy*o;vP=position.xy;gl_Position=projectionMatrix*mvPosition;');s.fragmentShader='varying vec2 vP;\n'+s.fragmentShader.replace('#include <color_fragment>','float d_=length(vP)/6.;diffuseColor.a=max(0.,1.-d_);diffuseColor.a*=diffuseColor.a;')};
const flashMesh=new THREE.InstancedMesh(new THREE.PlaneGeometry(12,12),flashM,420);{const o=new THREE.Object3D();world.updateMatrixWorld(true);const v=new V();for(let i=0;i<420;i++){const s=seats[i%seats.length];v.set(s.x,s.y+13,s.z);v.multiplyScalar(world.scale.x).add(world.position);o.position.copy(v);o.updateMatrix();flashMesh.setMatrixAt(i,o.matrix)}}flashMesh.frustumCulled=false;flashMesh.visible=false;scene.add(flashMesh);
/* ---------- الصوت: ضربة بالصدر، موجتين جمهور، بوق مدرج، وتصفيق على إيقاع القفز ---------- */
S.goal=function(k){if(!this.ac||this.mute||G.demo)return;const a=this.ac,t=a.currentTime,m=this.m;this.crowd(k>.6?1:.5,.05);if(FANS.goal(k))return;
 {const o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(105,t);o.frequency.exponentialRampToValueAtTime(31,t+.9);g.gain.setValueAtTime(.7*k,t);g.gain.exponentialRampToValueAtTime(.001,t+1.2);o.connect(g).connect(m);o.start(t);o.stop(t+1.25)}
 const n=(f0,f1,q,d,at,dur,v)=>{const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=this.nb;s.loop=true;f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(f0,t+d);f.frequency.exponentialRampToValueAtTime(f1,t+d+dur);g.gain.setValueAtTime(.0001,t+d);g.gain.exponentialRampToValueAtTime(v,t+d+at);g.gain.exponentialRampToValueAtTime(.0001,t+d+dur);s.connect(f).connect(g).connect(m);s.start(t+d,R()*2);s.stop(t+d+dur+.05)};
 n(380,820,.45,0,.22,4.6,1.5*k);n(820,1250,1.1,.12,.4,3.6,.7*k);n(2100,1700,.8,.3,.8,3,.16*k);if(k<.6)return;
 const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1100;lp.connect(m);for(const f of[233,277.2,349.2])for(const[d,l]of[[.5,.28],[.86,.9]]){const o=a.createOscillator(),g=a.createGain();o.type='sawtooth';o.frequency.value=f;g.gain.setValueAtTime(.0001,t+d);g.gain.linearRampToValueAtTime(.05*k,t+d+.05);g.gain.setValueAtTime(.05*k,t+d+l-.08);g.gain.linearRampToValueAtTime(.0001,t+d+l);o.connect(g).connect(lp);o.start(t+d);o.stop(t+d+l+.02)}
 for(let i=0;i<9;i++)if(i%4!==3)for(let j=0;j<3;j++)n(1500+j*500,1100,.8,1.5+i*.3+R()*.03,.004,.1,.2*k)};
/* ---------- الشاشة ---------- */
const whoOf=t=>G.net?G.who&&G.who[t]:G.vs?tr(t?'اللاعب الثاني':'اللاعب الأول'):G.auto||t?'':G.leg?'':ME.name;
/* اسم الزر حسب اللي بإيده */
const PSG={pass:PS_.x,shoot:PS_.s,thru:PS_.t,lob:PS_.o,skill:'<kbd>R</kbd>',sw:'<kbd>L1</kbd>'},KBG={pass:'J',shoot:'K',thru:'I',lob:'L',skill:'F',sw:'Q'};
function celKey(n,t){if(TOUCH&&!PAD.on)return'';if(G.vs&&!G.net){const P=pads().length;if(P>1||P&&t)return PSG[n];if(!P)return`<kbd>${KP[t].b[HB.indexOf(n)].slice(3)}</kbd>`;return`<kbd>${KBG[n]}</kbd>`}return PAD.on?PSG[n]:`<kbd>${KBG[n]}</kbd>`}
function goalShow(){const t=G.scT,k=G.kits[t],i=G.gi||{},u=whoOf(t),hu=isUser(G.cp)&&!G.auto&&(!G.net||t===G.me),sk=!G.auto,s=G.score,cell=j=>`<b class="${j===t?'nw':''}">${j===t?`<i>${s[j]-1}</i><i>${s[j]}</i>`:`<i>${s[j]}</i>`}</b>`;
 goalE.style.cssText=`--k:${k.a};--i:${ink(k.a)};--k2:${k.b}`;goalE.innerHTML=tr(`<div class="gb"></div><div class="gw" aria-hidden="true"><span data-t="غوووول!">غوووول!</span></div>
 <div class="gl"><div class="gn">${i.num||''}</div><div class="gt"><strong>${esc(i.nm||'')}${i.og?' (بالخطأ)':''}</strong><span>${u?`<em>${esc(u)}</em>`:''}${G.teams[t].n} · د${i.m||''}${i.as?' · صناعة: '+esc(i.as):''}</span></div><div class="gs">${cell(0)}<u>-</u>${cell(1)}</div></div>
 ${hu?`<div class="gc"><p>اختار احتفالك</p>${CSLOTS.map((n,j)=>`<button data-n="${n}">${celKey(n,t)}<span>${CELS[G.cs[t][j]].n}</span></button>`).join('')}</div>`:''}${sk?`<button class="gx" data-n="sw">${celKey('sw',G.me||0)}<span>تخطي</span></button>`:''}`);goalE.className='on'}
goalE.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-n]');if(!b||!G||G.state!=='goal')return;e.preventDefault();const n=b.dataset.n;if(G.vs&&!G.net){const t=n==='sw'?0:G.scT;if(n==='sw')G.skp=3;else if(G.ct<CLOCK)G.cel=G.cs[t][CSLOTS.indexOf(n)];return}act_(n,true);setTimeout(()=>act_(n,false),60)});
const wipe=(c,m)=>{wipeE.style.setProperty('--k',c);wipeE.className='';void wipeE.offsetWidth;wipeE.className=m};
/* كل فريم: قبل الرسم */
function celView(dt){const on=G.state==='goal'&&!!G.cp&&!G.demo,u=gradeM.uniforms;
 if(on&&!CV.on){CV.on=true;CV.m='';CV.sd=G.cp.y<CY?1:-1;CV.w=0;CV.ex=u.ex.value;CV.bl=u.bl.value;const mine=G.auto||G.vs&&!G.net||G.scT===(G.me||0);goalShow();ledDraw();adM.map=ledT;S.goal(mine?1:.5);if(mine)buzz(1,650)}
 if(!on&&CV.on){CV.on=false;goalE.className='';goalE.innerHTML='';adM.map=adT;u.ex.value=CV.ex;u.bl.value=CV.bl;CV.sel='';if(G.net)S.crowd(.16)}
 const go=on&&G.ct>=CRUN&&CELS[G.cel],k=go?celSlow(G.cel,G.cq):1;CV.k=k;if(on&&!G.paused)CV.lag+=dt*(1-k);
 crowdU.w.value=lerp(crowdU.w.value,on&&G.ct>.7?1:0,Math.min(1,dt*2.2));flashU.value=lerp(flashU.value,on?1:0,Math.min(1,dt*3));flashMesh.visible=flashU.value>.02;
 if(on){/* نبضة ضو بطيئة، مش وميض سريع */const q=RM.matches?0:Math.exp(-G.ct*1.1)*(.5+.5*Math.cos(G.ct*11));u.ex.value=CV.ex*(1+.2*q);u.bl.value=CV.bl*(1+.9*q+(k<1?.15:0));ledT.offset.x=(ledT.offset.x+dt*.05)%1;
  if(G.cel&&CV.sel!==G.cel+go){CV.sel=G.cel+go;const j=G.cs[G.scT].indexOf(G.cel);goalE.querySelectorAll('.gc button').forEach((b,i)=>b.classList.toggle('sel',i===j))}
  const cl='on'+(G.ct>=CLOCK?' clk':'')+(G.ct>=CRUN-.1?' cgo':'')+(G.skp&&G.vs?' csk':'');if(goalE.className!==cl)goalE.className=cl;
  if(G.vs&&G.skp&&!CV.sk){CV.sk=1;const e=goalE.querySelector('.gx span');if(e)e.textContent=tr('تخطي')+' 1/2'}if(!G.skp)CV.sk=0;
  if(G.cw>0&&!CV.w){CV.w=1;wipe(G.kits[G.scT].a,'in')}}
 if(G.state==='replay'&&REC.length-1-G.rf<7.6&&CV.w!==2){CV.w=2;wipe(G.kits[G.scT].a,'in')}
 if(G.state==='kickoff'&&CV.st==='replay'&&CV.w!==2)wipe(G.kits[1-G.poss].a,'out');if(G.state==='replay'&&CV.st!=='replay')CV.w=0;CV.st=G.state;
 /* تجربة الاحتفال بشاشة الاختيار */
 const P=G.state==='menu'&&!G.ed?G.pl[0][ST]:null;if(P){const v=scr==='cels'?CV.pv:null;if(v){v.t+=dt;const T=CELS[v.id].T,h=Math.atan2(P.fy,P.fx);if(v.t<0||v.t>=T){const r=v.t<0&&v.t>-.55?CELS[v.id].v:0;P.ce='';P.spin=0;P.vx=lerp(P.vx,Math.cos(h)*r,Math.min(1,dt*7));P.vy=lerp(P.vy,Math.sin(h)*r,Math.min(1,dt*7));if(v.t>T+.9)v.t=-.6}else{const[a,b,y,w]=celVel(v.id,v.t),H=h+w*dt;P.ce=v.id;P.cq=v.t;P.spin=y;P.fx=Math.cos(H);P.fy=Math.sin(H);P.vx=P.fx*a+P.fy*b;P.vy=P.fy*a-P.fx*b}P.x+=P.vx*dt;P.y+=P.vy*dt;if(hyp(P.x-HX,P.y-CY)>520){P.x=HX;P.y=CY;P.fx=.94;P.fy=.34;cut=true}}else if(P.ce||P.x!==HX){P.ce='';P.spin=P.vx=P.vy=0;P.x=HX;P.y=CY;P.fx=.94;P.fy=.34;cut=true}if(scr!=='make')G.ball.x=scr==='cels'?HX-900:HX+7}}
/* ---------- شاشة الاحتفالات ---------- */
const myCels=()=>celSlots(store.get('cel',null),lvlOf(ME.xp));let celS=0;
function cels(keep){scr='cels';menuScene();const a=myCels(),lv=lvlOf(ME.xp),top=keep===true?ui.querySelector('.screen').scrollTop:0;
 show(`<h2>الاحتفالات</h2><p class="lead">كل زر إله احتفال. لما تسجّل، اكبس الزر وإنت راكض. وإذا ما كبست، بنختار إلك واحد منهم.</p><div class="cs">${CSLOTS.map((n,i)=>`<button data-a="celS" data-v="${i}" aria-pressed="${celS===i}">${TOUCH&&!PAD.on?`<kbd class="tk">${['تمرير','تسديد','بينية','رفعة','مهارة'][i]}</kbd>`:PAD.on?PSG[n]:`<kbd>${KBG[n]}</kbd>`}<span>${CELS[a[i]].n}</span></button>`).join('')}</div>
 <div class="cg">${CELIDS.map(k=>{const c=CELS[k],o=c.lv<=lv;return`<button data-a="${o?'celP':'celV'}" data-v="${k}" class="${o?'':'lk'}" aria-pressed="${a[celS]===k}"><span>${c.n}</span>${o?'':`<small>مستوى ${c.lv}</small>`}</button>`}).join('')}</div><div class="row go">${btn('menu','رجوع')}</div>`);home();if(keep===true)ui.querySelector('.screen').scrollTop=top;else CV.pv={id:a[celS],t:-.6}}
const CACT={cels,celS(v){celS=+v;CV.pv={id:myCels()[celS],t:-.6};cels(true);ui.querySelector(`[data-a=celS][data-v="${v}"]`).focus()},celV(v){CV.pv={id:v,t:-.6}},celP(v){const a=myCels(),j=a.indexOf(v);if(j>=0)a[j]=a[celS];a[celS]=v;store.set('cel',a);CV.pv={id:v,t:-.6};cels(true);ui.querySelector(`[data-a=celP][data-v="${v}"]`).focus()}};
/* شو انفتح بهالمباراة */
let UNL='';const unlocks=(a,b)=>{const l=CELIDS.filter(k=>CELS[k].lv>a&&CELS[k].lv<=b).map(k=>CELS[k].n);UNL=l.length?`<p class="xpg">فتحت احتفال: ${l.join('، ')}</p>`:''};
