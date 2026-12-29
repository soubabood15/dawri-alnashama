'use strict';
/* ============ جسم اللاعب: شبكة واحدة متصلة بهيكل عظمي (Skinned) ============ */
const BN=['root','body','pel','sp','ch','head','hL','kL','fL','hR','kR','fR','aL','eL','wL','aR','eR','wR'],BI=Object.fromEntries(BN.map((n,i)=>[n,i]));
/* [أب, x, y, z] بإحداثيات العالم لوضعية الوقوف */
const BP={root:[null,0,0,0],body:['root',0,0,0],pel:['body',0,17.8,0],sp:['pel',0,20,-.05],ch:['sp',0,24,-.1],head:['ch',0,29.3,.05],hL:['pel',1.8,17.1,0],kL:['hL',1.85,9.4,.05],fL:['kL',1.85,1.55,-.15],hR:['pel',-1.8,17.1,0],kR:['hR',-1.85,9.4,.05],fR:['kR',-1.85,1.55,-.15],aL:['ch',4.1,27.1,-.1],eL:['aL',4.75,21.2,-.15],wL:['eL',5.05,16.3,.05],aR:['ch',-4.1,27.1,-.1],eR:['aR',-4.75,21.2,-.15],wR:['eR',-5.05,16.3,.05]};
const UVR={shirt:[0,0,512,190],slv:[0,192,170,70],short:[172,192,170,70],sock:[344,192,100,70],skin:[446,192,64,70],boot:[0,264,120,40],hair:[122,264,40,40],hand:[164,264,40,40],head:[256,270,256,242]};
const bodyGeo=[0,1,2,3].map(hs=>{const P=[],N=[],U=[],SI=[],SW=[],IX=[];
 const uv=(r,u,v)=>{const[q,w,e,h]=UVR[r];return[(q+4+u*(e-8))/512,1-(w+4+(1-v)*(h-8))/512]};
 /* حلقات من تحت لفوق: [y, cx, cz, rx, rz, أوزان, أس] */
 function loft(R,reg,seg,phi0=Math.PI/2,sq=1){const st=P.length/3,rows=R.length,y0=R[0][0],y1=R[rows-1][0],lp=[];
  for(let j=0;j<rows;j++){const[y,cx,cz,rx,rz,w]=R[j];for(let i=0;i<=seg;i++){const a=phi0+i/seg*Math.PI*2,sx=Math.sin(a),cz2=Math.cos(a),f=v=>Math.sign(v)*Math.pow(Math.abs(v),sq);P.push(cx+f(sx)*rx,y,cz+f(cz2)*rz);const t=uv(reg,i/seg,(y-y0)/(y1-y0||1));U.push(...t);const e=Object.entries(w);SI.push(BI[e[0][0]],e[1]?BI[e[1][0]]:0,0,0);SW.push(e[0][1],e[1]?e[1][1]:0,0,0)}}
  for(let j=0;j<rows-1;j++)for(let i=0;i<seg;i++){const a=st+j*(seg+1)+i,b=a+1,c=a+seg+1,d=c+1;IX.push(a,b,c,b,d,c)}return st}
 /* قميص */
 loft([[15.3,0,-.05,2.9,1.9,{pel:1}],[15.1,0,-.05,4.02,2.92,{pel:1}],[16.2,0,-.05,3.92,2.86,{pel:1}],[17.8,0,-.05,3.66,2.68,{pel:.8,sp:.2}],[19.6,0,0,3.42,2.44,{pel:.35,sp:.65}],[21.2,0,.05,3.52,2.42,{sp:.8,ch:.2}],[22.8,0,.12,3.86,2.6,{sp:.35,ch:.65}],[24.4,0,.18,4.24,2.8,{ch:1}],[25.8,0,.1,4.46,2.74,{ch:1}],[26.9,0,-.08,4.38,2.42,{ch:1}],[27.6,0,-.18,3.8,2.1,{ch:1}],[28.1,0,-.2,2.9,1.82,{ch:1}],[28.5,0,-.14,1.95,1.6,{ch:1}],[28.8,0,-.05,1.55,1.46,{ch:.85,head:.15}]],'shirt',28,Math.PI/2,.86);
 /* شورت */
 loft([[14.4,0,-.05,.7,1.1,{pel:1}],[15,0,-.05,2.5,2,{pel:1}],[16,0,-.05,3.1,2.25,{pel:1}],[17.4,0,-.05,3.1,2.15,{pel:1}],[18.6,0,0,2.9,1.95,{pel:1}]],'short',20,Math.PI/2,.86);
 for(const[S,s]of[['L',1],['R',-1]]){const h='h'+S,k='k'+S,f='f'+S,a='a'+S,e='e'+S,w='w'+S,x=s*1.85;
  loft([[10.75,x*1.04,.12,1.55,1.7,{[h]:1}],[10.5,x*1.04,.12,2.2,2.46,{[h]:1}],[11.8,x*1.03,.1,2.16,2.42,{[h]:1}],[13.6,x,.04,2.08,2.4,{[h]:1}],[15.4,x*.96,0,1.95,2.34,{[h]:.8,pel:.2}],[16.8,x*.88,0,1.6,2.05,{[h]:.4,pel:.6}],[18,x*.8,0,1.1,1.6,{pel:1}]],'short',16);
  loft([[7.7,x,-.1,1.08,1.2,{[k]:1}],[8.5,x,.02,1.12,1.25,{[k]:.85,[h]:.15}],[9.1,x,.12,1.18,1.32,{[k]:.62,[h]:.38}],[9.7,x,.14,1.2,1.36,{[k]:.38,[h]:.62}],[10.4,x*1.01,.14,1.36,1.52,{[k]:.12,[h]:.88}],[11.5,x*1.02,.12,1.62,1.82,{[h]:1}],[13.2,x,.06,1.82,2.02,{[h]:1}]],'skin',14);
  loft([[1.3,x,-.15,.72,.85,{[f]:.7,[k]:.3}],[2,x,-.18,.72,.86,{[f]:.2,[k]:.8}],[3.2,x,-.2,.78,.94,{[k]:1}],[4.6,x*1.01,-.32,1.08,1.3,{[k]:1}],[6,x*1.02,-.44,1.34,1.6,{[k]:1}],[7.2,x*1.01,-.32,1.27,1.48,{[k]:1}],[8.1,x,-.1,1.2,1.34,{[k]:1}],[8.3,x,-.08,1.05,1.15,{[k]:1}]],'sock',14);
  /* الذراع: كتف، كم، جلد، ساعد */
  const ax=y=>s*(4.1+(27.1-y)*.11);
  loft([[22.7,ax(22.7),-.1,1.1,1.15,{[a]:1}],[22.45,ax(22.5),-.1,1.62,1.72,{[a]:1}],[24,ax(24),-.1,1.56,1.7,{[a]:1}],[25.6,ax(25.6),-.1,1.56,1.72,{[a]:.95,ch:.05}],[26.8,s*4,-.1,1.6,1.74,{[a]:.7,ch:.3}],[27.7,s*3.5,-.12,1.35,1.5,{[a]:.4,ch:.6}],[28.2,s*2.9,-.14,.8,1.05,{ch:1}]],'slv',14);
  loft([[16.1,s*5.03,.05,.52,.6,{[w]:.6,[e]:.4}],[17,s*4.98,0,.6,.66,{[e]:1}],[18.4,s*4.9,-.05,.82,.88,{[e]:1}],[19.8,s*4.84,-.1,1,1.03,{[e]:1}],[20.8,s*4.78,-.14,.95,1,{[e]:.65,[a]:.35}],[21.6,s*4.72,-.16,.92,.98,{[e]:.35,[a]:.65}],[22.8,s*4.6,-.08,1.14,1.26,{[a]:1}],[24.2,s*4.42,-.06,1.22,1.34,{[a]:1}]],'hand',12);
  loft([[12.9,s*5.05,.35,.12,.3,{[w]:1}],[13.3,s*5.07,.33,.3,.62,{[w]:1}],[14.2,s*5.08,.28,.36,.82,{[w]:1}],[15.3,s*5.08,.18,.42,.9,{[w]:1}],[16,s*5.05,.1,.48,.7,{[w]:1}],[16.5,s*5.03,.05,.5,.58,{[w]:.6,[e]:.4}]],'hand',10);
  loft([[13.9,s*4.95,1.05,.1,.12,{[w]:1}],[14.4,s*4.95,1.02,.24,.26,{[w]:1}],[15.3,s*5,.75,.27,.3,{[w]:1}],[15.9,s*5.02,.4,.2,.3,{[w]:1}]],'hand',7);
  /* حذاء */
  const st=P.length/3,nu=14,nv=9;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const v=j/nv*Math.PI,u=i/nu*Math.PI*2+Math.PI/2;let X=Math.sin(u)*Math.sin(v),Y=-Math.cos(v),Z=Math.cos(u)*Math.sin(v);const t=(Z+1)/2,wd=.72+.3*Math.sin(Math.min(1,t*1.15)*Math.PI*.62),hh=1.12-.62*t;P.push(x+X*wd*1.02,Math.max(.12,.72+Y*hh*(Y>0?1:.75)),.85+Z*2.35);const q=uv('boot',i/nu,j/nv);U.push(...q);SI.push(BI[f],0,0,0);SW.push(1,0,0,0)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=st+j*(nu+1)+i,b=a+1,c=a+nu+1;IX.push(a,b,c,b,c+1,c)}}
 /* رقبة */
 loft([[27.8,0,-.2,1.75,1.55,{ch:1}],[28.7,0,-.1,1.32,1.36,{ch:.7,head:.3}],[30.2,0,0,1.16,1.3,{head:1}]],'skin',14);
 /* راس */
 const HC=[0,31.42,.3],hp=(u,v,k)=>{let X=Math.sin(u)*Math.sin(v),Y=-Math.cos(v),Z=Math.cos(u)*Math.sin(v);let rx=1.63,ry=2.22,rz=1.95;if(Y<0){const t=-Y;rx*=1-.27*t*t;rz*=1-.1*t;if(Z>0)Z+=.12*t}else{rx*=1+.03*Y}
  let x=X*rx,y=Y*ry,z=Z*rz;if(!k&&Z>0){const g=(a,b,sa,sb)=>Math.exp(-((X-a)**2)/sa-((Y-b)**2)/sb);z+=.52*g(0,-.17,.012,.03)+.2*g(0,.02,.01,.05)-.2*g(.36,.1,.03,.012)-.2*g(-.36,.1,.03,.012)+.12*g(0,-.5,.05,.008)+.1*g(0,-.86,.05,.03)+.08*g(0,.24,.3,.012)}return[x,y,z]};
 {const st=P.length/3,nu=28,nv=22;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=hp(i/nu*Math.PI*2+Math.PI,j/nv*Math.PI);P.push(HC[0]+q[0],HC[1]+q[1],HC[2]+q[2]);U.push(...uv('head',i/nu,j/nv));SI.push(BI.head,0,0,0);SW.push(1,0,0,0)}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=st+j*(nu+1)+i,b=a+1,c=a+nu+1;IX.push(a,b,c,b,c+1,c)}}
 for(const s of[1,-1]){const st=P.length/3;for(let j=0;j<=6;j++)for(let i=0;i<=8;i++){const v=j/6*Math.PI,u=i/8*Math.PI*2;P.push(s*(1.59+Math.sin(u)*Math.sin(v)*.17),31.28-Math.cos(v)*.5,.1+Math.cos(u)*Math.sin(v)*.33);U.push(...uv('hand',.5,.5));SI.push(BI.head,0,0,0);SW.push(1,0,0,0)}for(let j=0;j<6;j++)for(let i=0;i<8;i++){const a=st+j*9+i;IX.push(a,a+1,a+9,a+1,a+10,a+9)}}
 /* شعر: 0 قصير، 1 خفيف جداً، 2 كيرلي، 3 طويل من فوق */
 {const st=P.length/3,nu=26,nv=16;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu*Math.PI*2+Math.PI,v=j/nv*Math.PI,q=hp(u,v,1),Y=-Math.cos(v),Z=Math.cos(u)*Math.sin(v),X=Math.abs(Math.sin(u)*Math.sin(v));const line=Z>.25?.5+.1*(1-X):Z>-.05?.18-(X>.8?.2:0):-.42;const inn=Y>line,ed=clamp((Y-line)/.14,0,1);let k=.9;if(inn){const vol=[.085,.03,.14,.1][hs];k=1.015+vol*ed*(hs===3?.35+.9*Math.max(0,Y):.55+.45*Math.max(0,Y));if(hs===2)k+=.03*Math.sin(u*13+j)*Math.sin(v*15)}
   P.push(HC[0]+q[0]*k,HC[1]+q[1]*k+(inn&&hs===3?.12*Math.max(0,Z)*ed:0),HC[2]+q[2]*k);U.push(...uv('hair',.5,inn?.8:.2));SI.push(BI.head,0,0,0);SW.push(1,0,0,0)}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=st+j*(nu+1)+i,b=a+1,c=a+nu+1;IX.push(a,b,c,b,c+1,c)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(SI,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(SW,4));g.setIndex(IX);g.computeVertexNormals();
 /* تنعيم خط الالتحام */
 const M=new Map(),n=g.attributes.normal;for(let i=0;i<P.length/3;i++){const k=P[i*3].toFixed(3)+P[i*3+1].toFixed(3)+P[i*3+2].toFixed(3);const o=M.get(k);o?o.push(i):M.set(k,[i])}for(const l of M.values())if(l.length>1){let a=0,b=0,c=0;for(const i of l){a+=n.getX(i);b+=n.getY(i);c+=n.getZ(i)}const d=Math.hypot(a,b,c)||1;for(const i of l)n.setXYZ(i,a/d,b/d,c/d)}return g});
