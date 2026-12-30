'use strict';
/* ============ تشكيل اللاعب: morph targets على رؤوس المجسم + مقاسات عظام + أسلوب حركة ============
   كل morph = إزاحة لكل رأس عند القيمة 1، بتنحسب أول مرة تنطلب وبتتخزن متفرّقة (بس الرؤوس اللي بتتحرك).
   المجسم الجديد = الأصلي + مجموع (القيمة × الإزاحة). بينحسب مرة وحدة وقت التعديل، فما بيكلّف إشي وقت اللعب.
   الأطوال (رجل، ذراع، جذع، رقبة) بتتغيّر على العظام نفسها (mkDm في players.js)، فالتسجيلات والـ IK بيضلوا شغّالين */
const DZ=(()=>{
/* كل القطع بترقيم واحد: الجسم، وبعده كل راس وشعره. P = الرؤوس بوقفة اللاعب محوّلة للمقاسات اللي مكتوبة عليها الـ morphs، Q0 = مكانها الأصلي بالمجسم */
const n=PARTS.n,NB_=PARTS.body.n,ALL=[PARTS.body,...PARTS.heads.flatMap(h=>h.s?[h.h,h.s]:[h.h])],Q0=new Float32Array(n*3),P=new Float32Array(n*3),N=new Float32Array(n*3),N0=new Float32Array(n*3),I=new Uint8Array(n*4),W=new Float32Array(n*4),KIND=new Uint8Array(n),KN=['','head','limb','eyes','tee','short','sock','boot','stud','brow'];
const [,HEAD,LIMB,EYES,TEE,SHORT,SOCK,BOOT]=KN.map((_,i)=>i),HY=.95,HX_=.90,HZ=1.05;
for(const q of ALL){Q0.set(q.p,q.o*3);N0.set(q.nr,q.o*3);I.set(q.si,q.o*4);W.set(q.sw,q.o*4)}
/* مصفوفة كل رأس بالجسم من وضعية المجسم لوقفة اللاعب (الذراعين تحت) */
const MR=new Float32Array(NB_*9),MT=new Float32Array(NB_*3),YB=[[0,0],[2.23,1.69],[9.69,10.27],[17.2,17.6],[20,20.6],[27.29,27.12],[30.3,29.48],[36,35]],YA=[[10,10.6],[16.8,17.18],[21.9,22.21],[27.29,27.12],[30,29.8]],pw=(T,y)=>{let i=1;while(i<T.length-1&&y>T[i][0])i++;const a=T[i-1],b=T[i];return a[1]+(b[1]-a[1])*(y-a[0])/(b[0]-a[0])};
{const M_=BN.map((b,i)=>new THREE.Matrix4().makeTranslation(...(BJ[b])).multiply(boneInv[i]).elements);for(let v=0;v<NB_;v++){const R=MR.subarray(v*9,v*9+9);for(let j=0;j<4;j++){const w=W[v*4+j];if(!w)continue;const e=M_[I[v*4+j]];for(let c=0;c<3;c++){for(let r=0;r<3;r++)R[c*3+r]+=e[c*4+r]*w;MT[v*3+c]+=e[12+c]*w}}}}
const rest=(v,x,y,z,o,k=1)=>{if(v>=NB_){o[0]=x;o[1]=y;o[2]=z;return o}const R=v*9,t=v*3;for(let r=0;r<3;r++)o[r]=MR[R+r]*x+MR[R+3+r]*y+MR[R+6+r]*z+(k?MT[t+r]:0);return o},T3=[0,0,0];
for(let v=0;v<n;v++){const t=v*3;if(v<NB_){let a=0;for(let j=0;j<4;j++)if([12,13,14,15,16,17].includes(I[v*4+j]))a+=W[v*4+j];rest(v,Q0[t],Q0[t+1],Q0[t+2],T3);const[x_,y_,z_]=T3,q=a>.5;P[t]=x_-Math.sign(x_)*.5*a;P[t+1]=q?pw(YA,y_):pw(YB,y_);P[t+2]=z_+(q?1.05:.35);rest(v,N0[t],N0[t+1],N0[t+2],T3,0);const l=Math.hypot(...T3)||1;for(let j=0;j<3;j++)N[t+j]=T3[j]/l;
  const u=PARTS.body.uv[v*2],y2=1-PARTS.body.uv[v*2+1],m=Math.min(u,1-u);KIND[v]=Q0[t+1]<6&&(y2>.70&&y2<.868&&m>.21&&m<.34||y2>=.86&&m>.16)?BOOT:y2>.585&&m<(y2<.63?.24:.295)||y2>.205&&y2<.315&&m<.287?LIMB:y2<.315&&m<.346?SHORT:y2>=.31&&y2<.58&&m<.26?SOCK:TEE}
 else{P[t]=Q0[t]*HX_;P[t+1]=(Q0[t+1]-32.17)*HY+31.59;P[t+2]=Q0[t+2]*HZ+.42;for(let j=0;j<3;j++)N[t+j]=N0[t+j];KIND[v]=HEAD}}
for(const h of PARTS.heads)for(let v=0;v<h.h.n;v++){const u=h.h.uv[v*2],w=1-h.h.uv[v*2+1];if(w>.72&&u<.38&&u>.17)KIND[h.h.o+v]=EYES}
const sumW=l=>{const o=new Float32Array(n);for(let v=0;v<n;v++)for(let j=0;j<4;j++)if(l.includes(I[v*4+j]))o[v]+=W[v*4+j];return o};
const WA=sumW([12,13,15,16]),WH=sumW([14,17]),WL=sumW([6,7,9,10]),WF=sumW([8,11,21,22]),WE=sumW([5,18]),WU=sumW([2,3,4,19,20]);
const S=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)},Q=(y,c,w)=>Math.exp(-(((y-c)/w)**2)),B=(y,a,b,c,d)=>S(a,b,y)*(1-S(c,d,y)),
 tb=(T,y)=>{if(y<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(y<T[i][0]){const u=(y-T[i-1][0])/(T[i][0]-T[i-1][0]);return T[i-1][1]+(T[i][1]-T[i-1][1])*u}return T[T.length-1][1]},
 AX=y=>tb([[17,4.3],[18,4.24],[20,4.05],[22,3.9],[24,3.75],[26,3.7]],y),AZ=y=>tb([[17,1],[19,.84],[21,.74],[23,.72],[24,.6],[26,.6]],y);
const EX=.545,EY=31.59,EZ=2.65;
let x,y,z,ax,s,v,wa,wh,wl,wf,we,wu,k_,ox,oy,oz;
const rad=(cx,cz,k)=>{ox+=(x-cx)*k;oz+=(z-cz)*k},nrm=k=>{ox+=N[v*3]*k;oy+=N[v*3+1]*k;oz+=N[v*3+2]*k},arm=k=>rad(s*AX(y),AZ(y),k*wa),leg=k=>rad(s*1.95,.1,k*wl),
 ball=(cx,cy,cz,r)=>{const d=((ax-cx)**2+(y-cy)**2+(z-cz)**2)/(r*r);return Math.exp(-d)},eye=()=>(1-S(.33,.60,Math.hypot(ax-EX,y-EY)))*S(1.5,2.1,z)*we,brow=()=>we*(Q(y,31.95,.2)*S(2,2.6,z)*S(1.35,1,ax)),fz=()=>S(2.4,2.95,z)*we;
const M={
/* رقبة وكتاف وجذع */
neckW(){rad(0,.5,.19*B(y,27.7,28.5,29.3,30)*(1-wa)*(1-S(1.3,2.2,z)))},
traps(){oy+=.42*Q(ax,1.75,.8)*B(y,26.4,27.8,28.8,29.5)*(1-wa)},
delt(){const q=wa*B(y,23.5,25,26.9,28.3);rad(s*AX(y),.6,.2*q);ox+=s*.14*q},
chest(){const q=(1-wa)*wu*Q(y,24.9,1.7);oz+=q*.5*S(.5,1.8,z);ox+=x*.05*q},
back(){const q=(1-wa)*wu*Q(y,24,2.2)*(1-S(.1,1.6,z));ox+=x*.12*q;oz-=.30*q},
waist(){rad(0,.75,.16*(1-wa)*wu*Q(y,20.6,2))},
belly(){const q=(1-wa)*(wu+wl)*Q(y,19.7,2.3);oz+=q*.95*S(.5,1.9,z);ox+=x*.05*q},
hips(){rad(0,.6,.12*(wu+wl)*(1-wa)*Q(y,17,2))},
glute(){oz-=.55*(wu+wl)*(1-wa)*Q(y,16.4,1.6)*(1-S(-1,.3,z))},
/* ذراعين وإيدين */
bicep(){arm(.24*B(y,21.9,23,24.7,26))},
elbow(){arm(.17*Q(y,22.1,.65))},
forearm(){arm(.25*B(y,17.5,19.2,21,22.3))},
wrist(){rad(s*AX(y),1,.18*Q(y,17.3,.65)*(wa+wh))},
handT(){nrm(.075*wh)},
palmW(){oz+=(z-.95)*.18*wh},
finger(){oy-=Math.max(0,15.9-y)*.17*wh},
/* رجلين */
thigh(){rad(s*1.7,.2,.2*(wl+wu*S(17.5,15.5,y))*B(y,10.7,12.4,15.2,17.6))},
knee(){leg(.15*Q(y,10.2,.8))},
calf(){const q=.21*B(y,4,6,7.8,9.5);leg(q);oz-=.12*q*wl*(1-S(-.6,.2,z))*4},
ankle(){rad(s*2.25,-.1,.18*Q(y,2.9,.9)*wl)},
footL(){oz+=(z+.2)*.11*wf},
footW(){ox+=(x-s*2.3)*.15*wf},
/* تقطيع العضل: قطوع وقمم */
def(){if(wa>.3){arm(-.11*Q(y,24.5,.34)+.13*Q(y,23.4,.5)-.09*Q(y,22.4,.3)+.12*Q(y,20.9,.55)-.05*Q(y,19.2,.5));oz+=.07*wa*Q(y,23.5,.5)*S(.7,1.3,z)}
 if(wl>.3){oz-=.17*wl*Q(y,7.3,.75)*(1-S(-.7,0,z));leg(-.06*Q(y,5.4,.6));const t=wl*Q(y,11.5,.55)*S(.3,1,z);oz+=.17*t*Q(ax,1.6,.42);oz+=.11*t*Q(ax,2.8,.42)}
 if(wu>.5&&wa<.4&&k_===TEE){const f=S(1,2.2,z);oz+=f*(.09*Q(y,24.7,.8)*S(.15,.7,ax)-.09*Q(y,23.1,.32)-.05*Q(ax,0,.22)*B(y,20,22,25,26.5))}if(k_===LIMB&&wa<.3&&y>27.4&&z>.8)nrm(-.07*Q(y,28.5,.35))},
/* الراس والوجه */
headW(){ox+=x*.09*we*S(28.9,29.9,y)},
headL(){oy+=(y-30.9)*.08*we*S(28.8,29.5,y)},
headD(){oz+=(z-.9)*.08*we*S(28.9,29.9,y)},
fore(){oy+=.22*S(32,33.1,y)*we},
foreZ(){oz+=.17*Q(y,32.4,.5)*S(1.2,2.4,z)*we},
jaw(){ox+=x*.17*we*B(y,28.6,29.3,30.1,31)*(1-S(1.6,2.9,z))},
jawL(){oy-=.2*we*Q(y,29.6,.45)*S(.6,1.3,ax)*S(.6,1.2,z)},
chinL(){oy-=.25*(1-S(29.5,30,y))*S(1.4,2.5,z)*we},
chinZ(){oz+=.26*Q(y,29.6,.4)*S(1.6,2.7,z)*Q(ax,0,.75)*we},
chinW(){ox+=x*.24*Q(y,29.6,.36)*S(1.6,2.6,z)*we},
cheek(){const q=ball(.95,30.45,1.9,.55)*we;ox+=s*.17*q;oy-=.02*q;oz+=.10*q},
bone(){const q=ball(1.15,31.05,1.9,.4)*we;ox+=s*.12*q;oy+=.02*q;oz+=.08*q},
eyeS(){const q=.2*eye();ox+=(x-s*EX)*q;oy+=(y-EY)*q;oz+=(z-EZ)*q*.6},
eyeO(){if(k_===HEAD)oy+=(y-EY)*.34*eye()},
eyeX(){ox+=s*.08*eye()},
eyeY(){oy+=.09*eye()},
eyeT(){oy+=(ax-EX)*.32*eye()},
eyeZ(){oz-=.11*eye()},
browY(){oy+=.12*brow()},
browT(){oy+=(y-31.92)*.7*brow()},
browA(){oy+=(ax-.65)*.32*brow()},
browW(){ox+=(x-s*.65)*.18*brow()},
browZ(){oz+=.14*Q(y,31.92,.24)*S(2,2.7,z)*S(1.3,.9,ax)*we},
noseW(){ox+=x*.38*Q(y,30.8,.3)*(1-S(.3,.62,ax))*fz()},
noseL(){oy-=.13*Q(y,30.78,.3)*Q(ax,0,.4)*fz()},
noseZ(){oz+=.26*Q(y,30.92,.42)*Q(ax,0,.34)*fz()},
noseB(){oz+=.16*Q(y,31.32,.27)*Q(ax,0,.22)*fz()},
noseBW(){ox+=x*.45*Q(y,31.25,.3)*(1-S(.12,.3,ax))*fz()},
noseT(){oy+=.13*Q(y,30.85,.2)*Q(ax,0,.26)*S(3.1,3.4,z)*we},
lipW(){ox+=x*.22*Q(y,30.28,.24)*(1-S(.5,.85,ax))*S(2.3,2.75,z)*we},
lipU(){const q=Q(y,30.43,.1)*(1-S(.28,.52,ax))*S(2.9,3.15,z)*we;oz+=.10*q;oy+=.05*q},
lipD(){const q=Q(y,30.13,.11)*(1-S(.28,.52,ax))*S(2.8,3.1,z)*we;oz+=.11*q;oy-=.05*q},
earS(){const q=S(1.3,1.44,ax)*B(y,30.2,30.6,31.7,32)*B(z,.1,.45,1.2,1.45)*we;oy+=(y-31.1)*.32*q;oz+=(z-.85)*.32*q},
earO(){ox+=s*.24*S(1.38,1.56,ax)*B(y,30.2,30.6,31.7,32)*(1-S(.5,1.25,z))*we},
/* قصّة اللبس */
fitT(){if(k_===TEE)nrm(.26*(wa>.5?.45:1))},
fitS(){if(k_===SHORT)nrm(.20)},
slvL(){if(k_===TEE&&wa>.25&&y<25.4){const d=(25.4-y)*.62*S(.25,.7,wa);oy-=d;ox+=s*(AX(y-d)-AX(y))}},
slvW(){if(k_===TEE&&y<25.8)rad(s*AX(y),.6,.17*wa*S(25.8,24.4,y))},
shoL(){if(k_===SHORT&&y<15.3)oy-=(15.3-y)*.42},
sockH(){/* القيمة سالبة: الجورب بينزل والجلد اللي تحته بيرجع لحجمه */if(k_===SOCK&&y>4.6){oy+=(y-4.6)*.62;rad(s*2.25,-.15,-.10*S(4.6,8,y))}else if(k_===LIMB&&wl>.5&&y>6.6&&y<9.35)nrm(-.24*S(6.6,7.2,y))},
teeL(){if(k_===TEE&&wa<.4&&y<19.2)oy-=(19.2-y)*.38}
};
const MK=Object.keys(M),DEL=new Map(),TH=2e-4;
/* الإزاحات المتفرّقة لـ morph واحد على قطعة وحدة، راجعة لوضعية المجسم الأصلية */
function delta(k,q){let D=DEL.get(q);if(!D)DEL.set(q,D={});if(D[k])return D[k];const id=[],d=[];for(v=q.o;v<q.o+q.n;v++){x=P[v*3];y=P[v*3+1];z=P[v*3+2];ax=Math.abs(x);s=x<0?-1:1;wa=WA[v];wh=WH[v];wl=WL[v];wf=WF[v];we=WE[v];wu=WU[v];k_=KIND[v];ox=oy=oz=0;M[k]();if(Math.abs(ox)+Math.abs(oy)+Math.abs(oz)>TH){id.push(v);if(v<NB_){const R=v*9;d.push(MR[R]*ox+MR[R+1]*oy+MR[R+2]*oz,MR[R+3]*ox+MR[R+4]*oy+MR[R+5]*oz,MR[R+6]*ox+MR[R+7]*oy+MR[R+8]*oz)}else d.push(ox/HX_,oy/HY,oz/HZ)}}return D[k]={id:Uint16Array.from(id),d:Float32Array.from(d)}}
/* وزن ودهون وعضل: كل واحد بيحرّك مجموعة morphs مع بعض بنسب جسم حقيقي */
const FAT={belly:1.55,waist:1.45,hips:1,chest:.6,back:.5,glute:.8,thigh:.75,neckW:.95,cheek:1.3,jaw:.6,bicep:.6,forearm:.45,calf:.4,wrist:.2,def:-.7},THIN={belly:.45,waist:.6,hips:.4,chest:.5,back:.45,glute:.45,thigh:.65,neckW:.45,cheek:.75,jaw:.15,bicep:.7,forearm:.5,calf:.5,delt:.4,def:-.5},
 MUS={delt:.85,traps:.7,chest:.75,back:.8,bicep:.95,forearm:.7,thigh:.65,calf:.55,neckW:.55,glute:.35,waist:-.15,def:.45},WEAK={delt:.6,traps:.4,chest:.5,back:.5,bicep:.7,forearm:.5,thigh:.5,calf:.45,neckW:.35,glute:.3,def:.3};
function eff(b){const o={};for(const k of MK)o[k]=b[k]||0;const add=(T,w)=>{for(const k in T)o[k]+=T[k]*w};const f=b.fat||0,m=b.mus||0;add(f>=0?FAT:THIN,f);add(m>=0?MUS:WEAK,m);
 /* حدود تشريحية: مجموع التأثيرات ما بيطلع برا شكل إنسان، والجلد ما بينقلب على حاله */for(const k of MK)o[k]=clamp(o[k],-1.35,1.6);return o}
/* الرؤوس المتطابقة بالمكان (خياطة الـ UV) بتشترك بنفس العمودي */
const WELD=(()=>{const w=new Uint16Array(n);for(const q of ALL){const m=new Map();for(let i=q.o;i<q.o+q.n;i++){const k=Math.round(Q0[i*3]*400)+'|'+Math.round(Q0[i*3+1]*400)+'|'+Math.round(Q0[i*3+2]*400);if(!m.has(k))m.set(k,i);w[i]=m.get(k)}}return w})();
function norms(p,out,L){for(const q of L){out.fill(0,q.o*3,(q.o+q.n)*3);const T=q.lod[0];for(let i=0;i<T.length;i+=3){const i0=T[i]+q.o,i1=T[i+1]+q.o,i2=T[i+2]+q.o,a=i0*3,b=i1*3,c=i2*3,ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],wx=p[c]-p[a],wy=p[c+1]-p[a+1],wz=p[c+2]-p[a+2],nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;for(const j of[i0,i1,i2]){const w=WELD[j]*3;out[w]+=nx;out[w+1]+=ny;out[w+2]+=nz}}
 for(let i=q.o*3;i<(q.o+q.n)*3;i+=3){const l=Math.hypot(out[i],out[i+1],out[i+2])||1;out[i]/=l;out[i+1]/=l;out[i+2]/=l}}return out}
