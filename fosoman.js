// The cellar boss: Fosóman. Before every wave he eats a peach and drinks a glass of milk,
// then turns his back on the hero and floods the floor. From half health he fills a bedsheet instead,
// spins it into a rotor, sprays the floor from the air and fires a rocket at the hero.
(()=>{
const u=progress,ease=smooth;
const oval=(x,y,rx,ry,turn,c,stroke,w=1)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,turn,0,7);if(c){ctx.fillStyle=c;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke();}};

const lift=190,flightTime=3.4;
foes.fosoman={name:'FOSÓMAN',boss:true,hp:520,scale:1.12,body:[46,150],sight:760,waits:true,steady:true,still:true,tune:'chase',fallTime:1.5,
  tick(e,dt){
    const dx=hero.x-e.x,dist=Math.abs(dx);e.dt=dt;
    if(!e.started){e.started=true;e.n=0;faceHero(e);snack(e,1.55);return;}
    if(!e.big&&e.hp<=e.max*.5&&['idle','rest','relief'].includes(e.ai)){e.big=true;faceHero(e);sheet(e);return;}
    if(e.big)chopper(e,dt);
    if(chopping(e))return;
    if(e.ai==='snack'){
      if(!e.drank&&u(e)>.5){e.drank=true;audio.fx('gulp');}
      if(e.timer<=0){e.dir=-(Math.sign(dx)||1);setAi(e,'aim',e.big?.6:.85,'rumble');}
    }else if(e.ai==='aim'){
      if(e.timer<=0){e.left=e.big?2:1;blast(e);}
    }else if(e.ai==='blast'){
      if(Math.random()<dt*40)burst(e.x-e.dir*40,e.y-70,'#6b4319',2,160);
      if(e.timer<=0){if(--e.left>0)blast(e);else{setAi(e,'relief',e.big?1.1:1.4);}}
    }else if(e.ai==='relief'){
      if(e.timer<=0)setAi(e,'idle',0);
    }else if(e.ai==='idle'){
      faceHero(e);
      e.hunt=(e.hunt||0)+dt;
      // Two bumps, then the next snack. Somebody who keeps away gets the snack at once.
      if(e.n>=2||e.hunt>1.8&&dist>260){e.n=0;e.hunt=0;if(e.big)sheet(e);else snack(e,1.35);return;}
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
  head:e=>[e.dir*4,-194],
  draw:fosoman,drawFall:(e,f)=>topple(e,f,fosoman)
};
// Phase two, one round: sheet, dump, spin up, spray from the air, lock on, rocket, land.
const flights=['spin','heli','lock','fire','land'];
function sheet(e){e.lift=0;setAi(e,'sheet',1.2,'rustle');}
function chopper(e,dt){
  if(flights.includes(e.ai)&&time-(e.chopped||0)>.42){e.chopped=time;audio.fx('chop');}
}
function chopping(e){
  const k=u(e);
  if(e.ai==='sheet'){if(e.timer<=0){setAi(e,'dump',1.2,'splat');}}
  else if(e.ai==='dump'){if(e.timer<=0){say(e,'Kulakopter!',1.75);setAi(e,'spin',1.1);}}
  else if(e.ai==='spin'){e.lift=lift*ease(k);if(e.timer<=0)setAi(e,'heli',flightTime);}
  else if(e.ai==='heli'){
    faceHero(e);
    // Hovers a little to the side, so the rocket comes at an angle.
    const spot=clamp(hero.x+(Math.sign(e.x-hero.x)||1)*170,gates[stage-1]+80,gates[stage]-80),dx=spot-e.x;
    if(Math.abs(dx)>20)e.x+=Math.sign(dx)*Math.min(160*e.dt,Math.abs(dx));
    if(e.timer<=0){e.mark=hero.x;setAi(e,'lock',1.3);crosshair(e);}
  }else if(e.ai==='lock'){
    faceHero(e);
    if(e.timer>.45)e.mark=mix(e.mark,hero.x,1-Math.exp(-9*e.dt));
    if(e.timer<=0){rocket(e);setAi(e,'fire',.6);}
  }else if(e.ai==='fire'){if(e.timer<=0)setAi(e,'land',.9);}
  else if(e.ai==='land'){e.lift=lift*(1-ease(k));if(e.timer<=0){e.lift=0;setAi(e,'rest',1.5);}}
  else return false;
  if(['spin','heli','lock'].includes(e.ai))fling(e,e.ai==='spin'?k:1);
  if(e.lift>20)e.walk+=e.dt*9;
  e.y=ground-(e.lift||0);
  return true;
}
// Lumps thrown off the spinning sheet, to both sides.
function fling(e,share){
  if((e.flung=(e.flung||0)+e.dt*8*share)<1)return;
  e.flung--;
  const side=(e.side=-(e.side||1)),hub=e.y-222;
  shots.push({x:e.x+side*rand(40,110),y:hub,vx:side*rand(90,380),vy:rand(-260,-40),age:0,life:3,lump:true,
    tick(s,dt){
      if(s.down)return;
      s.vy+=900*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;
      if(!s.hit&&Math.abs(hero.x-s.x)<26&&Math.abs(hero.y-50-s.y)<50){s.hit=true;s.life=0;damageHero(s,9);burst(s.x,s.y,'#6b4319',10,140);return;}
      if(s.y>=ground-4){s.y=ground-4;s.down=true;s.life=Math.min(s.life,.9);burst(s.x,ground-4,'#6b4319',6,110);}
    },
    draw:drawLump});
}
function crosshair(e){shots.push({age:0,life:9,boss:e,mark:true,born:time,tick(s){if(s.boss.ai!=='lock'&&s.boss.ai!=='fire'||s.boss.hp<=0)s.life=0;},draw:drawMark});}
// Leaves from the hip, lands where the mark stood when it locked.
function rocket(e){
  const x0=e.x+e.dir*36,y0=e.y-70,travel=.55;
  audio.fx('launch');
  shots.push({x:x0,y:y0,x0,y0,to:e.mark,age:0,life:travel+.5,travel,rocket:true,
    tick(s){
      const k=Math.min(1,s.age/s.travel);
      s.x=mix(s.x0,s.to,k);s.y=mix(s.y0,ground-6,k*k);
      if(k<1){if(Math.random()<.6)burst(s.x,s.y,'#ffb04a',1,60);return;}
      if(s.boom)return;
      s.boom=true;shake=13;audio.fx('boom');
      for(const s2 of shots)if(s2.mark)s2.life=0;
      burst(s.to,ground-20,'#ff9a3a',26,300);burst(s.to,ground-20,'#6b4319',30,320);
      if(Math.abs(hero.x-s.to)<95&&ground-hero.y<90)damageHero(s,26);
    },
    draw:drawRocket});
}
function snack(e,length){e.drank=false;setAi(e,'snack',length,'chomp');}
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
function milk(x,y,tilt){at(x,y,1.48);ctx.rotate(tilt);shape('M-7 -14H7L8 12H-8Z','#f6f3ea',ink,2);box(-7,-4,15,8,'#4f86c6');shape('M-7 -14L0 -21L7 -14Z','#dfe5ea',ink,1.6);restore();}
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
  const fly=flights.includes(ai),lifted=e.lift||0;
  const bend=ai==='aim'||ai==='dump'?ease(k):ai==='blast'?1:ai==='relief'?1-ease(clamp(k*2,0,1)):0;
  at(0,lifted);groundShadow(Math.max(26,66-lifted*.2));restore();
  if(ai==='sheet'||ai==='dump')bedsheet(ai==='sheet'?ease(k):1,ai==='dump'?k:0);
  save();ctx.scale(1.08,1.08);
  for(const i of [-1,1]){
    const stride=run?i*sin(e.walk):0,dangle=fly?sin(time*7+i)*7:0;
    const foot=[i*(17+3*bend)+stride*23+dangle,-10-Math.max(0,stride)*15-(fly?9:0)];
    const knee=[i*15+stride*12+(fly?14:4),-30-(fly?8:0)];
    limb([[i*11,-53],knee,foot],19,i<0?suitDark:suit,15);
    limb([knee,foot],16,i<0?'#752332':cape,16);
    shoe(foot[0],foot[1]+10,cape);
  }
  at(0,-54-bob);
  // The cape flutters behind, and hangs aside while he bends over.
  const flap=sin(time*5)*6+(run?10:0);
  shape('M-12 -70Q-42 -40 '+(-46-flap)+' 10L'+(-22-flap*.5)+' 4Q-30 -36 -4 -66Z',vertical(-70,80,cape,'#7c1a20'),ink,2.4);
  ctx.rotate(.82*bend+(ai==='swing'?.2:ai==='wind'?-.12*k:0));
  at(-7*bend,0,1+.12*bend,1);
  shape('M-25 -14Q-33 10 -14 15L1 11L17 16Q30 12 26 -13Z',trunks,ink,2.4);
  if(bend>.1)oval(-22,-1,7+9*bend,13,-.25,trunks,ink,2);
  restore();
  const puff=ai==='snack'?ease(k):ai==='aim'?1:ai==='blast'?1-k:0;
  at(0,-12,1+.12*puff,1);
  shape('M-24 2Q-22 -13 -28 -39Q-31 -57 -11 -60Q9 -66 24 -55Q30 -49 27 -35Q40 -17 25 3Q0 10 -24 2Z',vertical(-60,68,'#ffe580',suit,suitDark),ink,2.6);
  shape('M-22 -50Q0 -38 23 -52L16 -60H-13Z',cape,ink,2);
  shape('M-11 -39L4 -44L19 -39L16 -25L4 -17L-8 -25Z',mask,ink,2);
  at(4,-30,e.dir,1);label('F',0,0,18,'#fff5b4',0,'"Arial Black",Arial');restore();
  restore();
  shape('M-25 -16Q3 -9 27 -16L25 -7Q0 0 -26 -7Z','#392437',ink,2);
  box(-4,-13,13,10,'#ffc844');box(0,-10,5,4,trunks);
  if(bend>.5)for(let i=0;i<3;i++){const f=(time*1.4+i/3)%1;ctx.globalAlpha=(1-f)*.8;shape('M'+(-40-f*20)+' '+(-6-f*50)+'q-6 -8 0 -16q6 -8 0 -16',null,'#8fb34a',2.4);}
  ctx.globalAlpha=1;
  // Arms and what is in the hands.
  const snackArm=ai==='snack',drinking=snackArm&&k>.5,eat=snackArm&&!drinking;
  const bite=ease(clamp((k-(drinking?.5:0))*3.3,0,1)),hx=57-bite*(eat?29:9),hy=-54-32*bite;
  const aiming=ai==='lock'||ai==='fire';
  const near=fly?aiming?[[18,-62],[36,-48],[50,-36]]:[[18,-64],[34,-46],[42,-28]]:bend>.3?[[18,-62],[30,-30],[34,-4]]:snackArm?[[20,-60],[40,-44-11*bite],[hx,hy]]:ai==='swing'?[[18,-64],[40,-60],[58,-58]]:ai==='wind'?[[18,-64],[4,-44],[-6,-30]]:[[18,-64],[30,-40],[28,-18]];
  const far=fly?[[-19,-60],[-36,-100],[-6,-138]]:[[-21,-60],[-35,-36],[-26,-17]];
  limb(far,14,suitDark);circle(...far[2],7,cape,ink,2);
  limb(near,15,suit);
  circle(...near[2],8,cape,ink,2);
  shape('M-6 -89L-8 -72Q2 -62 16 -72L17 -89Z',skinDark,ink,2);
  at(4+8*bend,-98+6*bend);ctx.rotate(bend*.4);
  face(e,{chew:eat?Math.abs(sin(time*14)):0,open:snackArm&&bite>.52||ai==='swing'||ai==='aim'||ai==='rest'&&k<.3,squeeze:ai==='blast'||ai==='relief'});
  restore();
  if(snackArm){
    if(eat)peach(hx,hy-5,1.65-.38*bite);
    else milk(hx,hy-5,-.15-1.42*bite);
    circle(hx+4,hy+5,6,cape,ink,1.8);
    if(drinking&&bite>.8)for(let j=0;j<3;j++)circle(15+j*4,-89+2*sin(j),2.6,'#fff9e9');
  }
  if(ai==='aim'&&k>.36){
    for(let i=0;i<3;i++){
      const drop=(k*3+i/3)%1;
      at(-19-drop*14,-107+drop*18,1-drop*.5);
      shape('M0 -6Q-8 5 0 5Q8 5 0 -6Z','#96dbff',ink,1.3);restore();
    }
  }
  if(aiming)launcher(...near[2],Math.atan2(lifted+40,Math.abs((e.mark??hero.x)-e.x)+1));
  if(fly)rotor(-6,-141,ai==='spin'?mix(30,128,ease(k)):ai==='land'?mix(128,60,ease(k)):128);
  restore();restore();
}
// The bedsheet spread behind him, and what lands on it.
function bedsheet(spread,pile){
  const l=-40-150*spread;
  shape('M-36 0L'+l+' 0L'+(l+8)+' -12L-44 -12Z','#f3f0e6',ink,2);
  for(let x=-56;x>l+10;x-=22)line(x,-1,x+6,-11,'#8fb3d9',2.4);
  if(pile>.05){const r=4+14*ease(Math.min(1,pile*1.3));for(const [x,y,s] of [[-86,-12,1],[-70,-14,.8],[-80,-26,.65]])circle(x,y-r*.2,r*s,'#6b4319',ink,1.6);
    for(let i=0;i<2;i++){const f=(time*1.3+i/2)%1;ctx.globalAlpha=(1-f)*.8;shape('M'+(-80+i*12)+' '+(-30-f*40)+'q-5 -7 0 -14q5 -7 0 -14',null,'#8fb34a',2.2);}ctx.globalAlpha=1;}
}
// The sheet spun around the raised fist, seen from the side.
function rotor(x,y,r){
  const a=time*24;
  oval(x,y,r,9,0,'#ffffff1c');
  for(const b of [0,pi]){
    const c=cos(a+b),tip=x+c*r,w=4+6*Math.abs(sin(a+b));
    shape('M'+x+' '+(y-5)+'L'+tip+' '+(y-w)+'L'+tip+' '+(y+w)+'L'+x+' '+(y+5)+'Z','#f3f0e6',ink,1.8);
    circle(x+c*r*.7,y,3+2*Math.abs(c),'#6b4319');
  }
  circle(x,y,6,'#e0dccd',ink,1.6);
}
// A bazooka held one-handed, pointing down at the hero.
function launcher(x,y,a){
  at(x,y);ctx.rotate(a);
  box(-18,-8,66,16,'#4c5a38');shape('M-18 -8H48V8H-18Z',null,ink,2);box(44,-10,8,20,'#2c3324');box(-6,8,6,10,ink);
  restore();
}
function drawLump(s){at(s.x,s.y);circle(0,0,7,'#6b4319',ink,1.6);circle(-2,-2,2.4,'#9a6a34');restore();}
function drawMark(s){
  const e=s.boss,x=e.mark??hero.x,locked=e.ai==='fire'||e.timer<=.45,r=locked?40:52+8*sin(time*12);
  at(x,ground-4);ctx.globalAlpha=.85;
  oval(0,0,r,r*.3,0,null,locked?'#ff2a2a':'#ff9a3a',3);
  for(const i of [-1,1]){line(i*(r+12),0,i*(r-14),0,'#ff2a2a',3);}
  line(0,-r*.3-10,0,r*.3+10,'#ff2a2a',3);
  restore();
  if(locked)label('LOCKED',x,ground-30,15,'#ff5a4a',2,'Arial');
}
function drawRocket(s){
  if(s.boom){
    const f=clamp((s.age-s.travel)/.5,0,1);ctx.globalAlpha=1-f;glow(s.to,ground-40,60+120*f,'#ff9a3aaa');circle(s.to,ground-30,30+60*f,null,'#ffd27a',6*(1-f));ctx.globalAlpha=1;return;
  }
  const k=Math.min(1,s.age/s.travel),a=Math.atan2(2*k*(ground-6-s.y0),s.to-s.x0||1);
  at(s.x,s.y);ctx.rotate(a);
  glow(-26,0,22,'#ffb04a99');
  shape('M-24 -7Q-34 0 -24 7Z','#ffcf5a');
  shape('M-22 -6L-30 -14L-14 -6Z','#3c4a2c',ink,1.4);shape('M-22 6L-30 14L-14 6Z','#3c4a2c',ink,1.4);
  shape('M-22 -7Q4 -14 14 -6Q24 0 14 6Q4 14 -22 7Z',vertical(-14,28,'#9a6a34','#6b4319','#3e250c'),ink,2);
  for(const x of [-12,-2,8])shape('M'+x+' -8Q'+(x+5)+' 0 '+x+' 8',null,'#3e250c',1.6);
  restore();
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
    chomp(t){for(let i=0;i<2;i++){noise(1400,'bandpass',.4,.07,.003,t+.36+i*.13);note(180,.12,.06,.003,t+.36+i*.13,'triangle',120);}},
    gulp(t){for(let i=0;i<2;i++){note(260-i*20,.2,.14,.01,t+.32+i*.16,'sine',120);noise(500,'lowpass',.3,.08,.01,t+.32+i*.16);}},
    rumble(t){for(let i=0;i<6;i++)note(70+i*6,.22,.16,.02,t+i*.12,'sawtooth',55+i*4);noise(160,'lowpass',.5,.7,.05,t);},
    splat(t){noise(260,'lowpass',1.3,.6,.004,t);note(85,.7,.5,.003,t,'sine',30);noise(900,'bandpass',.4,.4,.01,t+.05);bell(180,.03,t+.1);},
    rustle(t){for(let i=0;i<4;i++)noise(3200,'bandpass',.25,.18,.03,t+i*.2);},
    chop(t){for(let i=0;i<5;i++){noise(140,'lowpass',.55,.07,.004,t+i*.084);note(62,.22,.07,.002,t+i*.084,'sine',42);}},

    launch(t){noise(1600,'bandpass',.7,.5,.01,t);note(240,.25,.5,.01,t,'sawtooth',70);},
    boom(t){noise(180,'lowpass',1.6,1.1,.004,t);note(60,.9,.9,.003,t,'sine',24);noise(1400,'bandpass',.5,.5,.01,t+.03);}
  };
  // Syncopated bass and short brass replies.
  const play=(n,t)=>{
    const s=n%16,b=n>>4,r=[73.42,73.42,87.31,65.41,73.42,98,87.31,55][b];
    if([0,6,10].includes(s))note(130,.54,.24,.003,t,'sine',39);
    if(s===4||s===12){noise(1450,'bandpass',.28,.14,.003,t);note(170,.15,.13,.001,t,'triangle',84);}
    if(s%2===0)noise(6500,'highpass',.046,s===14?.13:.045,.003,t);
    const bass={0:1,3:2,6:1,9:1.5,10:1.78,14:1.5}[s];
    if(bass)note(r*bass,.35,s===0?.37:.2,.007,t,'triangle',r*bass*.98);
    const riff=(b%2?{2:4,5:4.76,8:4.49,11:3,14:2}:{7:3,10:4,13:4.76})[s];
    if(riff){
      note(r*riff,.14,.26,.02,t,'triangle',r*riff*(s===14?.77:.99));
      note(r*riff*1.5,.047,.16,.018,t,'triangle');
    }
  };
  return {fx,tunes:{chase:{step:60/112/4,steps:128,play}}};
});
})();
