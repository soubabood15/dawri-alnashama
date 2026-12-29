'use strict';
/* ============ الشعر: طبقات رفيعة فوق الفروة، كل طبقة فيها مقطع من كل شعرة. القصّة = طول كل منطقة واتجاه التمشيط ============ */
/* [اسم، فوق، جنب، ورا، تمشيط x، تمشيط z، كيرلي، نوع خاص (1 موهوك)] */
const HAIRS=[['فيد قصير',.40,.09,.12,.05,.12,.25,0],['زيرو',.15,.11,.12,0,0,0,0],['كيرلي',.62,.36,.36,0,.05,.8,0],['كيرلي مع فيد',.68,.08,.12,0,.12,.8,0],['على جنب',.62,.16,.22,.75,.22,.1,0],['مسحوب لورا',.60,.26,.42,.05,-1,.05,0],['موهوك',.95,.07,.35,0,-.1,.2,1],['أفرو',1.0,.72,.62,0,0,1,0],['طويل شوي',.62,.42,.55,.4,.35,.25,0],['أصلع',0,0,0,0,0,0,0]],
 HAIRAI=[0,4,2,3,5,1,8,0],HSH=[14,4],HAIR0=`uniform vec4 uH1,uH2;uniform float uHm;
float hairLine(vec3 q){float x=abs(q.x),z=q.z,f=32.36+.24*smoothstep(.35,1.,x)-.1*smoothstep(1.,1.35,x),s=mix(30.75,f,smoothstep(1.42,1.95,z)),b=mix(29.75,30.75,smoothstep(-.35,.75,z));float l=z>1.1?s:b;/* فتحة الأذن */float e=smoothstep(.72,.5,length((q.yz-vec2(31.02,.72))*vec2(1.,1.25)))*smoothstep(1.2,1.34,x);return q.y-l-e*2.;}
float hairLen(vec3 q){float t=smoothstep(32.35,33.15,q.y+.18*smoothstep(.6,2.2,q.z)),b=smoothstep(.75,-.15,q.z);float L=mix(mix(uH1.y,uH1.z,b),uH1.x,t);if(uHm>.5)L=mix(uH1.y,L,smoothstep(.72,.3,abs(q.x)));return L*smoothstep(-.05,.55,hairLine(q));}
`;
/* الطبقات من مثلثات الراس نفسه */
function hairShells(P,ix,N){const line=(x,y,z)=>{const s=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)},f=32.2;return y-(z>1.1?30.75+(f-30.75)*s(1.42,1.95,z):29.6+s(-.35,.75,z))},ok=v=>line(P[v*3],P[v*3+1],P[v*3+2])>-.45,t=[];for(let i=0;i<ix.length;i+=3)if(ok(ix[i])&&ok(ix[i+1])&&ok(ix[i+2]))t.push(ix[i],ix[i+1],ix[i+2]);return{t,v:[...new Set(t)],N}}
const HAIRF=`float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
`;