const NB=norms(Q0,new Float32Array(n*3),ALL),tP=new Float32Array(n*3),tN=new Float32Array(n*3);
/* بيعبّي مجسم اللاعب (كل مستويات التفاصيل) من قيم الجسم */
function newGeo(h){return bodyGeo.map(L=>{const b=L[h],g=new THREE.BufferGeometry();for(const k in b.attributes)g.setAttribute(k,b.attributes[k]);const c=b.attributes.position.count;for(const k of['position','normal']){const a=new THREE.Float32BufferAttribute(c*3,3);a.setUsage(THREE.DynamicDrawUsage??35048);g.setAttribute(k,a)}g.setIndex(b.index);for(const q of b.groups)g.addGroup(q.start,q.count,q.materialIndex);g.userData.src=b.userData.src;return g})}
function shape(b,geo,h){const e=eff(b),H=PARTS.heads[h],L=H.s?[PARTS.body,H.h,H.s]:[PARTS.body,H.h];for(const q of L){tP.set(q.p,q.o*3);for(const k of MK){const w=e[k];if(Math.abs(w)<.004)continue;const D=delta(k,q),id=D.id,d=D.d;for(let i=0;i<id.length;i++){const c=id[i]*3;tP[c]+=d[i*3]*w;tP[c+1]+=d[i*3+1]*w;tP[c+2]+=d[i*3+2]*w}}}
 /* العمودي: بنضيف فرق الميلان على العمودي الأصلي، فالتفاصيل بتضل */norms(tP,tN,L);
 for(const g of geo){const s_=g.userData.src,A=g.attributes.position,C=g.attributes.normal;for(let i=0;i<s_.length;i++){const q=s_[i]*3,w=WELD[s_[i]]*3,o=i*3,nx=N0[q]+tN[w]-NB[w],ny=N0[q+1]+tN[w+1]-NB[w+1],nz=N0[q+2]+tN[w+2]-NB[w+2],l=Math.hypot(nx,ny,nz)||1;for(let j=0;j<3;j++)A.array[o+j]=tP[q+j];C.array[o]=nx/l;C.array[o+1]=ny/l;C.array[o+2]=nz/l}A.needsUpdate=C.needsUpdate=true;g.boundingSphere=null}return e}

