'use strict';
/* ============ الصوت ============ */
const S={ac:null,on:store.get('snd',true),
 init(){if(this.ac){if(this.ac.state!=='running')this.ac.resume();return}
  const A=window.AudioContext||window.webkitAudioContext;if(!A)return;const a=this.ac=new A();
  this.m=a.createGain();this.m.gain.value=this.on?.8:0;this.m.connect(a.destination);
  const b=this.nb=a.createBuffer(1,a.sampleRate*3,a.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=.96*l+.04*(R()*2-1);d[i]=l*5}
  const s=a.createBufferSource();s.buffer=b;s.loop=true;const f=a.createBiquadFilter();f.type='bandpass';f.frequency.value=700;f.Q.value=.5;
  this.cr=a.createGain();this.cr.gain.value=0;s.connect(f).connect(this.cr).connect(this.m);s.start()},
 crowd(v,t=.4){if(G&&G.demo)v=.03;if(this.ac)this.cr.gain.setTargetAtTime(v,this.ac.currentTime,t)},
 tone(f0,f1,dur,v,type='sine'){if(!this.ac||G&&G.demo)return;const a=this.ac,t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(this.m);o.start();o.stop(t+dur)},
 kick(p){this.tone(150+60*p,48,.13,.35+.4*p)},post(){this.tone(1250,900,.4,.25,'triangle')},
 whistle(n=1){if(!this.ac||G&&G.demo)return;const a=this.ac;for(let i=0;i<n;i++){const t=a.currentTime+i*.32,d=i===n-1?.5:.2,o=a.createOscillator(),l=a.createOscillator(),lg=a.createGain(),g=a.createGain();o.type='square';o.frequency.value=2350;l.frequency.value=38;lg.gain.value=160;l.connect(lg).connect(o.frequency);g.gain.setValueAtTime(.05,t);g.gain.setValueAtTime(.05,t+d-.05);g.gain.linearRampToValueAtTime(0,t+d);o.connect(g).connect(this.m);o.start(t);l.start(t);o.stop(t+d);l.stop(t+d)}},
 toggle(){this.on=!this.on;store.set('snd',this.on);if(this.m)this.m.gain.value=this.on?.8:0;sndIcon()}};
const sndIcon=()=>$('#sndW').setAttribute('d',S.on?'M17 9q3 3 0 6':'M17 9l5 6M22 9l-5 6');
