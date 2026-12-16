// All sounds, including the score, are synthesized locally.
const audio = (() => {
  let ac, master, score, echo, white, next, beat = 0, muted = false,quiet=false,scoring=false;
  function gain(dest, level) {
    const n = ac.createGain();
    n.gain.value = level;
    n.connect(dest);
    return n;
  }
  function noise(freq, type, vol, duration, attack=.005, start=ac.currentTime) {
    const source = ac.createBufferSource(), filter = ac.createBiquadFilter();
    filter.type=type;
    filter.frequency.value=freq;
    filter.Q.value=.55;
    source.buffer=white;
    source.loop=true;
    const out = gain(scoring?score:master, vol);
    source.connect(filter).connect(out);
    source.start(start,Math.random()*5);
    if(duration) {
      envelope(out.gain,start,vol,attack,duration);
      source.stop(start+duration+.01);
    }
  }
  function envelope(g,t,v,a,d) {
    g.setValueAtTime(0,t);
    g.linearRampToValueAtTime(v,t+a);
    g.exponentialRampToValueAtTime(.00001,t+d);
  }
  function note(f,v,d,a=0.005,t=ac.currentTime,type='sine',end=f) {
    const wave=ac.createOscillator(), amp=gain(scoring?score:master,0);
    wave.type=type;
    wave.frequency.setValueAtTime(f,t);
    wave.frequency.exponentialRampToValueAtTime(end,t+d);
    envelope(amp.gain,t,v,a,d);
    wave.connect(amp);
    if(!scoring)amp.connect(echo);
    wave.start(t);
    wave.stop(t+d+.03);
  }
  function bell(f,v,t=ac.currentTime) {
    [1,2.01,2.71,4.14,5.48].forEach((m,i)=>note(f*m,v/(1+i*2),7-i,.016,t,'sine',f*m*.996));
  }
  function start({rain=true}={}) {
    if(ac) {ac.resume();return;}
    if(!window.AudioContext) return;
    ac = new AudioContext();
    const limiter = ac.createDynamicsCompressor();
    limiter.connect(ac.destination);
    master = gain(limiter,0);
    master.gain.linearRampToValueAtTime(muted?0:.65, ac.currentTime+1.6);
    white=ac.createBuffer(1,ac.sampleRate*8,ac.sampleRate);
    const data=white.getChannelData(0);
    for(let i=0;i<data.length;i++) data[i]=Math.random()*2-1;
    const hall=ac.createConvolver(), impulse=ac.createBuffer(2,ac.sampleRate*3,ac.sampleRate);
    for(let k=0;k<2;k++){
      const channel=impulse.getChannelData(k);
      for(let j=0;j<channel.length;j++) channel[j]=(Math.random()*2-1)*Math.pow(1-j/channel.length,3);
    }
    hall.buffer=impulse;
    hall.connect(master);
    echo=gain(hall,.58);
    score=gain(master,1);
    score.connect(echo);
    if(rain){
      noise(600,'lowpass',.16);
      noise(2600,'bandpass',.026);
      noise(5900,'highpass',.008);
    }
    next=ac.currentTime+.05;
  }
  const roots = [36.71,36.71,29.135,32.70,36.71,38.89,29.135,27.50];
  const melody=[293.66,0,440,0,466.16,440,0,220,261.63,0,233.08,0,196,0,0,0,
      146.83,0,293.66,349.23,311.13,0,233.08,0,220,0,174.61,146.83,164.81,0,138.59,0];
  function update(boss,hush) {
    if(!ac) return;
    const now=ac.currentTime;
    if(quiet!==hush){
      quiet=hush;
      score.gain.setTargetAtTime(hush?.02:1,now,hush?.06:.32);
    }
    if(next<now-.2) next=now;
    scoring=true;
    while(next<now+.16) {
      const t=next, n=beat%32;
      if(n%4===0){
        const root=roots[n/4];
        note(root,.18,9,1.25,t,'triangle');
        [2,3,4.006,5.99].forEach((h,i)=>{
          note(root*h,.061/(1+i*.36),8,2,t,'sine',root*h*1.006);
          note(root*h+.42,.043/(1+i),7,1.2,t,'sine',root*h*.993);
        });
      }
      if(melody[n]) bell(melody[n],.057,t);
      if(boss) {
        note(98,.22,.52,.008,t,'sine',31);
        noise(180,'lowpass',.24,.49,.01,t);
        if(n%2) note(82,.14,.4,.01,t+.39,'sine',32);
      }
      beat++;
      next+=boss?.81:1.36;
    }
    scoring=false;
  }
  // Pitch, breath and moving vocal resonances for the two character voices.
  function voice(shout,t){
    const length=shout?.51+Math.random()*.09:1.24;
    const start=t+(shout?.052:.118);
    const wave=ac.createOscillator(),level=gain(master,0);
    wave.type='sawtooth';
    const base=shout?236+Math.random()*38:101+Math.random()*13;
    for(let i=0;i<=36;i++){
      const u=i/36,at=start+u*length;
      const bend=shout?1+.51*Math.sin(Math.PI*u**.56)-.32*u:1+.07*Math.sin(u*5)-.24*u;
      const tremor=(shout?.047:.018)*Math.sin(23*u)+.022*(Math.random()-.5);
      wave.frequency.linearRampToValueAtTime(base*(bend+tremor),at);
      const env=Math.min(1,u*10)*Math.pow(1-u,shout?.68:1.38);
      level.gain.linearRampToValueAtTime(env*(shout?.29:.115)*(1+.12*Math.sin(32*u)),at);
    }
    level.connect(echo);
    const formants=shout?[[605,305,1],[1760,2420,.64],[2920,3200,.34]]:[[363,286,.95],[824,664,.67],[2200,1800,.13]];
    for(const [a,b,volume] of formants){
      const filter=ac.createBiquadFilter();
      filter.type='bandpass';filter.Q.value=shout?4:3;
      filter.frequency.setValueAtTime(a,start);
      filter.frequency.setValueAtTime(a,start+length*(shout?.52:.16));
      filter.frequency.linearRampToValueAtTime(b,start+length);
      const out=gain(level,volume);
      wave.connect(filter).connect(out);
      const breath=ac.createBufferSource();
      breath.buffer=white;breath.connect(gain(filter,shout?.39:2.6));
      breath.start(start,Math.random()*4);breath.stop(start+length);
    }
    wave.start(start);wave.stop(start+length);
    noise(shout?1550:4200,'bandpass',shout?.15:.19,shout?.19:.51,.044,t);
    if(!shout)noise(970,'bandpass',.23,1.44,.19,t);
  }
  function fx(id) {
    if(!ac) return;
    const t=ac.currentTime;
    switch(id) {
      case 'thunder':noise(87,'lowpass',1.25,4,.28);noise(200,'lowpass',.32,2,.19,t+.24);break;
      case 'land':noise(265,'lowpass',.55,.28);noise(2300,'bandpass',.09,.21);break;
      case 'cut':noise(1450,'bandpass',.22,.34,.06);note(470,.06,.22,.04,t,'triangle',72);break;
      case 'dash':noise(740,'lowpass',.4,.4,.09);break;
      case 'bubbles':
        noise(445,'lowpass',.12,.99,.32);
        for(let i=0;i<17;i++){
          const at=t+.053*i+Math.random()*.024,root=131+Math.random()*185;
          note(root,.074+Math.random()*.08,.093,.012,at,'sine',root*2.35);
          noise(670,'bandpass',.107,.08,.008,at);
        }
        break;
      case 'smoke':voice(false,t);break;
      case 'granny':voice(true,t);noise(340,'lowpass',.47,.31,.009,t+.16);break;
      case 'slow':
        noise(630,'bandpass',.13,1.3,.19);
        note(478,.092,1.41,.03,t,'sine',52);
        note(149,.12,3,.32,t,'triangle',49);
        break;
      case 'rumble':
        noise(115,'lowpass',.68,.78,.26);
        for(let i=0;i<5;i++)note(63+i*12,.11,.21,.03,t+i*.127,'triangle',43);
        break;
      case 'toot':
      case 'fart':{
        const short=id==='toot',d=short?.28:.65;
        const reed=ac.createOscillator(),filter=ac.createBiquadFilter(),amp=gain(master,0);
        reed.type='sawtooth';
        filter.type='lowpass';filter.frequency.value=short?1120:740;filter.Q.value=2;
        reed.connect(filter).connect(amp);
        for(let i=0;i<=60;i++){
          const u=i/60,at=t+d*u,wobble=Math.sin(u*(short?31:65)+u*u*9);
          const pitch=short?163-55*u+70*u*u:105-64*u+17*Math.sin(u*11);
          reed.frequency.linearRampToValueAtTime(pitch*(1+.13*wobble),at);
          amp.gain.linearRampToValueAtTime((.26+.12*wobble)*Math.min(1,u*19,(1-u)*6),at);
        }
        reed.start(t);reed.stop(t+d+.01);
        noise(400,'lowpass',.52,d,.02,t);note(88,.23,d,.01,t,'sine',39);
        break;
      }
      case 'sprout':
        note(103,.13,.8,.08,t,'triangle',795);
        for(let i=0;i<5;i++)note(212+i*71,.091,.18,.01,t+i*.112,'sine',495+i*82);
        break;
      case 'gnaw':
        noise(1400,'bandpass',.29,.085);note(216,.15,.074,.004,t,'triangle',124);
        noise(823,'bandpass',.22,.06,.003,t+.076);break;
      case 'crack':
        noise(540,'lowpass',.42,.51);noise(1660,'bandpass',.2,.31);
        note(195,.1,.64,.04,t,'triangle',44);break;
      case 'splash':
        noise(1250,'bandpass',.34,.62,.016,t);noise(4700,'highpass',.075,.44,.03,t+.02);
        noise(380,'lowpass',.4,.5,.012,t);
        for(let i=0;i<15;i++){
          const at=t+.07+i*.062+Math.random()*.03,drop=420+Math.random()*760;
          note(drop,.05+Math.random()*.05,.085,.008,at,'sine',drop*(1.7+Math.random()*.6));
        }
        break;
      case 'flop':
        noise(1700,'bandpass',.2,.3,.02,t+.02);
        for(let i=0;i<4;i++){
          const drop=560+Math.random()*700;
          note(drop,.055,.075,.008,t+.06+i*.045,'sine',drop*1.9);
        }
        note(184,.28,.21,.003,t,'triangle',43);
        noise(520,'lowpass',.65,.18,.005,t);
        noise(2380,'bandpass',.13,.14,.012,t+.035);
        note(300,.061,.13,.01,t+.052,'sine',710);
        break;
      case 'scrape':
        for(let i=0;i<3;i++){
          noise(860-i*125,'bandpass',.15,.42,.15,t+i*.24);
          note(185,.046,.33,.13,t+i*.24,'triangle',64);
        }
        break;
      case 'parry':bell(676,.16);noise(2640,'bandpass',.24,.19);break;
      case 'evade':noise(1400,'bandpass',.19,.47,.12);bell(523,.06);break;
      case 'heavy':noise(405,'lowpass',.79,.42);note(192,.42,.42,.005,t,'sine',32);bell(468,.06);break;
      case 'rail':noise(180,'lowpass',.29,.17);note(74,.067,.25,.01,t,'triangle',43);break;
      case 'bow':noise(4400,'bandpass',.12,.19);note(245,.13,.19,.004,t,'triangle',106);break;
      case 'bite':noise(590,'lowpass',.8,.24);note(148,.26,.27,.005,t,'triangle',52);break;
      case 'rev':
        note(56,.17,2.52,.47,t,'triangle',132);
        note(42,.085,2.35,.24,t,'sawtooth',117);
        noise(235,'lowpass',.56,2.92,1.31);
        note(121,.17,1.56,.04,t+1.4,'triangle',53);
        break;
      case 'engine':
        noise(115,'lowpass',.51,2.1,.68);
        for(let i=0;i<20;i++){
          note(38+i*3,.057,.21,.025,t+i*.085,'sawtooth',47+i*3);
          note(55+i*2,.1,.25,.023,t+i*.085,'triangle',64+i*2);
        }
        break;
      case 'growl':
        noise(420,'bandpass',.39,1.3,.33);
        for(let i=0;i<13;i++){
          const f=62+Math.sin(i*.32)*36+Math.random()*7;
          note(f,.089,.2,.031,t+i*.051,'sawtooth',f*.65);
          note(f*2.08,.055,.16,.017,t+i*.051,'triangle',f*1.1);
        }
        break;
      case 'hit':noise(830,'lowpass',.6,.24);note(161,.35,.28,.002,t,'sine',41);bell(713,.042);break;
      case 'hurt':noise(245,'lowpass',.95,.49);note(127,.24,.63,.01,t,'triangle',32);break;
      case 'warn':note(144,.11,.67,.2,t,'triangle',242);break;
      case 'heal':bell(392,.09);bell(587.33,.054,t+.16);break;
      case 'dead':bell(73.42,.25);note(82,.18,6,.1,t,'triangle',37);break;
      case 'gate':bell(146.83,.13);bell(220,.11,t+.39);bell(349.23,.08,t+.93);break;
    }
  }
  function toggle() {
    muted=!muted;
    if(ac) master.gain.setTargetAtTime(muted?0:.65,ac.currentTime,.05);
  }
  return {start,update,fx,toggle,get muted(){return muted;}};
})();
