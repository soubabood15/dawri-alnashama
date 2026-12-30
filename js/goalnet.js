'use strict';
/* ============ شبك المرمى: قماش فيزيائي ============
   كل عقدة إلها موقع وسرعة، ومربوطة بجيرانها بخيوط بتنشد وما بتنضغط. الكرة بتدفش العقد اللي بتلمسها لبرا.
   بيشتغل بس لما الكرة تلمسه وبينام لما يهدى، فما إله كلفة باقي المباراة. n.side = لوح الجنب */
const NETR=5.2,NC=new V(14,BAR/2,0),nB=new V(),nE=new V();
function netInit(n){const g=n.m.geometry,w=n.nu+1,h=n.nv+1,N=w*h,B=n.base,P=g.attributes.position.array;g.computeVertexNormals();const M=g.attributes.normal.array.slice();g.deleteAttribute('normal');
 for(let i=0;i<N;i++){const k=i*3,d=M[k]*(B[k]-NC.x)+M[k+1]*(B[k+1]-NC.y)+M[k+2]*(B[k+2]-NC.z);if(d<0){M[k]*=-1;M[k+1]*=-1;M[k+2]*=-1}}
 const pin=new Uint8Array(N),L=[];for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=j*w+i;if(!j||j===h-1||!i||i===w-1||!n.side&&Math.abs(B[k*3]-NTOP)<1&&B[k*3+1]>BAR-3)pin[k]=1;for(const[a,b]of[[1,0],[0,1]])if(i+a<w&&j+b<h){const q=(j+b)*w+i+a;L.push(k,q,Math.hypot(B[k*3]-B[q*3],B[k*3+1]-B[q*3+1],B[k*3+2]-B[q*3+2])*1.05)}}
 Object.assign(n,{P,O:B.slice(),M,pin,L,N,on:0,acc:0})}
function netStep(n,h,bx,by,bz,hit){const{P,O,M,pin,L,N,base:B}=n;let e=0;
 for(let i=0;i<N;i++){if(pin[i])continue;const k=i*3;for(let a=0;a<3;a++){const x=P[k+a],v=(x-O[k+a])*.965+(B[k+a]-x)*.018-(a===1?.0025:0);O[k+a]=x;P[k+a]=x+v;e=Math.max(e,Math.abs(v))}
  if(hit){const dx=bx-P[k],dy=by-P[k+1],dz=bz-P[k+2],H=dx*M[k]+dy*M[k+1]+dz*M[k+2],r=dx*dx+dy*dy+dz*dz-H*H;if(r<NETR*NETR&&H<26){const u=H+Math.sqrt(NETR*NETR-r)-NETR+BALLV+.6;if(u>0){P[k]+=M[k]*u;P[k+1]+=M[k+1]*u;P[k+2]+=M[k+2]*u;e=1}}}}
 for(let it=0;it<4;it++)for(let c=0;c<L.length;c+=3){const a=L[c]*3,b=L[c+1]*3,dx=P[b]-P[a],dy=P[b+1]-P[a+1],dz=P[b+2]-P[a+2],d=Math.sqrt(dx*dx+dy*dy+dz*dz);if(d<=L[c+2])continue;const pa=pin[L[c]],pb=pin[L[c+1]];if(pa&&pb)continue;const f=(d-L[c+2])/d*(pa||pb?1:.5);if(!pa){P[a]+=dx*f;P[a+1]+=dy*f;P[a+2]+=dz*f}if(!pb){P[b]-=dx*f;P[b+1]-=dy*f;P[b+2]-=dz*f}}
 return e}
/* b = الكرة المرسومة (بتشمل الإعادة) */
function netsView(b,dt){for(const n of nets){const x=(b.x-HX)*n.s-HX,z=b.y-HY,y=b.z+BALLV,hit=x>-2&&x<62&&Math.abs(z)<GH+9&&y<BAR+9;if(hit&&(x>8||y>BAR-9||Math.abs(z)>GH-8)){n.on=90}if(n.on<=0||!(dt>0))continue;
  n.acc=Math.min(n.acc+dt,.05);let e=1;while(n.acc>=1/120){n.acc-=1/120;e=netStep(n,1/120,x,y,z,hit)}if(e<.012)n.on--;n.m.geometry.attributes.position.needsUpdate=true}}
nets.forEach(netInit);
