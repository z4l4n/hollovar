// All sounds, including the score, are synthesized locally.
const audio = (() => {
  let ac, master, score, deck, echo, white, next, beat = 0, muted = false,level=1,scoring=false,mixing=false,groove=0;
  // Effects and looping tunes of the stages that live in their own files.
  const packs=[],extra={},tunes={};
  const kit={noise,note,bell,out:level=>gain(bus(),level),context:()=>ac,white:()=>white};
  function extend(pack){
    packs.push(pack);
    const {fx={},tunes:songs={}}=pack(kit);
    Object.assign(extra,fx);Object.assign(tunes,songs);
  }
  const bus=()=>mixing?deck:scoring?score:master;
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
    const out = gain(bus(), vol);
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
    const wave=ac.createOscillator(), amp=gain(bus(),0);
    wave.type=type;
    wave.frequency.setValueAtTime(f,t);
    wave.frequency.exponentialRampToValueAtTime(end,t+d);
    envelope(amp.gain,t,v,a,d);
    wave.connect(amp);
    if(!scoring&&!mixing)amp.connect(echo);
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
    deck=gain(master,1.15);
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
  // A dusty two-bar boom bap loop. Mode 2 plays the same loop slower and lower.
  const kicks=[0,7,10,16,19,26],snares=[4,12,20,28];
  const bass={0:73.42,3:73.42,6:87.31,10:65.41,16:73.42,19:73.42,22:110,26:98,29:87.31};
  const keys={0:[293.66,349.23,440],6:[293.66,349.23,440],16:[233.08,293.66,349.23],22:[261.63,329.63,392]};
  function loop(n,t,mode){
    const p=mode===2?.82:1;
    if(kicks.includes(n)){note(152*p,.62,.27,.002,t,'sine',41);noise(1500,'lowpass',.12,.03,.001,t);}
    if(snares.includes(n)){noise(1850*p,'bandpass',.62,.19,.002,t);noise(5200,'highpass',.12,.12,.002,t);note(212*p,.24,.12,.002,t,'triangle',138);}
    if(n%2===0)noise(8200,'highpass',n%4?.1:.065,n%16===14?.2:.045,.002,t);
    if(n===15||n===23)noise(1700*p,'bandpass',.13,.07,.002,t);
    if(bass[n])note(bass[n]*p,.34,.36/p,.012,t,'triangle',bass[n]*p*.99);
    if(keys[n])for(const f of keys[n]){note(f*p,.062,.62/p,.006,t,'triangle');note(f*2*p,.018,.4/p,.004,t);}
    if(n===30)note(340*p,.07,.09,.01,t,'sawtooth',1150*p);
    if(n===31)note(1150*p,.07,.1,.01,t,'sawtooth',290*p);
    if(Math.random()<.4)noise(4300,'bandpass',.05,.012,.001,t+Math.random()*.1);
  }
  function update(boss,hush,mode=0) {
    if(!ac) return;
    const now=ac.currentTime;
    const target=hush?0:mode?.05:1;
    if((level===0)!==(target===0))deck.gain.setTargetAtTime(hush?0:1.15,now,hush?.025:.16);
    if(level!==target){
      score.gain.setTargetAtTime(target,now,target<1?.06:.32);
      level=target;
    }
    if(groove!==mode){
      if(!mode||!groove)beat=0;
      groove=mode;next=now+.05;
    }
    if(mode){
      const tune=tunes[mode],step=tune?tune.step:60/(mode===2?72:92)/4;
      if(next<now-.2)next=now;
      mixing=true;
      while(next<now+.16){
        if(tune)tune.play(beat%tune.steps,next);
        else loop(beat%32,next+(beat%2?step*.16:0),mode);
        beat++;next+=step;
      }
      mixing=false;
      return;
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
  function impact(t,body,edge,tail,volume){
    const pitch=rand(.91,1.08);
    noise(edge*pitch,'bandpass',volume*.73,.047,.001,t);
    noise(body*2.7,'lowpass',volume,tail,.003,t);
    note(body*pitch,volume*.52,tail*.76,.002,t,'triangle',body*.29);
    noise(edge*.36*pitch,'bandpass',volume*.34,tail*.8,.012,t+.018);
  }
  function fx(id) {
    if(!ac) return;
    const t=ac.currentTime;
    if(extra[id]){extra[id](t);return;}
    switch(id) {
      case 'thunder':noise(87,'lowpass',1.25,4,.28);noise(200,'lowpass',.32,2,.19,t+.24);break;
      case 'land':noise(265,'lowpass',.55,.28);noise(2300,'bandpass',.09,.21);break;
      case 'cut':noise(2050,'bandpass',.19,.18,.032,t);noise(475,'lowpass',.48,.24,.055,t);break;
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
      case 'scratch':
        for(let i=0;i<5;i++)note(i%2?1250:310,.12,.1,.012,t+i*.11,'sawtooth',i%2?290:1180);
        noise(2400,'bandpass',.14,.55,.02,t);break;
      case 'spin':noise(640,'bandpass',.3,.62,.16);note(120,.09,.5,.1,t,'triangle',240);break;
      case 'shake':
        for(let i=0;i<6;i++){
          noise(4200,'bandpass',.34,.045,.002,t+i*.095);note(1720+i%2*260,.06,.04,.002,t+i*.095,'triangle');
        }
        break;
      case 'spray':noise(6200,'highpass',.3,.5,.015);noise(3300,'bandpass',.3,.48,.02);break;
      case 'toke':
        noise(2900,'bandpass',.2,.12,.004,t+.25);
        noise(5200,'bandpass',.12,.85,.3,t+.72);
        noise(900,'bandpass',.34,.85,.12,t+1.62);
        break;
      case 'high':note(196,.17,1.4,.04,t,'triangle',58);noise(420,'lowpass',.4,.9,.1);break;
      case 'crit':impact(t,128,2100,.4,.82);break;
      case 'bless':
        [261.63,329.63,392,523.25].forEach((f,i)=>note(f,.075,2.5,.35,t+i*.09,'triangle'));
        bell(523.25,.1,t+.58);bell(783.99,.07,t+.72);break;
      case 'yelp':voice(true,t);note(540,.08,.5,.02,t+.05,'sawtooth',980);noise(900,'lowpass',.3,.8,.05,t);break;
      case 'quench':noise(5200,'highpass',.32,1.2,.02);noise(2400,'bandpass',.24,1,.05);note(150,.1,.4,.01,t,'triangle',60);break;
      case 'glug':
        for(let i=0;i<7;i++)note(210-i*14,.12,.11,.008,t+.1+i*.1,'sine',95);
        noise(700,'lowpass',.25,.9,.05,t+.08);break;
      case 'holy':impact(t,242,3700,.19,.48);break;
      case 'sting':
        noise(5200,'highpass',.16,.95,.03);noise(3100,'bandpass',.2,.8,.02,t+.05);
        note(410,.12,.3,.02,t+.06,'triangle',760);note(690,.1,.34,.02,t+.36,'triangle',380);
        break;
      case 'ignite':
        noise(420,'lowpass',.75,1,.16);noise(1100,'bandpass',.3,.8,.1,t+.05);
        note(70,.2,.8,.12,t,'triangle',150);
        for(let i=0;i<12;i++)noise(1900+Math.random()*2200,'bandpass',.12+Math.random()*.1,.045,.003,t+.18+i*.06+Math.random()*.03);
        break;
      case 'flame':
        noise(560,'lowpass',.42,.72,.3);noise(1500,'bandpass',.13,.6,.26);
        note(92,.12,.62,.2,t,'triangle',190);break;
      case 'palm':
        noise(780,'bandpass',.48,.33,.05);noise(240,'lowpass',.6,.36,.04);
        note(210,.13,.3,.03,t,'triangle',62);break;
      case 'scrape':
        for(let i=0;i<3;i++){
          noise(860-i*125,'bandpass',.15,.42,.15,t+i*.24);
          note(185,.046,.33,.13,t+i*.24,'triangle',64);
        }
        break;
      case 'parry':impact(t,288,4300,.31,.74);break;
      case 'evade':noise(1400,'bandpass',.19,.47,.12);break;
      case 'heavy':impact(t,154,2850,.33,.74);break;
      case 'rail':noise(180,'lowpass',.29,.17);note(74,.067,.25,.01,t,'triangle',43);break;
      case 'jabWhoosh':noise(980,'bandpass',.15,.095,.02,t);break;
      case 'fistHit':impact(t,143,1150,.118,.5);break;
      case 'axeHit':impact(t,118,1630,.34,.76);break;
      case 'shieldHit':impact(t,265,4050,.22,.62);break;
      case 'lidHit':impact(t,338,4600,.18,.55);break;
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
      case 'hit':impact(t,172,3100,.21,.56);break;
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
  // Silence while the game is in the background.
  document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume();});
  return {start,update,fx,toggle,extend,packs,get extras(){return Object.keys(extra);},get songs(){return Object.keys(tunes);},get muted(){return muted;}};
})();
