'use strict';
/* ============ المهارات، وأوامر اللاعبين، ونقل حالة المباراة على الشبكة ============ */
/* T = المدة، a-b = الجزء اللي ما بينقطع فيه، c = كم بياخذ من النَفَس */
const MOVES1={step:{T:.40,a:.05,b:.30,c:.12},roul:{T:.52,a:.05,b:.42,c:.16},drag:{T:.34,a:.04,b:.26,c:.10}};
/* لقدام = مقص، على الجنب = لفّة، لورا = سحبة */
function startMove(p){if(p.mk||p.gk||G.stam<.12)return false;const q=hyp(inp.x,inp.y),f=q>.3?(p.fx*inp.x+p.fy*inp.y)/q:1,k=f<-.35?'drag':f<.55?'roul':'step';G.stam-=MOVES1[k].c;p.mk=k;p.mt=0;p.md=0;p.spin=0;p.mx=q>.3?inp.x/q:p.fx;p.my=q>.3?inp.y/q:p.fy;const s=p.fx*p.my-p.fy*p.mx;p.ms=Math.abs(s)>.1?Math.sign(s):rnd()<.5?1:-1;p.mv=clamp(hyp(p.vx,p.vy),80,170);G.charge=0;G.chK='';return true}
function stepMove(p,dt){const m=MOVES1[p.mk];p.mt+=dt;const u=p.mt/m.T;if(p.mt>m.a&&p.mt<m.b)p.safe=Math.max(p.safe,.04);
 if(p.mk==='step'){const w=sstep(.35,.7,u)*8.5*p.ms*dt,c=Math.cos(w),s=Math.sin(w),x=p.fx*c-p.fy*s;p.fy=p.fx*s+p.fy*c;p.fx=x;const v=lerp(p.mv*.65,172,sstep(.4,1,u));p.vx=p.fx*v;p.vy=p.fy*v}
 else if(p.mk==='roul'){p.spin=6.28319*sstep(0,1,u)*p.ms;const v=lerp(p.mv*.75,145,u);p.vx=p.mx*v;p.vy=p.my*v}
 else if(u<.35){p.vx*=.86;p.vy*=.86}else{if(!p.md){p.md=1;p.fx=p.mx;p.fy=p.my}const v=145*sstep(.3,.8,u);p.vx=p.mx*v;p.vy=p.my*v}
 if(p.mt>=m.T||G.ball.own!==p){if(p.mk==='roul'){p.fx=p.mx;p.fy=p.my}p.mk='';p.spin=0}}
/* ---------- الأوامر كبتّات: كيبورد أو يد أو شبكة، كلهم نفس الشكل ---------- */
const HB=['pass','thru','lob','shoot','sw','skill'],RUNB=64,MODB=128;
function applyBits(i,x,y,b){i.x=x;i.y=y;i.run=!!(b&RUNB);i.mod=!!(b&MODB);HB.forEach((n,k)=>{const on=!!(b&1<<k),h=n+'Held';if(on&&!i[h])i[n+'Hit']=true;if(!on&&i[h]&&(n==='lob'||n==='shoot'))i[n+'Rel']=true;i[h]=on})}
function devBits(){let b=(dev.run?RUNB:0)|(dev.mod?MODB:0);HB.forEach((n,k)=>{if(dev[n+'Held']||dev[n+'Hit'])b|=1<<k});clrI(dev);return b}
/* ---------- لقطة الحالة: بنبعث اللي تغيّر بس ---------- */
const NSKP=new Set(['run','wob','name','sn','num','ref','pid','role','fe','wx','wy','kq']),NSKG=new Set(['o','teams','kits','pl','all','on','refs','act','lv','auto','srv','net','vs','ut','me','U','ev','evq','leg','lr','paused','hold','demo','show','k','fm','bench','sub','nsub','dl','excite','shake','stats','goals','cut','league','rf','rcut','rside',...UF]);
/* العدّادات اللي خلصت بتنبعث -1 مرة وحدة، بدل ما تتغيّر كل لحظة */
const TIMK=new Set(['thg','trap','cd','stun','jump','fall','bump','tak','rn','chest','safe','kickT','lng','fallk','thr','sig','swT','qP','qS','qT','qL','call','tired','touch','cw']),rd_=Math.round,encN=v=>v!==v||v-v!==0?0:v===(v|0)?v:v>=10||v<=-10?rd_(v*10)/10:rd_(v*1000)/1000;
const enc=v=>{if(typeof v==='number')return encN(v);if(v===undefined||typeof v==='function')return undefined;if(v===null||typeof v!=='object')return v;if('t'in v&&'fx'in v)return{$:v.ref?22+v.i:v.t*11+v.i};if(Array.isArray(v))return v.map(e=>enc(e)??null);const o={};for(const k in v){const e=enc(v[k]);if(e!==undefined)o[k]=e}return o};
const dec=v=>v===null||typeof v!=='object'?v:'$'in v?G.act[v.$]:Array.isArray(v)?v.map(dec):Object.fromEntries(Object.entries(v).map(([k,e])=>[k,dec(e)]));
function diff(o,prev,skip,keys){const d={};for(const k of keys||Object.keys(o)){if(skip&&skip.has(k))continue;const w=o[k],v=typeof w==='number'?w<0&&TIMK.has(k)?-1:encN(w):enc(w);if(v===undefined)continue;const c=v!==null&&typeof v==='object'?JSON.stringify(v):v;if(prev[k]!==c){prev[k]=c;d[k]=v}}return d}
const IK=['x','y','run','mod','tired',...HB.map(n=>n+'Held')],newShadow=()=>({p:G.act.map(()=>({})),b:{},g:{},u:[{},{}],i:[{},{}]});
function packState(sh){side(1);side(0);const u=[G,G.U[1]].map((q,i)=>diff(q,sh.u[i],null,UF)),i=[0,1].map(t=>diff(G.U[t].inp,sh.i[t],null,IK)),p={};G.act.forEach((q,n)=>{const d=diff(q,sh.p[n],NSKP);for(const _ in d){p[n]=d;break}});return{p,b:diff(G.ball,sh.b),g:diff(G,sh.g,NSKG),u,i}}
function mergeState(sh,m){for(const n in m.p)Object.assign(sh.p[n],m.p[n]);Object.assign(sh.b,m.b);Object.assign(sh.g,m.g);for(const t of[0,1]){Object.assign(sh.u[t],m.u[t]);Object.assign(sh.i[t],m.i[t])}}
function loadState(sh){const put=(o,s)=>{for(const k in s)o[k]=dec(s[k])};side(0);G.act.forEach((q,n)=>{put(q,sh.p[n]);if(!(q.kw>0))q.kf=null});put(G.ball,sh.b);if(G.ball.own&&G.ball.pr)G.ball.own.run=G.ball.pr;put(G,sh.g);put(G,sh.u[0]);put(G.U[1],sh.u[1]);for(const t of[0,1]){put(G.U[t].inp,sh.i[t]);clrI(G.U[t].inp)}G.on=[0,1].map(t=>G.pl[t].filter(q=>!q.off))}
