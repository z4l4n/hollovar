// The cellar boss: Fosóman. Before every wave he eats a peach and drinks a glass of milk,
// then turns his back on the hero and floods the floor.
(()=>{
const u=progress,ease=smooth;
const lines={hello:'Fosóman vagyok! De előbb uzsi.',peach:'Barack!',milk:'Meg egy kis tej...',aim:'Vigyázz, jön!',big:'Dupla adag!',relief:'Ahh, ez jólesett.'};
foes.fosoman={name:'FOSÓMAN',boss:true,hp:520,scale:1.12,body:[46,150],sight:760,waits:true,steady:true,still:true,tune:'chase',fallTime:1.5,
  tick(e,dt){
    const dx=hero.x-e.x,dist=Math.abs(dx);
    if(!e.started){e.started=true;e.n=0;faceHero(e);say(e,lines.hello,2);snack(e,2.4);return;}
    if(!e.big&&e.hp<=e.max*.5&&['idle','rest','relief'].includes(e.ai)){e.big=true;faceHero(e);say(e,lines.big,1.4);snack(e,1.5);return;}
    if(e.ai==='snack'){
      if(!e.drank&&u(e)>.5){e.drank=true;say(e,lines.milk,1.2);audio.fx('gulp');}
      if(e.timer<=0){e.dir=-(Math.sign(dx)||1);say(e,lines.aim,1);setAi(e,'aim',e.big?.6:.85,'rumble');}
    }else if(e.ai==='aim'){
      if(e.timer<=0){e.left=e.big?2:1;blast(e);}
    }else if(e.ai==='blast'){
      if(Math.random()<dt*40)burst(e.x-e.dir*40,e.y-70,'#6b4319',2,160);
      if(e.timer<=0){if(--e.left>0)blast(e);else{say(e,lines.relief,1.3);setAi(e,'relief',e.big?1.1:1.4);}}
    }else if(e.ai==='relief'){
      if(e.timer<=0)setAi(e,'idle',0);
    }else if(e.ai==='idle'){
      faceHero(e);
      e.hunt=(e.hunt||0)+dt;
      // Two bumps, then the next snack. Somebody who keeps away gets the snack at once.
      if(e.n>=2||e.hunt>1.8&&dist>260){e.n=0;e.hunt=0;snack(e,e.big?1.5:2);return;}
      if(dist>105){roam(e,e.dir*(e.big?170:140),dt);e.walk+=dt*8;return;}
      e.hunt=0;e.hit=false;e.n++;setAi(e,'wind',e.big?.42:.52,'warn');
    }else if(e.ai==='wind'){
      if(e.timer>.15)faceHero(e);
      if(e.timer<=0)setAi(e,'swing',.3,'cut');
    }else if(e.ai==='swing'){
      if(dist>50)roam(e,e.dir*260,dt);
      if(!e.hit&&inReach(e,125,100)){e.hit=true;damageHero(e,20);}
      if(e.timer<=0)setAi(e,'rest',e.big?.6:.8);
    }else if(e.ai==='rest'&&e.timer<=0)setAi(e,'idle',0);
  },
  head:e=>[e.dir*4,-176],
  draw:fosoman,drawFall:(e,f)=>topple(e,f,fosoman)
};
function snack(e,length){e.drank=false;say(e,lines.peach,1.1);setAi(e,'snack',length,'chomp');}
// A brown wave rolls away from his back and leaves a wide puddle behind that still stings.
function blast(e){
  const dir=-e.dir,from=e.x+dir*40,travel=1.35;
  setAi(e,'blast',.55,'splat');shake=9;
  burst(from,e.y-60,'#6b4319',30,260);
  shots.push({x:from,y:ground,vx:dir*420,age:0,life:travel+2.4,travel,from,poop:true,
    tick(s,dt){
      if(s.age<s.travel){
        const to=s.x+s.vx*dt,l=gates[stage-1]+30,r=gates[stage]-30;
        if(to<l||to>r)s.travel=s.age;else s.x=to;
        if(!s.hit&&Math.abs(hero.x-s.x)<48&&ground-hero.y<54){s.hit=true;damageHero(s,22);}
      }
      const lo=Math.min(s.from,s.x),hi=Math.max(s.from,s.x);
      if(s.life>.4&&hero.grounded&&hero.x>lo&&hero.x<hi&&Math.abs(hero.x-s.x)>48)damageHero(s,6);
    },
    draw:drawPoop});
}

// --- Drawing ---
const skin='#f0c09a',skinDark='#c98f68',suit='#e3b84a',suitDark='#b88a2c',trunks='#6b3f1d',cape='#b3262e',mask='#5b2a86';
const peach=(x,y,s=1)=>{at(x,y,s);circle(0,0,9,'#ffa36a',ink,2);shape('M0 -8Q-4 0 0 8',null,'#e0703f',1.6);shape('M1 -9Q8 -16 12 -10Q6 -7 1 -9Z','#5d9a3a',ink,1.4);restore();};
function milk(x,y,tilt){at(x,y);ctx.rotate(tilt);shape('M-7 -14H7L8 12H-8Z','#f6f3ea',ink,2);box(-7,-4,15,8,'#4f86c6');shape('M-7 -14L0 -21L7 -14Z','#dfe5ea',ink,1.6);restore();}
function face(e,{chew,open,squeeze}){
  shape('M-20 -6Q-21 -30 2 -31Q24 -30 23 -7Q25 14 2 18Q-19 16 -20 -6Z',skin,ink,2.4);
  shape('M-21 -14Q2 -22 25 -14V-4Q2 -11 -21 -4Z',mask,ink,2);
  for(const x of [5,16]){if(squeeze){line(x-4,-9,x+4,-8,ink,2.4);continue;}circle(x,-9,3.4,'#fff',ink,1);circle(x+1,-8.5,1.6,ink);}
  shape('M-2 -31Q4 -40 10 -32',null,ink,2.2);
  shape('M14 -1Q19 2 16 5',null,skinDark,2);
  if(open)shape('M4 6Q13 3 20 6Q18 14 12 14Q5 14 4 6Z','#4b1010',ink,1.4);
  else shape('M4 8Q12 '+(11+chew*3)+' 20 7',null,ink,2.2);
  for(let i=0;i<7;i++)circle(-2+i*3.4,12+(i%2),.9,skinDark);
}
// A round superhero in yellow tights with the brown trunks over them, a red cape and an F on the chest.
function fosoman(e){
  const ai=e.ai,k=u(e),run=ai==='idle'&&Math.abs(e.vx)>20,bob=run?3*Math.abs(sin(e.walk)):1.4*sin(time*3);
  const bend=ai==='aim'?ease(k):ai==='blast'?1:ai==='relief'?1-ease(clamp(k*2,0,1)):0;
  at(0,0);groundShadow(66);restore();
  save();ctx.scale(1.08,1.08);
  legs(e,-54,18,suitDark,'#3a2614',run?24:0,15+6*bend);
  at(0,-54-bob);
  // The cape flutters behind, and hangs aside while he bends over.
  const flap=sin(time*5)*6+(run?10:0);
  shape('M-12 -70Q-42 -40 '+(-46-flap)+' 10L'+(-22-flap*.5)+' 4Q-30 -36 -4 -66Z',vertical(-70,80,cape,'#7c1a20'),ink,2.4);
  ctx.rotate(.82*bend+(ai==='swing'?.2:ai==='wind'?-.12*k:0));
  // The seat of the trunks, pushed out towards the hero while he aims.
  for(const y of [-4,6])circle(-22-6*bend,y,13+7*bend,trunks,ink,2.4);
  shape('M-30 -10Q-34 6 -26 16H24Q32 4 26 -10Z',trunks,ink,2.4);
  shape('M-28 -14Q-40 -48 -16 -72Q2 -80 20 -72Q42 -54 32 -12Q2 -2 -28 -14Z',vertical(-80,72,'#f2cd63',suit,suitDark),ink,2.6);
  circle(6,-44,13,'#f7e3a0',ink,2);at(6,-38,e.dir,1);label('F',0,0,17,trunks,0,'"Arial Black",Arial');restore();
  if(bend>.5)for(let i=0;i<3;i++){const f=(time*1.4+i/3)%1;ctx.globalAlpha=(1-f)*.8;shape('M'+(-40-f*20)+' '+(-6-f*50)+'q-6 -8 0 -16q6 -8 0 -16',null,'#8fb34a',2.4);}
  ctx.globalAlpha=1;
  // Arms and what is in the hands.
  const snackArm=ai==='snack',drinking=snackArm&&k>.5,eat=snackArm&&!drinking;
  const near=bend>.3?[[18,-62],[30,-30],[34,-4]]:snackArm?[[18,-64],[34,-50],[26,-84]]:ai==='swing'?[[18,-64],[40,-60],[58,-58]]:ai==='wind'?[[18,-64],[4,-44],[-6,-30]]:[[18,-64],[30,-40],[28,-18]];
  limb([[-10,-64],[-18,-40],[-12,-20]],14,suitDark);
  limb(near,14,suit);
  circle(...near[2],7,skin,ink,2);
  if(eat)peach(near[2][0]+4,near[2][1]-4,1-.4*clamp((k-.2)*3,0,1));
  if(drinking)milk(near[2][0]+2,near[2][1]-6,-.9-.5*k);
  at(4+8*bend,-98+6*bend);ctx.rotate(bend*.4);
  face(e,{chew:eat?Math.abs(sin(time*14)):0,open:ai==='swing'||ai==='aim'||ai==='rest'&&k<.3,squeeze:ai==='blast'||ai==='relief'});
  restore();
  restore();restore();
}
// The rolling wave, and the puddle it leaves behind.
function drawPoop(s){
  const fade=clamp(s.life/.6,0,1),dir=Math.sign(s.vx),lo=Math.min(s.from,s.x),hi=Math.max(s.from,s.x);
  save();ctx.globalAlpha=fade;
  at(0,ground,1,1);
  shape('M'+lo+' 2Q'+lo+' -10 '+(lo+20)+' -10H'+(hi-20)+'Q'+hi+' -10 '+hi+' 2Z',vertical(-10,12,'#7a4b1e','#4e2f12'),ink,2);
  for(let x=lo+30;x<hi-20;x+=46)circle(x+10*sin(x),-6,4,'#9a6a34');
  for(let x=lo+40;x<hi-30;x+=90){const f=(time*1.2+x*.01)%1;ctx.globalAlpha=fade*(1-f)*.7;shape('M'+x+' '+(-14-f*46)+'q-6 -8 0 -16q6 -8 0 -16',null,'#8fb34a',2.2);}
  restore();
  if(s.age<s.travel){
    at(s.x,ground,dir,1);ctx.globalAlpha=fade;
    shape('M-50 2Q-30 -26 -4 -42Q16 -56 34 -38Q48 -24 46 2Z',vertical(-56,58,'#9a6a34','#6b4319','#3e250c'),ink,2.6);
    for(let i=0;i<5;i++)circle(-30+i*15,-20-14*Math.abs(sin(s.age*12+i)),5-i*.6,'#b07c42');
    restore();
  }
  restore();
}

audio.extend(({noise,note,bell})=>{
  const fx={
    chomp(t){for(let i=0;i<5;i++){noise(1400,'bandpass',.4,.07,.003,t+i*.2);note(180,.12,.06,.003,t+i*.2,'triangle',120);}},
    gulp(t){for(let i=0;i<4;i++){note(260-i*20,.2,.14,.01,t+i*.22,'sine',120);noise(500,'lowpass',.3,.08,.01,t+i*.22);}},
    rumble(t){for(let i=0;i<6;i++)note(70+i*6,.22,.16,.02,t+i*.12,'sawtooth',55+i*4);noise(160,'lowpass',.5,.7,.05,t);},
    splat(t){noise(260,'lowpass',1.3,.6,.004,t);note(85,.7,.5,.003,t,'sine',30);noise(900,'bandpass',.4,.4,.01,t+.05);bell(180,.03,t+.1);}
  };
  // A csárdás at full gallop: bass on the beat, strings off it, cimbalom and fiddle on top.
  const pitches={A4:440,B4:493.88,C5:523.25,D5:587.33,Ds5:622.25,E5:659.26,F5:698.46,G5:783.99,Gs5:830.61,A5:880,B5:987.77,C6:1046.5,D6:1174.66};
  const tune=('A4 C5 E5 A5 Gs5 A5 E5 . C5 E5 A5 C6 B5 A5 E5 . Gs5 F5 E5 Ds5 E5 . B4 . Gs5 F5 E5 Ds5 E5 . E5 . '+
    'A4 C5 E5 A5 Gs5 A5 C6 . D6 C6 B5 A5 F5 . A5 . Gs5 A5 B5 Gs5 F5 E5 Ds5 E5 A5 . E5 . A5 . . . '+
    'G5 . G5 E5 C6 . G5 . G5 A5 G5 E5 C5 . E5 . F5 . F5 D5 B5 . F5 . E5 F5 E5 D5 C5 . . . '+
    'D5 F5 A5 D6 C6 A5 F5 . C5 E5 A5 C6 B5 A5 E5 . Gs5 B5 A5 Gs5 F5 E5 Ds5 B4 A4 . E5 . A5 . A5 .').split(' ');
  const triad={a:[110,82.41,220,261.63,329.63],e:[82.41,123.47,207.65,246.94,293.66],d:[73.42,110,220,293.66,349.23],c:[65.41,98,196,261.63,329.63],g:[98,73.42,196,246.94,349.23]};
  const bars='aaeeadeaccgcdaea';
  const play=(n,t)=>{
    const c=triad[bars[n>>3]],f=pitches[tune[n]];
    if(n%4===0){note(c[n%8?1:0],.46,.24,.006,t,'triangle');noise(130,'lowpass',.3,.1,.003,t);}
    if(n%4===2){for(const x of c.slice(2)){note(x,.075,.1,.004,t,'sawtooth');note(x*2,.05,.1,.004,t,'triangle');}noise(5200,'highpass',.07,.05,.002,t);}
    if(n%2)noise(7600,'highpass',.028,.03,.002,t);
    if(!f)return;
    const long=tune[(n+1)%128]==='.'?.3:.13,loud=n%4===0?1.2:1;
    note(f,.17*loud,long,.003,t,'triangle');note(f*2.004,.05*loud,long*.7,.002,t);
    note(f/2,.05*loud,long*.9,.014,t,'sawtooth');
  };
  return {fx,tunes:{chase:{step:60/164/4,steps:128,play}}};
});
})();