/* ---------- التصميم: بيانات بس، بتنحفظ وبتنبعث JSON ---------- */
const SKEL=['legLen','torsoLen','armLen','neckL','shoulderW','hipW','headS','handS','footS'],BKEYS=['fat','mus',...SKEL,...MK],ANK_=['lean','chestUp','headUp','stance','armOut','rArm','rElbow','knee','heel','rLean','bounce','stride','dTouch','dLean','dArm','kBack','kHigh','kLean','kArm'];
const ACC=['band','wrL','wrR','hband','snood','gloves','sleeve'];
const blank=()=>({v:1,name:'',num:10,size:1,b:{},fa:[0,0,0,0,0,0,0,0],look:{tone:1,shade:0,warm:0,hair:'#1a1512',hst:0,h:null,beard:.3,bc:'#1a1512',brow:'#1a1512',eye:'',freck:0,scar:0,age:0},kit:{own:0,a:'#4db4e8',b:'#ffffff',sh:'#ffffff',so:'#4db4e8',p:'plain',boot:'',ba:''},acc:{band:0,wrL:0,wrR:0,hband:0,snood:0,gloves:0,sleeve:0,c:'#f8cf1d',gc:'#1b1d22'},an:{},cel:''});
const num_=(q,a,c,d)=>{q=+q;return q===q&&q!==Infinity&&q!==-Infinity?clamp(q,a,c):d},col=(c,d)=>/^#[0-9a-f]{6}$/i.test(c)?c.toLowerCase():d;
/* أي ملف جاي من برا بينفحص: بس المفاتيح المعروفة، وكل رقم داخل حدوده */
function clean_(o){const d=blank();if(!o||typeof o!=='object')return null;d.name=clean(o.name||'',18);d.num=Math.round(num_(o.num,1,99,10));d.size=num_(o.size,.89,1.13,1);
 for(const k of BKEYS){const q=num_(o.b&&o.b[k],-1,1,0);if(q)d.b[k]=+q.toFixed(3)}for(const k of ANK_){const q=num_(o.an&&o.an[k],-1,1,0);if(q)d.an[k]=+q.toFixed(3)}
 if(Array.isArray(o.fa))d.fa=d.fa.map((_,i)=>num_(o.fa[i],-1,1,0));const L=o.look||{},l=d.look;l.tone=Math.round(num_(L.tone,0,3,1));l.shade=num_(L.shade,-1,1,0);l.warm=num_(L.warm,-1,1,0);l.hst=Math.round(num_(L.hst,0,HAIRS.length-1,0));for(const k of['hair','bc','brow'])l[k]=col(L[k],l[k]);l.eye=col(L.eye,'');for(const k of['beard','freck','scar','age'])l[k]=num_(L[k],0,1,l[k]);
 const K=o.kit||{},k=d.kit;k.own=K.own?1:0;for(const q of['a','b','sh','so'])k[q]=col(K[q],k[q]);k.boot=col(K.boot,'');k.ba=col(K.ba,'');k.p=['plain','solid','stripes','hoops'].includes(K.p)?K.p:'plain';
 for(const q of ACC)d.acc[q]=o.acc&&o.acc[q]?1:0;d.acc.c=col(o.acc&&o.acc.c,d.acc.c);d.acc.gc=col(o.acc&&o.acc.gc,d.acc.gc);d.cel=typeof o.cel==='string'&&Object.prototype.hasOwnProperty.call(CELS,o.cel)?o.cel:'';return d}
