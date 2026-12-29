'use strict';
/* ============ الدوري ============ */
function schedule(){const ids=TEAMS.map(t=>t.id).sort(()=>R()-.5),n=10,out=[];for(let r=0;r<9;r++){const m=[];for(let i=0;i<5;i++){const a=i===0?ids[9]:ids[(r+i)%9],b=ids[(r+9-i)%9];m.push(r%2?[a,b]:[b,a])}out.push(m)}return out}
const pois=l=>{let k=0,p=1,e=Math.exp(-l);do{k++;p*=R()}while(p>e);return k-1};
function addRes(h,a,x1,y1){const f=(id,g,c)=>{const t=LG.tb[id];t.p++;t.gf+=g;t.ga+=c;if(g>c){t.w++;t.pt+=3}else if(g===c){t.d++;t.pt++}else t.l++};f(h,x1,y1);f(a,y1,x1)}
function lgStart(){LG={me:sel.me,lv:sel.lv,len:sel.len,r:0,s:schedule(),tb:Object.fromEntries(TEAMS.map(t=>[t.id,{p:0,w:0,d:0,l:0,gf:0,ga:0,pt:0}])),last:null};store.set('league',LG);table()}
const nextOpp=()=>{const m=LG.s[LG.r].find(m=>m.includes(LG.me));return m[0]===LG.me?m[1]:m[0]};
function leagueResult(a,b){const op=nextOpp(),res=[];for(const m of LG.s[LG.r]){let g;if(m.includes(LG.me))g=m[0]===LG.me?[a,b]:[b,a];else{const d=(T(m[0]).s-T(m[1]).s)*.055;g=[pois(1.35*Math.exp(d*.7)),pois(1.15*Math.exp(-d*.7))]}addRes(m[0],m[1],...g);res.push([m[0],g[0],g[1],m[1]])}LG.r++;LG.last=res;store.set('league',LG)}
const rank=()=>Object.entries(LG.tb).sort(([i,a],[j,b])=>b.pt-a.pt||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||T(j).s-T(i).s);
function table(){$('#hud').classList.add('hide');demo();S.crowd(.03);const rk=rank(),done=LG.r>=9,pos=rk.findIndex(e=>e[0]===LG.me)+1;
 show(`<h2>${done?(pos===1?'بطل الدوري: '+T(LG.me).n+'!':'انتهى الموسم. مركزك '+pos+'، والبطل '+T(rk[0][0]).n):'الجولة '+(LG.r+1)+' من 9: ضد '+T(nextOpp()).n}</h2><div class="row">${done?btn('lgNew','موسم جديد'):btn('lgPlay','العب الجولة')}${btn('menu','القائمة',1)}${done?'':btn('lgNew','ابدأ من جديد',1)}</div>
 <table><thead><tr><th>#</th><th>النادي</th><th>لعب</th><th>فاز</th><th>تعادل</th><th>خسر</th><th class="xs">له</th><th class="xs">عليه</th><th>فارق</th><th>نقاط</th></tr></thead><tbody>${rk.map(([id,t],i)=>`<tr class="${id===LG.me?'me':''}"><td>${i+1}</td><td><i class="sw" style="background:${T(id).a}"></i>${T(id).n}</td><td>${t.p}</td><td>${t.w}</td><td>${t.d}</td><td>${t.l}</td><td class="xs">${t.gf}</td><td class="xs">${t.ga}</td><td dir="ltr">${t.gf-t.ga}</td><td><b>${t.pt}</b></td></tr>`).join('')}</tbody></table>
 ${LG.last?`<div class="res">${LG.last.map(m=>`<div><span>${T(m[0]).n}</span><bdi dir="ltr">${m[2]} - ${m[1]}</bdi><span>${T(m[3]).n}</span></div>`).join('')}</div>`:''}`)}
const ACT={menu,quick(){scr='quick';pick()},help(){show(`<h2>طريقة اللعب</h2>${keysHtml}<p class="lead">بتهاجم لليمين، وإذا التلفون بالطول بتهاجم لفوق. ما في تسلل ولا أخطاء، بس إذا زحلقت وما لقطت الكرة بتضل عالأرض لحظة.</p>${btn('menu','رجوع')}`)},
 me(v){sel.me=v;if(sel.opp===v)sel.opp=TEAMS.find(t=>t.id!==v).id;repick()},opp(v){sel.opp=v;repick()},lv(v){sel.lv=+v;repick()},len(v){sel.len=+v;repick()},
 play(){store.set('sel',sel);start({me:sel.me,opp:sel.opp,lv:sel.lv,len:sel.len})},ready(){store.set('seen',1);ui.innerHTML='';G.hold=false;acc=0},resume,quit(){G.league?table():menu()},half2(){ui.innerHTML='';nextHalf()},
 lgNew(){scr='league';pick()},lgStart,lgGo:()=>table(),table:()=>table(),lgPlay(){start({me:LG.me,opp:nextOpp(),lv:LG.lv,len:LG.len,league:1})}};
size();const shaders=gl.compileAsync?gl.compileAsync(scene,camr).catch(()=>{}):null;document.fonts.ready.then(()=>Promise.all(['400 40px Lalezar','700 40px Tajawal'].map(f=>document.fonts.load(f,'ا1')))).catch(()=>{}).then(()=>shaders).then(()=>{adRedraw();menu();render(.001);warm();Q.t0=performance.now()+2500;requestAnimationFrame(loop)});
