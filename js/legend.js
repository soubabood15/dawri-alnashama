'use strict';
/* ============ كن أسطورة: لاعب واحد بإيدك، كاميرا من وراه، تقييم، مهارات، ومواسم وانتقالات ============ */
let LE=store.get('legend',null),LGM='league',LGK=null;
const saveLG=()=>{if(LGM==='legend'){LE.lg=LG;store.set('legend',LE)}else store.set('league',LG)};
const legEnter=()=>{if(LGM!=='legend'){LGK=LG;LGM='legend'}LG=LE.lg},legLeave=()=>{if(LGM==='legend'){LG=LGK;LGM='league'}};
const POS=[[10,'مهاجم'],[9,'جناح أيسر'],[8,'جناح أيمن'],[7,'وسط'],[5,'ارتكاز'],[4,'ظهير أيسر'],[1,'ظهير أيمن'],[3,'قلب دفاع']],SKN={spd:'السرعة',sho:'التسديد',pas:'التمرير',dri:'المراوغة',def:'الدفاع',sta:'اللياقة'};
const HAIRC=[['#1a1512','أسود'],['#3a2819','بني'],['#6b4a2a','فاتح']],ovr=s=>Math.round((s.spd+s.sho+s.pas+s.dri+s.def+s.sta)/6),posN=p=>POS.find(e=>e[0]==p)[1];
const clean=(s,n)=>String(s).replace(/[<>&"'`\\]/g,'').trim().slice(0,n);
let DR=null;/* مسودة اللاعب الجديد */
function legDraft(){DR=DR||{name:'',num:10,pos:10,club:sel.me,tone:1,hs:0,beard:0,hair:HAIRC[0][0],lv:1,len:3};
 show(`<h2>لاعبك الجديد</h2><div class="opt wrapy"><div>الاسم <input class="fld" id="lnm" maxlength="18" autocomplete="off" placeholder="اسمك بالملعب" value="${DR.name}"></div><div>الرقم <input class="fld" id="lnu" type="number" min="1" max="99" style="width:90px" value="${DR.num}"></div></div>
 <div class="opt wrapy"><div>المركز ${seg('ldPos',POS,DR.pos)}</div></div>
 <div class="opt wrapy"><div>البشرة ${seg('ldTone',[[0,'فاتح'],[1,'حنطي'],[2,'أسمر'],[3,'داكن']],DR.tone)}</div><div>الشعر ${seg('ldHs',[[0,'قصير'],[1,'لورا'],[2,'كثيف'],[3,'مجعّد']],DR.hs)}</div><div>لونه ${seg('ldHair',HAIRC,DR.hair)}</div><div>اللحية ${seg('ldBeard',[[0,'بدون'],[1,'خفيفة'],[2,'كثيفة']],DR.beard)}</div></div>
 <h2>ناديك الأول</h2>${scarves('ldClub',DR.club)}<div class="opt"><div>الصعوبة ${seg('ldLv',LEVELS.map((l,i)=>[i,l.n]),DR.lv)}</div><div>مدة المباراة ${seg('ldLen',[[2,'2 د'],[3,'3 د'],[5,'5 د'],[10,'10 د']],DR.len)}</div></div><div class="row">${btn('legCreate','ابدأ المسيرة')}${btn('menu','رجوع',1)}</div>`)}
const keepF=()=>{const a=$('#lnm'),b=$('#lnu');if(a)DR.name=clean(a.value,18);if(b)DR.num=clamp(parseInt(b.value)||10,1,99)};
const dset=(k,num=1)=>v=>{keepF();DR[k]=num?+v:v;const s=ui.querySelector('.screen').scrollTop;legDraft();ui.querySelector('.screen').scrollTop=s};
function legHome(){legEnter();$('#hud').classList.add('hide');demo();S.crowd(.03);const c=T(LE.club),done=LG.r>=9,n=LE.apps||0;
 show(`<h2>كن أسطورة</h2><div class="lcard"><div class="shirt" style="background:${scarfBg(c)};color:${ink(c.a)}"><small style="background:${c.a};padding:2px 6px">${LE.name}</small><span style="background:${c.a};padding:6px 8px 0;line-height:1">${LE.num}</span></div>
 <div><div class="nums"><div><b>${ovr(LE.sk)}</b><span>${posN(LE.pos)} · ${c.n}</span></div><div><b>${n}</b><span>مباراة</span></div><div><b>${LE.g}</b><span>هدف</span></div><div><b>${LE.a}</b><span>صناعة</span></div><div><b>${n?(LE.rs/n).toFixed(1):'-'}</b><span>معدّل التقييم</span></div><div><b>${LE.cups||0}</b><span>بطولة</span></div></div></div></div>
 <p class="lead">${LE.pts?`معك ${LE.pts} نقطة مهارة. وزّعها على لاعبك.`:`خبرتك ${LE.xp} من 40 للنقطة الجاية.`}</p><div class="sk">${Object.keys(SKN).map(k=>`<span>${SKN[k]}</span><i style="--v:${LE.sk[k]}%"></i><b>${LE.sk[k]}</b><button data-a="legUp" data-v="${k}" aria-label="زيد ${SKN[k]}" ${LE.pts&&LE.sk[k]<99?'':'disabled'}>+</button>`).join('')}</div>
 <div class="row">${done?btn('legSeason','الموسم الجاي'):btn('lgPlay','الجولة '+(LG.r+1)+' ضد '+T(nextOpp()).n)}${btn('table','جدول الترتيب',1)}${btn('legNew','لاعب جديد',1)}${btn('menu','القائمة',1)}</div>`)}
/* نتيجة المباراة على المسيرة. لازم تنحسب قبل ما تتقدم الجولة */
function legendResult(a,b){const r=clamp(G.lr.r+(a>b?.4:a<b?-.3:0),3,10),xp=Math.max(5,Math.round((r-5)*14+G.lr.g*14+G.lr.a*9+(a>b?10:0)))+legTasks(LE.pos).filter(legDone).length*8;LE.apps=(LE.apps||0)+1;LE.g+=G.lr.g;LE.a+=G.lr.a;LE.rs+=r;LE.xp+=xp;const p=Math.floor(LE.xp/40);LE.xp%=40;LE.pts+=p;store.set('legend',LE);
 return`<ul class="lqd">${legTasks(LE.pos).map(q=>`<li class="${legDone(q)?'dn':''}">${LQ[q][0]}${legDone(q)?' <b>+8</b>':''}</li>`).join('')}</ul><div class="nums" style="justify-content:center"><div><b>${r.toFixed(1)}</b><span>تقييمك</span></div><div><b>${G.lr.g}</b><span>أهداف</span></div><div><b>${G.lr.a}</b><span>صناعة</span></div><div><b>${G.lr.ps}</b><span>تمريرة صح</span></div><div><b>${G.lr.tk}</b><span>قطع</span></div><div><b>+${xp}</b><span>خبرة${p?' · +'+p+' نقطة':''}</span></div></div>`}
/* ---------- مهام المباراة والتقييم الحي ---------- */
const LQ={g:['سجّل هدف',1,l=>l.g],a:['اصنع هدف',1,l=>l.a],ps:['تمريرات صح',6,l=>l.ps],tk:['اقطع الكرة',3,l=>l.tk],sh:['سدّد على المرمى',3,l=>l.sh],r:['وصّل تقييمك لـ7.5',7.5,l=>l.r]},LPOP={ps:'تمريرة صح',tk:'قطعت الكرة',g:'هدف',a:'صناعة'};
const legTasks=p=>p>7?['g','sh','ps']:p>4?['ps','a','tk']:['tk','ps','r'];
const legDone=k=>LQ[k][2](G.lr)>=LQ[k][1],lgE=$('#lgq'),lbE=$('#lgb');
function legView(vw){const on=G.leg&&!G.auto&&!G.demo&&!['goal','replay','end','half','menu'].includes(G.state);if(!on){if(lgE.k){lgE.k='';lgE.innerHTML='';lbE.style.display='none'}if(G.lpop&&G.state==='end')G.lpop.length=0;return}
 const t=legTasks(G.leg.i),k=G.lr.r.toFixed(1)+t.map(q=>LQ[q][2](G.lr)).join();if(lgE.k!==k){const was=lgE.dn||'';lgE.k=k;if(!lgE.firstChild)lgE.innerHTML='<div class="lr"></div><ul></ul><div class="lp"></div>';lgE.children[0].innerHTML=`<b>${G.lr.r.toFixed(1)}</b><i style="--v:${Math.round((G.lr.r-3)/7*100)}%"></i>`;
  lgE.children[1].innerHTML=tr(t.map(q=>{const[n,m,f]=LQ[q],d=legDone(q);return`<li class="${d?'dn':''}"><span>${n}</span>${m>1&&q!=='r'?`<bdi dir="ltr">${Math.min(m,f(G.lr))}/${m}</bdi>`:''}</li>`}).join(''));const dn=t.filter(legDone).join();if(dn!==was&&dn.length>was.length&&G.time>1)S.tone(660,990,.22,.12,'triangle');lgE.dn=dn}
 for(const[v,c]of G.lpop.splice(0)){if(!c&&Math.abs(v)<.1)continue;const e=document.createElement('span');e.className=v<0?'mi':'';e.innerHTML=`<bdi dir="ltr">${v>0?'+':'−'}${Math.abs(v).toFixed(1)}</bdi> ${tr(LPOP[c]||(v<0?'خطأ':'لعبة حلوة'))}`;lgE.children[2].prepend(e);setTimeout(()=>e.remove(),2100)}
 /* الكرة برا الشاشة: سهم على الطرف بيدلّك عليها */
 pv.set(vw.ball.x-HX,vw.ball.z+3,vw.ball.y-HY).project(camr);const bk=pv.z>1;let x=pv.x*(bk?-1:1),y=pv.y*(bk?-1:1);const off=bk||Math.abs(x)>.97||Math.abs(y)>.95;lbE.style.display=off?'':'none';if(off){const m=Math.max(Math.abs(x)/.93,Math.abs(y)/.86)||1;x/=m;y/=m;const an=Math.atan2(-y*H,x*W);lbE.style.transform=`translate(${(x*.5+.5)*W-22}px,${(.5-y*.5)*H-22}px) rotate(${an}rad)`}}
function legSeason(){legEnter();const rk=rank(),won=rk[0][0]===LG.me;if(LG.r>=9&&!LE.paid){LE.paid=1;if(won)LE.cups=(LE.cups||0)+1;LE.pts+=won?3:1;store.set('legend',LE)}
 const o=ovr(LE.sk),form=LE.rs/(LE.apps||1),L=TEAMS.filter(t=>t.id!==LE.club&&t.s<=o+form*2.4).sort((x,y)=>y.s-x.s).slice(0,3);
 show(`<h2>${won?'بطل الدوري!':'انتهى الموسم'}</h2><p class="lead">${L.length?'وصلتك عروض. بتنتقل ولا بتضل مع '+T(LE.club).n+'؟':'كمّل مع '+T(LE.club).n+' وارفع مستواك لتوصلك عروض من أندية أقوى.'}</p><div class="row">${btn('legMove','ابقى مع '+T(LE.club).n,0,LE.club)}${L.map(t=>btn('legMove',t.n,1,t.id)).join('')}</div>`)}
const LEGACT={leg(){if(LE)legHome();else legDraft()},legNew(){show(`<h2>لاعب جديد؟</h2><p class="lead">مسيرة ${LE.name} الحالية بتنمسح لما تبدأ مسيرة جديدة.</p><div class="row">${btn('legFresh','لاعب جديد')}${btn('leg','خليني مع '+LE.name,1)}</div>`)},legFresh(){legLeave();DR=null;legDraft()},
 legCreate(){keepF();LE={...DR,name:DR.name||'النشمي',sk:{spd:62,sho:62,pas:62,dri:62,def:62,sta:62},xp:0,pts:3,apps:0,g:0,a:0,rs:0,cups:0};DR=null;const d=LE.pos;for(const k of d>7?['spd','sho','dri']:d>4?['pas','sta','dri']:['def','sta','spd'])LE.sk[k]+=6;LE.lg=newLG(LE.club,LE.lv,LE.len);store.set('legend',LE);legHome()},
 legUp(k){if(!LE.pts||LE.sk[k]>=99)return;LE.pts--;LE.sk[k]=Math.min(99,LE.sk[k]+2);store.set('legend',LE);const s=ui.querySelector('.screen').scrollTop;legHome();ui.querySelector('.screen').scrollTop=s;const b=ui.querySelector(`[data-a=legUp][data-v=${k}]`);b&&b.focus({preventScroll:true})},
 legSeason,legMove(id){LE.club=id;LE.paid=0;LE.lg=LG=newLG(id,LE.lv,LE.len);store.set('legend',LE);legHome()},
 ldPos:dset('pos'),ldTone:dset('tone'),ldHs:dset('hs'),ldHair:dset('hair',0),ldBeard:dset('beard'),ldClub:dset('club',0),ldLv:dset('lv'),ldLen:dset('len')};