/* ---------- من التصميم للاعب ---------- */
const cache=new WeakMap();
function of(p){const d=p.dz;let o=cache.get(d);if(o)return o;const l=d.look,t=new THREE.Color(1,1,1),q=1+l.shade*.32;t.setRGB(q*(1+.10*l.warm),q,q*(1-.12*l.warm));
 const sk={tint:t,bd:l.beard,bc:l.bc,eye:l.eye,freck:l.freck,scar:l.scar,age:l.age};sk.sig=[l.shade,l.warm,l.beard,l.bc,l.eye,l.freck,l.scar,l.age].join('_');o={d,sk,gl:!!d.acc.gloves,body:JSON.stringify(d.b),acc:JSON.stringify(d.acc)};cache.set(d,o);return o}
function kit(o,k){const q=o.d.kit,r={...k};if(q.own){r.a=q.a;r.b=q.b;r.sh=q.sh;r.so=q.so;r.p=q.p}if(q.ba)r.ba=q.ba;return r}
/* بيلبّس لاعب المباراة التصميم */
function wear(p,d){Object.assign(p,{dz:d,size:d.size,wide:1,tone:d.look.tone,hst:d.look.hst,hair:d.look.hair,beard:0,fa:d.fa,boot:d.kit.boot||'',ls:d.acc.sleeve,str:1+.14*(d.an.stride||0),dts:1+.28*(d.an.dTouch||0),celp:d.cel});p.gl=d.acc.gloves?d.acc.gc:undefined;if(d.name){p.name=d.name;p.sn=shortN(d.name);p.num=d.num}}
/* مخزن مجسمات: بنعيد استعمالهم وما بنحذفهم، لأن فيهم صفات مشتركة مع المجسم الأصلي */
const pool=[];
function geoFor(o,r){const live=q=>rigs.some(w=>w!==r&&w.geo===q.geo);const h=r.hs,ky=h+o.body;let q=pool.find(w=>w.key===ky);if(!q){q=pool.find(w=>w.h===h&&!live(w));if(!q){q={h,geo:newGeo(h)};pool.push(q)}q.eff=shape(o.d.b,q.geo,h);q.key=ky}q.rig=r;return q}
function apply(r,o){if(!o){r.dz=null;r.geo=null;r.an=null;r.accK='';rigDm(r,DM0);gear(r,null);return}
 const g=geoFor(o,r),e=g.eff,b=o.d.b,a=o.d.an;r.dz=o;r.geo=g.geo;rigDm(r,mkDm({...b,tw:.11*Math.max(e.waist,0)+.05*e.hips+.05*Math.max(0,e.back),td:.22*Math.max(e.belly,0)+.1*Math.max(0,e.chest)}));
 r.an=ANK_.some(k=>a[k])?{...Object.fromEntries(ANK_.map(k=>[k,a[k]||0])),str:1+.14*(a.stride||0)}:null;const k=o.acc+o.body+r.hs;if(r.accK!==k){r.accK=k;gear(r,o)}}