const shade=(h,f)=>{const n=parseInt(h.slice(1),16),c=v=>clamp(Math.round(v*f),0,255);return`rgb(${c(n>>16)},${c(n>>8&255)},${c(n&255)})`};
function playerTex(p,k){return tex(512,512,g=>{const fr=(r,c)=>{g.fillStyle=c;g.fillRect(...UVR[r])},sho=p.gk?'#1a1c22':k.p==='solid'?k.b:lum(k.a)>.5?'#1a1c22':'#f2f2ee',I=ink(k.a),clip=(r,f)=>{g.save();g.beginPath();g.rect(...UVR[r]);g.clip();f(...UVR[r]);g.restore()};
 g.fillStyle=k.a;g.fillRect(0,0,512,264);g.fillStyle=p.skin;g.fillRect(0,264,512,248);fr('shirt',k.a);clip('shirt',(X,Y,w,h)=>{g.fillStyle=k.b;if(k.p==='stripes')for(let i=0;i<12;i++)g.fillRect(X+i*w/12+10,Y,w/24,h);else if(k.p==='hoops')for(let i=0;i<5;i++)g.fillRect(X,Y+i*38+22,w,19);else{for(const u of[0,.5])g.fillRect(X+u*w-7,Y,14,h)}
  g.fillStyle=k.b;g.fillRect(X,Y,w,13);g.fillRect(X,Y+h-6,w,6);
  /* طيّات القماش */
  for(const u of[0,.5,1]){const q=g.createRadialGradient(X+u*w,Y+70,4,X+u*w,Y+70,46);q.addColorStop(0,'rgba(0,0,0,.24)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(X,Y,w,h)}
  const gr=g.createLinearGradient(0,Y+h*.55,0,Y+h);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.16)');g.fillStyle=gr;g.fillRect(X,Y,w,h);
  g.textAlign='center';g.textBaseline='middle';const bx=X+w*.25,fx=X+w*.75;if(k.p==='stripes'||k.p==='hoops'){g.fillStyle=k.a;g.fillRect(bx-46,Y+26,92,128);g.fillRect(fx-20,Y+62,40,36)}g.fillStyle=I;
  let fs=25;do{g.font=`700 ${fs}px Tajawal,Tahoma`;fs--}while(g.measureText(p.sn).width>88&&fs>11);g.fillText(p.sn,bx,Y+42);g.font='400 92px Lalezar,Tahoma';g.save();g.translate(bx,Y+108);g.scale(String(p.num).length>1?.78:.95,1);g.fillText(p.num,0,0);g.restore();g.font='400 32px Lalezar,Tahoma';g.fillText(p.num,fx,Y+82)});
 fr('slv',k.a);clip('slv',(X,Y,w,h)=>{g.fillStyle=k.b;if(k.p==='hoops')g.fillRect(X,Y+22,w,16);g.fillRect(X,Y+h-13,w,9);});
 fr('short',sho);clip('short',(X,Y,w,h)=>{g.fillStyle=k.a;g.fillRect(X,Y,5,h);g.fillRect(X+w/2-3,Y,6,h);const q=g.createLinearGradient(0,Y,0,Y+h);q.addColorStop(0,'rgba(0,0,0,.2)');q.addColorStop(.5,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(X,Y,w,h)});
 fr('sock',k.a);clip('sock',(X,Y,w,h)=>{g.fillStyle=k.b;g.fillRect(X,Y+3,w,9);g.fillStyle='rgba(0,0,0,.05)';for(let i=0;i<h;i+=4)g.fillRect(X,Y+i,w,1.5)});
 fr('skin',p.skin);fr('hand',p.gk?'#eef0ee':p.skin);if(p.gk){}
 const bc=['#f1f1ec','#ff5a30','#17181c','#e9e23a','#2f6bff'][(p.i*3+p.t)%5];fr('boot',bc);clip('boot',(X,Y,w,h)=>{g.fillStyle='#101114';g.fillRect(X,Y+h-9,w,9);g.fillStyle=lum(bc)>.4?'rgba(0,0,0,.75)':'rgba(255,255,255,.8)';g.fillRect(X+w*.2,Y+12,5,20);g.fillRect(X+w*.8,Y+12,5,20)});
 g.fillStyle=p.hair;g.fillRect(...UVR.hair);
 fr('head',p.skin);clip('head',(X,Y,w,h)=>{const cx=X+w/2,soft=(x,y,a,b,c,o)=>{g.save();g.translate(x,y);g.scale(a,b);const q=g.createRadialGradient(0,0,.1,0,0,1);q.addColorStop(0,c);q.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=o;g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore()},E=(x,y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill()},yy=v=>Y+h*(1-v),sk=f=>shade(p.skin,f);
  /* v = زاوية/π من الذقن */
  let gr=g.createRadialGradient(cx,yy(.47),10,cx,yy(.47),95);gr.addColorStop(0,'rgba(255,205,170,.16)');gr.addColorStop(1,'rgba(60,20,0,.17)');g.fillStyle=gr;g.fillRect(X,Y,w,h);
  for(const s of[-1,1]){soft(cx+s*16,yy(.533),17,10,sk(.6),.75);soft(cx+s*27,yy(.43),18,14,'rgb(200,80,50)',.16)}soft(cx,yy(.4),13,5,sk(.6),.6);soft(cx,yy(.3),16,5,sk(.6),.5);
  if(p.beard){const a=[0,.2,.5][p.beard];g.globalAlpha=a;g.fillStyle=p.hair;g.beginPath();g.moveTo(cx-56,yy(.5));g.quadraticCurveTo(cx-44,yy(.38),cx-17,yy(.395));g.quadraticCurveTo(cx,yy(.42),cx+17,yy(.395));g.quadraticCurveTo(cx+44,yy(.38),cx+56,yy(.5));g.lineTo(cx+58,yy(.14));g.lineTo(cx-58,yy(.14));g.fill();g.globalAlpha=1}
  for(const s of[-1,1]){const x=cx+s*16,y=yy(.53);E(x,y,8.4,4,'#efe9e2');E(x+.4*s,y,3.5,3.8,'#3a2416');E(x,y,1.7,1.9,'#0a0605');E(x+1.2,y-1.3,.9,.9,'#fff');g.strokeStyle='#1c100a';g.lineWidth=1.7;g.beginPath();g.ellipse(x,y,8.8,4.4,0,Math.PI*1.03,Math.PI*1.97);g.stroke();g.strokeStyle=p.hair;g.lineWidth=4;g.lineCap='round';g.beginPath();g.moveTo(cx+s*7,yy(.572));g.quadraticCurveTo(cx+s*17,yy(.596),cx+s*27,yy(.57));g.stroke()}
  E(cx-3.6,yy(.422),1.9,1.3,sk(.45));E(cx+3.6,yy(.422),1.9,1.3,sk(.45));
  g.fillStyle='#a65a4a';g.beginPath();g.moveTo(cx-11,yy(.352));g.quadraticCurveTo(cx-4,yy(.372),cx,yy(.365));g.quadraticCurveTo(cx+4,yy(.372),cx+11,yy(.352));g.quadraticCurveTo(cx,yy(.322),cx-11,yy(.352));g.fill();g.strokeStyle='#5b2a22';g.lineWidth=1.4;g.beginPath();g.moveTo(cx-11,yy(.352));g.quadraticCurveTo(cx,yy(.345),cx+11,yy(.352));g.stroke()})})}
/* طيّات القماش وضلوع الجوارب كبروز حقيقي بيتفاعل مع الضو، صورة وحدة لكل اللاعبين */
const clothB=tex(512,512,g=>{g.fillStyle='#808080';g.fillRect(0,0,512,512);const fold=(r,n,f)=>{const[X,Y,w,h]=UVR[r];g.save();g.beginPath();g.rect(X,Y,w,h);g.clip();g.lineCap='round';for(let i=0;i<n;i++){const[x,y,a,l]=f(w,h),k=5+R()*9;for(const[o,c]of[[0,'255,255,255'],[k*.8,'0,0,0']])for(let j=3;j>0;j--){g.strokeStyle=`rgba(${c},.075)`;g.lineWidth=k*j/2.2;g.beginPath();g.moveTo(X+x+o,Y+y);g.quadraticCurveTo(X+x+o+Math.cos(a)*l*.5+(R()-.5)*9,Y+y+Math.sin(a)*l*.5,X+x+o+Math.cos(a)*l,Y+y+Math.sin(a)*l);g.stroke()}}g.restore()};
 fold('shirt',70,(w,h)=>{const y=30+R()*(h-30),low=y/h;return[R()*w,y,low>.6?R()*3.1:1.57+(R()-.5)*1.5,20+R()*45]});fold('slv',22,(w,h)=>[R()*w,10+R()*h,(R()-.5)*2.4+1.2,18+R()*20]);fold('short',26,(w,h)=>[R()*w,R()*h*.7,1.57+(R()-.5)*.8,24+R()*30]);
 {const[X,Y,w,h]=UVR.sock;for(let i=0;i<w;i+=4){g.fillStyle='rgba(0,0,0,.16)';g.fillRect(X+i,Y,2,h)}}
 for(let i=0;i<9000;i++){g.fillStyle=i%2?'rgba(255,255,255,.05)':'rgba(0,0,0,.05)';g.fillRect(R()*512,R()*262,1.5,1.5)}},false);
const clothT={value:0},bodyMat=()=>{const v={value:0},m=new THREE.MeshStandardMaterial({roughness:.78,metalness:0,bumpMap:clothB,bumpScale:5});m.userData.v=v;
 m.onBeforeCompile=s=>{s.uniforms.uCT=clothT;s.uniforms.uV=v;s.vertexShader='uniform float uCT,uV;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 /* القميص والشورت بيرفرفوا مع السرعة */
 float hem=uv.y>.628?smoothstep(.80,.63,uv.y):(uv.y>.488&&uv.x<.67?smoothstep(.60,.49,uv.y)*.8:0.);
 transformed+=normal*hem*(.05+uV*.34)*sin(uCT*(5.+uV*9.)+position.y*1.7+position.x*2.1+position.z*1.3);`)};return m};
const rigs=[];for(let i=0;i<22;i++){const B={},root=new THREE.Object3D();const bones=BN.map(n=>{const[pa,x,y,z]=BP[n],b=new THREE.Bone();b.rotation.order='ZYX';if(pa){const q=BP[pa];b.position.set(x-q[1],y-q[2],z-q[3]);B[pa].add(b)}else root.add(b);B[n]=b;return b});const m=new THREE.SkinnedMesh(bodyGeo[0],bodyMat());root.add(m);root.updateMatrixWorld(true);m.bind(new THREE.Skeleton(bones));m.castShadow=true;m.receiveShadow=!TOUCH;m.frustumCulled=false;scene.add(root);rigs.push({i,root,m,B,p:Array(24).fill(0)})}
function kitUp(){if(!G)return;G.all.forEach((p,i)=>{const k=p.gk?{a:p.t?'#e0559f':'#9bd326',b:'#15161a',p:'plain'}:G.kits[p.t],r=rigs[i],mt=r.m.material;const key=[p.t,p.i,p.num,p.name,k.a,k.b,k.p,p.gk].join();if(r.key!==key){const first=!mt.map;mt.map&&mt.map.dispose();mt.map=playerTex(p,k);if(first)mt.needsUpdate=true;r.key=key}r.m.geometry=bodyGeo[p.hs];r.root.scale.setScalar(p.size)})}
/* ============ الحركة ============
   مسار الكاحل بدورة وحدة، محسوب على وحدات اللعبة: [الوقت, قدام/ورا, الارتفاع, ميل القدم]. أول سطرين = القدم عالأرض وبتتحرك بنفس سرعة الجسم فما بتزحلق */
const GAIT=[/* مشي */[[0,6.8,1.6,-.28],[.6,0,4,.75],[.70,-6.5,5,.8],[.80,-1,4.2,.35],[.89,4,3,-.05],[.95,6.9,2.3,-.28]],
 /* ركض */[[0,5,1.6,-.08],[.22,0,4.6,.95],[.38,-12.4,10,1.5],[.54,-4,11.2,1],[.72,6,8.4,.25],[.88,8.6,4,-.1]],
 /* سبرنت */[[0,5,1.6,0],[.185,0,4.9,1.05],[.35,-13,11.6,1.75],[.51,-3,12.8,1.2],[.70,8.2,10.3,.25],[.87,10.6,4.6,-.1]]];
const GK=[...Array(7)].map(()=>[0,0,0,0]),FT=[0,0,0];
function gaitKeys(v){const L=strideL(v),a=smooth(30,115,v),b=smooth(130,175,v),sc=Math.min(1,L/27);for(let i=0;i<6;i++)for(let j=0;j<4;j++)GK[i][j]=lerp(lerp(GAIT[0][i][j],GAIT[1][i][j],a),GAIT[2][i][j],b);for(let i=0;i<6;i++)GK[i][1]*=sc;GK[1][1]=GK[0][1]-L*GK[1][0];GK[6][0]=1;for(let j=1;j<4;j++)GK[6][j]=GK[0][j];return L}
function foot(t,L){t-=Math.floor(t);const d=GK[1][0];if(t<d){const u=t/d,h=smooth(.5,1,u);FT[0]=GK[0][1]-L*t;FT[1]=lerp(1.55,GK[1][2],h*h);FT[2]=u<.25?lerp(GK[0][3],0,u/.25):GK[1][3]*h*h;return}
 let i=1;while(i<5&&t>GK[i+1][0])i++;const A=GK[i],B=GK[i+1],h=B[0]-A[0],u=(t-A[0])/h,u2=u*u,u3=u2*u;for(let j=1;j<4;j++){const lin=j===1?-L*.62:0,m0=i===1?(j===1?lin:(B[j]-A[j])/h):(B[j]-GK[i-1][j])/(B[0]-GK[i-1][0]),m1=i===5?(j===1?lin:(B[j]-A[j])/h*.5):(GK[i+2][j]-A[j])/(GK[i+2][0]-A[0]);FT[j-1]=(2*u3-3*u2+1)*A[j]+(u3-2*u2+u)*h*m0+(3*u2-2*u3)*B[j]+(u3-u2)*h*m1}}
/* عظمتين: من مكان الكاحل بنحسب زاوية الفخذ والركبة */
const L1=7.7,L2=7.85;function leg(z,y,hip){const dy=hip-y,D=clamp(hyp(z,dy),4.5,(L1+L2)*.997),f=Math.atan2(z,dy),k=Math.PI-Math.acos(clamp((L1*L1+L2*L2-D*D)/(2*L1*L2),-1,1)),b=Math.acos(clamp((L1*L1+D*D-L2*L2)/(2*L1*D),-1,1));return[-(f+b),k]}
/* q: 0ميل 1لف جانبي 2ارتفاع 3فخذL 4ركبةL 5فخذR 6ركبةR 7كتفL 8كوعL 9فتحL 10كتفR 11كوعR 12فتحR 13راس 14لف الصدر 15فتحةL 16فتحةR 17قدمL 18قدمR 19حوض 20ميل حوض 21لفة الراس */
function pose(r,p,dt,cel,ball){
 const live=dt>.0005,raw=p.spd||0;r.v=lerp(r.v??raw,raw,Math.min(1,dt*12));const v=r.v,a=smooth(30,115,v),sp=smooth(130,175,v),on=smooth(4,24,v),t=G.time+r.i*1.7,ph=p.run,c=Math.cos(ph),s=Math.sin(ph);
 const ty=Math.atan2(p.fx,p.fy);let d=ty-(r.ry??ty);d=Math.atan2(Math.sin(d),Math.cos(d));const ry0=r.ry??ty;r.ry=ry0+d*Math.min(1,dt*16);
 if(live){const ac=clamp((raw-(r.pv??raw))/dt/900,-1,1),om=clamp((r.ry-ry0)/dt,-6,6);r.ac=lerp(r.ac||0,ac,Math.min(1,dt*7));r.bk=lerp(r.bk||0,clamp(-om*v*.00075,-.26,.26),Math.min(1,dt*7))}r.pv=raw;
 /* اتجاه الحركة نسبة للجسم: بيسمح بالمشي الجانبي ولورا وهو مواجه الكرة */
 const n=hyp(p.vx||0,p.vy||0),fw=n>3?(p.vx*p.fx+p.vy*p.fy)/n:1,lt=n>3?(p.vx*p.fy-p.vy*p.fx)/n:0;
 const L=gaitKeys(v),d2=GK[1][0]/2,bob=Math.cos(4*Math.PI*(ph/6.28319-d2)),by=lerp(-.12,lerp(lerp(-.75,-1.25,a),-1.45,sp)-bob*lerp(-.28,.8,a),on)+(1-on)*Math.sin(t*1.5)*.05,hip=17.1+by;
 foot(ph/6.28319,L);const lz=FT[0]*fw*on,lx=FT[0]*lt*on,ly=lerp(1.55,FT[1],on),lp=FT[2]*on*Math.max(.2,fw),A=leg(lz,ly,hip);foot(ph/6.28319+.5,L);const rz=FT[0]*fw*on,rx=FT[0]*lt*on,ryy=lerp(1.55,FT[1],on),rp=FT[2]*on*Math.max(.2,fw),B2=leg(rz,ryy,hip);
 const am=lerp(.34,.72,a)+.16*sp,el=lerp(.3,1.35,a)+.18*sp,lean=on*lerp(.03,.13,a)+.07*sp;
 let k=60,q=[lean,0,by,A[0],A[1],B2[0],B2[1],on*(.1*a+am*c)+.03,-lerp(.22,el-.28*a*c,on),.12+.05*a,on*(.1*a-am*c)+.03,-lerp(.22,el+.28*a*c,on),.12+.05*a,-lean*.4+Math.sin(t)*.03,on*c*lerp(.08,.2,a),.05+lx/hip,.05-rx/hip,lp-A[0]-A[1],rp-B2[0]-B2[1],-on*c*lerp(.07,.13,a),on*s*lerp(.035,.06,a),0];
 if(on<.5){const b=1-on*2;q[7]+=Math.sin(t*1.1)*.05*b;q[10]-=Math.sin(t*1.1)*.05*b;q[1]+=Math.sin(t*.55)*.025*b;q[15]+=.05*b;q[16]+=.05*b}
 /* الراس بيلحق الكرة */
 if(ball&&!cel){let h=Math.atan2(ball.x-p.x,ball.y-p.y)-r.ry;h=Math.atan2(Math.sin(h),Math.cos(h));if(Math.abs(h)<2.2)q[21]=clamp(h,-1.05,1.05);const bd=hyp(ball.x-p.x,ball.y-p.y);if(bd<34)q[13]+=.32*(1-bd/60)}
 let act=0;
 if(p.gk&&a<.6&&!p.hold){const g=leg(lz,ly,hip-2.2),h=leg(rz,ryy,hip-2.2);q[0]=.34;q[2]=by-2.2;q[3]=g[0];q[4]=g[1];q[5]=h[0];q[6]=h[1];q[17]=lp-g[0]-g[1];q[18]=rp-h[0]-h[1];q[9]=q[12]=.5;q[7]=q[10]=-.4;q[8]=q[11]=-.95;q[15]+=.16;q[16]+=.16;q[13]-=.2}
 if(p.hold){q[7]=q[10]=-.85;q[8]=q[11]=-1.25;q[9]=q[12]=-.22}
 if(p.wind){q[0]=lerp(q[0],.02,.6);q[9]=.8;q[12]=.4;q[14]-=.28}
 if(p.kickT>0){/* مرجحة، ضربة، ومتابعة */const e=1-clamp(p.kickT/.38,0,1),w=1-smooth(.6,1,e),P_=p.kickP||.7,sw=e<.3?lerp(-.15,-1.25*P_,smooth(0,.3,e)):lerp(-1.25*P_,-.7*P_,smooth(.3,1,e)),kn=e<.22?lerp(.7,.12,e/.22):lerp(.12,.5,smooth(.4,1,e));q[5]=lerp(q[5],sw,w);q[6]=lerp(q[6],kn,w);q[18]=lerp(q[18],.45,w);q[0]=lerp(q[0],-.12*P_,w);q[7]=lerp(q[7],-.75*P_,w);q[9]=lerp(q[9],.95*P_,w);q[10]=lerp(q[10],.65*P_,w);q[12]=lerp(q[12],.55*P_,w);q[14]=lerp(q[14],.4*P_,w);q[19]=lerp(q[19],.28*P_,w);k=45}
 const old=(o,kk)=>{for(let i=0;i<17;i++)q[i]=o[i];q[17]=clamp(-(q[3]+q[4])*.75,-.35,.75);q[18]=clamp(-(q[5]+q[6])*.75,-.35,.75);q[19]=q[20]=0;k=kk;act=1};
 if(p.slide>0)old([-1.12,0,-14.2,-.6,1.55,-.42,.06,.8,-.5,.7,.7,-.4,.7,.55,0,.1,.12],24);
 else if(p.dive>0)old([.05,Math.sign(p.dvy)*(p.fx>0?1:-1)*1.3,-6+Math.sin(clamp(p.dive/.6,0,1)*Math.PI)*8,.15,.6,-.25,.3,-2.9,-.12,.08,-2.9,-.12,.08,-.2,0,.1,.1],17);
 else if(p.stun>.1&&!cel)old([.5,.08,-3.2,-.85,1.35,-.15,.95,-.6,-.7,.45,-.4,-.7,.45,.25,0,.08,.08],12);
 if(cel){const j=Math.abs(Math.sin(G.time*6.5+r.i));if(cel===2&&a>.4){q[9]=q[12]=1.45;q[7]=q[10]=0;q[8]=q[11]=-.12}else if(cel===2){q[7]=q[10]=-2.7;q[8]=q[11]=-.3;q[9]=q[12]=.4;q[13]=-.25}else{q[2]=by+j*6;q[7]=q[10]=-2.75;q[8]=q[11]=-.3;q[9]=q[12]=.3;q[3]=q[5]=-.3*j;q[4]=q[6]=.6*j+.05;q[17]=q[18]=.45*j}}
 r.k=act?k:lerp(r.k??k,k,Math.min(1,dt*7));const z=1-Math.exp(-dt*r.k),P=r.p;for(let i=0;i<22;i++)P[i]+=(q[i]-P[i])*(i===21?1-Math.exp(-dt*9):z);const B=r.B,lie=P[0]<-.4;
 r.root.position.set(p.x-HX,0,p.y-HY);r.root.rotation.y=r.ry;const up=act?0:1;B.root.rotation.set(clamp((r.ac||0)*.16,-.16,.13)*up,0,(r.bk||0)*up);r.m.material.userData.v.value=Math.min(1,v/170);
 B.body.position.y=P[2]+(Math.abs(P[1])>.2?Math.abs(P[1])*2.4:0);const pr=lie?P[0]:P[0]*.4;B.pel.rotation.set(pr,P[19]-(act?P[14]*.6:0),P[1]+P[20]);B.sp.rotation.set(lie?.25:P[0]*.35,P[14]*.6-P[19]*.5,-P[20]*.8);B.ch.rotation.set(lie?.25:P[0]*.25,P[14]*.7-P[19]*.5,-P[20]*.4);B.head.rotation.set(P[13]-P[0]*.5,P[21]-P[14]*1.1,-(r.bk||0)*.6*up);
 const u=lie?0:pr;B.hL.rotation.set(P[3]-u,-P[19]*.8,P[15]-P[20]);B.kL.rotation.x=P[4];B.fL.rotation.x=clamp(P[17],-.6,1.1);B.hR.rotation.set(P[5]-u,-P[19]*.8,-P[16]-P[20]);B.kR.rotation.x=P[6];B.fR.rotation.x=clamp(P[18],-.6,1.1);
 B.aL.rotation.set(P[7],-.28*a*up,P[9]);B.eL.rotation.x=P[8];B.aR.rotation.set(P[10],.28*a*up,-P[12]);B.eR.rotation.x=P[11]}
