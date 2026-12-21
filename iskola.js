// Stage 6: the school at midnight. Biting textbooks, its staff and pupils, Brown Jipo, the Fuckos gyerek and the PE teacher.
(()=>{
const land=5,begin=()=>gates[land-1];
const u=progress,ease=smooth,face=faceHero,shadow=groundShadow;
// The gymnastic rings hang from the ceiling until the teacher tears them off.
const ropeTop=ground-560,ropeLength=305,hangLength=ropeLength+170;
const ringX=()=>gates[land]-640;
let rings={a:0,torn:0};
lands[land]={
  rain:false,joint:1060,hint:'Becsöngettek. Igazolatlan hiányzás nincs.',
  waiting(e){
    const bj=enemies.find(o=>o.kind==='jipo'&&o.hp>0);
    if(!bj)return false;
    return e===bj?enemies.some(o=>o.hp>0&&o.home<bj.home):e.home>bj.home;
  },
  enter(left,right){
    rings={a:0,torn:0};
    shelf(left+250,left+420,92,true);shelf(left+545,left+715,174,true);
    return [[480,'book'],[790,'csuzlis'],[1080,'jipo'],[1235,'szekreny'],[1400,'gondnok'],[1515,'csuzlis'],[1625,'szekreny'],[1800,'fuckos']]
      .map(([x,kind])=>enemy(left+x,kind)).concat(enemy(right-420,'tanar'));
  },
  tick(dt){
    const t=enemies.find(e=>e.kind==='tanar');
    if(!t||!['grab','sway','tear'].includes(t.ai))rings.a*=Math.exp(-1.6*dt);
  },
  sky,floor,back
};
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

// The PE teacher. Rings, a dodgeball, and below half health the rings come along, rope and all.
const grunt='Hoho! Bepótoljuk az igazolatlan tesit most, te kis buzi!';
// Hands on the rings, the body follows the ropes.
function hang(e){e.x=ringX()+Math.sin(rings.a)*hangLength;e.y=ropeTop+Math.cos(rings.a)*hangLength;}
// How far the hoops fly on their ropes while he spins.
const hoopReach=205;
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
      e.move=(e.hoops?['spin','lash','kick']:['rings','ball','rings'])[e.n++%3];
      if(e.move==='rings')setAi(e,'run',9);
      else{e.range=e.move==='lash'?300:0;setAi(e,'wind',{spin:1,lash:.8}[e.move]||.6,e.move==='spin'?'whistle':'warn');}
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
      else if(e.move==='lash'){e.hit=false;setAi(e,'swing',.5,'hoops');}
      else if(e.move==='kick')leap(e);
      else{ball(e);setAi(e,'throw',.3,'knife');}
    }else if(e.ai==='swing'){
      // The hoop flies out on its rope and is pulled back.
      if(!e.hit&&u(e)>.25&&u(e)<.75&&inReach(e,300,104)){e.hit=true;damageHero(e,22);}
      if(e.ai==='swing'&&e.timer<=0)setAi(e,'rest',1.1);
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
      roam(e,e.dir*Math.min(172,dist*7),dt);e.walk+=dt*9;ram(e,75);
      e.beat=(e.beat||0)+dt;if(e.beat>.42){e.beat=0;audio.fx('hoops');}
      if(dist<hoopReach&&ground-hero.y<150)damageHero(e,15);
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
  if(!e.active){e.kind==='bj'?squat():pushUp();return;}
  if(e.ai==='pipe'){squat(u(e));return;}
  const ai=e.ai,k=u(e),run=(ai==='idle'||ai==='wind')&&Math.abs(e.vx)>60,up=ai==='up'?ease(clamp(k*2.2,0,1)):1,loud=ai==='up';
  const hit=ai==='swing'?sin(Math.min(1,k*1.25)*pi*.62+.5):0,bounce=ai==='idle'||ai==='wind'?3*Math.abs(sin(time*9)):0,s=sin(e.walk);
  save();ctx.scale(1,.62+.38*up);
  legs(e,-58,13,'#4b5563','#e9e6df',run?25:0,15);
  at(0,-58-bounce);ctx.rotate(run?.26:ai==='swing'?.2:loud?-.1:ai==='rest'?.16+.04*sin(time*10):.04);
  const far=ai==='swing'&&!e.other&&!e.knife&&e.kind!=='bj'?[8+30*hit,-42,26+50*hit,-44]:run?[-24,-24+12*s,-6,-14+16*s]:ai==='rest'?[-16,-22,-8,-2]:[-2,-26,18,-46];
  const yard=e.kind==='bj',lash=yard&&e.chain&&(ai==='wind'||ai==='swing');
  const near=lash?(ai==='wind'?[-4-10*k,-62,-14-16*k,-84]:[30,-52,56,-46]):yard&&ai==='swing'?[26+16*hit,-42,40+42*hit,-44]:ai==='swing'&&(e.other||e.knife)?[26+16*hit,-42,40+42*hit,-44]:run?[22,-24-12*s,38,-34-16*s]:ai==='rest'?[18,-22,14,0]:ai==='wind'?[4,-22,10,-44]:loud?[30,-30,44,-58]:[24,-24,32,-48];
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
  if(yard){
    grimeOn();
    if(lash)chain(near[2],near[3],ai==='swing'?k:-1);
    else{chainRoll(far[2],far[3]);knuckles(near[2],near[3]);}
    if(e.high)for(let i=0;i<3;i++){const f=(time*2+i/3)%1;ctx.globalAlpha=1-f;line(-26-f*20,-60+i*16,-12-f*16,-60+i*16,'#ff8a6a',2);}
    ctx.globalAlpha=1;
  }
  if(ai==='swing'&&!e.knife&&!lash)for(let i=0;i<3;i++)line(-30-i*9,-52+i*12,-8-i*4,-52+i*12,'#fff3d060',2.4);
  restore();restore();
}
function grimeOn(){
  // The tank top has seen better days.
  shape('M-9 -34q8 5 5 13q-8 3 -8 -5Z','#7b5a3a90');shape('M4 -10q8 -2 7 7q-6 3 -9 -2Z','#7b5a3a90');line(6,-44,11,-36,ink,1.6);
}
// Four rusty rings over the fist.
function knuckles(x,y){
  at(x,y);shape('M-3 -10H9Q14 0 9 10H-3Z','#8d4a2a',ink,2);
  for(let i=0;i<4;i++){circle(7,-7.5+i*4.8,3.5,'#b56a38',ink,1.5);circle(7,-7.5+i*4.8,1.2,'#4b2415');}
  shape('M10 -8l7 2l-6 3M10 1l7 2l-6 3',null,'#d89a5a',2);line(0,-7,3,-7,'#e0a868',1.6);restore();
}
function links(points){
  for(let i=1;i<points.length;i++)line(...points[i-1],...points[i],ink,7.4);
  for(let i=1;i<points.length;i++)line(...points[i-1],...points[i],i%2?'#a65a2e':'#6e6a64',4.4);
  for(const [x,y] of points)circle(x,y,1.5,'#e0b07a');
}
function chainRoll(x,y){links(Array.from({length:9},(_,i)=>[x+6*sin(i*1.1)-2,y+4+i*4.6+2*sin(time*6+i)]));}
// Behind his back while he winds up, then straight out at the hero.
function chain(x,y,k){
  const n=20,out=k<0?0:sin(Math.min(1,k*1.5+.12)*pi*.62);
  links(Array.from({length:n},(_,i)=>{
    const f=i/(n-1);
    if(k<0)return [x-f*46-10*sin(f*5+time*9),y+f*86+6*sin(f*8+time*13)];
    return [x+f*168*out,y+12*sin(f*6-k*9)*(1-out*.6)-40*(1-out)*f];
  }));
  if(k>=0)for(let i=0;i<3;i++)line(x+30+i*12,y-16+i*9,x+120*out+i*14,y-14+i*9,'#ffe0b050',2.4);
  circle(x,y,7.6,brown,ink,2);
}
// Squatting by a tyre, waiting. With k he lights his glass pipe and draws on it.
function squat(k=-1){
  const draw=k>.22&&k<.68?1:0,blow=clamp((k-.68)/.32,0,1),b=sin(time*2.4);
  groundShadow(52);
  for(const [i,c] of [[-1,'#3c4552'],[1,'#4b5563']]){limb([[i*6-8,-30],[i*9+17,-41],[i*9+4,-10]],13,c);shoe(i*9+2,0,'#e9e6df');}
  at(-6,-32+b);ctx.rotate(.14-.28*blow);
  limb([[-10,-46],[-4,-24],[22,-20]],10,brownDark);
  shape('M-6 -60V-48Q0 -43 7 -48V-60Z',brownDark,ink,2);shape('M-13 -51Q0 -57 12 -51L15 -41H-15Z',brown,ink,2);
  shape('M-15 -50L-9 -52Q0 -37 8 -52L14 -50Q17 -28 13 1Q0 6 -13 1Q-18 -28 -15 -50Z','#e3dfd2',ink,2.4);grimeOn();
  jipoHead(0,-71,false,false,k<0?.1:-.3*blow);
  const hand=k<0?[25,-18]:[33,-66+8*blow];
  limb([[12,-46],[25,-34],hand],10.5,brown);
  if(k>=0){
    at(hand[0]-8,hand[1]);line(-8,3,18,-3,ink,6);line(-8,3,18,-3,'#cfe6ec',3);circle(22,-6,7.5,'#d8eef3c0',ink,2);shape('M17 -4Q22 2 27 -4Z','#6b5a45');
    if(draw){glow(22,-4,26+6*sin(time*18),'#ff8a3ac0');at(22,12);box(-4,0,8,13,'#2f7fc0');flame(0,-1,.34);restore();}
    restore();
    if(blow)for(let i=0;i<9;i++){const f=(time*.8+i/9)%1;ctx.globalAlpha=(1-f)*.7*Math.min(1,blow*3)*clamp((1-blow)*6,0,1);circle(20+f*70,-62-f*46+8*sin(i*2+time*2),5+f*17,'#e6ecef');}
    ctx.globalAlpha=1;
  }else chainRoll(hand[0],hand[1]);
  circle(...hand,7.4,brown,ink,2);restore();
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
    const a=ai==='grab'||rings.torn?0:rings.a*e.dir;
    ctx.rotate(-a);
    for(const i of [-1,1]){
      const x=i*9-26*a+(ai==='tear'?10:0);
      limb([[i*5,-62],[i*8+8*a+6,-34],[x,-8]],15,i<0?suitDark:suit);shoe(x,0,trainer,.4);
    }
    torso(0,-62);teacherHead(2,-133,{angry:true});
    for(const i of [-1,1]){
      // The grip is on the lower rim, 18 pixels beyond the rope length.
      const x=i*22*cos(a)/1.08,y=(ropeLength+18-hangLength+i*22*sin(a))/1.08;
      const grip=ai==='grab'?mix(-159,y,k):rings.torn?-159:y;
      limb([[i*13,-112],[i*27,(-112+grip)/2],[x,grip]],13,i<0?suitDark:suit);hand(x,grip);
    }
    if(rings.torn)hoopsAt([-21,-159],[21,-159]);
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
    // The hoops fly around him on their ropes, one in front, one behind.
    const turn=cos(e.walk),wide=Math.abs(turn)<.3?.3*(turn<0?-1:1):turn,far=150*Math.min(1,k*9+.35);
    const hoopAt=i=>{const a=e.walk+(i?pi:0);return {x:cos(a)*far,y:-96+sin(a)*30,deep:sin(a),a};};
    const fly=h=>{
      const hx=cos(h.a)*44,hy=-112+sin(h.a)*5;
      rope(hx,hy,h.x,h.y,0);at(h.x+cos(h.a)*15,h.y+sin(h.a)*4,Math.max(.45,Math.abs(cos(h.a))),1);ctx.rotate(.5*sin(h.a));hoop();restore();
    };
    const both=[hoopAt(0),hoopAt(1)].sort((p,q)=>p.deep-q.deep);
    at(0,-96,1,.2);
    for(let i=0;i<2;i++)for(let j=0;j<5;j++){
      ctx.beginPath();ctx.arc(0,0,far+12-j*3,e.walk+i*pi-.28*(j+1),e.walk+i*pi-.28*j);ctx.strokeStyle='rgba(255,226,170,'+(.5-.09*j)+')';ctx.lineWidth=20-j*3;ctx.stroke();
    }
    restore();
    fly(both[0]);
    at(0,0,wide,1);legs(e,-62,15,suit,trainer,0,11);torso(0,-62);teacherHead(2,-133,{angry:true,open:true});
    for(const i of [-1,1]){limb([[i*13,-112],[i*32,-114],[i*46,-112]],13,suit);hand(i*47,-112);}
    restore();
    fly(both[1]);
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
    const run=(ai==='run'||ai==='idle')&&Math.abs(e.vx)>30,throwing=ai==='throw'||ai==='swing',load=ai==='wind',tired=ai==='rest',rise=ai==='rise'?1-k:0;
    legs(e,-62,15.5,suit,trainer,run?27:0,load&&e.move==='kick'?20:14);
    at(0,-62);ctx.rotate(run?.26:throwing?.22:load?-.12:tired?.18:rise*.9);ctx.translate(0,62);
    const s=sin(e.walk)*16,far=run?[-28,-86+s*.4,-12,-72+s]:throwing?[-28,-92,-40,-76]:load?[-32,-100,-30,-128]:[-24,-86,-16,-64];
    const near=run?[26,-86-s*.4,42,-92-s]:throwing?[36,-112,62,-108]:load?(e.move==='ball'?[-6,-134,-20,-152]:e.move==='lash'?[-10,-128,-26,-146]:e.move==='spin'?[18,-138,12,-164]:[34,-100,44,-128]):ai==='swing'?[38,-116,62,-112]:tired?[24,-84,14,-62]:[26,-88,30,-64];
    limb([[-13,-112],far.slice(0,2),far.slice(2)],13,suitDark);hand(far[2],far[3]);
    torso(0,-62);teacherHead(4,-133,{angry:!tired,open:load||throwing||tired,tilt:tired?.12*sin(time*8):0});
    limb([[13,-112],near.slice(0,2),near.slice(2)],13.5,suit);hand(near[2],near[3]);
    if(load&&e.move==='ball')circle(near[2]-2,near[3]-19,17,'#d9442f',ink,2.6);
    if(e.hoops&&(load&&e.move==='spin'||ai==='swing'||load&&e.move==='lash')){
      hoopsAt(far.slice(2));
      // One rope whirls overhead like a lasso, or shoots out at the hero.
      const a=time*13,out=sin(Math.min(1,k*1.25)*pi*.85),lash=ai==='swing';
      const x=lash?near[2]+30+190*out:near[2]+cos(a)*(34+50*k),y=lash?near[3]+6-14*sin(k*pi):near[3]-14+sin(a)*14;
      rope(near[2],near[3],x,y,lash?10*(1-out):4);at(x,y);ctx.rotate(lash?0:a);hoop();restore();
    }else hoopsAt(far.slice(2),near.slice(2));
    restore();
    if(e.dizzy)for(let i=0;i<4;i++){const a=time*5+i*pi/2;jewel(14+cos(a)*30,-166+sin(a)*8,4.5,'#ffe48a');}
  }
  restore();

  // At rest the hoops dangle from the ropes in his fists.
  function hoopsAt(...hands){
    if(!e.hoops)return;
    hands.forEach(([x,y],i)=>{
      const sway=.16*sin(time*4+i*2)-clamp(e.vx*e.dir*.0016,-.8,.8),long=ai==='leap'?58:Math.min(58,-22-y),px=x+sin(sway)*long,py=y+cos(sway)*long*(ai==='leap'?-1:1);
      rope(x,y,px,py,0);at(px,py+(ai==='leap'?-14:14));hoop();restore();
    });
  }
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
function rope(x,y,x2,y2,slack){
  const d='M'+x+' '+y+'Q'+(x+x2)/2+' '+((y+y2)/2+slack)+' '+x2+' '+y2;
  shape(d,null,ink,6.4);shape(d,null,'#d8c7a0',3.4);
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

// --- The building. ---
const gym=1970;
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
// Where the biting lockers stand in the row.
const mimics=[1235,1625];
function back(){
  const left=begin(),see=(x,r)=>left+x>camX-r&&left+x<camX+W+r;
  // Painted dado along the whole building.
  box(camX-20,ground-206,W+40,206,vertical(ground-206,206,'#36594b','#24402f'));line(camX-20,ground-206,camX+W+20,ground-206,'#d8c894',4);
  for(const [from,n,c] of [[70,3,0],[470,5,1],[1010,6,2],[1500,6,0]])for(let i=0;i<n;i++)if(see(from+i*50,60)){at(left+from+i*50,ground);locker(0,mimics.includes(from+i*50+25)?'#7a4b38':['#3c6478','#7a4b38','#58623a'][(c+(i%3===0))%3],mimics.includes(from+i*50+25)?0:i+c);restore();}
  if(see(330,160)){
    box(left+268,ground-228,128,228,ink);box(left+274,ground-222,116,222,'#6b4326');box(left+288,ground-206,88,72,'#1a2b2e');box(left+288,ground-120,88,100,'#7d5130');
    circle(left+378,ground-104,5,gold,ink,1.5);box(left+284,ground-255,96,23,'#e9dfc0');label('IGAZGATÓ',left+332,ground-243,15,'#2a2118',0,'Arial');
  }
  if(see(860,210)){
    box(left+736,ground-352,246,142,'#5b3b20');box(left+745,ground-343,228,124,'#173327');
    label('Ki hiányzik?',left+859,ground-315,23,'#eef3e6');label('1.  Te.',left+820,ground-280,21,'#eef3e6');label('2 · 2 = 5',left+880,ground-248,19,'#dfe9d899');
    line(left+772,ground-213,left+806,ground-213,'#f4f4ee',4);
  }
  if(see(1940,60))box(left+1918,ground-560,44,560,vertical(ground-560,560,'#141b17','#2b382f'));
  if(see(1405,90)){
    circle(left+1405,ground-300,38,ink);circle(left+1405,ground-300,33,'#efe9d9',gold,3);
    for(let i=0;i<12;i++){const a=i*pi/6;line(left+1405+cos(a)*26,ground-300+sin(a)*26,left+1405+cos(a)*30,ground-300+sin(a)*30,ink,2);}
    line(left+1405,ground-300,left+1405,ground-322,ink,4);line(left+1405,ground-300,left+1401,ground-327,ink,2.4);
  }
  if(see(1860,90)){
    box(left+1815,ground-340,92,122,'#e9dfc0');box(left+1821,ground-334,80,110,'#f6efd8');label('ELVESZETT',left+1861,ground-318,12,'#7c1f2b',0,'Arial');
    label('1 db cipő',left+1861,ground-294,13,'#2a2118');label('1 db diák',left+1861,ground-272,13,'#2a2118');label('(VI.B)',left+1861,ground-252,12,'#2a2118');
  }
  if(camX+W>left+gym){
    // Wall bars.
    for(const x of [2010,2120,2560,2670])if(see(x+50,80)){
      for(const i of [0,94])box(left+x+i,ground-252,9,252,'#8a5a30');
      for(let k=0;k<11;k++){line(left+x+4,ground-240+k*21,left+x+99,ground-240+k*21,ink,7);line(left+x+4,ground-241+k*21,left+x+99,ground-241+k*21,'#cf9556',4);}
    }
    if(see(2100,130)){box(left+1998,ground-300,206,34,'#b3262e');label('TORNATEREM',left+2101,ground-282,22,'#fff4d8',2);}
    if(see(2850,150)){
      box(left+2780,ground-372,112,78,'#efe9d9');box(left+2812,ground-344,48,36,'#c23b30');box(left+2817,ground-339,38,28,'#efe9d9');
      line(left+2812,ground-300,left+2860,ground-300,ink,8);line(left+2812,ground-300,left+2860,ground-300,'#e2602f',5);
      for(let i=0;i<6;i++)line(left+2813+i*9,ground-298,left+2821+i*6,ground-258,'#f2eddc',1.6);
    }
    if(see(2380,160)){
      box(left+2230,ground-18,290,18,ink);box(left+2233,ground-16,284,14,vertical(ground-16,14,'#3d6fa5','#234468'));
      for(let i=1;i<4;i++)line(left+2233+i*71,ground-16,left+2233+i*71,ground-2,'#18314c',2);
    }
  }
  // A veil keeps the furniture behind the fighters.
  box(camX-20,ground-380,W+40,380,vertical(ground-380,380,'#0a0f0d00','#0a0f0d70','#0a0f0d70'));
  // The rings. Once torn, only frayed ropes remain.
  if(see(ringX()-left,260)){
    line(ringX()-70,ropeTop,ringX()+70,ropeTop,ink,16);line(ringX()-70,ropeTop,ringX()+70,ropeTop,'#5d6a63',9);
    for(const i of [-1,1]){
      const x0=ringX()+i*22,long=rings.torn?88+i*16:ropeLength-16,a=rings.torn?.12*sin(time*3+i)*Math.exp((rings.torn-time)*.5):rings.a;
      const x=x0+sin(a)*long,y=ropeTop+cos(a)*long;
      line(x0,ropeTop,x,y,ink,7);line(x0,ropeTop,x,y,'#d8c7a0',3.6);
      if(rings.torn){for(const j of [-1,0,1])line(x,y,x+j*6,y+11,'#d8c7a0',1.8);continue;}
      at(x,y);ctx.rotate(-a);ctx.translate(0,17);hoop();restore();
    }
  }
}

audio.extend(({noise,note,bell})=>({fx:{
  pages(t){for(let i=0;i<7;i++)noise(3000+i*250,'bandpass',.2,.05,.004,t+i*.07);},
  jab(t){noise(1500,'bandpass',.26,.11,.01,t);note(210,.1,.09,.004,t,'triangle',120);},
  jipoYell(t){for(const [d,f] of [[0,205],[.2,235],[.4,220],[.62,265],[.85,190],[1.05,170]]){note(f,.2,.18,.012,t+d,'sawtooth',f*.8);noise(1300,'bandpass',.34,.14,.01,t+d);}},
  knifeOut(t){noise(5200,'highpass',.28,.2,.03,t);note(2100,.07,.3,.01,t+.06,'triangle',3000);},
  knifeSnap(t){noise(4300,'highpass',.5,.12,.001,t);for(let i=0;i<5;i++)note(2600-i*260,.08,.12,.001,t+i*.04,'triangle');},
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