/* ---------- إكسسوارات: حلقات مقاسها من المجسم المعدّل نفسه ومربوطة بالعظمة ---------- */
const ringG=new THREE.CylinderGeometry(1,1,1,20,1,true),accM={};
const mat_=c=>accM[c]||(accM[c]=new THREE.MeshStandardMaterial({color:c,roughness:.85,side:THREE.DoubleSide}));
function gear(r,o){for(const m of r.acc||[])m.parent&&m.parent.remove(m);r.acc=[];if(!o)return;const A=o.d.acc,p=r.geo[0].attributes.position.array,sr=r.geo[0].userData.src;
 const ring=(b,yy,h,f,pad,c,tilt)=>{let a=1e9,q=-1e9,e=1e9,w=-1e9,ys=0,k=0;for(let j=0;j<sr.length;j++){const i=sr[j];if(Math.abs(P[i*3+1]-yy)>.4||!f(i))continue;rest(i,p[j*3],p[j*3+1],p[j*3+2],T3);a=Math.min(a,T3[0]);q=Math.max(q,T3[0]);e=Math.min(e,T3[2]);w=Math.max(w,T3[2]);ys+=T3[1];k++}if(q<a)return;const m=new THREE.Mesh(ringG,mat_(c)),J=BJ[b];m.position.set((a+q)/2-J[0],ys/k-J[1],(e+w)/2-J[2]);m.scale.set((q-a)/2+pad,h,(w-e)/2+pad);if(tilt)m.rotation.x=tilt;m.castShadow=true;r.B[b].add(m);r.acc.push(m)};
 const sd=(g,f)=>i=>P[i*3]*g>0&&f(i);
 if(A.band)ring('aL',24.35,.85,sd(1,i=>WA[i]>.8&&KIND[i]===TEE),.07,A.c);
 if(A.wrL)ring('eL',17.75,.7,sd(1,i=>WA[i]>.5&&KIND[i]===LIMB),A.sleeve?.26:.07,A.c);if(A.wrR)ring('eR',17.75,.7,sd(-1,i=>WA[i]>.5&&KIND[i]===LIMB),A.sleeve?.26:.07,A.c);
 if(A.hband)ring('head',32.42,.34,i=>KIND[i]===HEAD,.10,A.c,-.10);
 if(A.snood)ring('head',28.85,1.3,i=>WE[i]>.3&&Math.abs(P[i*3])<1.25&&(KIND[i]===LIMB||KIND[i]===HEAD&&P[i*3+2]<1.9),.12,A.gc,.16)}
