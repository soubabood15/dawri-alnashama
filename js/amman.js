'use strict';
/* ============ ستاد عمّان الدولي: وعاء بيضاوي، منصة مسقوفة، مقاعد زرقا، صنوبر المدينة الرياضية، وعمّان بالخلف ============
   المنصة الرئيسية على الجهة البعيدة (z سالب) ولوحة النتيجة على الشمال (x سالب). مبني على مقياس 12.4 وحدة للمتر، وبآخر الملف بينكبر كله WS ليطابق الملعب. */
const WS=1.525,kids0=scene.children.length;
const BA=1165,BB=672,BN2=2.3,ROWD=13,ROWH=6.7,ROW0=15,GAPR=12,GAPD=18,GAPH=9;
const rowD=r=>r*ROWD+(r>=GAPR?GAPD:0),rowY=r=>ROW0+r*ROWH+(r>=GAPR?GAPH:0),smooth=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
/* حافة المدرج: نقاط على مسافات متساوية، كل نقطة معها اتجاهها لبرا */
const rim=(()=>{const n=6000,p=[],o=[],M=280;let len=0;for(let i=0;i<=n;i++){const t=i/n*6.283185,c=Math.cos(t),s=Math.sin(t),e=2/BN2;p.push([BA*Math.sign(c)*Math.abs(c)**e,BB*Math.sign(s)*Math.abs(s)**e]);if(i)len+=hyp(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);p[i][2]=len}
 let j=0;for(let k=0;k<=M;k++){const L=len*k/M;while(j<n-1&&p[j+1][2]<L)j++;const u=(L-p[j][2])/(p[j+1][2]-p[j][2]||1),x=lerp(p[j][0],p[j+1][0],u),z=lerp(p[j][1],p[j+1][1],u);let nx=Math.sign(x)*Math.abs(x/BA)**(BN2-1)/BA,nz=Math.sign(z)*Math.abs(z/BB)**(BN2-1)/BB;const q=hyp(nx,nz);nx/=q;nz/=q;o.push({x,z,nx,nz,rows:13+14*Math.pow(smooth(.02,1,-z/BB),1.25)})}o.len=len;return o})();
const RM_=rim.length-1,depthAt=p=>p.rows*ROWD+GAPD*smooth(12,13,p.rows),topAt=p=>ROW0+p.rows*ROWH+GAPH;
const rimAt=s=>{const f=((s/rim.len)%1+1)%1*RM_,i=Math.min(RM_-1,Math.floor(f)),u=f-i,a=rim[i],b=rim[i+1],o={};for(const k in a)o[k]=lerp(a[k],b[k],u);return o};
const ROOFX=330,roofed=(x,z)=>z<-BB-95&&Math.abs(x)<ROOFX;
/* مجمّع أسطح: كل سطح 4 نقاط + لون */
const quads=()=>{const P=[],C=[],c=new THREE.Color();return{q(a,b,d,e,col,k=1){c.set(col).multiplyScalar(k);for(const v of[a,b,d,a,d,e]){P.push(...v);C.push(c.r,c.g,c.b)}},
 box(x0,x1,y0,y1,z0,z1,col,k=1){const p=(x,y,z)=>[x,y,z];this.q(p(x0,y0,z1),p(x1,y0,z1),p(x1,y1,z1),p(x0,y1,z1),col,k);this.q(p(x1,y0,z0),p(x0,y0,z0),p(x0,y1,z0),p(x1,y1,z0),col,k*.8);this.q(p(x0,y1,z1),p(x1,y1,z1),p(x1,y1,z0),p(x0,y1,z0),col,k*1.05);this.q(p(x0,y0,z0),p(x1,y0,z0),p(x1,y0,z1),p(x0,y0,z1),col,k*.6);this.q(p(x1,y0,z1),p(x1,y0,z0),p(x1,y1,z0),p(x1,y1,z1),col,k*.9);this.q(p(x0,y0,z0),p(x0,y0,z1),p(x0,y1,z1),p(x0,y1,z0),col,k*.9)},
 mesh(m,parent=scene){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();return add(g,m,0,0,0,parent)}}};
/* خرسانة عليها بقع وتفاوت */
const concU={uWet:{value:0}},concM=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.88,metalness:0});concM.onBeforeCompile=s=>{Object.assign(s.uniforms,concU);s.uniforms.uG={value:grainT};s.uniforms.uC={value:cloud};s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');s.fragmentShader='uniform float uWet;uniform sampler2D uC,uG;varying vec3 vW;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 /* بروز وخشونة الخرسانة حسب اتجاه السطح */
 vec3 wn=abs(inverseTransformDirection(normalize(vNormal),viewMatrix)),gn;vec3 gd;if(wn.y>.6){gn=texture2D(uG,vW.xz/46.).rgb;gd=vec3(gn.r-.502,0.,gn.g-.502);}else if(wn.x>wn.z){gn=texture2D(uG,vW.zy/46.).rgb;gd=vec3(0.,gn.g-.502,gn.r-.502);}else{gn=texture2D(uG,vW.xy/46.).rgb;gd=vec3(gn.rg-.502,0.);}
 roughnessFactor=clamp(roughnessFactor*(.7+.45*gn.b)*(1.-.5*uWet),.08,1.);`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 normal=normalize(normal+(viewMatrix*vec4(gd*1.3,0.)).xyz);`).replace('#include <color_fragment>','#include <color_fragment>\n{vec2 k=vW.xz+vW.y*vec2(.13,.21);diffuseColor.rgb*=.80+.26*texture2D(uC,k/336.).r+.14*texture2D(uC,k/40.).g;}')};
