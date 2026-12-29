'use strict';
/* ============ الصوت ============ */
const S={ac:null,on:store.get('snd',true),
 init(){if(this.ac){if(this.ac.state!=='running')this.ac.resume();return}
  const A=window.AudioContext||window.webkitAudioContext;if(!A)return;const a=this.ac=new A();
  this.m=a.createGain();this.m.gain.value=this.on?.8:0;this.m.connect(a.destination);
  const b=this.nb=a.createBuffer(1,a.sampleRate*3,a.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=.96*l+.04*(R()*2-1);d[i]=l*5}
  const s=a.createBufferSource();s.buffer=b;s.loop=true;const f=a.createBiquadFilter();f.type='bandpass';f.frequency.value=700;f.Q.value=.5;
  this.cr=a.createGain();this.cr.gain.value=0;s.connect(f).connect(this.cr).connect(this.m);s.start();if(typeof WEATHER!=='undefined')this.rain(WEATHER==='rain')},
 crowd(v,t=.4){if(G&&G.demo)v=.03;if(this.ac)this.cr.gain.setTargetAtTime(v,this.ac.currentTime,t)},
 tone(f0,f1,dur,v,type='sine'){if(!this.ac||this.mute||G&&G.demo)return;const a=this.ac,t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(this.m);o.start();o.stop(t+dur)},
 /* ضربة ضجيج مفلترة: لمسة الجلد، السور، وموجة الجمهور */
 noise(f0,f1,q,at,dur,v,type='bandpass'){if(!this.ac||this.mute||G&&G.demo)return;const a=this.ac,t=a.currentTime,s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=this.nb;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f).connect(g).connect(this.m);s.start(t,R()*2);s.stop(t+dur)},
 wall(h){h=Math.min(1,h);this.tone(170,70,.16,.12+.3*h,'triangle');this.noise(900,220,.8,.004,.22,.25+.7*h)},roar(k=1){this.noise(420,900,.5,.35,1.2+2.4*k,1.3*k);this.noise(1100,1500,1.2,.5,1+2*k,.5*k)},
 boo(){this.noise(330,240,1.6,.3,2,.9);this.tone(1900,1500,1.1,.02,'triangle')},
 rain(on){if(!this.ac)return;if(!this.rn){const a=this.ac,s=a.createBufferSource(),f=a.createBiquadFilter();s.buffer=this.nb;s.loop=true;s.playbackRate.value=1.7;f.type='highpass';f.frequency.value=1500;this.rn=a.createGain();this.rn.gain.value=0;s.connect(f).connect(this.rn).connect(this.m);s.start()}this.rn.gain.setTargetAtTime(on?.5:0,this.ac.currentTime,.6)},
 kick(p){this.tone(150+60*p,48,.13,.35+.4*p);this.noise(2600,700,.7,.002,.05,.25+.5*p)},post(){this.tone(1250,900,.4,.25,'triangle')},
 whistle(n=1){if(!this.ac||this.mute||G&&G.demo)return;const a=this.ac;for(let i=0;i<n;i++){const t=a.currentTime+i*.32,d=i===n-1?.5:.2,o=a.createOscillator(),l=a.createOscillator(),lg=a.createGain(),g=a.createGain();o.type='square';o.frequency.value=2350;l.frequency.value=38;lg.gain.value=160;l.connect(lg).connect(o.frequency);g.gain.setValueAtTime(.05,t);g.gain.setValueAtTime(.05,t+d-.05);g.gain.linearRampToValueAtTime(0,t+d);o.connect(g).connect(this.m);o.start(t);l.start(t);o.stop(t+d);l.stop(t+d)}},
 toggle(){this.on=!this.on;store.set('snd',this.on);if(this.m)this.m.gain.value=this.on?.8:0;sndIcon()}};
const sndIcon=()=>$('#sndW').setAttribute('d',S.on?'M17 9q3 3 0 6':'M17 9l5 6M22 9l-5 6');