/* ---------- تفاصيل الجلد: لون العين، نمش، ندبة، وخطوط العمر ---------- */
function skin(s_,k){const e=new THREE.Color(k.eye||'#000');s_.uniforms.uEy={value:new THREE.Quaternion(e.r,e.g,e.b,k.eye?1:0)};s_.uniforms.uDt={value:new THREE.Vector3(k.freck,k.scar,k.age)};
 s_.fragmentShader='uniform vec4 uEy;uniform vec3 uDt;\n'+s_.fragmentShader.replace('#include <roughnessmap_fragment>',`{float x_=abs(vQ.x);
 if(vM>240.&&uEy.w>.5){float d_=length(vec2(x_-${EX},vQ.y-${EY-.01}));diffuseColor.rgb=mix(diffuseColor.rgb,uEy.rgb*(.55+3.2*d_),smoothstep(.150,.125,d_)*smoothstep(.045,.062,d_));diffuseColor.rgb*=1.-.9*smoothstep(.058,.045,d_);}
 if(vM<130.&&vQ.y>28.8&&vQ.z>1.2){
  if(uDt.x>0.){float f_=smoothstep(.72,.86,vn(vQ.xy*19.+vQ.z*7.))*smoothstep(29.9,30.7,vQ.y)*smoothstep(31.9,31.3,vQ.y)*smoothstep(1.5,2.2,vQ.z);diffuseColor.rgb*=1.-f_*uDt.x*vec3(.32,.46,.55);}
  if(uDt.y>0.){vec2 a_=vec2(.78,30.98),b_=vec2(1.12,30.42),q_=vec2(vQ.x,vQ.y);float h_=clamp(dot(q_-a_,b_-a_)/dot(b_-a_,b_-a_),0.,1.),d_=length(q_-a_-(b_-a_)*h_);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.28,.94,.90),smoothstep(.045,.015,d_)*uDt.y);}
  if(uDt.z>0.){float w_=smoothstep(.8,1.,sin((vQ.y+.05*sin(vQ.x*3.))*30.))*smoothstep(32.,32.1,vQ.y)*smoothstep(32.6,32.4,vQ.y)*smoothstep(1.,.6,x_),n_=smoothstep(.06,.0,abs(x_-.42-(30.85-vQ.y)*.42))*smoothstep(30.25,30.4,vQ.y)*smoothstep(30.9,30.75,vQ.y),c_=smoothstep(.7,1.,sin((vQ.y-31.5)*46.+x_*9.))*smoothstep(.86,.92,x_)*smoothstep(1.16,1.05,x_)*smoothstep(31.38,31.45,vQ.y)*smoothstep(31.78,31.7,vQ.y);diffuseColor.rgb*=1.-uDt.z*(.24*w_+.30*n_+.22*c_);}}}
 #include <roughnessmap_fragment>`)}