const at=(p,d,y)=>[p.x+p.nx*d,y,p.z+p.nz*d];
{let g=quads();const MAXR=28;
 for(let i=0;i<RM_;i++){const a=rim[i],b=rim[i+1],da=depthAt(a),db=depthAt(b),ta=topAt(a)+13,tb=topAt(b)+13;
  g.q(at(b,0,-1),at(a,0,-1),at(a,0,ROW0+3),at(b,0,ROW0+3),'#b9b5aa',.86);g.q(at(b,0,ROW0+3),at(a,0,ROW0+3),at(a,2,ROW0+3),at(b,2,ROW0+3),'#dcd8cd');
  for(let r=0;r<MAXR;r++){const d=rowD(r),e=rowD(r+1),y=rowY(r),yp=r?rowY(r-1):0,A0=Math.min(d,da),B0=Math.min(d,db);if(d>=da&&d>=db)continue;const A1=Math.min(e,da),B1=Math.min(e,db),k=roofed(a.x,a.z-d)?.55:1;
   if(r)g.q(at(b,B0,yp),at(a,A0,yp),at(a,A0,y),at(b,B0,y),'#aaa59a',.72*k);g.q(at(b,B0,y),at(a,A0,y),at(a,A1,y),at(b,B1,y),'#c9c4b7',.93*k)}
  /* السور العلوي الأبيض والجدار الخارجي */
  g.q(at(b,db,tb-26),at(a,da,ta-26),at(a,da,ta),at(b,db,tb),'#e6e3da',.92);g.q(at(b,db,tb),at(a,da,ta),at(a,da+9,ta),at(b,db+9,tb),'#f0ede4');g.q(at(a,da+9,-4),at(b,db+9,-4),at(b,db+9,tb),at(a,da+9,ta),'#d3cab6',.85);
  /* المدرج 14 قطعة منفصلة: اللي ورا الكاميرا ما بينرسم */if(i%20===19){g.mesh(concM);g=quads()}}}
/* المقاعد: صفوف وبلوكات بينها أدراج */
const seats=[],chairs=[],stairs=[],BLOCKS=44,blk=rim.len/BLOCKS;
/* حرف H الأصفر على بلوكات الدرجة المقابلة للمنصة، مثل الستاد الحقيقي */
const isH=(b,u,r)=>(b===7||b===11||b===15)&&r>=2&&r<=11&&(Math.abs(u-.5)>.17&&Math.abs(u-.5)<.34||r>=6&&r<=7&&Math.abs(u-.5)<.2);
for(let b=0;b<BLOCKS;b++){for(let r=0;r<28;r++){const mid=rimAt((b+.5)*blk),d=rowD(r)+7.5,edge=rimAt(b*blk);if(rowD(r+1)<=depthAt(edge)+.1){stairs.push([edge,rowD(r),rowY(r)])}
  const grow=1+d*.0009,sp=TOUCH?15:10.6,n=Math.floor((blk-17)/sp*grow);
  for(let i=0;i<n;i++){const u=(i+.5)/n,p=rimAt(b*blk+8.5/grow+u*(blk-17/grow));if(rowD(r+1)>depthAt(p))continue;const x=p.x+p.nx*d,z=p.z+p.nz*d,main=z<-BB;
   if(main&&Math.abs(x)<112&&r>=13)continue;if(main&&Math.abs(x)<24&&r<GAPR)continue;
   const s={x,y:rowY(r),z,ry:Math.atan2(-p.nx,-p.nz),dim:roofed(x,z)?.6:1,c:isH(b,u,r)?1:main&&Math.abs(x)<112?2:0};chairs.push(s);
   const fill=main?.95:x>500||x<-500?.93:.88,gap=Math.sin(b*12.9+r*.3)*.12;if(R()<fill+gap)seats.push(s)}}}
