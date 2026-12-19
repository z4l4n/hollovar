// Common enemies that punish careless heroes: a spearman behind planks, and the staff of the school.
(()=>{
const u=progress;

// The spearman of the scaffolds. Hides behind his planks, stabs from far away and holds back the thrust
// until the hero has rolled. The third blow of a combo breaks his guard, and after an attack it is down.
const guarded=e=>e.ai==='idle'||e.ai==='step';
foes.dardas={hp:92,body:[28,124],sight:455,fallTime:.9,
  blocks(e,dir){
    if(dir===e.dir||!guarded(e))return false;
    if(!archer&&combo===3){setAi(e,'rest',1.5,'crack');burst(e.x+e.dir*26,e.y-66,'#b98a55',20,200);return false;}
    if(!archer)hero.stamina=Math.max(0,hero.stamina-8);
    burst(e.x+e.dir*30,e.y-70,'#e8c58a',9,130);audio.fx('block');
    return true;
  },
  tick(e,dt){
    const dx=hero.x-e.x,dist=Math.abs(dx);
    if(e.ai==='idle'){
      faceHero(e);
      if(e.timer>0&&dist>120)return;
      if(dist<118)start(e,'bash');
      else if(dist<250)start(e,['double','held','poke'][e.phase++%3]);
      else if(dist<430&&e.ran!==e.phase){e.ran=e.phase;start(e,'charge');}
      else{
        const from=e.x;surge(e,e.dir*105,dt);e.walk+=dt*6;
        // At a gap he cannot come closer, so he lowers the shield now and then.
        e.stuck=e.x===from?(e.stuck||0)+dt:0;
        if(e.stuck>1.6){e.stuck=0;setAi(e,'rest',1.15);}
      }
    }else if(e.ai==='wind'){
      if(e.move==='held'&&e.timer>.3)faceHero(e);
      if(e.timer<=0){e.hit=false;setAi(e,'swing',{charge:.8,held:.3,bash:.2}[e.move]||.24,e.move==='bash'?'block':'knife');}
    }else if(e.ai==='swing'){
      const speed={charge:470,held:400,bash:260}[e.move]||90,far=dx*e.dir;
      if(far>(e.move==='bash'?50:110))surge(e,e.dir*speed,dt);
      if(e.move==='charge')e.walk+=dt*18;
      // Only the point of the spear hurts, so there is room behind it.
      const near=e.move==='bash'?-15:44,reach=e.move==='bash'?92:e.move==='charge'?176:222;
      if(!e.hit&&far>near&&far<reach&&ground-hero.y<84){e.hit=true;damageHero(e,{held:26,charge:24,bash:11}[e.move]||17);}
      if(e.ai!=='swing'||e.timer>0)return;
      if(e.move==='double'&&!e.second){e.second=true;faceHero(e);setAi(e,'wind',.3);e.range=222;}
      else if(e.move==='bash')setAi(e,'step',.55);
      else setAi(e,'rest',e.move==='poke'?.85:1.15);
    }else if(e.ai==='rest'){if(e.timer<=0)setAi(e,'step',.45);}
    else if(e.ai==='step'){
      faceHero(e);if(dist<260)surge(e,-e.dir*190,dt);e.walk-=dt*9;
      if(e.timer<=0)setAi(e,'idle',rand(.15,.6));
    }
  },
  draw:dardas,drawFall:(e,f)=>topple(e,f,dardas)
};
function start(e,move){
  e.move=move;e.second=false;e.range={bash:92,charge:420,held:300}[move]||222;
  setAi(e,'wind',{bash:.36,held:1.25,charge:.72,double:.5}[move]||.55,'warn');
}

// The caretaker. A long jab with the mop, then a low sweep all around that has to be jumped.
foes.gondnok={hp:112,body:[30,134],sight:430,fallTime:.9,
  tick(e,dt){
    const dx=hero.x-e.x,dist=Math.abs(dx);
    if(e.ai==='idle'){
      faceHero(e);
      if(dist>190){surge(e,e.dir*120,dt);e.walk+=dt*7;}
      else mop(e,e.phase++%3===1||dist<80?'sweep':'jab');
    }else if(e.ai==='wind'){
      if(e.timer<=0){e.hit=false;setAi(e,'swing',e.move==='sweep'?.42:.24,e.move==='sweep'?'mop':'knife');}
    }else if(e.ai==='swing'){
      if(e.move==='jab'){
        if(dist>90)surge(e,e.dir*230,dt);
        if(!e.hit&&inReach(e,188,90)){e.hit=true;damageHero(e,17);}
      }else if(!e.hit&&dist<168&&ground-hero.y<42){e.hit=true;damageHero(e,20);}
      if(e.ai!=='swing'||e.timer>0)return;
      // The jab is only there to bring the hero close.
      if(e.move==='jab'&&dist<175&&e.phase%2===0)mop(e,'sweep',.5);
      else setAi(e,'rest',1.05);
    }else if(e.timer<=0)setAi(e,'idle',0);
  },
  draw:gondnok,drawFall:(e,f)=>topple(e,f,gondnok)
};
function mop(e,move,wait){e.move=move;e.range=move==='jab'?188:168;setAi(e,'wind',wait||(move==='jab'?.58:.72),'warn');}

// The crow. Leaps on the hero from far away, then slashes like mad. The last blow of the fury comes late,
// for those who have already rolled. Only after it, or after a leap into nothing, does it catch its breath.
const leapTime=.56,furyBlows=4;
foes.crow={hp:88,body:[38,94],sight:520,steady:true,fallTime:.7,
  blocks(e,dir){
    if(!archer||e.ai!=='idle'||e.guard===e.phase||dir===e.dir)return false;
    burst(e.x-dir*36,e.y-64,'#dbe7f0',12,200);audio.fx('parry');
    // Only once before each attack, so it can still be caught while it crouches.
    e.guard=e.phase;e.quick=true;crouch(e);
    return true;
  },
  tick(e,dt){
    const dx=hero.x-e.x,dist=Math.abs(dx),high=ground-hero.y>70;
    if(e.ai==='idle'){
      faceHero(e);
      if(high&&dist<430||dist>170&&dist<480&&e.leapt!==e.phase)crouch(e);
      else if(dist<128){
        if(e.phase++%3===1)setAi(e,'hop',.34,'dash');else fury(e);
      }else{surge(e,e.dir*265,dt);e.walk+=dt*9;}
    }else if(e.ai==='hop'){
      const k=u(e);surge(e,-e.dir*560,dt);e.y=ground-150*k*(1-k);
      if(e.timer<=0){e.y=ground;faceHero(e);crouch(e);}
    }else if(e.ai==='wind'){
      faceHero(e);
      if(e.timer>0)return;
      e.hit=false;
      if(e.move==='leap'){
        e.speed=clamp(hero.x+hero.vx*.2-e.x,-520,520)/leapTime;e.top=Math.max(150,ground-hero.y+60);setAi(e,'leap',leapTime,'dash');
      }else setAi(e,'swing',.15,e.left===1?'granny':'cut');
    }else if(e.ai==='leap'){
      const k=u(e);surge(e,e.speed,dt);e.y=ground-4*e.top*k*(1-k);
      if(k>.5&&!e.hit&&Math.abs(hero.x-e.x)<62&&Math.abs(hero.y-e.y)<70){e.hit=true;damageHero(e,22);}
      if(e.timer>0)return;
      e.y=ground;shake=Math.max(shake,5);audio.fx('heavy');burst(e.x,ground-6,'#8d93a3',14,150);
      if(dist<200&&!high)fury(e,.3);
      else if(archer&&stage&&!e.again){e.again=true;e.quick=true;crouch(e);}
      else{e.again=false;setAi(e,'rest',.7);}
    }else if(e.ai==='swing'){
      const last=e.left===1;
      if(dist>62)surge(e,e.dir*(last?620:380),dt);
      if(!e.hit&&inReach(e,112,88)){e.hit=true;damageHero(e,last?23:12);}
      if(e.ai!=='swing'||e.timer>0)return;
      if(--e.left)setAi(e,'wind',e.left===1?.5:.17);else{e.again=false;setAi(e,'rest',.85);}
    }else if(e.timer<=0)setAi(e,'idle',0);
  },
  draw(e,h){
    const ai=e.ai,k=u(e),air=ai==='leap'||ai==='hop',low=ai==='wind'&&e.move==='leap';
    at(0,ground-e.y);groundShadow(air?34:52);restore();
    if(ai==='leap')ctx.rotate(mix(-.35,.5,k));else if(ai==='hop')ctx.rotate(-.22);else if(ai==='rest')ctx.rotate(.1+.03*sin(time*11));
    if(low)at(0,0,1,1-.24*Math.min(1,k*2.4));
    if(air||low)for(const i of [0,1]){
      const lift=air?-50-34*sin(Math.min(1,k*1.4)*pi):-14-20*k;
      shape('M-16 -62Q-52 '+(lift-58-i*10)+' -108 '+(lift-40+i*18)+'L-88 '+(lift-22+i*16)+'L-94 '+(lift+2+i*12)+'L-68 '+(lift-2+i*14)+'L-62 '+(lift+20+i*8)+'L-38 '+(lift+10+i*10)+'L-14 -34Z',i?'#1e263b':'#0a101c','#475469',1.6);
    }
    crow(e,ai==='leap'?1-k:h,ai==='swing'?sin(k*pi):ai==='leap'&&k>.6?1:0);
    if(ai==='swing')arcSlash(e.left%2?-1.3:-.5,e.left%2?.5:1.1,e.left===1?112:92,e.left===1?'#ff8a5a88':'#dbe7f066');
    if(low)restore();
  },
  drawFall:(e,f)=>topple(e,f,foes.crow.draw)
};
// Every second crouch takes longer, so nobody can roll by heart. After a parried arrow it is always quick.
function crouch(e){
  e.leapt=e.phase;e.move='leap';e.range=0;e.crouches=(e.crouches||0)+1;
  setAi(e,'wind',e.quick?.36:e.crouches%2?.44:.8,'warn');e.quick=false;
}
function fury(e,wait=.48){e.move='fury';e.left=furyBlows;e.range=112;setAi(e,'wind',wait,'warn');}

// The boy with the slingshot. Keeps away, shoots, and every third time he shoots three.
foes.csuzlis={hp:54,body:[24,104],sight:560,fallTime:.8,
  tick(e,dt){
    const dx=hero.x-e.x,dist=Math.abs(dx);
    if(e.ai==='idle'){
      faceHero(e);e.y=ground;
      if(dist<185&&e.hopped!==e.phase){e.hopped=e.phase;setAi(e,'hop',.5,'dash');}
      else if(dist>500){surge(e,e.dir*170,dt);e.walk+=dt*11;}
      else{e.left=e.phase++%3===2?3:1;e.range=0;setAi(e,'wind',.72,'sling');}
    }else if(e.ai==='wind'){
      faceHero(e);
      if(e.timer>0)return;
      pellet(e);e.left--;setAi(e,e.left?'wind':'rest',e.left?.3:1.1,'pellet');
    }else if(e.ai==='hop'){
      const k=u(e);surge(e,-e.dir*440,dt);e.y=ground-230*k*(1-k);
      if(e.timer<=0){e.y=ground;setAi(e,'idle',0);}
    }else if(e.timer<=0)setAi(e,'idle',0);
  },
  draw:csuzlis,drawFall:(e,f)=>topple(e,f,csuzlis)
};
function pellet(e){
  const x=e.x+e.dir*30,y=e.y-78,far=Math.max(120,Math.abs(hero.x-x)),time=far/690;
  shots.push({x,y,vx:e.dir*690,vy:(hero.y-58-y)/time-210*time,life:1.2,age:0,pellet:true,
    tick(s,dt){
      s.vy+=420*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;
      if(s.y>ground-5){s.life=0;burst(s.x,ground-4,'#e9e6dc',5,90);}
      else if(Math.abs(hero.x-s.x)<22&&s.y>hero.y-112&&s.y<hero.y){damageHero(s,13);if(!hero.dash)s.life=0;}
    },
    draw(s){
      at(s.x,s.y);line(0,0,-Math.sign(s.vx)*34,-s.vy*.05,'#ffffff55',4);ctx.rotate(s.age*20);
      shape('M-7 -3L-2 -8L5 -6L8 1L3 7L-5 6Z','#f3f0e6',ink,1.8);line(-3,-3,4,2,'#9aa4b5',1.3);restore();
    }});
}

// A locker like any other, until somebody walks past it.
foes.szekreny={hp:96,body:[30,180],sight:92,still:true,steady:true,fallTime:.9,
  hidden:e=>!e.active,
  blocks:(e,dir)=>e.ai==='idle'&&(burst(e.x-dir*24,e.y-90,'#cfd6da',9,130),audio.fx('block'),true),
  tick(e,dt){
    const dist=Math.abs(hero.x-e.x);
    if(!e.started){e.started=true;bite(e,.5);}
    else if(e.ai==='idle'){if(dist<175)bite(e,.7);else if(e.timer<-1.4)spit(e);}
    else if(e.ai==='wind'){
      if(e.timer>.12)faceHero(e);
      if(e.timer<=0){e.hit=false;setAi(e,'swing',.3,'locker');}
    }else if(e.ai==='swing'){
      if(!e.hit&&inReach(e,142,150,40)){e.hit=true;damageHero(e,27);}
      if(e.ai==='swing'&&e.timer<=0)setAi(e,'rest',1.5);
    }else if(e.timer<=0)setAi(e,'idle',0);
  },
  draw:szekreny,drawFall:(e,f)=>topple(e,f,szekreny)
};
function bite(e,wait){faceHero(e);e.range=142;setAi(e,'wind',wait,'rattle');}
// Nobody may stand outside its reach for free.
function spit(e){faceHero(e);if(Math.abs(hero.x-e.x)<620)pellet(e);setAi(e,'rest',1.3,'pellet');}

// --- Drawing ---
function head(x,y,skin,{shout,hair}={}){
  at(x,y);
  shape('M-13 -4Q-13 -17 2 -17Q16 -16 16 -3L19 3L15 5Q14 14 5 14Q-9 14 -12 5Z',skin,ink,2.2);
  if(hair)hair();
  for(const a of [5,12]){circle(a,-3,2.7,'#fff');circle(a+.8,-2.8,1.5,ink);}
  line(0,-9,8,-6,ink,2.4);line(11,-6,17,-8,ink,2.4);
  if(shout)shape('M4 6Q10 4 15 6Q15 12 10 12Q5 12 4 6Z','#4b1010',ink,1.3);else line(6,8,14,8,'#6b3326',1.8);
  restore();
}
function dardas(e){
  const ai=e.ai,k=windup(e),s=ai==='swing'?sin(Math.min(1,u(e)*1.3)*pi*.75):0,run=Math.abs(e.vx)>20,bash=e.move==='bash';
  const up=guarded(e)||!e.active||bash&&(ai==='wind'||ai==='swing');
  groundShadow(50);
  legs(e,-50,12,'#4a4034','#2b2119',run?(e.move==='charge'&&ai==='swing'?24:14):0,15);
  at(0,-50);ctx.rotate(ai==='swing'?.28:ai==='wind'?-.1*k:ai==='rest'?.22:.1);
  // The spear: drawn back while he waits, then all the way out.
  const push=bash?0:ai==='swing'?62*s:ai==='wind'?-44*k:0,tilt=ai==='rest'?.32:up?-.34:-.05,hold=[-6+push*.8,-26];
  at(hold[0],hold[1]);ctx.rotate(tilt-.2);
  line(-78,0,118,0,ink,8);line(-78,0,118,0,'#8a6238',4.4);for(const x of [-30,40])line(x,-2,x+3,2,'#cdb080',3);
  shape('M112 -7L122 -9L156 0L122 9L112 7Z',vertical(-9,18,'#f2f6f7','#9aa7ae'),ink,2);
  shape('M108 5Q104 18 112 26M112 5Q114 16 121 21',null,'#8b2f2a',3);
  if(e.move==='held'&&ai==='wind'&&k>.9)glow(150,0,30,'#ffe9a0c0');
  restore();
  limb([[-9,-42],[hold[0]-22,-30],hold],9,'#6d5d47');
  shape('M-19 -52Q-27 -20 -22 8L-12 3L-5 12L4 4L13 11L21 5Q24 -24 15 -52Z',vertical(-52,62,'#6f6247','#4b4232'),ink,2.5);
  line(-20,-12,20,-15,'#2e261c',4);shape('M-12 -30l9 3l-3 9l-8 -3Z','#8d7c58',ink,1.2);
  head(4,-62,'#c79b78',{shout:ai==='swing'});
  shape('M-15 -50Q-25 -84 4 -86Q24 -82 22 -68Q10 -76 -2 -72Q-10 -64 -8 -50Z',vertical(-86,38,'#7b6c4c','#4f4534'),ink,2.4);
  circle(hold[0],hold[1],6.4,'#c79b78',ink,2);
  // A door of three planks for a shield.
  const sx=up?(bash&&ai==='swing'?34:24):-4,sy=up?-22:-4;
  limb([[11,-42],[sx+2,-28],[sx,sy]],9,'#7b6a50');
  at(sx,sy);ctx.rotate(up?.02:.5);
  for(let i=0;i<3;i++)shape('M'+(-8+i*9)+' '+(-42+i%2*5)+'h9v'+(78-i%2*8)+'h-9Z',['#8a633a','#9b7346','#7c5732'][i],ink,2);
  for(const y of [-26,16]){line(-9,y,20,y,ink,7);line(-9,y,20,y,'#59616a',4);circle(-5,y,1.6,'#c9d0d4');circle(15,y,1.6,'#c9d0d4');}
  restore();restore();
}
function gondnok(e){
  const ai=e.ai,k=windup(e),q=u(e),sweep=e.move==='sweep',run=Math.abs(e.vx)>20,blue='#3f5f86';
  groundShadow(54);
  legs(e,-56,14,'#33465f','#23262c',run?15:0,15);
  const turn=ai==='swing'&&sweep?cos(q*2*pi):1;
  at(0,-56,turn<0?Math.min(-.3,turn):Math.max(.3,turn),1);
  ctx.rotate(ai==='swing'?.2:ai==='wind'?-.12*k:ai==='rest'?.2+.03*sin(time*9):.05);
  const out=ai==='swing'&&!sweep?sin(Math.min(1,q*1.3)*pi*.75):0;
  const grip=sweep&&ai==='swing'?[24,-8]:ai==='wind'?(sweep?[14,-10]:[-6-20*k,-34]):ai==='rest'?[20,-14]:[14+34*out,-34];
  const angle=sweep&&ai!=='rest'?(ai==='swing'?.3:mix(-1,.25,k)):ai==='rest'?1:ai==='idle'||!e.active?-1.15:-.04;
  limb([[-11,-46],[grip[0]-24,grip[1]-2],[grip[0]-18,grip[1]+3]],11,'#33507a');
  shape('M-19 -56Q-26 -22 -20 5Q0 11 21 5Q26 -24 16 -56Q0 -62 -19 -56Z',vertical(-56,62,'#5279a8',blue),ink,2.6);
  line(1,-54,2,5,'#2a4263',2);shape('M6 -40h12v12h-12Z',null,'#2a4263',2);line(-20,-4,21,-4,'#1d2a3c',4);
  for(let i=0;i<3;i++)circle(-12+i*3,2+i%2*3,3,null,gold,1.8);
  shape('M-7 -66V-52H8V-66Z','#c98f6c',ink,2);
  head(3,-72,'#d9a27e',{shout:ai==='swing'||ai==='wind',hair(){
    shape('M-15 -6Q-17 -20 2 -21Q18 -20 19 -10L27 -7Q22 -3 14 -7Q0 -12 -15 -6Z','#2d3f58',ink,2);
    shape('M1 4Q9 -1 18 4Q14 9 9 7Q4 9 1 4Z','#8a8378',ink,1.2);
  }});
  at(...grip);ctx.rotate(angle);
  line(-46,0,122,0,ink,7.6);line(-46,0,122,0,'#c79b5b',4);
  shape('M116 -12H130V12H116Z','#5b6670',ink,2);
  for(let i=0;i<7;i++){const y=-12+i*4;shape('M128 '+y+'Q'+(146+6*sin(time*12+i))+' '+(y-3)+' '+(150+5*sin(time*9+i*2))+' '+(y+8*sin(time*7+i)),null,ink,6);shape('M128 '+y+'Q'+(146+6*sin(time*12+i))+' '+(y-3)+' '+(150+5*sin(time*9+i*2))+' '+(y+8*sin(time*7+i)),null,i%2?'#e2ddca':'#bdb79f',3.6);}
  restore();
  limb([[11,-46],[grip[0]+6,grip[1]-12],grip],11.5,'#5279a8');circle(...grip,7,'#d9a27e',ink,2);
  restore();
  if(ai==='swing'&&sweep){
    at(0,-18,1,.2);ctx.beginPath();ctx.arc(0,0,158,q*2*pi-1.9,q*2*pi);ctx.strokeStyle='#e8f4ffb0';ctx.lineWidth=16;ctx.stroke();restore();
    for(let i=0;i<6;i++){const a=q*7+i;circle(cos(a)*150,-16+sin(a)*22,2.6,'#bfe4f5');}
  }
}
function csuzlis(e){
  const ai=e.ai,k=windup(e),run=Math.abs(e.vx)>20&&ai!=='hop',pull=ai==='wind'?k:0;
  groundShadow(40);
  if(ai==='hop')for(const i of [-1,1]){limb([[i*4,-40],[i*10+8,-30],[i*9-6,-16]],10,'#3a4358');shoe(i*9-8,-10,'#b8372f',.5);}
  else legs(e,-40,10,'#3a4358','#b8372f',run?17:0,11);
  at(0,-40);ctx.rotate(ai==='wind'?-.1*k:run?.16:ai==='rest'?.08:0);
  shape('M-21 -36Q-30 -20 -22 -2L-10 -2V-38Z','#a4552c',ink,2.2);line(-24,-18,-11,-18,'#e2b55f',2.4);
  limb([[-7,-32],[-6-12*pull,-26],[26-34*pull,-40]],7.5,'#4f7a4a');
  shape('M-13 -40Q-17 -16 -13 4Q0 8 14 4Q17 -18 11 -40Q0 -44 -13 -40Z',vertical(-40,46,'#6a9c5f','#48713f'),ink,2.3);
  line(-13,-14,14,-14,'#e6d9a8',4);line(-10,-38,-6,2,'#8d4a26',3);
  head(2,-52,'#eab892',{shout:ai==='wind'&&k>.6,hair(){
    shape('M-15 0Q-20 -20 -4 -20L-2 -25L4 -20L10 -24L12 -18Q19 -14 17 -8Q9 -13 0 -11Q-8 -10 -9 0Z','#c96a2a',ink,1.9);
    for(const [a,b] of [[2,3],[5,5],[14,4]])circle(a,b,.9,'#b9744a');
  }});
  limb([[8,-32],[24,-36],[40,-44]],7.5,'#6a9c5f');circle(40,-44,5.6,'#eab892',ink,1.8);
  shape('M40 -40V-56M40 -56Q33 -62 34 -72M40 -56Q47 -62 47 -72',null,ink,7);shape('M40 -40V-56M40 -56Q33 -62 34 -72M40 -56Q47 -62 47 -72',null,'#8a5a30',4);
  const hand=ai==='wind'?[26-34*pull,-58+14*pull]:[38,-64];
  line(34,-71,...hand,'#c9443a',2.4);line(47,-71,...hand,'#c9443a',2.4);
  if(ai==='wind'){circle(...hand,5.4,'#f3f0e6',ink,1.6);circle(hand[0]-4,hand[1]+2,5,'#eab892',ink,1.6);}
  restore();
}
function szekreny(e){
  const ai=e.ai,k=u(e),open=!e.active?0:ai==='wind'?.16+.22*Math.abs(sin(time*34))*k:ai==='swing'?sin(Math.min(1,k*1.5)*pi*.62):ai==='rest'?mix(.8,.25,k):ai==='fall'?.6:.06;
  at(ai==='wind'?3*sin(time*60)*k:0,0,e.dir,1);
  locker(-25,'#7a4b38',0);
  if(!e.active){
    // A careful eye may notice it.
    if(time%3.4<.22){circle(-8,-116,2.2,'#ffcf5a');circle(4,-116,2.2,'#ffcf5a');}
    restore();return;
  }
  restore();
  box(-21,-182,42,178,'#170b0e');glow(0,-95,56,'#ff3b1c66');
  for(const y of [-178,-10])for(let i=0;i<4;i++)shape('M'+(-20+i*10)+' '+y+'l5 '+(y<-90?17:-17)+'l5 '+(y<-90?-17:17)+'Z',ivory,ink,1.3);
  for(const x of [-8,9]){circle(x,-132,6.4,'#ffe27a',ink,1.8);circle(x+2,-131,2.6,'#8f1111');}
  // The tongue and the slamming door.
  const far=ai==='swing'?110*open:14+10*sin(time*6);
  shape('M-12 -72Q'+far*.5+' '+(-96+8*sin(time*18))+' '+(far+18)+' -70Q'+(far+24)+' -58 '+(far+6)+' -56Q'+far*.5+' -62 -12 -50Z','#d0485c',ink,2.2);
  at(-23,0,1-1.55*open,1);ctx.transform(1,.12*open,0,1,0,0);
  box(0,-184,46,182,ink);box(2,-182,42,178,'#7a4b38');for(let i=0;i<4;i++)line(10,-168+i*7,34,-168+i*7,'#0a0f12a0',2.4);
  circle(38,-94,3.4,'#c9c3ae',ink,1);restore();
}

audio.extend(({noise,note})=>({fx:{
  mop(t){noise(800,'bandpass',.5,.4,.08,t);noise(2600,'bandpass',.2,.35,.1,t+.05);},
  sling(t){for(let i=0;i<5;i++)note(240+i*45,.05,.08,.01,t+i*.11,'triangle');},
  pellet(t){noise(2400,'bandpass',.4,.09,.001,t);note(720,.12,.12,.001,t,'triangle',240);},
  rattle(t){for(let i=0;i<7;i++)noise(1900+i%2*700,'bandpass',.3,.04,.001,t+i*.06);},
  locker(t){noise(900,'bandpass',.8,.2,.001,t);note(170,.3,.3,.002,t,'triangle',70);note(95,.16,.4,.02,t,'sawtooth',60);}
}}));
})();
// One school locker, also the disguise of the one that bites.
function locker(x,c,i){
  const floor=0;
  box(x,floor-186,50,186,ink);box(x+2,floor-184,46,182,c);line(x+5,floor-182,x+5,floor-4,'#ffffff24',2);
  for(let k=0;k<4;k++)line(x+13,floor-170+k*7,x+37,floor-170+k*7,'#0a0f12a0',2.4);
  circle(x+40,floor-96,3.4,'#c9c3ae',ink,1);
  if(i%5===2)label('VI.B',x+25,floor-128,12,'#f2ead0');
  if(i%7===3)shape('M'+(x+12)+' '+(floor-60)+'l8 -9l8 12l9 -10',null,'#f2ead066',2);
}
