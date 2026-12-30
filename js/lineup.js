'use strict';
/* ============ التشكيلة والدكة والتبديلات ============
   XD = المسودة المفتوحة: قبل المباراة بتنحفظ لكل نادي (store 'xi')، وأثناء المباراة بتروح لـ G.sub وبتنفّذ لما توقف الكرة */
const luOf=id=>{const l=store.get('xi',{})[id];return okXI(l,full(id))?{fm:l.fm,xi:l.xi.slice()}:{fm:'433',xi:XI0.slice()}};
const PSN=['حارس','دفاع','وسط','هجوم'];
const FMO=['433','442','4231','4141','352','343','532'];let XD=null;
function luOpen(id,back,t=-1){const live=t>=0;let L,q;
 if(live){id=G.teams[t].id;L={fm:G.fm[t],xi:(G.sub[t]||G.pl[t].map(p=>p.pid)).slice()};q=[...G.pl[t],...G.bench[t]].map(p=>({pid:p.pid,num:p.num,name:p.name,sn:p.sn,role:p.role,fe:p.fe??1,yc:p.yc||0,off:!!p.off,out:!!p.out,on:G.pl[t].includes(p)}))}
 else{L=luOf(id);q=full(id);/* لاعبين محرر اللاعبين بيظهروا باسمهم */for(const e of EDT.lib())if(e.club===id&&e.d.name&&q[e.i])Object.assign(q[e.i],{name:e.d.name,sn:shortN(e.d.name),num:e.d.num})}
 XD={id,t,live,back,...L,q:new Map(q.map(p=>[p.pid,p])),sel:null,msg:''};luDraw()}
const luNew=()=>XD.live?XD.xi.filter(d=>!XD.q.get(d).on).length:0,luLeft=()=>MAXS-G.nsub[XD.t]-luNew();
function luDraw(){const d=XD,tm=T(d.id),k=d.live?G.kits[d.t]:tm,F=FORMS[d.fm],dup=p=>d.xi.some(i=>i!==p.pid&&d.q.get(i).sn===p.sn),en=p=>d.live&&!p.off?`<i class="en" style="--e:${Math.round(p.fe*100)}%;--c:${p.fe>.8?'#58d68d':p.fe>.65?'#f8cf1d':'#ff6b5e'}"></i>`:'',
  dot=(pid,i)=>{const p=d.q.get(pid),w=p.role!==SROLE(i);return`<button class="xpl ${p.off?'off':''} ${d.live&&!p.on?'new':''}" data-a="xiTap" data-v="${pid}" aria-pressed="${d.sel===pid}" style="--x:${F[i][0]};--y:${F[i][1]}"><b style="background:${i?k.a:'#2d3a44'};color:${i?ink(k.a):'#fff'}">${p.num}${p.yc?'<u></u>':''}</b><span class="${w?'w':''}">${esc(dup(p)?p.name:p.sn)}</span>${en(p)}</button>`},
  sb=[...d.q.values()].filter(p=>!d.xi.includes(p.pid)).sort((a,b)=>!!a.out-!!b.out||a.role-b.role),y=(ui.querySelector('.screen')||{}).scrollTop||0,by=(ui.querySelector('.xbn')||{}).scrollTop||0;
 show(`<div class="xi"><h2>${d.live?'التشكيلة والتبديلات':'تشكيلة '+tm.n}</h2><div class="xfm">${FMO.map(f=>chip('xiFm',`<bdi dir="ltr">${FMN(f)}</bdi>`,d.fm===f,f)).join('')}</div>
 <div class="xpt">${d.xi.map(dot).join('')}</div>
 <div class="xsd"><h3>الدكة${d.live?` <small>باقي ${luLeft()} من ${MAXS} تبديلات</small>`:''}</h3><div class="xbn">${sb.map(p=>`<button class="xb" data-a="xiTap" data-v="${p.pid}" aria-pressed="${d.sel===p.pid}" ${p.out?'disabled':''}><b>${p.num}</b><span>${esc(p.name)}</span><small>${p.out?'طلع':PSN[p.role]}</small>${p.out?'':en(p)}</button>`).join('')}</div>
 <p class="xms" role="status">${d.msg||(d.sel!==null?'اختار مين بدك تبدّله معه.':'اضغط على لاعب، وبعدين على لاعب ثاني عشان يتبادلوا.')}</p>
 <div class="row">${btn('xiOk',d.live?'اعتمد':'احفظ')}${d.live?'':btn('xiDef','الأصلية',1)}${btn('xiNo','إلغاء',1)}</div></div></div>`,d.live);
 ui.querySelector('.screen').classList.add('xis');ui.querySelector('.screen').scrollTop=y;ui.querySelector('.xbn').scrollTop=by}
function luTap(v){const d=XD,b=+v,a=d.sel;d.msg='';if(a===null||a===b){d.sel=a===b?null:b;return luDraw()}
 const ia=d.xi.indexOf(a),ib=d.xi.indexOf(b),pa=d.q.get(a),pb=d.q.get(b);if(ia<0&&ib<0){d.sel=b;return luDraw()}
 const x=d.xi.slice();if(ia>=0)x[ia]=b;if(ib>=0)x[ib]=a;d.sel=null;
 if((pa.role===0)!==(pb.role===0))d.msg='الحارس بيتبدّل بس مع حارس.';
 else if(ia<0&&pb.off||ib<0&&pa.off)d.msg='المطرود ما بيدخل بداله حدا.';
 else{const o=d.xi;d.xi=x;if(d.live&&luLeft()<0){d.xi=o;d.msg='خلصت تبديلاتك.'}}
 luDraw()}
function luOk(){const d=XD;if(d.live){G.fm[d.t]=d.fm;const ch=d.xi.some((p,i)=>p!==G.pl[d.t][i].pid);G.sub[d.t]=ch?d.xi:null}
 else{const all=store.get('xi',{});all[d.id]={fm:d.fm,xi:d.xi};store.set('xi',all)}
 XD=null;d.back(d.live&&G.sub[d.t]?1:0)}
/* زر التشكيلة أثناء المباراة: مش بالأونلاين ولا كن أسطورة ولا التدريب */
const luBtn=()=>G.net||G.leg||G.edt||G.auto?'':G.vs?btn('xiL','تشكيلة '+G.teams[0].n,1,0)+btn('xiL','تشكيلة '+G.teams[1].n,1,1):btn('xiL','التشكيلة والتبديلات',1,0);
const XACT={xiTap:luTap,xiFm(v){XD.fm=v;XD.msg='';luDraw()},xiOk:luOk,xiNo(){const b=XD.back;XD=null;b(0)},xiDef(){XD.fm='433';XD.xi=XI0.slice();XD.sel=null;XD.msg='';luDraw()},
 xiQ:()=>luOpen(sel.me,()=>pick()),xiLg:()=>luOpen(LG.me,()=>table()),xi2:v=>luOpen(v==='1'?sel.opp:sel.me,()=>two()),
 xiL:v=>luOpen('',G.state==='half'?halfUI:pauseUI,+v)};