for(let i=seats.length-1;i>0;i--){const j=R()*(i+1)|0;[seats[i],seats[j]]=[seats[j],seats[i]]}
const inst=(g,m,list,f)=>{const o=new THREE.Object3D(),q=new THREE.InstancedMesh(g,m,list.length);list.forEach((s,i)=>{o.position.set(0,0,0);o.rotation.set(0,0,0);o.scale.set(1,1,1);f(o,s,i);o.updateMatrix();q.setMatrixAt(i,o.matrix)});scene.add(q);return q};
/* نفس inst بس مقسّم قطاعات حوالين الملعب، فاللي برا الكاميرا ما بينرسم */
const sectors=(g,m,list,f,n=14)=>{const S_=[...Array(n)].map(()=>[]),at_=[];list.forEach((s,i)=>{const x=s.x??s[0],z=s.z??s[1],k=Math.min(n-1,Math.floor((Math.atan2(z*1.7,x)/6.28319+.5)*n));at_[i]=[k,S_[k].length];S_[k].push(s)});
 const M=S_.map(l=>l.length?inst(g,m,l,f):null);return{M,setColorAt(i,c){M[at_[i][0]].setColorAt(at_[i][1],c)},done(){for(const q of M)if(q)q.instanceColor.needsUpdate=true},thin(k){for(const q of M)if(q)q.count=(q.n0=q.n0||q.count)*k|0}}};
{const g=quads(),w=TOUCH?6.2:4.3,c='#ffffff';g.q([-w,3.6,4],[w,3.6,4],[w,3.9,-2.6],[-w,3.9,-2.6],c);g.q([-w,3.9,-2.4],[w,3.9,-2.4],[w,9.6,-4],[-w,9.6,-4],c,.86);g.q([w,3,-2.8],[-w,3,-2.8],[-w,9.6,-4.2],[w,9.6,-4.2],c,.5);g.q([-w,1.6,4],[w,1.6,4],[w,3.6,4],[-w,3.6,4],c,.6);
 const t=g.mesh(concM);scene.remove(t);const m=sectors(t.geometry,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.48,metalness:0}),chairs,(o,s)=>{o.position.set(s.x,s.y,s.z);o.rotation.y=s.ry}),k=new THREE.Color();
 chairs.forEach((s,i)=>{k.set(s.c===1?'#f0b51c':s.c===2?'#d9d5ca':['#2b74c4','#2f7ccd','#3a86d2','#2a6db8'][R()*4|0]).multiplyScalar((.86+R()*.2)*s.dim);m.setColorAt(i,k)})}
sectors(new THREE.BoxGeometry(14,ROWH*1.02,ROWD),lam('#d8b62c'),stairs.map(s=>Object.assign(s,{x:s[0].x,z:s[0].z})),(o,[p,d,y])=>{o.position.set(...at(p,d+3,y-ROWH*.02));o.rotation.y=Math.atan2(-p.nx,-p.nz);o.scale.set(1,.55,.55)});
/* شريط لوحات مضيّة: على جدار أول صف وعلى الممر بين الطابقين */
{const band=(d,y0,y1,ok)=>{let P=[],U=[],s0=0;const flush=()=>{if(!P.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));add(g,adM);P=[];U=[]},st=rim.len/RM_;
 for(let i=0;i<RM_;i++){const a=rim[i],b=rim[i+1];if(ok(a)&&ok(b)){const u0=i*st/504,u1=(i+1)*st/504,A=at(a,d,y0),B=at(b,d,y0),C=at(b,d,y1),D=at(a,d,y1);for(const[v,u,w]of[[B,u1,0],[A,u0,0],[D,u0,1],[B,u1,0],[D,u0,1],[C,u1,1]]){P.push(...v);U.push(u,w)}}if(i%20===19)flush()}flush()};
 band(-1.6,2.5,13.5,()=>true);band(rowD(12)-1,rowY(11)+4,rowY(11)+13,p=>p.rows>13.5&&!(p.z<-BB*.9&&Math.abs(p.x)<125))}
/* درابزين الحديد على أول المدرج */
{const v=new THREE.CylinderGeometry(.55,.55,11,5),h=new THREE.CylinderGeometry(.55,.55,24,5);h.rotateZ(Math.PI/2);h.translate(0,5.5,0);const l=v.clone().translate(-12,0,0),r=v.clone().translate(12,0,0),L=[];for(let s=0;s<rim.len;s+=29)L.push(rimAt(s));
 sectors(THREE.mergeGeometries([l,r,h]),new THREE.MeshStandardMaterial({color:'#b8bcc0',roughness:.35,metalness:.5}),L,(o,p)=>{o.position.set(...at(p,1,ROW0+8.5));o.rotation.y=Math.atan2(-p.nx,-p.nz)})}