/* ---------- أسلوب الحركة: زوايا صغيرة فوق التسجيل، فالقدم والكرة بيضلوا بمحلهم ---------- */
function style(r,p,dt,q){const A=r.an,B=r.B;if(q.act||q.lie||p.ce)return;const c=Math.cos(q.ph),own=q.ball&&q.ball.own===G.act[r.i]&&!p.gk?1:0,run=q.on*q.a,kk=r.kw||0,X=(b,a)=>{if(a)B[b].rotateX(a)},Z=(b,a)=>{if(a)B[b].rotateZ(a)};
 const w=1-kk,ln=(.13*A.lean+.15*A.rLean*run+own*.13*A.dLean)*w;X('sp',ln*.6);X('ch',ln*.4-.16*A.chestUp);X('head',-ln*.7+.12*A.chestUp-.2*A.headUp);
 const o=.16*A.armOut+own*.30*A.dArm*q.on;Z('aL',o);Z('aR',-o);const sw=.38*A.rArm*run*c*w;X('aL',sw);X('aR',-sw);X('eL',-.38*A.rElbow*run*w);X('eR',-.38*A.rElbow*run*w);
 const st=.075*A.stance*(1-q.on);Z('hL',st);Z('hR',-st);if(A.bounce)B.body.position.y+=Math.abs(Math.sin(q.ph))*.5*A.bounce*run*w;
 if(kk>.01){const pre=p.kw>0&&r.k0?clamp(1-p.kw/r.k0,0,1):1,b=p.kw>0?Math.sin(Math.min(1,pre/.85)*Math.PI):0,t=q.kt,f=p.kw>0?0:smooth(0,.14,t)*(1-smooth(.2,.44,t));X('hR',.42*A.kBack*b-.42*A.kHigh*f);X('kR',.40*A.kBack*b);X('sp',kk*(.15*A.kLean));X('ch',kk*(.10*A.kLean));Z('aL',.55*A.kArm*kk);X('aL',-.25*A.kArm*f)}}
