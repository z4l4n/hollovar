// Stage 6: the school at midnight. Biting textbooks, Brown Jipo, Mókusbarát on his bicycle and the PE teacher.
(()=>{
const land=5,begin=()=>gates[land-1];
const u=e=>e.wind?clamp(1-e.timer/e.wind,0,1):1;
const ease=k=>k*k*(3-2*k);
const face=e=>{e.dir=Math.sign(hero.x-e.x)||1;};
// The gymnastic rings hang from the ceiling until the teacher tears them off.
const ropeTop=ground-560,ropeLength=305,hangLength=ropeLength+170;
const ringX=()=>gates[land]-640;
let rings={a:0,torn:0},leftBike=null;
lands[land]={
  rain:false,joint:1060,hint:'Becsöngettek. Igazolatlan hiányzás nincs.',
  enter(left,right){
    rings={a:0,torn:0};leftBike=null;
    shelf(left+250,left+420,92,true);shelf(left+545,left+715,174,true);
    return [enemy(left+500,'book'),enemy(left+900,'jipo'),enemy(left+1090,'book'),enemy(left+1230,'book'),
      enemy(left+1480,'mokus'),enemy(right-420,'tanar')];
  },
  tick(dt){
    const t=enemies.find(e=>e.kind==='tanar');
    if(!t||!['grab','sway','tear'].includes(t.ai))rings.a*=Math.exp(-1.6*dt);
  },
  sky,floor,back,front
};
function shield(e,dir){burst(e.x-dir*20,e.y-90,'#ffe9b0',12,140);audio.fx('holy');return true;}

// A textbook with teeth. Flutters close, opens wide and snaps.
foes.book={hp:46,body:[30,92],sight:400,
  tick(e,dt){
    const dist=Math.abs(hero.x-e.x);
    e.walk+=dt*9;
    if(e.ai==='idle'){
      face(e);
      if(dist>150)roam(e,e.dir*150,dt);
      else{e.hit=false;e.range=175;setAi(e,'wind',.62,'pages');}
    }else if(e.ai==='wind'){if(e.timer<=0)setAi(e,'swing',.36,'chomp');}
    else if(e.ai==='swing'){
      roam(e,e.dir*350,dt);
      if(!e.hit&&inReach(e,62,96)){e.hit=true;damageHero(e,15);}
      if(e.ai==='swing'&&e.timer<=0)setAi(e,'rest',1);
    }else if(e.timer<=0)setAi(e,'idle',0);
  },
  draw:book
};

// Brown Jipo. Push-ups, a shout, then a storm of fists. The knife breaks after three stabs.
function jab(e,t,fx){e.hit=false;e.range=e.knife?126:112;setAi(e,'wind',t,fx);}
foes.jipo={name:'BROWN JIPO',boss:true,hp:230,body:[29,132],sight:470,still:true,tune:'gym',fallTime:1.3,
  tick(e,dt){
    const dist=Math.abs(hero.x-e.x),mad=e.hp<e.max/2;
    if(!e.started){
      e.started=true;e.round=0;e.knife=0;face(e);say(e,'Ne ugassál, te majom fejű!',1.9);setAi(e,'up',.75,'jipoYell');
    }else if(e.ai==='up'||e.ai==='rest'){if(e.timer<=0)setAi(e,'idle',0);}
    else if(e.ai==='idle'){
      face(e);ram(e,60);
      if(dist>94){roam(e,e.dir*(mad?395:350),dt);e.walk+=dt*16;return;}
      if(!e.knife&&++e.round%2===0){e.knife=3;setAi(e,'draw',.5,'knifeOut');return;}
      e.left=mad?6:4;jab(e,.4,'warn');
    }else if(e.ai==='draw'){face(e);if(e.timer<=0)jab(e,.3);}
    else if(e.ai==='wind'){
      if(e.timer>.1)face(e);
      if(dist>62){roam(e,e.dir*230,dt);e.walk+=dt*12;}
      if(e.timer<=0){e.other=!e.other;setAi(e,'swing',e.knife?.2:.15,e.knife?'cut':'jab');}
    }else if(e.ai==='swing'){
      if(dist>58)roam(e,e.dir*190,dt);
      if(!e.hit&&inReach(e,e.knife?110:96,100)){e.hit=true;damageHero(e,e.knife?19:12);}
      if(e.ai!=='swing'||e.timer>0)return;
      if(e.knife){
        if(--e.knife===0){e.left=2;audio.fx('knifeSnap');burst(e.x+e.dir*62,e.y-92,'#e8f1f4',22,260);}
      }else e.left--;
      if(e.knife||e.left>0)jab(e,e.knife?.32:.13);else setAi(e,'rest',mad?.75:1);
    }
  },
  head:e=>e.active?[e.dir*6,-136]:[e.dir*50,-62],
  draw:jipo,drawFall:(e,f)=>topple(e,f,jipo)
};

// Mókusbarát. Rides people down, heals himself with ILA, then turns his back wheel into a chainsaw.
function cast(e){e.cast=time;e.ila=6;e.pulse=.5;say(e,'ILA!',1.2);setAi(e,'cast',1.15,'ila');}
foes.mokus={name:'MÓKUSBARÁT',boss:true,hp:330,body:[42,146],sight:520,waits:()=>enemies.some(e=>e.kind==='jipo'),
  steady:true,still:true,tune:'gym',fallTime:1.6,
  blocks:(e,dir)=>e.ai==='dismount'&&shield(e,dir),
  tick(e,dt){
    const dx=hero.x-e.x,dist=Math.abs(dx);
    if(e.ila>0){
      e.ila-=dt;e.pulse-=dt;
      if(e.pulse<=0){e.pulse+=.5;e.hp=Math.min(e.max,e.hp+3);e.heals=[...(e.heals||[]).slice(-3),time];}
    }
    if(!e.started){e.started=true;e.n=0;face(e);cast(e);return;}
    if(!e.saw&&e.hp<=e.max*.55&&['idle','rest'].includes(e.ai)){
      e.saw=true;e.n=e.bent=e.skid=0;face(e);leftBike={x:e.x-e.dir*46,dir:e.dir};setAi(e,'dismount',3.1,'bikeStand');return;
    }
    if(e.ai==='dismount'){
      // One clank for every second spoke.
      const bent=Math.min(6,Math.floor((u(e)*3.1-.8)/.25)+1);
      if(bent>e.bent){e.bent=bent;audio.fx('spoke');burst(e.x+e.dir*56,ground-66,'#ffdf9a',7,120);}
      if(e.timer<.75&&!e.ready){e.ready=true;say(e,'IGYLA... ISA!!!',1.5);audio.fx('chainsaw');}
      if(e.timer<=0)setAi(e,'idle',0);
    }else if(e.ai==='cast'||e.ai==='rest'){if(e.timer<=0)setAi(e,'idle',0);}
    else if(e.ai==='idle'){
      face(e);
      if(e.saw&&dist>150){ram(e,60);roam(e,e.dir*185,dt);e.walk+=dt*9;return;}
      if(++e.n%4===0){cast(e);return;}
      e.hit=false;say(e,e.n%2?'ILA!':'IGYLA... ISA!!!',1.1);
      e.range=e.saw?330:Math.min(640,dist+190);setAi(e,'wind',e.saw?.7:.85,e.saw?'chainsaw':'bikeBell');
    }else if(e.ai==='wind'){
      if(e.saw)e.walk+=dt*22*u(e);
      if(e.timer<=0){e.second=e.saw;setAi(e,e.saw?'swing':'ride',e.saw?1.05:2.1,e.saw?'chainsaw':'bikeGo');}
    }else if(e.ai==='ride'){
      const v=Math.min(500,(e.wind-e.timer)*1150),free=roam(e,e.dir*v,dt);
      e.walk+=v*dt/27;ram(e,70);
      if(!e.hit&&Math.abs(dx)<74&&ground-hero.y<80){e.hit=true;damageHero(e,20);}
      if(!free||e.timer<=0||dx*e.dir<-210){e.skid=free?v:0;setAi(e,'rest',1.35,'bikeBrake');}
    }else if(e.ai==='swing'){
      e.walk+=dt*30;ram(e,70);
      if(dist>48)roam(e,e.dir*255,dt);
      if(Math.random()<dt*34)burst(e.x+e.dir*88,e.y-62,'#ffc257',2,150);
      if(e.second&&e.timer<.5){e.second=e.hit=false;face(e);}
      if(!e.hit&&inReach(e,124,104)){e.hit=true;damageHero(e,18);}
      if(e.ai==='swing'&&e.timer<=0)setAi(e,'rest',1.3);
    }
    if(e.ai==='rest'&&e.skid>5){e.skid*=Math.exp(-5*dt);roam(e,e.dir*e.skid,dt);}
  },
  head:e=>[e.dir*(e.saw?10:6),-158],
  icon(e){
    if(!(e.ila>0))return;
    box(266,627,36,36,'#57e38c');box(268,629,32,32,'#0b2c18');glow(284,645,24,'#52ff9aa0');
    inked('ILA',283,643,14,['#ffffff','#c8ffb0','#ffd23f'],'#06280f');box(268,658,32*e.ila/6,3,'#ffe27a');
  },
  draw:mokus,drawFall:(e,f)=>topple(e,f,mokus)
};

// The PE teacher. Rings, a dodgeball, and below half health the rings come along.
const grunt='Hoho! Bepótoljuk az igazolatlan tesit most, te kis buzi!';
// Hands on the rings, the body follows the ropes.
function hang(e){e.x=ringX()+Math.sin(rings.a)*hangLength;e.y=ropeTop+Math.cos(rings.a)*hangLength;}
function leap(e){e.from=e.x;e.high=e.y;e.to=hero.x;e.hit=false;setAi(e,'leap',.9,'dash');}
foes.tanar={name:'TESITANÁR',boss:true,hp:350,body:[36,156],sight:640,waits:true,steady:true,still:true,tune:'gym',fallTime:1.8,
  blocks:(e,dir)=>(!e.ready||e.ai==='tear')&&shield(e,dir),
  tick(e,dt){
    const dx=hero.x-e.x,dist=Math.abs(dx);
    if(!e.started){
      e.started=true;e.n=0;face(e);e.step=clamp(dist-200,0,420);setAi(e,'tiger',1.05,'whistle');return;
    }
    if(!e.ready){
      // Tiger roll, handspring, up straight, and the finger.
      if(e.ai==='tiger'){
        roam(e,e.dir*e.step*.55/1.05,dt);
        if(!e.thud&&u(e)>.42){e.thud=true;audio.fx('land');}
        if(e.timer<=0)setAi(e,'spring',1,'dash');
      }else if(e.ai==='spring'){
        roam(e,e.dir*e.step*.45,dt);
        if(e.timer<=0){shake=3;setAi(e,'rise',.45,'land');}
      }else if(e.ai==='rise'){if(e.timer<=0){say(e,grunt,3.3);setAi(e,'warn',3.4,'teacher');}}
      else if(e.timer<=0){e.ready=true;setAi(e,'idle',0);}
      return;
    }
    if(e.ai==='idle'){
      face(e);
      if(!e.hoops&&e.hp<=e.max/2){e.fetch=true;setAi(e,'run',9);return;}
      e.move=(e.hoops?['spin','ball','kick']:['rings','ball','rings'])[e.n++%3];
      if(e.move==='rings')setAi(e,'run',9);
      else{e.range=0;setAi(e,'wind',e.move==='spin'?.85:.6,e.move==='spin'?'whistle':'warn');}
    }else if(e.ai==='run'){
      const to=ringX()-e.x;e.dir=Math.sign(to)||e.dir;
      roam(e,e.dir*450,dt);e.walk+=dt*17;
      if(Math.abs(ringX()-e.x)<12||to*(ringX()-e.x)<0){e.from=e.x;face(e);e.side=e.dir;setAi(e,'grab',.3,'dash');}
    }else if(e.ai==='grab'){
      rings.a*=Math.exp(-14*dt);
      e.x=mix(e.from,ringX(),u(e));e.y=mix(ground,ropeTop+hangLength,ease(u(e)));
      if(e.timer<=0)setAi(e,e.fetch?'tear':'sway',e.fetch?1.5:1.75,'ringCreak');
    }else if(e.ai==='sway'){
      rings.a=e.side*(.2+.62*u(e))*Math.sin(u(e)*2.5*Math.PI);hang(e);
      if(e.timer<=0)leap(e);
    }else if(e.ai==='tear'){
      const k=u(e);
      if(k<.7){rings.a=.06*Math.sin(time*46)*k;hang(e);}
      else{
        if(!rings.torn){
          rings.torn=time;e.hoops=true;audio.fx('ringTear');shake=9;
          for(const i of [-1,1])burst(ringX()+i*24,ropeTop+ropeLength,'#e8cf9a',18,200);
        }
        e.y=mix(ropeTop+hangLength,ground,((k-.7)/.3)**2);
      }
      if(e.timer<=0){e.y=ground;e.fetch=false;e.n=0;shake=6;setAi(e,'idle',0,'land');}
    }else if(e.ai==='wind'){
      face(e);
      if(e.timer>0)return;
      if(e.move==='spin')setAi(e,'spin',5,'hoops');
      else if(e.move==='kick')leap(e);
      else{ball(e);setAi(e,'throw',.3,'knife');}
    }else if(e.ai==='throw'){if(e.timer<=0)setAi(e,'rest',.75);}
    else if(e.ai==='leap'){
      const k=u(e);
      // He steers above the hero for the first half only.
      if(k<.5)e.to=clamp(hero.x,begin()+60,gates[land]-60);
      e.x=mix(e.from,e.to,ease(k));e.y=mix(e.high,ground,k*k)-620*k*(1-k);e.vx=(e.to-e.from)/e.wind;
      if(Math.abs(e.to-e.from)>5)e.dir=Math.sign(e.to-e.from);
      if(!e.hit&&k>.6&&dist<62&&hero.y>e.y-14&&hero.y-122<e.y){e.hit=true;damageHero(e,25);}
      if(e.timer<=0){
        e.y=ground;e.vx=0;shake=9;ram(e,60);
        for(const i of [-1,1])burst(e.x+i*30,ground-4,'#e2c79a',12,170);
        setAi(e,'rest',1.4,'heavy');
      }
    }else if(e.ai==='spin'){
      if(dist>14)e.dir=Math.sign(dx);
      roam(e,e.dir*Math.min(228,dist*7),dt);e.walk+=dt*15;ram(e,75);
      e.beat=(e.beat||0)+dt;if(e.beat>.42){e.beat=0;audio.fx('hoops');}
      if(dist<108&&ground-hero.y<160)damageHero(e,15);
      if(e.timer<=0){e.dizzy=true;setAi(e,'rest',2.1);}
    }else if(e.ai==='rest'&&e.timer<=0){e.dizzy=false;setAi(e,'idle',0);}
  },
  head:e=>[e.dir*4,-164],
  draw:tanar,drawFall:(e,f)=>topple(e,f,tanar)
};
function ball(e){
  shots.push({x:e.x+e.dir*44,y:ground-104,vx:e.dir*540,vy:40,life:2.6,age:0,ball:true,
    tick(s,dt){
      s.vy+=900*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;
      if(s.y>ground-17){s.y=ground-17;s.vy=-330;audio.fx('bounce');}
      if((s.x-begin()-20)*s.vx<0&&s.x<begin()+20||s.x>gates[land]-20&&s.vx>0)s.vx*=-1;
      if(Math.abs(hero.x-s.x)<33&&s.y>hero.y-118&&s.y<hero.y+12){damageHero(s,16);if(!hero.dash){s.life=0;burst(s.x,s.y,'#d9442f',14,170);}}
    },
    draw(s){
      at(s.x,s.y);ctx.globalAlpha*=clamp(s.life*4,0,1);ctx.rotate(s.age*9*Math.sign(s.vx));
      circle(0,0,17,'#d9442f',ink,2.6);shape('M-16 -4Q0 6 16 -4M-4 -16Q6 0 -4 16',null,'#f6e8cf',2.4);circle(-6,-7,3,'#ffffff88');restore();
    }});
}

// --- Drawing. Everybody faces right, the caller mirrors. ---
function topple(e,f,paint){
  const k=Math.min(1,f*2.6)**2;
  at(e.x-e.dir*45*k,mix(e.y,ground,k)-10*k,e.dir,1);ctx.globalAlpha=clamp((1-f)*4,0,1);ctx.rotate(-1.48*k);
  paint({...e,y:ground,ai:'fall',active:true,vx:0});restore();
}
function limb(points,w,c,w2=w*.84){
  save();ctx.lineCap=ctx.lineJoin='round';
  for(const grow of [4.6,0])for(let i=1;i<points.length;i++)
    line(...points[i-1],...points[i],grow?ink:c,(i===1?w:w2)+grow);
  restore();
}
const shadow=r=>{at(0,0,1,.14);glow(0,0,r,'#000000cc');restore();};
function shoe(x,y,c,turn=0){
  at(x,y);ctx.rotate(turn);shape('M-9 0V-9Q-2 -13 4 -9L16 -4Q18 0 15 1H-9Z',c,ink,2);line(-8,-1,15,-1,ivory,2.4);restore();
}
// Two legs running or standing.
function legs(e,hip,w,c,sole,run=0,spread=13){
  for(const i of [-1,1]){
    const a=e.walk+(i>0?pi:0),x=run?sin(a)*run:i*spread,lift=run?Math.max(0,cos(a))*run*.55:0;
    limb([[i*5,hip],[x*.55+(run?11:3),hip*.48-lift*.55],[x,-lift-8]],w,c);shoe(x,-lift,sole,run&&lift>4?.5:0);
  }
}

function book(e,h,lunge){
  const awake=e.active,open=e.ai==='wind'?h:e.ai==='swing'?Math.abs(cos(u(e)*pi*1.5)):.28+.2*sin(e.walk);
  const y=awake?-52-7*sin(time*5+e.home)-10*lunge:-18,gape=awake?14*open:0;
  shadow(38);
  at(awake?lunge*12:0,y);ctx.rotate(awake?-.2*h+.1*sin(time*3):0);
  if(awake)shape('M-12 -3Q16 '+(-4+6*sin(time*14))+' '+(34+12*h)+' '+(4+6*sin(time*11))+'Q16 8 -12 5Z','#e0566a',ink,1.6);
  for(const i of [-1,1]){
    at(0,0,1,i);at(-30,0);ctx.rotate(awake?.1+.6*open:0);ctx.translate(30,0);
    shape('M-30 0H26Q32 0 32 5V13Q32 17 26 17H-30Z',i<0?'#93303a':'#7c1f2b',ink,2.6);
    shape('M-26 0H28V8H-26Z','#efe4c4','#8d7a56',1.2);for(const k of [2.5,5])line(-24,k,27,k,'#b7a67f',1);
    if(awake)for(let k=0;k<6;k++)shape('M'+(-10+k*6.5)+' 1l3.2 '+(-9-k%2*3)+'l3.2 '+(9+k%2*3)+'Z',ivory,ink,1.1);
    restore();restore();
  }
  if(awake)for(const x of [0,16]){
    const top=-23-gape;
    circle(x,top,7,'#fffbe0',ink,2);circle(x+2.4,top+1,3,'#c4261c');line(x-7,top-(x?6:10),x+7,top-(x?10:6),ink,3);
  }else label('FIZIKA',0,-9,12,gold,1);
  restore();
}

const brown='#8a5737',brownDark='#6a3f27';
function jipo(e){
  shadow(52);
  if(!e.active){pushUp();return;}
  const ai=e.ai,k=u(e),run=(ai==='idle'||ai==='wind')&&Math.abs(e.vx)>60,up=ai==='up'?ease(clamp(k*2.2,0,1)):1,loud=ai==='up';
  const hit=ai==='swing'?sin(Math.min(1,k*1.25)*pi*.62+.5):0,bounce=ai==='idle'||ai==='wind'?3*Math.abs(sin(time*9)):0,s=sin(e.walk);
  save();ctx.scale(1,.62+.38*up);
  legs(e,-58,13,'#4b5563','#e9e6df',run?25:0,15);
  at(0,-58-bounce);ctx.rotate(run?.26:ai==='swing'?.2:loud?-.1:ai==='rest'?.16+.04*sin(time*10):.04);
  const far=ai==='swing'&&!e.other&&!e.knife?[8+30*hit,-42,26+50*hit,-44]:run?[-24,-24+12*s,-6,-14+16*s]:ai==='rest'?[-16,-22,-8,-2]:[-2,-26,18,-46];
  const near=ai==='swing'&&(e.other||e.knife)?[26+16*hit,-42,40+42*hit,-44]:run?[22,-24-12*s,38,-34-16*s]:ai==='rest'?[18,-22,14,0]:ai==='wind'?[4,-22,10,-44]:loud?[30,-30,44,-58]:[24,-24,32,-48];
  limb([[-11,-49],far.slice(0,2),far.slice(2)],10,brownDark);circle(far[2],far[3],7,brownDark,ink,2);
  shape('M-6 -64V-50Q0 -45 7 -50V-64Z',brownDark,ink,2);
  shape('M-13 -54Q0 -60 12 -54L15 -44H-15Z',brown,ink,2);
  // White tank top with his initials.
  shape('M-15 -53L-9 -55Q0 -40 8 -55L14 -53Q17 -30 13 1Q0 6 -13 1Q-18 -30 -15 -53Z','#f3f1ea',ink,2.4);
  line(-12,-12,-10,-2,'#c9c6bb',1.6);line(10,-14,8,-3,'#c9c6bb',1.6);line(-13,2,13,2,ink,3);
  at(0,-24,e.dir,1);label('BJ',0,0,19,'#171b25',0,'"Arial Black",Arial');restore();
  jipoHead(0,-74,loud||ai==='swing'||ai==='wind',ai==='rest',loud?-.15:0);
  limb([[12,-49],near.slice(0,2),near.slice(2)],10.5,brown);
  if(e.knife&&ai!=='rest'){
    at(near[2],near[3]);ctx.rotate(ai==='swing'?0:-.7);
    shape('M5 -4L34 -3Q39 0 30 4H5Z','#e8f1f4',ink,1.8);box(-9,-4,15,8,'#2c1b14');line(6,-7,6,7,gold,2.6);restore();
  }
  circle(near[2],near[3],7.6,brown,ink,2);line(near[2]+1,near[3]-3,near[2]+6,near[3]-3,brownDark,1.3);
  if(ai==='swing'&&!e.knife)for(let i=0;i<3;i++)line(-30-i*9,-52+i*12,-8-i*4,-52+i*12,'#fff3d060',2.4);
  restore();restore();
}
function jipoHead(x,y,loud,tired,tilt=0){
  at(x,y);ctx.rotate(tilt);
  shape('M-13 -4Q-13 -18 2 -18Q16 -17 16 -3L18 4L15 6Q14 15 5 15Q-8 15 -12 6Z',brown,ink,2.3);
  shape('M-14 1Q-18 -22 2 -22Q18 -21 17 -10Q10 -14 0 -13Q-8 -12 -9 -1Z','#15100f',ink,1.8);
  circle(-8,3,3.6,brown,brownDark,1.4);
  for(const a of [5,13]){circle(a,-3,3,'#fff');circle(a+.8,-2.6,1.6,ink);}
  line(0,-9,8,-6,ink,2.8);line(11,-6,17,-9,ink,2.8);
  if(loud){shape('M3 6Q10 4 16 6Q16 14 10 14Q4 14 3 6Z','#4b1010',ink,1.4);box(6,6,8,2.2,'#ffffff');}
  else if(tired)circle(10,9,3,'#4b1010',ink,1);else line(5,9,14,9,'#4a2418',2);
  if(tired)for(let i=0;i<2;i++){const f=(time*1.3+i*.5)%1;circle(-8-f*9,-12+f*18,2.2*(1-f*.5),'#a9e2f7');}
  restore();
}
function pushUp(){
  // One, two, one, two.
  const k=.5+.5*sin(time*4.4),y=-18-25*k;
  limb([[24,y],[14-9*(1-k),y*.55],[30,-5]],10,brownDark);
  limb([[-16,y+3],[-42,y*.6],[-68,-9]],13,'#4b5563');shoe(-72,-1,'#e9e6df',1.1);
  shape('M-20 '+(y-9)+'L26 '+(y-11)+'Q36 '+y+' 27 '+(y+9)+'L-18 '+(y+10)+'Z','#f3f1ea',ink,2.4);
  at(4,y,e0dir,1);label('BJ',0,0,13,'#171b25',0,'"Arial Black",Arial');restore();
  limb([[27,y],[17-10*(1-k),y*.5],[36,-5]],10.5,brown);circle(38,-5,6.5,brown,ink,2);
  jipoHead(46,y-9,false,k<.3,.35);
}
// Jipo waits for the hero facing left.
const e0dir=-1;

// Wheel with twelve spokes. Every second one can be bent outwards.
function wheel(r,turn,bent=0){
  ctx.rotate(turn);circle(0,0,r,null,ink,7);circle(0,0,r,null,'#2c2f36',4);circle(0,0,r-3.4,null,'#c8ced2',1.8);
  for(let i=0;i<12;i++){
    const a=i*pi/6,c=cos(a),s=sin(a);
    if(i%2===0&&i/2<bent){
      ctx.beginPath();ctx.moveTo(c*4,s*4);ctx.lineTo((r+2)*c,(r+2)*s);ctx.lineTo((r+15)*cos(a+.28),(r+15)*sin(a+.28));
      ctx.strokeStyle=ink;ctx.lineWidth=6;ctx.stroke();ctx.strokeStyle='#eef3f5';ctx.lineWidth=2.8;ctx.stroke();
    }else line(c*4,s*4,c*(r-3),s*(r-3),'#b9c1c6',1.3);
  }
  circle(0,0,5,gold,ink,1.8);
}
function tube(a,b,c='#3d7a4c'){line(...a,...b,ink,8);line(...a,...b,c,4.6);}
function bicycle(turn,back=true){
  if(back){at(-40,-28);wheel(26,turn);restore();}
  at(44,-28);wheel(26,turn);restore();
  for(const [a,b] of [[[-40,-28],[-18,-64]],[[-40,-28],[-4,-28]],[[-4,-28],[-18,-64]],[[-18,-62],[28,-66]],[[-4,-28],[28,-64]],[[44,-28],[27,-82]]])tube(a,b);
  line(27,-82,14,-88,ink,6);line(27,-82,14,-88,'#c8ced2',3);shape('M-31 -70Q-18 -76 -6 -69L-8 -65H-28Z','#5a3420',ink,2);
  circle(-4,-28,8,'#8a8f94',ink,2);circle(18,-91,5,'#e6ba71',ink,1.6);
  shape('M36 -60h28l4 -22h-36Z','#a7793f',ink,2);for(let i=0;i<4;i++)line(40+i*6.5,-80,41+i*5.5,-62,'#6b4522',1.6);
}
// His friend sits on his shoulder.
function squirrel(x,y,s=1){
  at(x,y,-s,s);ctx.rotate(.06*sin(time*7));
  shape('M-6 2Q-28 4 -27 -16Q-27 -34 -12 -33Q-2 -31 -7 -23Q-15 -22 -13 -12Q-10 -4 -2 -4Z','#b5602a',ink,2.2);
  shape('M-8 3Q-10 -14 2 -15Q10 -12 8 3Z','#c8703a',ink,2);shape('M1 2Q0 -9 5 -10Q8 -6 7 2Z','#f3dcb8');
  circle(5,-19,8,'#c8703a',ink,2);shape('M-2 -25L-1 -34L4 -27ZM6 -27L10 -34L11 -24Z','#b5602a',ink,1.6);
  circle(8,-20,2,ink);circle(13,-17,1.8,ink);limb([[4,-9],[12,-9]],3,'#c8703a');circle(14,-9,3.6,'#7a4a22',ink,1.2);restore();
}
// An old man in a torn straw hat and a striped poncho.
const jeans='#4d6585',jeansDark='#3a4e69',oldSkin='#d29a78',straw='#d2a955',hair='#8d8f95';
function mokus(e){
  const ai=e.ai,k=u(e),casting=ai==='cast',loud=time-(e.said??-9)<.75;
  shadow(78);
  if(!e.saw){
    save();
    if(ai==='wind')ctx.translate(0,-5*Math.abs(sin(time*24)));
    ctx.rotate(ai==='wind'?-.13*k:ai==='rest'&&e.skid>30?.08:0);
    bicycle(e.walk);
    const foot=i=>{const a=(ai==='ride'?e.walk*.6:.6)+(i>0?pi:0);return [-4+cos(a)*12,-28+sin(a)*12];},far=foot(-1),near=foot(1);
    limb([[-18,-72],[10,-52],far],13,jeansDark);
    body([-18,-74],ai==='ride'?.36:casting?-.08:.18,casting?null:[16,-88]);
    limb([[-16,-72],[14,-54],near],14,jeans);shoe(near[0],near[1]+7,'#33373f');
    restore();return;
  }
  const run=(ai==='idle'||ai==='swing')&&Math.abs(e.vx)>20,t=ai==='dismount'?k*3.1:9,low=ai==='dismount'&&t>.35&&t<2.35,saw=ai==='swing';
  legs(e,-60,15,jeans,'#33373f',run?20:0,15);
  const hold=saw?[70,-66+4*sin(time*50)]:ai==='wind'?[44-10*k,-80-20*k]:low?[50,-54]:[50,-60];
  body([0,-60],saw?.24:low?.26:ai==='wind'?-.14:casting?-.1:.1,casting?null:hold,ai==='dismount'&&t<.35?null:()=>{
    if(casting){at(62,-34);wheel(30,.3,6);restore();return;}
    at(hold[0]+12,hold[1]);wheel(30,ai==='dismount'&&t<2.3?0:e.walk,ai==='dismount'?e.bent:6);restore();
    if(saw||ai==='wind'){
      save();ctx.globalAlpha*=.6;
      for(let i=0;i<3;i++){const a=e.walk*1.3+i*2.1;ctx.beginPath();ctx.arc(hold[0]+12,hold[1],47,a,a+1.1);ctx.strokeStyle='#fff3c4';ctx.lineWidth=3;ctx.stroke();}
      restore();
    }
  });

  function body(hip,lean,hand,tool){
    at(hip[0],hip[1]);ctx.rotate(lean);
    let h=null;
    if(hand){const x=hand[0]-hip[0],y=hand[1]-hip[1];h=[x*cos(lean)+y*sin(lean),y*cos(lean)-x*sin(lean)];}
    if(h)limb([[-12,-44],[(h[0]-12)/2-2,(h[1]-44)/2+14],h],12,'#7f9bb0');
    else{limb([[-12,-44],[-30,-66],[-32,-104]],12,'#7f9bb0');circle(-32,-108,7.5,oldSkin,ink,2);}
    mane();
    poncho(h);
    if(tool){save();ctx.rotate(-lean);ctx.translate(-hip[0],-hip[1]);tool();restore();}
    if(h){
      // With the wheel in his hands the near one turns the hub like a crank.
      const p=tool?[h[0]+11+5*cos(e.walk),h[1]+5*sin(e.walk)]:h;
      limb([[20,-24],[(p[0]+20)/2+2,(p[1]-24)/2+9],p],12,'#9db6c8');circle(...p,7.5,oldSkin,ink,2);
    }else{limb([[17,-44],[32,-68],[36,-106]],12,'#9db6c8');circle(36,-110,7.5,oldSkin,ink,2);}
    head(casting||loud);squirrel(-25,-50,.95);
    restore();
  }
  function poncho(h){
    const wave=3*sin(time*3)-e.vx*e.dir*.018,d='M-12 -58Q-31 -50 -38 -8L'+(-41+wave)+' 12Q0 21 '+(36+wave*.6)+' 12L34 -10Q29 -50 13 -58Q0 -62 -12 -58Z';
    for(let i=0;i<13;i++)line(-39+i*6.1+wave*.8,12,-41+i*6.1+wave*1.6,23+i%2*2,'#e9e5da',1.8);
    shape(d,vertical(-58,74,'#d3d6d8','#b4babf','#a2a9b0'),ink,2.8);
    save();ctx.clip(new Path2D(d));
    for(const [y,w,c] of [[-41,4,'#f4f2ec'],[-35,8,'#20232b'],[-29,4,'#6b6f78'],[-13,4,'#f1e4d2'],[-7,9,'#1b1e26'],[-1,4,'#7b6a60'],[8,3,'#20232b']])
      shape('M-50 '+(y+9)+'Q0 '+(y-7)+' 48 '+(y+9),null,c,w);
    restore();
    shape('M-8 -59L2 -43L10 -59Z',oldSkin,ink,1.8);
  }
  // Long grey hair behind the shoulders.
  function mane(){
    const w=3*sin(time*3.4)-e.vx*e.dir*.02;
    shape('M-14 -92Q-27 -78 '+(-25+w)+' -52Q'+(-20+w)+' -42 -11 -50L8 -64L6 -92Z','#6d6f76',ink,2.2);
  }
  function head(shouting){
    at(4,-76);ctx.rotate(shouting?-.14+.03*sin(time*40):.03*sin(time*3));
    const jaw=shouting?8:0;
    shape('M-16 -6Q-16 -20 2 -20Q18 -20 18 -5L24 4L18 7Q16 18 4 18Q-11 17 -15 6Z',oldSkin,ink,2.4);
    shape('M-19 -10Q-24 8 -17 20Q-9 14 -11 2L-8 -8Z',hair,ink,2);shape('M-15 -6Q-18 6 -14 14',null,'#c9cbd0',2);
    // Full grey beard around the open mouth.
    shape('M-13 4Q-15 24 -3 '+(31+jaw)+'Q4 '+(40+jaw)+' 10 '+(31+jaw)+'Q21 '+(25+jaw)+' 19 10Q12 14 5 13Q-5 13 -8 2Z','#b4b6ba',ink,2);
    for(let i=0;i<4;i++)line(-6+i*6,19+jaw*.8,-3+i*4,29+jaw,'#e4e5e6',1.6);
    if(shouting)shape('M4 11Q12 9 18 11Q19 '+(17+jaw*.5)+' 12 '+(19+jaw*.5)+'Q4 '+(18+jaw*.5)+' 4 11Z','#8c2323',ink,1.6);
    shape('M2 10Q9 4 21 8Q17 13 11 11Q6 14 2 10Z','#d4d5d8',ink,1.2);
    circle(21,3,5,'#c9835f',ink,1.5);
    for(const x of [5,14]){circle(x,-4,3.6,'#fff',ink,1);circle(x+1,-4,1.6,ink);}
    line(-1,-11,8,-9,'#d4d5d8',3.6);line(11,-9,19,-12,'#d4d5d8',3.6);
    // The straw hat: ragged brim, and hair showing through the torn crown.
    ctx.translate(0,-3);ctx.rotate(-.08);
    shape('M-15 -15L-11 -40L-3 -45L12 -44L18 -15Z',vertical(-45,30,'#e2bd6b',straw,'#a67c34'),ink,2.4);
    shape('M-5 -45L-8 -37L-1 -32L7 -35L12 -31L12 -45L6 -41L1 -46Z','#4f4f55',ink,1.8);
    for(let i=0;i<3;i++)shape('M-14 '+(-20-i*4)+'Q2 '+(-16-i*4)+' 17 '+(-20-i*4),null,'#a67c34',1.2);
    shape('M-45 -15L-39 -24L-31 -20L-18 -19Q2 -12 19 -18L31 -21L36 -17L42 -19L46 -11L40 -8L34 -10Q4 1 -24 -8L-32 -6L-36 -10L-42 -9Z',vertical(-24,25,'#e2bd6b',straw,'#b38a40'),ink,2.4);
    shape('M-36 -15Q2 -4 38 -14',null,'#a67c34',1.4);line(-39,-24,-43,-28,straw,1.6);line(44,-18,49,-21,straw,1.6);
    restore();
  }
}

// The teacher in his red tracksuit.
const suit='#b3262e',suitDark='#7d1820',teacherSkin='#e0a37c',grey='#b9bdc0',trainer='#f2f2ee';
function tanar(e){
  const ai=e.ai,k=u(e),hand=(x,y)=>circle(x,y,7.5,teacherSkin,ink,2);
  at(0,ground-e.y);shadow(62);restore();
  if(ai==='leap'&&k>.15){
    // Where the heel comes down.
    at(e.dir*(e.to-e.x),ground-e.y,1,.2);circle(0,0,58,'rgba(255,70,30,'+(.1+.2*k)+')','#ff6a3a',4);restore();
  }
  save();ctx.scale(1.08,1.08);
  if(ai==='tiger'){
    // A long dive over nothing, then round and round.
    const dive=clamp(k/.42,0,1),roll=clamp((k-.42)/.58,0,1);
    if(!roll){at(0,-66-55*sin(dive*pi)+dive*28);ctx.rotate(mix(.5,2.1,dive));stretched(.15);restore();}
    else{at(0,-32);ctx.rotate(roll*2*pi);tucked();restore();}
  }else if(ai==='spring'){
    // Hands down, body arched, feet over.
    const arch=sin(k*pi);
    at(0,-70-26*arch);ctx.rotate(ease(k)*2*pi);stretched(arch);restore();
  }else if(ai==='grab'||ai==='sway'||ai==='tear'){
    const a=ai==='sway'?rings.a*e.dir:0;
    at(0,-157);ctx.rotate(-a);ctx.translate(0,157);
    for(const i of [-1,1]){
      const x=i*9-26*a+(ai==='tear'?10:0);
      limb([[i*5,-62],[i*8+8*a+6,-34],[x,-8]],15,i<0?suitDark:suit);shoe(x,0,trainer,.4);
    }
    torso(0,-62);teacherHead(2,-133,{angry:true});
    for(const i of [-1,1]){limb([[i*13,-112],[i*23,-136],[i*21,-157]],13,i<0?suitDark:suit);hand(i*21,-159);}
    if(rings.torn)hoopsAt([-21,-175],[21,-175]);
    restore();
  }else if(ai==='leap'){
    at(0,-62);ctx.rotate(-.35+.2*k);ctx.translate(0,62);
    limb([[-5,-62],[-22,-44],[-34,-64]],15,suitDark);shoe(-36,-62,trainer,1.2);
    limb([[-13,-112],[-36,-118],[-54,-104]],13,suitDark);hand(-55,-103);
    torso(0,-62);teacherHead(4,-133,{angry:true,open:true});
    const heel=clamp((k-.35)*3,0,1);
    limb([[5,-62],[mix(24,26,heel),mix(-84,-44,heel)],[mix(34,44,heel),mix(-116,-14,heel)]],16,suit);
    shoe(mix(36,46,heel),mix(-112,-4,heel),trainer,mix(-1.2,-.5,heel));
    limb([[13,-112],[38,-124],[56,-140]],13,suit);hand(57,-141);
    hoopsAt([-55,-103],[57,-141]);restore();
  }else if(ai==='spin'){
    const turn=cos(e.walk),wide=Math.abs(turn)<.25?.25*(turn<0?-1:1):turn;
    at(0,0,wide,1);legs(e,-62,15,suit,trainer,0,11);torso(0,-62);teacherHead(2,-133,{angry:true,open:true});
    for(const i of [-1,1]){limb([[i*13,-112],[i*42,-112],[i*66,-104]],13,suit);hand(i*68,-104);}
    hoopsAt([-68,-104],[68,-104]);restore();
    for(let i=0;i<3;i++){
      at(0,-104+i*16,1,.22);ctx.beginPath();ctx.arc(0,0,98-i*9,e.walk*1.6+i*2,e.walk*1.6+i*2+2.5);
      ctx.strokeStyle=['#ffe7b4cc','#d9a45f99','#ffffff66'][i];ctx.lineWidth=9-i*2;ctx.stroke();restore();
    }
  }else if(ai==='warn'){
    // Straight into the camera, an O on his lips, one finger up.
    for(const i of [-1,1]){
      limb([[i*7,-62],[i*11,-34],[i*13,-8]],16,suit);at(i*13,0,i,1);shoe(0,0,trainer);restore();line(i*15,-56,i*19,-14,ivory,2.4);
    }
    limb([[-16,-112],[-35,-88],[-20,-66]],14,suit);torso(0,-62,0,true);hand(-18,-64);
    const wag=3*sin(time*9);
    limb([[16,-112],[39,-96],[41,-126]],14,suit);
    line(41+wag*.3,-134,42+wag,-157,ink,9.5);line(41+wag*.3,-134,42+wag,-156,teacherSkin,5.6);circle(41,-131,9,teacherSkin,ink,2);
    for(let i=0;i<3;i++)line(36,-134+i*4,46,-134+i*4,'#a56a49',1.3);
    frontHead(0,-135);
  }else{
    const run=(ai==='run'||ai==='idle')&&Math.abs(e.vx)>30,throwing=ai==='throw',load=ai==='wind',tired=ai==='rest',rise=ai==='rise'?1-k:0;
    legs(e,-62,15.5,suit,trainer,run?27:0,load&&e.move==='kick'?20:14);
    at(0,-62);ctx.rotate(run?.26:throwing?.22:load?-.12:tired?.18:rise*.9);ctx.translate(0,62);
    const s=sin(e.walk)*16,far=run?[-28,-86+s*.4,-12,-72+s]:throwing?[-28,-92,-40,-76]:load?[-32,-100,-30,-128]:[-24,-86,-16,-64];
    const near=run?[26,-86-s*.4,42,-92-s]:throwing?[36,-112,62,-108]:load?(e.move==='ball'?[-6,-134,-20,-152]:[34,-100,44,-128]):tired?[24,-84,14,-62]:[26,-88,30,-64];
    limb([[-13,-112],far.slice(0,2),far.slice(2)],13,suitDark);hand(far[2],far[3]);
    torso(0,-62);teacherHead(4,-133,{angry:!tired,open:load||throwing||tired,tilt:tired?.12*sin(time*8):0});
    limb([[13,-112],near.slice(0,2),near.slice(2)],13.5,suit);hand(near[2],near[3]);
    if(load&&e.move==='ball')circle(near[2]-2,near[3]-19,17,'#d9442f',ink,2.6);
    hoopsAt(far.slice(2),near.slice(2));restore();
    if(e.dizzy)for(let i=0;i<4;i++){const a=time*5+i*pi/2;jewel(14+cos(a)*30,-166+sin(a)*8,4.5,'#ffe48a');}
  }
  restore();

  function hoopsAt(...hands){if(e.hoops)for(const [x,y] of hands){at(x,y+13);hoop();restore();}}
  function torso(x,y,turn=0,front=false){
    const mid=front?0:4;
    at(x,y);ctx.rotate(turn);
    shape('M-8 -60V-70H9V-60Z','#b97e5b',ink,2);
    shape('M-19 -58Q-27 -30 -19 5Q0 11 20 5Q27 -30 18 -58Q0 -64 -19 -58Z',vertical(-58,64,'#d0343c',suit,suitDark),ink,2.8);
    shape('M-10 -60L'+mid+' -44L'+(front?10:13)+' -60Z',ivory,ink,1.6);line(mid,-44,mid,5,'#5f1017',2);
    line(-20,2,20,2,ivory,3);line(-20,-40,-22,-14,ivory,2.4);line(20,-40,22,-14,ivory,2.4);
    // The whistle of authority.
    line(-7,-58,mid+1,-32,'#26314c',1.8);line(9,-58,mid+1,-32,'#26314c',1.8);circle(mid+1,-29,4.6,gold,ink,1.6);restore();
  }
  // One long arched line, as gymnasts do it. Used for the dive and the handspring.
  function stretched(arch){
    const b=arch*34,x=arch*14;
    for(const i of [-1,1]){limb([[i*3,0],[-b*.5+i*4,30],[-b*1.4+i*7,58]],15,i<0?suitDark:suit);shoe(-b*1.5+i*7,67,trainer,.9+arch*.5);}
    limb([[x-11,-50],[x-13,-76],[x-9-b*.4,-100]],13,suitDark);hand(x-9-b*.4,-103);
    torso(0,0,arch*.3);teacherHead(x+5,-72,{});
    limb([[x+11,-50],[x+13,-76],[x+9-b*.4,-102]],13,suit);hand(x+9-b*.4,-105);
  }
  function tucked(){
    limb([[-10,18],[20,-2],[8,24]],15,suitDark);shoe(6,30,trainer,.3);
    shape('M-24 16Q-35 -14 -10 -27Q18 -32 27 -8Q31 14 12 25Q-10 31 -24 16Z',suit,ink,2.8);line(-24,-2,-12,-21,ivory,2.4);
    teacherHead(16,-16,{tilt:1.1});limb([[-8,-14],[12,8],[20,18]],12,suit);hand(20,18);
  }
}
function hoop(){circle(0,0,17,null,ink,9);circle(0,0,17,null,'#d9a45f',5.4);circle(0,0,18.6,null,'#f5d397',1.4);}
function teacherHead(x,y,{angry,open,tilt=0}){
  at(x,y);ctx.rotate(tilt);
  shape('M-17 -7Q-17 -23 2 -23Q19 -22 19 -6L23 2L19 5Q18 19 6 20Q-11 19 -15 7Z',teacherSkin,ink,2.4);
  shape('M-18 4Q-24 -27 1 -30Q21 -30 21 -13Q11 -20 -1 -17Q-9 -15 -10 -1L-13 6Z',grey,ink,2.2);
  shape('M-6 -25Q6 -29 16 -20M-13 -18Q-16 -10 -14 -2',null,'#e6e9ea',2);
  circle(-11,2,4.4,teacherSkin,'#a56a49',1.5);
  for(const a of [6,15]){circle(a,-4,3.2,'#fff',ink,.8);circle(a+1,-4,1.7,ink);}
  if(angry){line(0,-12,9,-8,'#8e9396',4);line(12,-8,21,-12,'#8e9396',4);}else{line(1,-11,9,-11,'#8e9396',4);line(12,-11,20,-11,'#8e9396',4);}
  if(open)shape('M5 11Q12 9 18 11Q18 17 12 17Q6 17 5 11Z','#4b1010',ink,1.4);else line(6,14,17,14,'#7a4632',2);
  shape('M3 10Q11 3 21 9Q16 12 12 10Q7 13 3 10Z',grey,ink,1.2);restore();
}
function frontHead(x,y){
  at(x,y);ctx.rotate(.04*sin(time*5));
  for(const i of [-1,1])circle(i*19,0,5,teacherSkin,ink,2);
  shape('M-19 -8Q-19 -25 0 -25Q19 -25 19 -8Q19 14 9 20Q0 24 -9 20Q-19 14 -19 -8Z',teacherSkin,ink,2.6);
  shape('M-20 -3Q-25 -31 0 -32Q25 -31 20 -3Q17 -17 6 -18Q-6 -15 -12 -18Q-17 -14 -20 -3Z',grey,ink,2.3);
  shape('M-12 -25Q-2 -30 10 -26',null,'#eef0f0',2);
  for(const i of [-1,1]){circle(i*7.5,-4,5,'#fff',ink,1.6);circle(i*7.5,-4,2.1,ink);line(i*3,-13,i*13,-12,'#8e9396',4);}
  line(-1,0,-2,5,'#a56a49',2);line(-2,5,2,5,'#a56a49',2);
  shape('M-11 9Q0 3 11 9Q6 12 0 10Q-6 12 -11 9Z',grey,ink,1.2);
  circle(0,15,4.6+.5*sin(time*13),'#4b1010',ink,1.8);restore();
}

// --- The ILA buff: a rune circle, a pillar of light and letters that slam together. ---
const ilaColors=['#ffffff','#d8ff8a','#ffbf2f'];
function ilaBuff(e){
  const t=time-(e.cast??-9),on=clamp(e.ila*2,0,1);
  if(!(e.ila>0))return;
  at(e.x,ground);
  // For as long as it lasts: runes on the floor, rising leaves and small orbiting letters.
  save();ctx.globalAlpha=on;
  at(0,-2,1,.2);ctx.rotate(time*.9);
  const r=92+9*sin(time*4);
  circle(0,0,r,null,'#5dff9b',5);circle(0,0,r-16,null,'#ffd23f',3);
  for(let i=0;i<6;i++){
    at(cos(i*pi/3)*(r-8),sin(i*pi/3)*(r-8));ctx.rotate(i*pi/3+pi/2);shape('M-7 7L0 -9L7 7ZM-4 2H4',null,'#eaffd0',3);restore();
  }
  restore();
  glow(0,-70,120,'#3dff8a30');
  for(let i=0;i<14;i++){
    const f=(time*.7+i/14)%1,a=i*2.4+time*1.8,x=cos(a)*(62-18*f);
    ctx.globalAlpha=on*Math.min(1,f*6)*(1-f);at(x,-f*190);ctx.rotate(a);shape('M0 -8Q8 0 0 8Q-8 0 0 -8Z',i%3?'#7dffad':'#ffd85a');restore();
  }
  for(let i=0;i<3;i++){
    const a=time*2.6+i*2.094,depth=.75+.25*sin(a);
    ctx.globalAlpha=on*depth;at(cos(a)*66,-88+sin(a)*15,depth);inked('ILA'[i],0,0,25,ilaColors,'#0b3a1c');restore();
  }
  for(const born of e.heals||[]){
    const s=time-born;if(s>1)continue;
    ctx.globalAlpha=clamp((1-s)*2,0,1);inked('+3',58+12*sin(born*9),-120-s*52,21,['#ffffff','#a9ffb9','#2fdc6a'],'#06280f');
  }
  restore();
  if(t<1.7){
    // The word stands above the speech bubble's place, so he shouts first and it slams in over him.
    const fade=clamp((1.7-t)*2.6,0,1),slam=t>.3?Math.exp(-(t-.3)*9):0,high=-318;
    save();ctx.globalAlpha=fade;ctx.globalCompositeOperation='screen';
    const w=74*Math.min(1,t*6)*(1+.07*sin(time*40)),g=ctx.createLinearGradient(-w,0,w,0);
    ['#26d36a00','#26d36a88','#fff6b8cc','#26d36a88','#26d36a00'].forEach((c,i)=>g.addColorStop([0,.3,.5,.7,1][i],c));
    box(-w,-520,2*w,520,g);
    if(t>.3)for(let i=0;i<2;i++){
      const f=clamp((t-.3-i*.14)*1.7,0,1);circle(0,high,30+f*170,null,'rgba(190,255,150,'+(1-f)+')',9*(1-f)+1);
    }
    for(let i=0;i<16;i++){
      at(0,high);ctx.rotate(i*pi/8+time*.8);ctx.globalAlpha=fade*.45;shape('M34 -5L'+(i%2?150:95)+' 0L34 5Z',i%2?'#ffd23f':'#58ff9c');restore();
    }
    restore();
    save();ctx.shadowColor='#59ff8f';ctx.shadowBlur=26;
    // Horns and feathers around the word.
    for(const i of [-1,1]){
      ctx.globalAlpha=fade*clamp((t-.25)*5,0,1);
      at(0,high,i*(1+.4*slam),1+.4*slam);
      for(let j=0;j<3;j++){
        at(106+j*11,34-j*4);ctx.rotate(-.5-j*.25);shape('M0 0Q8 18 0 42Q-8 18 0 0Z',['#e8513a','#ffd23f','#49d17d'][j],'#2b1605',2);restore();
      }
      shape('M98 18Q142 8 136 -44Q160 6 120 36Q104 42 94 34Z',vertical(-44,80,'#fff6d0','#d9a94a','#7a4a1a'),'#2b1605',3);
      restore();
    }
    for(let i=0;i<3;i++){
      // Each letter spirals in from its own side.
      const c=ease(clamp((t-i*.06)/.28,0,1)),a=(1-c)*4+i*2.1,far=(1-c)*210;
      at((i-1)*60+cos(a)*far,high+sin(a)*far*.7,(.5+.5*c)*(1+.55*slam));
      ctx.rotate((1-c)*5+.05*sin(time*9+i));ctx.globalAlpha=fade*c;
      inked('ILA'[i],0,0,82,ilaColors,'#0b3a1c');restore();
    }
    restore();
  }
  restore();
}

// --- The building. ---
const gym=1370;
function sky(){
  box(0,0,W,H,vertical(0,H,'#1b2420','#28352c','#161d19'));
  // Tall windows of the far wall with the storm behind them.
  const scroll=Math.max(0,camX-begin()+470)*.45;
  for(let i=0;i<7;i++){
    const n=i+Math.floor(scroll/290),x=n*290-scroll-40;
    box(x,70,176,300,'#0a0f12');box(x+7,77,162,286,vertical(77,286,flash>0?'#b9d3ea':'#27415e',flash>0?'#8fb0cf':'#16283d'));
    if(n%4===1){glow(x+118,140,70,'#f2ecd055');circle(x+118,140,25,'#f2ecd0');}
    for(let j=0;j<14;j++){const f=(time*1.7+randomAt(n*9+j))%1;line(x+12+randomAt(j+n)*150,80+f*270,x+9+randomAt(j+n)*150,94+f*266,'#bfdcf055',1.2);}
    line(x+88,77,x+88,363,'#0a0f12',7);line(x+7,190,x+169,190,'#0a0f12',7);
    shape('M'+(x+10)+' 370L'+(x-40)+' 720H'+(x+150)+'L'+(x+166)+' 370Z','rgba(150,190,225,'+(flash>0?.09:.04)+')');
    box(x-8,366,192,13,'#39463c');
  }
}
function floor(){
  box(camX-10,ground,W+20,400,vertical(ground,300,'#8a5a30','#4b2e18','#160d07'));
  line(camX-10,ground,camX+W+10,ground,'#d9a566',3);
  for(let i=Math.floor(camX/74)-3;i<camX/74+21;i++){
    const x=i*74,k=(x-camX-640)*.35;
    line(x,ground+3,x+k,ground+210,'#2c190cb0',2);
    if(randomAt(i)>.45)line(x+20,ground+18+randomAt(i+9)*60,x+62,ground+18+randomAt(i+9)*60,'#e0ac6a30',2);
  }
  for(const y of [34,84,150])line(camX-10,ground+y,camX+W+10,ground+y,'#2c190c8c',2);
  const g=Math.max(camX-10,begin()+gym);
  if(camX+W>g){box(g,ground+12,W+40,6,'#e8e2cfb0');box(g,ground+52,W+40,7,'#c23b30a0');}
}
function locker(x,c,i){
  box(x,ground-186,50,186,ink);box(x+2,ground-184,46,182,c);line(x+5,ground-182,x+5,ground-4,'#ffffff24',2);
  for(let k=0;k<4;k++)line(x+13,ground-170+k*7,x+37,ground-170+k*7,'#0a0f12a0',2.4);
  circle(x+40,ground-96,3.4,'#c9c3ae',ink,1);
  if(i%5===2)label('VI.B',x+25,ground-128,12,'#f2ead0');
  if(i%7===3)shape('M'+(x+12)+' '+(ground-60)+'l8 -9l8 12l9 -10',null,'#f2ead066',2);
}
function back(){
  const left=begin(),see=(x,r)=>left+x>camX-r&&left+x<camX+W+r;
  // Painted dado along the whole building.
  box(camX-20,ground-206,W+40,206,vertical(ground-206,206,'#36594b','#24402f'));line(camX-20,ground-206,camX+W+20,ground-206,'#d8c894',4);
  for(const [from,n,c] of [[70,3,0],[470,5,1],[1010,6,2]])for(let i=0;i<n;i++)if(see(from+i*50,60))locker(left+from+i*50,['#3c6478','#7a4b38','#58623a'][(c+(i%3===0))%3],i+c);
  if(see(330,160)){
    box(left+268,ground-228,128,228,ink);box(left+274,ground-222,116,222,'#6b4326');box(left+288,ground-206,88,72,'#1a2b2e');box(left+288,ground-120,88,100,'#7d5130');
    circle(left+378,ground-104,5,gold,ink,1.5);box(left+284,ground-255,96,23,'#e9dfc0');label('IGAZGATÓ',left+332,ground-243,15,'#2a2118',0,'Arial');
  }
  if(see(860,210)){
    box(left+736,ground-352,246,142,'#5b3b20');box(left+745,ground-343,228,124,'#173327');
    label('Ki hiányzik?',left+859,ground-315,23,'#eef3e6');label('1.  Te.',left+820,ground-280,21,'#eef3e6');label('2 · 2 = 5',left+880,ground-248,19,'#dfe9d899');
    line(left+772,ground-213,left+806,ground-213,'#f4f4ee',4);
  }
  if(see(1340,60))box(left+1318,ground-560,44,560,vertical(ground-560,560,'#141b17','#2b382f'));
  if(camX+W>left+gym){
    // Wall bars.
    for(const x of [1410,1520,1960,2070])if(see(x+50,80)){
      for(const i of [0,94])box(left+x+i,ground-252,9,252,'#8a5a30');
      for(let k=0;k<11;k++){line(left+x+4,ground-240+k*21,left+x+99,ground-240+k*21,ink,7);line(left+x+4,ground-241+k*21,left+x+99,ground-241+k*21,'#cf9556',4);}
    }
    if(see(1500,130)){box(left+1398,ground-300,206,34,'#b3262e');label('TORNATEREM',left+1501,ground-282,22,'#fff4d8',2);}
    if(see(2250,150)){
      box(left+2180,ground-372,112,78,'#efe9d9');box(left+2212,ground-344,48,36,'#c23b30');box(left+2217,ground-339,38,28,'#efe9d9');
      line(left+2212,ground-300,left+2260,ground-300,ink,8);line(left+2212,ground-300,left+2260,ground-300,'#e2602f',5);
      for(let i=0;i<6;i++)line(left+2213+i*9,ground-298,left+2221+i*6,ground-258,'#f2eddc',1.6);
    }
    if(see(1780,160)){
      box(left+1630,ground-18,290,18,ink);box(left+1633,ground-16,284,14,vertical(ground-16,14,'#3d6fa5','#234468'));
      for(let i=1;i<4;i++)line(left+1633+i*71,ground-16,left+1633+i*71,ground-2,'#18314c',2);
    }
  }
  // A veil keeps the furniture behind the fighters.
  box(camX-20,ground-380,W+40,380,vertical(ground-380,380,'#0a0f0d00','#0a0f0d70','#0a0f0d70'));
  // The rings. Once torn, only frayed ropes remain.
  if(see(ringX()-left,260)){
    line(ringX()-70,ropeTop,ringX()+70,ropeTop,ink,16);line(ringX()-70,ropeTop,ringX()+70,ropeTop,'#5d6a63',9);
    for(const i of [-1,1]){
      const x0=ringX()+i*22,long=rings.torn?170+i*18:ropeLength-16,a=rings.torn?.12*sin(time*3+i)*Math.exp((rings.torn-time)*.5):rings.a;
      const x=x0+sin(a)*long,y=ropeTop+cos(a)*long;
      line(x0,ropeTop,x,y,ink,7);line(x0,ropeTop,x,y,'#d8c7a0',3.6);
      if(rings.torn){for(const j of [-1,0,1])line(x,y,x+j*6,y+11,'#d8c7a0',1.8);continue;}
      at(x,y);ctx.rotate(-a);ctx.translate(0,17);hoop();restore();
    }
  }
  // What is left of the bicycle.
  if(leftBike){at(leftBike.x,ground,leftBike.dir,1);ctx.rotate(-.16);bicycle(.4,false);restore();}
}
function front(){for(const e of enemies)if(e.kind==='mokus')ilaBuff(e);}

audio.extend(({noise,note,bell})=>({fx:{
  pages(t){for(let i=0;i<7;i++)noise(3000+i*250,'bandpass',.2,.05,.004,t+i*.07);},
  jab(t){noise(1500,'bandpass',.26,.11,.01,t);note(210,.1,.09,.004,t,'triangle',120);},
  jipoYell(t){for(const [d,f] of [[0,205],[.2,235],[.4,220],[.62,265],[.85,190],[1.05,170]]){note(f,.2,.18,.012,t+d,'sawtooth',f*.8);noise(1300,'bandpass',.34,.14,.01,t+d);}},
  knifeOut(t){noise(5200,'highpass',.28,.2,.03,t);note(2100,.07,.3,.01,t+.06,'triangle',3000);},
  knifeSnap(t){noise(4300,'highpass',.5,.12,.001,t);for(let i=0;i<5;i++)note(2600-i*260,.08,.12,.001,t+i*.04,'triangle');},
  bikeBell(t){for(const d of [0,.13,.26,.5,.63]){note(2350,.1,.34,.001,t+d,'sine',2330);note(3520,.05,.2,.001,t+d);}},
  bikeGo(t){noise(900,'bandpass',.22,1.3,.2,t);for(let i=0;i<16;i++)noise(3600,'bandpass',.14,.025,.001,t+i*.07);},
  bikeBrake(t){note(1900,.07,.5,.03,t,'sawtooth',1350);noise(2600,'bandpass',.26,.45,.02,t);},
  bikeStand(t){noise(1700,'bandpass',.4,.16,.002,t);note(420,.16,.3,.002,t+.04,'triangle',260);},
  spoke(t){note(880+Math.random()*320,.15,.28,.001,t,'triangle',520);noise(3300,'bandpass',.3,.07,.001,t);},
  chainsaw(t){for(let i=0;i<14;i++){note(92+i%2*16,.1,.09,.004,t+i*.065,'sawtooth',120);noise(2700,'bandpass',.16,.05,.002,t+i*.065);}},
  ila(t){
    // A horn, a drum and a shimmer.
    for(const [f,d] of [[196,0],[294,.1],[392,.2],[588,.3]]){note(f,.1,1.2,.05,t+d,'sawtooth',f*1.01);note(f*2,.05,1.1,.04,t+d,'triangle');}
    note(120,.5,.5,.002,t+.3,'sine',40);noise(600,'lowpass',.6,.3,.003,t+.3);
    for(let i=0;i<12;i++)note(1175*(1+i%4*.25),.04,.4,.004,t+.35+i*.06);
    bell(784,.08,t+.32);
  },
  whistle(t){for(let i=0;i<12;i++)note(2500+i%2*220,.09,.06,.004,t+i*.042,'triangle');noise(2600,'bandpass',.1,.5,.01,t);},
  teacher(t){for(const [d,f] of [[0,150],[.26,165],[.8,130],[1,140],[1.2,150],[1.42,128],[1.7,144],[1.95,160],[2.3,172],[2.5,118]]){note(f,.2,.2,.015,t+d,'sawtooth',f*.8);noise(800,'bandpass',.34,.16,.015,t+d);}},
  ringCreak(t){for(let i=0;i<3;i++)note(250+i*30,.08,.42,.08,t+i*.5,'sawtooth',180);noise(900,'bandpass',.1,1.2,.2,t);},
  ringTear(t){noise(1500,'bandpass',.7,.3,.002,t);noise(300,'lowpass',.9,.4,.004,t+.05);note(180,.3,.4,.003,t,'triangle',60);},
  hoops(t){noise(700,'bandpass',.3,.4,.15,t);note(150,.07,.36,.12,t,'triangle',230);},
  bounce(t){note(190,.28,.16,.002,t,'sine',85);noise(600,'lowpass',.25,.07,.002,t);}
},tunes:{gym:{step:60/126/4,steps:64,play(n,t){
  // Marching drums, a stubborn bass and a school bell that will not stop.
  const root=[110,110,130.8,98][n>>4],step=[1,0,1,0,1.5,0,1,1.78,0,1,0,1.5,0,1.33,1.19,0][n%16];
  if(step)note(root*step,.2,.13,.004,t,'sawtooth',root*step*.99);
  if(n%8===0||n%16===6)note(130,.6,.2,.002,t,'sine',42);
  if(n%8===4||n%16===15||n%16===13)noise(2100,'bandpass',n%8===4?.42:.18,.12,.002,t);
  if(n%2===0)noise(8200,'highpass',.06,.035,.001,t);
  const lead=[440,0,0,523.3,0,0,440,0,392,0,0,330,0,0,392,0][n%16];
  if(n>=32&&lead)note(lead*(n>=48?1.122:1),.05,.22,.008,t,'square');
  if(n%32===30)for(let i=0;i<3;i++)note(1760,.05,.07,.001,t+i*.04,'triangle');
}}}}));
})();