/* المنصة: سقف خرساني مايل على أضلاع، غرف زجاج، ومقصورة الإعلام */
{const g=quads(),zb=-BB-depthAt(rimAt(rim.len*.75))-14,zf=-BB-92,yb=292,yf=338,X=ROOFX,yT=topAt(rimAt(rim.len*.75));
 g.q([-X,yf+7,zf],[X,yf+7,zf],[X,yb+16,zb-10],[-X,yb+16,zb-10],'#d8d4c8');g.q([X,yf,zf],[-X,yf,zf],[-X,yb,zb-10],[X,yb,zb-10],'#a39a8a',1.25);
 g.q([-X,yf-7,zf+.5],[X,yf-7,zf+.5],[X,yf+8,zf+.5],[-X,yf+8,zf+.5],'#efece3');for(const s of[-1,1])g.q([s*X,yf-7,zf],[s*X,yb-5,zb-10],[s*X,yb+17,zb-10],[s*X,yf+8,zf],'#e2ded3',.9);
 for(let i=0;i<=10;i++){const x=-X+7+i*(2*X-14)/10,w=3.2;for(const s of[-1,1])g.q([x+s*w,yf-4,zf+4],[x+s*w,yb-40,zb],[x+s*w,yb+2,zb],[x+s*w,yf+2,zf+4],'#cfc9bb',.85);g.q([x-w,yf-4,zf+4],[x+w,yf-4,zf+4],[x+w,yb-40,zb],[x-w,yb-40,zb],'#c4bdae',1.1);g.box(x-5,x+5,yT-20,yb-10,zb-6,zb+6,'#d6d2c6',.7)}
 g.box(-X,X,yT-10,yT+20,zb-8,zb+3,'#dcd8cd',.7);g.box(-X,X,-4,yb+4,zb-14,zb-8,'#d8d2c3',.95);
 for(const s of[-1,1])g.q([s*X,yT-30,zb-8],[s*X,yT-30,zb+70],[s*X,yb+14,zb+44],[s*X,yb,zb-8],'#dfdbd0',.85);
 /* مقصورة الإعلام */
 const y0=rowY(12)-2,zc=-BB-rowD(13);g.box(-108,108,y0,y0+26,zc-54,zc,'#e8e5dc',.86);g.box(-108,108,y0+20,y0+54,zc-100,zc-46,'#e8e5dc',.8);g.box(-52,52,y0+50,y0+86,zc-130,zc-60,'#efece4',.85);for(const s of[-1,1])g.box(s*80-26,s*80+26,y0+50,y0+74,zc-130,zc-84,'#e4e0d6',.78);
 /* مدخل اللاعبين */
 for(const s of[-1,1])g.box(s*20-3,s*20+3,-1,64,-BB-120,-BB+14,'#dedacf',.9);g.box(-23,23,30,36,-BB-70,-BB+15,'#e9e6dd',.95);g.box(-17,17,-1,30,-BB-60,-BB-2,'#15171b',.5);
 g.mesh(concM);
 const gw=tex(512,64,(c,w,h)=>{c.fillStyle='#20303c';c.fillRect(0,0,w,h);for(let i=0;i<32;i++){c.fillStyle=['#2f4a5c','#3b5a6c','#28404f','#c9b27a'][R()<.12?3:R()*3|0];c.fillRect(i*16+1,3,14,h-6)}}),gm=new THREE.MeshLambertMaterial({map:gw,emissive:'#3a3a30'}),pane=(w,h,x,y,z)=>add(new THREE.PlaneGeometry(w,h),gm,x,y,z);
 pane(2*X-20,44,0,yT+44,zb+4);pane(206,14,0,y0+14,zc+.6);pane(206,18,0,y0+40,zc-45.4);pane(98,20,0,y0+70,zc-59.4);
 const L=[];for(let i=0;i<20;i++)L.push(-X+16+i*(2*X-32)/19);inst(new THREE.BoxGeometry(11,5,6),new THREE.MeshBasicMaterial({color:'#fffdf2',userData:{lamp:5}}),L,(o,x)=>o.position.set(x,yf-9,zf-24));inst(new THREE.BoxGeometry(7,7,5),lam('#3a3d40'),L,(o,x)=>o.position.set(x,yf+12,zf-3))}
/* دكّات البدلاء */
const dugT=tex(512,128,(g,w,h)=>{g.fillStyle='#f3f1ea';g.fillRect(0,0,w,h);g.fillStyle='#0b3a22';g.fillRect(0,h-22,w,22);g.fillStyle='#b8232b';g.fillRect(0,0,70,h);g.fillRect(w-70,0,70,h)}),dugDraw=()=>{const g=dugT.image.getContext('2d');g.fillStyle='#f3f1ea';g.fillRect(70,0,372,106);g.fillStyle='#0b3a22';g.font='46px Lalezar,Tahoma';g.textAlign='center';g.textBaseline='middle';g.fillText('دوري النشامى',256,66);dugT.needsUpdate=true};dugDraw();
for(const[x,l]of[[-215,190],[0,46],[215,190]]){const c=new THREE.CylinderGeometry(27,27,l,18,1,true,0,Math.PI*.62);c.rotateZ(Math.PI/2);const m=add(c,new THREE.MeshLambertMaterial({map:l>60?dugT:null,color:l>60?'#fff':'#b8232b',side:THREE.DoubleSide}),x,7,-540);m.rotation.y=0;m.castShadow=true;dugFix(m);
 const g=quads();for(let i=-l/2+8;i<l/2-4;i+=11){g.box(x+i-4,x+i+4,3,7,-552,-543,'#1d4f8f');g.box(x+i-4,x+i+4,7,17,-554,-551,'#1d4f8f')}g.mesh(concM)}
