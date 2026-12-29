'use strict';
/* ============ أدوات ============ */
const $=s=>document.querySelector(s),R=Math.random,clamp=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot,lerp=(a,b,t)=>a+(b-a)*t;
const store={get(k,d){try{return JSON.parse(localStorage.getItem('nashama.'+k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem('nashama.'+k,JSON.stringify(v))}catch(e){}}};
const lum=h=>{const n=parseInt(h.slice(1),16);return(.3*(n>>16)+.59*(n>>8&255)+.11*(n&255))/255};
const cdist=(p,q)=>{const a=parseInt(p.slice(1),16),b=parseInt(q.slice(1),16);return hyp((a>>16)-(b>>16),(a>>8&255)-(b>>8&255),(a&255)-(b&255))};
const ink=h=>lum(h)>.55?'#10160f':'#ffffff';
/* اللغة: العربي أساسي، والإنجليزي للمبارزة كاملة */
let LANG=store.get('lang','ar')==='en'?'en':'ar';const L=(ar,en)=>LANG==='en'?en:ar;
function setLang(v){LANG=v==='en'?'en':'ar';store.set('lang',LANG);const d=document.documentElement;d.lang=LANG;d.dir=LANG==='en'?'ltr':'rtl'}
const cleanName=s=>[...String(s||'').replace(/[^\p{L}\p{N} _.-]/gu,'').replace(/\s+/g,' ').trim()].slice(0,12).join('');