/* أي جزء من الجسم عند هالرأس؟ (للاختيار بالضغط) */
function partOf(i){const x=Math.abs(P[i*3]),y=P[i*3+1],z=P[i*3+2],k=KIND[i];
 if(k===EYES)return'eyes';if(k===BROW)return'brows';if(k===BOOT||k===STUD)return'feet';
 if(k===HEAD){if(y<29.1&&z<2.2)return'neck';if(y>32.55)return z>1.6?'head':'hair';if(x>1.33&&z<1.45)return'ears';if(z<.6)return'hair';if(x<.42&&y>30.55&&y<31.5&&z>2.5)return'nose';if(x<.62&&y>=30&&y<=30.56&&z>2.4)return'lips';if(y<30.05)return'jaw';if(y>31.8)return y<32.05?'brows':'head';if(y>31.3&&x<1)return'eyes';return'cheeks'}
 if(WH[i]>.5)return'hands';if(WA[i]>.5)return y>24.6?'shoulders':y>22.7?'upper':y>21.5?'elbows':y>17.9?'fore':'wrists';
 if(k===SOCK||k===LIMB&&y<9.6)return y<3.7?'ankles':'calves';if(y<11&&WL[i]>.3)return'knees';if(k===SHORT||WL[i]>.5)return y>15.8&&z<.2?'waist':'thighs';
 if(y>28.2)return'neck';if(y>26.7&&x>1.1)return'shoulders';if(z<.3)return'back';return y>23?'chest':y>18.6?'abs':'waist'}
return{M,MK,BKEYS,SKEL,ANK:ANK_,ACC,KIND,KN,eff,shape,of,kit,apply,skin,style,wear,blank,clean:clean_,partOf,pool,tris:()=>(PARTS.body.lod[0].length+PARTS.heads[0].h.lod[0].length)/3,P0:P}})();