function dugFix(m){const a=m.geometry.attributes,p=a.position,u=a.uv;for(let i=0;i<p.count;i++){const y=p.getY(i),z=p.getZ(i),t=Math.atan2(y,z);u.setXY(i,p.getX(i)/m.geometry.parameters.height+.5,clamp(t/Math.PI+.2,0,1))}}
/* لوحة النتيجة: شغّالة على نتيجة المباراة */
const sbT=tex(1024,512,g=>{g.fillStyle='#07090b';g.fillRect(0,0,1024,512)});let sbK='';
function sbDraw(){if(!G)return;const k=G.teams[0].n+G.teams[1].n+G.score+minute();if(k===sbK)return;sbK=k;const g=sbT.image.getContext('2d');g.fillStyle='#07090b';g.fillRect(0,0,1024,512);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#f4c21f';g.font='62px Lalezar,Tahoma';g.fillText('دوري النشامى',512,62);
 g.fillStyle='#fff';g.font='92px Lalezar,Tahoma';g.fillText(G.teams[0].n,780,190,430);g.fillText(G.teams[1].n,244,190,430);g.fillStyle='#ff4a30';g.font='190px Lalezar,Tahoma';g.fillText(G.score[0],780,340);g.fillText(G.score[1],244,340);g.fillStyle='#6dff8a';g.font='104px Lalezar,Tahoma';g.fillText(minute()+"'",512,440);sbT.needsUpdate=true}
{const p=rimAt(rim.len*.5),x=p.x-depthAt(p)-4,g=new THREE.Group();g.position.set(x,topAt(p)+13,0);g.rotation.y=Math.PI/2;scene.add(g);add(new THREE.BoxGeometry(270,140,20),lam('#d9d7d0'),0,98,-2,g);add(new THREE.PlaneGeometry(248,120),new THREE.MeshBasicMaterial({map:sbT,toneMapped:false,userData:{lamp:1.9}}),0,98,8.6,g);for(const s of[-1,1])add(new THREE.BoxGeometry(16,190,14),lam('#bdb9ae'),s*78,-60,-4,g)}
/* الجمهور */
const crowdU={w:{value:0},t:{value:0},e:{value:0},map:{value:null}};
/* كل مشجّع صورة حقيقية لمجسم بشري (بتنعمل بـ look.js)، واللون بيتغير بس عالقميص */
const pg=new THREE.PlaneGeometry(13.8,18.4).translate(0,9.8,-1.5);{const n=pg.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,.62,.78)}
const crM=new THREE.MeshLambertMaterial({alphaToCoverage:true,side:THREE.DoubleSide});crM.onBeforeCompile=s=>{s.uniforms.uT=crowdU.t;s.uniforms.uE=crowdU.e;s.uniforms.uW=crowdU.w;s.uniforms.uM=crowdU.map;
 s.vertexShader='uniform float uT,uE,uW;varying vec2 vA;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 float ph=instanceMatrix[3][0]*1.7+instanceMatrix[3][1]*2.3+instanceMatrix[3][2]*1.1,id=floor(fract(sin(ph)*4375.5)*16.);
 float act=step(1.-uE*.95-.06,fract(ph*.37)),jump=abs(sin(uT*(5.+sin(ph))+ph)),up=act*step(.35-uE*.3,jump);
 // هامش بين صور المشجعين حتى ما يتسرّب لون الصورة المجاورة.
 vec2 tile=mix(vec2(.025),vec2(.975),uv);
 vA=vec2((mod(id,4.)+tile.x+up*4.)/8.,(floor(id/4.)+tile.y)/4.);
 transformed.y+=up*1.97;
 /* الهدف: المدرج كله بينط على إيقاع واحد، والموجة بتلف */float hop=abs(sin(uT*5.24+instanceMatrix[3][0]*.0016+fract(ph)*.5));transformed.y+=act*(1.2+mix(jump,hop,uW*.75)*(1.+uE*4.+uW*2.6));transformed.x+=sin(uT*1.3+ph)*.25*uv.y;`);
 s.fragmentShader='uniform sampler2D uM;varying vec2 vA;\n'+s.fragmentShader.replace('#include <color_fragment>',`
 {vec4 q=texture2D(uM,vA,-.45);float al=smoothstep(.24,.54,q.a);if(al<.08)discard;vec3 k=q.rgb/max(q.a,.05);float mx=max(k.r,max(k.g,k.b)),mn=min(k.r,min(k.g,k.b)),sh=smoothstep(.055,.16,mx)*(1.-smoothstep(.06,.18,(mx-mn)/max(mx,.001)));
 #ifdef USE_COLOR
 k=mix(k,k*vColor.rgb*1.15,sh);
 #elif defined(USE_INSTANCING_COLOR)
 k=mix(k,k*vColor.rgb*1.15,sh);
 #endif
 diffuseColor.rgb*=k*1.18;diffuseColor.a=al;}`)};
const crowdMesh=sectors(pg,crM,seats,(o,s)=>{const k=.89+R()*.23;o.position.set(s.x,s.y,s.z);o.rotation.y=s.ry+(R()-.5)*.35;o.scale.set(k*(.94+R()*.12),k,k)});
/* أعلام بالمدرج */
const flagG=new THREE.PlaneGeometry(26,16,8,3).translate(13,0,0),flagV=(m,sp)=>{m.onBeforeCompile=s=>{s.uniforms.uT=crowdU.t;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat fp=instanceMatrix[3][0];\n#else\nfloat fp=modelMatrix[3][2];\n#endif\ntransformed.z+=sin(position.x*.2-uT*${sp}+fp)*position.x*.24;transformed.y+=cos(position.x*.15-uT*${sp}+fp)*position.x*.12;`)};return m};
const fans=seats.filter(s=>s.dim===1).slice(0,TOUCH?24:54),flagMesh=inst(flagG,flagV(new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),'6.'),fans,(o,s)=>{o.position.set(s.x,s.y+27,s.z);o.rotation.y=s.ry+(R()-.5)*1.2;o.rotation.z=(R()-.5)*.5});
function mkCrowd(){const k=G?G.kits:[{a:'#4db4e8',b:'#fff'},{a:'#0c9148',b:'#e02a34'}],n=['#e4e1d9','#23262c','#3a4350','#8d97a5','#7a2f2c','#1f3a5c','#c9b79a'],c=new THREE.Color(),gy=new THREE.Color(),home=s=>s.x<-420?.96:s.x>420?.04:s.x<120?.85:.15,pick=s=>{const t=k[R()<home(s)?0:1];return R()<.78?t.a:t.b};
 seats.forEach((s,i)=>{{c.set(R()<.55?n[R()*7|0]:pick(s));const l=(c.r+c.g+c.b)/3;c.lerp(gy.setRGB(l,l,l),.28).multiplyScalar((.62+R()*.38)*s.dim)};crowdMesh.setColorAt(i,c)});crowdMesh.done();fans.forEach((s,i)=>flagMesh.setColorAt(i,c.set(pick(s)).multiplyScalar(.9)));flagMesh.instanceColor.needsUpdate=true;kitUp()}
/* أبراج الإنارة */
const glow=tex(128,128,g=>{const r=g.createRadialGradient(64,64,2,64,64,64);r.addColorStop(0,'rgba(255,253,245,.8)');r.addColorStop(.12,'rgba(255,250,235,.26)');r.addColorStop(.4,'rgba(255,250,235,.06)');r.addColorStop(1,'rgba(255,245,225,0)');g.fillStyle=r;g.fillRect(0,0,128,128)});
for(const a of[-1,1])for(const b of[-1,1]){const x=a*1010,z=b*(b<0?935:800),H0=690,g=new THREE.Group();g.position.set(x,H0,z);scene.add(g);add(new THREE.CylinderGeometry(5,11,H0,10),lam('#a9adb0'),x,H0/2,z);g.lookAt(0,0,0);
 const L=[],bars=quads();for(let r=0;r<8;r++){bars.box(-46,46,r*13-3,r*13-1.6,-5,-3,'#70767b');for(let i=0;i<7;i++)L.push([i*13-39,r*13+3])}for(const s of[-44,0,44])bars.box(s-1.4,s+1.4,-16,100,-7,-5,'#70767b');bars.box(-52,52,-18,-15,-14,8,'#5e6468');bars.mesh(concM,g);
 const m=inst(new THREE.CylinderGeometry(4.9,3,5,10).rotateX(Math.PI/2),[lam('#8c9296'),new THREE.MeshBasicMaterial({color:'#ffffff',fog:false,userData:{lamp:9}}),lam('#6d7377')],L,(o,[u,v])=>o.position.set(u,v,0));g.add(m);
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glow,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,opacity:.5}));s.position.set(0,45,12);s.scale.set(330,330,1);g.add(s)}
/* أعلام الأردن على السور */
{const T1=tex(256,128,(g,w,h)=>{['#111','#fff','#007a3d'].forEach((c,i)=>{g.fillStyle=c;g.fillRect(0,i*h/3,w,h/3+1)});g.fillStyle='#ce1126';g.beginPath();g.moveTo(0,0);g.lineTo(w/2,h/2);g.lineTo(0,h);g.fill();g.fillStyle='#fff';g.beginPath();for(let i=0;i<14;i++){const a=i/14*6.283-1.57,r=i%2?4:10;g.lineTo(42+Math.cos(a)*r,64+Math.sin(a)*r)}g.fill()}),m=flagV(new THREE.MeshLambertMaterial({map:T1,side:THREE.DoubleSide}),'4.');
 for(const f of[.40,.43,.46,.54,.57,.60,.20,.25,.30,.04,.96]){const p=rimAt(rim.len*f),q=at(p,depthAt(p)+5,topAt(p));add(new THREE.CylinderGeometry(.9,1.4,130,6),lam('#dfe2e4'),q[0],q[1]+65,q[2]);const o=add(flagG,m,q[0],q[1]+116,q[2]);o.scale.setScalar(1.45)}}
/* التلال: عمّان مبنية على جبالها */
const hillH=(x,z)=>{const r=hyp(x,z),a=Math.atan2(z,x);return smooth(2000,3900,r)*(330+150*Math.sin(a*3+1)+70*Math.sin(a*7+r*.002))+smooth(2000,2400,r)*24*Math.sin(x*.004)*Math.cos(z*.0046)-6};
{const P=[],C=[],I=[],NA=96,NR=26,c=new THREE.Color(),e=new THREE.Color();for(let j=0;j<=NR;j++)for(let i=0;i<=NA;i++){const a=i/NA*6.28319,r=1000+Math.pow(j/NR,1.4)*3500,x=Math.cos(a)*r,z=Math.sin(a)*r;P.push(x,hillH(x,z),z);c.set(r<1950?'#8b7a55':'#b3a283').lerp(e.set('#6f7d4a'),clamp(.5+.5*Math.sin(x*.011)*Math.cos(z*.013),0,1)*.55);C.push(c.r,c.g,c.b);if(i<NA&&j<NR){const k=j*(NA+1)+i;I.push(k,k+1,k+NA+1,k+1,k+NA+2,k+NA+1)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();add(g,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}))}
/* محيط الستاد، بإحداثيات محلية ومقياس 12.4 وحدة للمتر */
const lots=[-1,1].map(side=>({x:side*720,z:1390}));
const practice={x:0,z:-1550};
const landscaped=(x,z)=>lots.some(b=>Math.abs(x-b.x)<350&&Math.abs(z-b.z)<180)
 ||Math.abs(x-practice.x)<670&&Math.abs(z-practice.z)<420
 ||Math.abs(Math.hypot(x/1940,z/1160)-1)<.085;
{
 const span=4000;
 const ground=tex(TOUCH?1024:2048,TOUCH?1024:2048,(g,w)=>{
  g.scale(w/span,w/span);g.translate(span/2,span/2);
  g.fillStyle='#aa9d79';g.fillRect(-2000,-2000,4000,4000);
  for(let i=0;i<24000;i++){
   g.fillStyle=R()<.5?'#776b5029':'#e8dbb62b';
   g.fillRect(R()*span-2000,R()*span-2000,6+R()*35,4+R()*16);
  }
  const ring=(color,width,dashes=[])=>{
   g.strokeStyle=color;g.lineWidth=width;g.setLineDash(dashes);
   g.beginPath();g.ellipse(0,0,1940,1160,0,0,Math.PI*2);g.stroke();
  };

  for(const b of lots){
   g.save();g.translate(b.x,b.z);
   g.fillStyle='#595957';g.fillRect(-320,-150,640,300);
   g.fillStyle='#eee9db';
   for(let i=-300;i<=300;i+=30)for(const z of [-144,74])g.fillRect(i,z,2,66);
   g.restore();
  }
  ring('#d3c8b2',134);ring('#525352',100);ring('#eee6cd',3,[46,34]);g.setLineDash([]);
  g.save();g.translate(practice.x,practice.z);
  g.fillStyle='#577747';g.fillRect(-650,-400,1300,800);
  for(let i=0;i<12;i+=2){g.fillStyle='#648450';g.fillRect(-600+i*100,-360,100,720)}
  g.strokeStyle='#e4e6d8';g.lineWidth=5;g.strokeRect(-600,-360,1200,720);
  g.beginPath();g.moveTo(0,-360);g.lineTo(0,360);g.stroke();
  g.beginPath();g.arc(0,0,110,0,Math.PI*2);g.stroke();
  for(const side of [-1,1]){g.strokeRect(side*600,-235,-side*198,470);g.strokeRect(side*600,-106,-side*66,212)}
  g.restore();
 });
 const apron=add(new THREE.PlaneGeometry(span,span,40,40),lam('#fff',{map:ground}),0,-4,0);
 // تدرّج الحواف مع الأرض بدل ما يظهر طرف مربع فوق التلال.
 const edge=apron.geometry.attributes.position;
 for(let i=0;i<edge.count;i++){
  const r=Math.hypot(edge.getX(i),edge.getY(i));
  edge.setZ(i,-160*smooth(1980,2110,r));
 }
 apron.geometry.computeVertexNormals();
 apron.rotation.x=-Math.PI/2;
 const cars=[];
 for(const b of lots)for(const z of [-110,110])for(let i=-285;i<300;i+=30)
  if(R()<.68)cars.push({x:b.x+i,z:b.z+z});
 const bodies=inst(new THREE.BoxGeometry(21,10,51),lam('#fff'),cars,(o,b)=>o.position.set(b.x,2,b.z));
 const colors=['#d7d6cf','#282d35','#949da1','#7d3126','#e5e4df'];
 cars.forEach((b,i)=>bodies.setColorAt(i,new THREE.Color(colors[i%colors.length])));
 inst(new THREE.BoxGeometry(18,7,29),lam('#354452'),cars,(o,b)=>o.position.set(b.x,10,b.z));
}
/* صنوبر المدينة الرياضية */
{const parts=[],lump=(x,y,z,r,f)=>{const g=new THREE.SphereGeometry(r,8,6),p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),d=p.getZ(i),k=1+.17*Math.sin(a*.33+x)*Math.cos(d*.37+y)+.12*Math.sin(b*.6+a*.5);p.setXYZ(i,a*k,b*k*f,d*k);const s=.42+.58*smooth(-r*.7,r,b);c.push(.150*s,.215*s,.070*s)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();g.translate(x,y,z);parts.push(g)};
 const t=new THREE.CylinderGeometry(2,4,70,6);t.translate(0,35,0);t.setAttribute('color',new THREE.Float32BufferAttribute([...Array(t.attributes.position.count)].flatMap(()=>[.16,.11,.08]),3));parts.push(t);lump(0,88,0,30,.75);lump(22,74,8,21,.7);lump(-21,78,-9,22,.72);lump(5,72,-23,19,.7);lump(-7,70,22,20,.7);lump(3,108,2,17,.8);
 const L=[],N=TOUCH?300:900;for(let i=0,t=0;i<N&&t<9000;t++){const p=rimAt(R()*rim.len),d=depthAt(p)+60+Math.pow(R(),1.5)*640,x=p.x+p.nx*d,z=p.z+p.nz*d;if(landscaped(x,z))continue;if(z<-BB-300&&Math.abs(x)<520&&R()<.82)continue;if(L.some(q=>hyp(q[0]-x,q[1]-z)<24))continue;L.push([x,z]);i++}
 /* تفاصيل الإبر: ضو وظل متكسر وحواف مشرشرة بدل كرات ناعمة */
 const pineM=new THREE.MeshLambertMaterial({vertexColors:true,userData:{dark:.3}});pineM.onBeforeCompile=s=>{s.vertexShader='varying vec3 vP;varying float vT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position+instanceMatrix[3].xyz*.13;vT=step(52.,position.y);');
  s.fragmentShader='varying vec3 vP;varying float vT;\n'+NOISE+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  if(vT>.5){float a=fbm(vP.xy*.42+vP.z*.31),b=vn(vP.zx*.95+vP.y*.7),k=a*.6+b*.4;float ed=abs(dot(normalize(vNormal),normalize(vViewPosition)));if(k<.62-ed*1.25)discard;diffuseColor.rgb*=.35+1.35*smoothstep(.22,.78,k);}`).replace('#include <lights_lambert_pars_fragment>','varying vec3 vNv;\n#include <lights_lambert_pars_fragment>').replace('varying vec3 vNv;\n','')};
 const m=sectors(THREE.mergeGeometries(parts),pineM,L,(o,[x,z])=>{const k=.95+R()*.75;o.position.set(x,hillH(x,z)-3,z);o.rotation.y=R()*6;o.scale.set(k,k*(.85+R()*.35),k)}),c=new THREE.Color();L.forEach((_,i)=>m.setColorAt(i,c.setRGB(.8+R()*.5,.85+R()*.4,.7+R()*.5)))}
let cityM;
/* عمارات عمّان: حجر أبيض، شبابيك وبرندات، وخزانات مي على السطح */
{const wall=tex(256,256,(g,w,h)=>{g.fillStyle='#f3ece0';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=`rgba(120,95,60,${R()*.08})`;g.fillRect(R()*w,(R()*64|0)*4,14,3)}for(let f=0;f<5;f++){const y=f*51;/* طابق */g.fillStyle='rgba(90,75,55,.35)';g.fillRect(0,y+48,w,3);for(let i=0;i<5;i++){const x=i*51+9,bal=(i+f*2)%5===1;g.fillStyle='#d8cdbb';g.fillRect(x+2,y+11,27,27);g.fillStyle=R()<.13?'#e9c98a':['#3d4a55','#4b5a66','#2e3942'][R()*3|0];g.fillRect(x+5,y+14,21,21);g.fillStyle='rgba(235,235,230,.7)';g.fillRect(x+15,y+14,1.5,21);if(bal){g.fillStyle='#ddd3c3';g.fillRect(x-7,y+30,46,14);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x-7,y+44,46,3)}}}}),
 wl=tex(256,256,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);for(let f=0;f<5;f++)for(let i=0;i<5;i++)if(R()<.4){g.fillStyle=['#ffcf86','#ffe3b0','#cfe0ff'][R()*3|0];g.fillRect(i*51+14,f*51+14,21,21)}}),wm=cityM=new THREE.MeshLambertMaterial({map:wall,emissive:'#ffffff',emissiveMap:wl}),rf=lam('#cfc6b6'),L=[],N=TOUCH?650:1700;
 // شوارع متوازية داخل الحي، واتجاه مختلف على كل سفح.
 for(let row=-17;row<=17;row++)for(let col=-17;col<=17;col++){
  const bx=col*240,bz=row*240,r=hyp(bx,bz);
  if(r<2200||r>4000||R()<.13)continue;
  const angle=Math.round(Math.atan2(bz,bx)*3)/3;
  for(const u of [-55,55])for(const v of [-55,55]){
   if(L.length>=N||R()<.14)continue;
   const x=bx+u*Math.cos(angle)-v*Math.sin(angle),z=bz+u*Math.sin(angle)+v*Math.cos(angle);
   L.push({x,z,y:hillH(x,z),w:60+R()*32,d:56+R()*32,h:52+R()*38+(R()<.05?65:0),ry:-angle});
  }
 }
 const m=sectors(new THREE.BoxGeometry(1,1,1),[wm,wm,rf,rf,wm,wm],L,(o,b)=>{o.position.set(b.x,b.y+b.h/2-10,b.z);o.scale.set(b.w,b.h+20,b.d);o.rotation.y=b.ry}),c=new THREE.Color();L.forEach((_,i)=>m.setColorAt(i,c.set(['#fbf5ea','#ece1cd','#f4ecdd','#dccfb8','#e9ddca'][i%5])));
 sectors(new THREE.BoxGeometry(14,11,14),lam('#e8e8e6'),L.filter(()=>R()<.7),(o,b)=>{o.position.set(b.x+(R()-.5)*b.w*.5,b.y+b.h+5,b.z+(R()-.5)*b.d*.5)});
 /* أبراج السادس والعبدلي بالأفق */
 const gt=tex(64,256,(g,w,h)=>{g.fillStyle='#5f8db0';g.fillRect(0,0,w,h);for(let j=0;j<64;j++){g.fillStyle=`rgba(${j%2?'20,50,80':'200,225,240'},.28)`;g.fillRect(0,j*4,w,2)}for(let i=0;i<9;i++){g.fillStyle='rgba(20,40,60,.35)';g.fillRect(i*8,0,1,h)}}),tm=lam('#fff',{map:gt});for(const[x,z,h,w]of[[-1500,-3000,560,90],[-1330,-3060,600,90],[1750,-2900,520,105],[2900,-1300,430,95]])add(new THREE.BoxGeometry(w,h,w),tm,x,hillH(x,z)+h/2,z)}
/* كل الستاد والمدينة بمجموعة وحدة مكبّرة لمقياس الملعب الحقيقي، وثابتة فما بتنحسب كل فريم */
const world=new THREE.Group();for(const o of scene.children.slice(kids0))world.add(o);world.scale.setScalar(WS);scene.add(world);world.updateMatrixWorld(true);world.traverse(o=>{o.matrixAutoUpdate=false;o.matrixWorldAutoUpdate=false});
