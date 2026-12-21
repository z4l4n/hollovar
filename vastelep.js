// Stage 8: the scrapyard. Skeletons in rusty wheels, bikers, a fridge that bites, Brown Jipo once more, and ChuVee with his pockets full.
(()=>{
const land=7,begin=()=>gates[land-1];
const rust=['#8d4a2a','#5c6b70','#7a6a3a','#6e2f2a','#3f5a52'];
const u=e=>e.wind?clamp(1-e.timer/e.wind,0,1):1;
const face=(e,foe=hero)=>{e.dir=Math.sign(foe.x-e.x)||1;};
const standing=()=>ally&&ally.ai!=='down';
// When Cutsu dies, hemp grows out of him.
function hurtAlly(amount){
  if(!standing())return;
  ally.hp=Math.max(0,ally.hp-amount);audio.fx('hit');burst(ally.x,ground-62,'#9dffbf',14,170);
  if(!ally.hp){ally.vx=ally.drag=ally.puff=0;setAi(ally,'down',1);hemp={x:clamp(ally.x,begin()+90,gates[stage]-150),age:0};}
}
const growTime=.9,smokeTime=.6;
const ripe=()=>hemp&&hemp.age>=growTime&&Math.abs(hero.x-hemp.x)<52&&hero.grounded&&hero.y===ground;
// Rolling and smoking takes both hands and some peace.
function smokeHemp(dt){
  const p=hero;
  hemp.age+=dt;
  if(!p.smoke)return;
  if(p.stun||p.dash||p.cut||p.heal||!ripe()){p.smoke=0;return;}
  const before=p.smoke;p.smoke=Math.max(0,p.smoke-dt);
  if(before>smokeTime/2&&p.smoke<=smokeTime/2)audio.fx('lighter');
  if(p.smoke)return;
  burst(hemp.x,ground-70,'#a9d4ff',50,210);audio.fx('summon');
  Object.assign(ally,{ghost:true,x:hemp.x,hp:ally.max,age:0});setAi(ally,'toke',1.5);hemp=null;
}
lands[land]={
  rain:false,joint:700,hint:'Nem minden hűtő hűtő.',
  enter(left,right){
    shelf(left+880,left+1050,100);shelf(right-560,right-400,104,true);
    return [enemy(left+520,'wheel'),enemy(left+860,'fridge'),enemy(left+1100,'bike'),enemy(left+1290,'wheel'),
      enemy(left+1430,'bike'),enemy(left+1640,'bj'),enemy(left+1790,'fridge'),enemy(right-480,'chuvee')];
  },
  tick(dt){
    if(leaf&&Math.abs(hero.x-leaf.x)<44&&Math.abs(hero.y-60-leaf.y)<72){
      burst(leaf.x,leaf.y,'#80ffad',40,190);audio.fx('summon');
      ally=Object.assign(enemy(clamp(hero.x-hero.dir*90,begin()+70,gates[stage]-70),'cutsu'),{active:true,age:0,puff:0,hp:110,max:110});
      setAi(ally,'toke',1.5);leaf=null;
    }
    if(hemp)smokeHemp(dt);
    if(ally)help(ally,dt);
  },
  usable:()=>ripe()&&!hero.smoke?'Tekerés':'',
  use(){
    const p=hero;
    if(!ripe()||p.stun||p.dash||p.cut||p.heal)return false;
    if(!p.smoke){p.smoke=smokeTime;audio.fx('pocket');}
    return true;
  },
  sky,floor,back,front
};

// Cutsu fights for the hero: a drag, a dying fish, another drag.
function help(a,dt){
  const boss=enemies.find(e=>e.kind==='chuvee');
  a.age+=dt;a.timer-=dt;a.vx=0;a.puff=Math.max(0,a.puff-dt);
  a.drag=a.ai==='toke'?Math.min(1,u(a)*5,(1-u(a))*5):0;
  if(a.ai==='toke'&&a.timer<=0){a.puff=1.2;setAi(a,'idle',0);}
  else if(a.ai==='idle'&&boss){
    const dx=boss.x-a.x;a.dir=Math.sign(dx)||1;
    if(Math.abs(dx)>170){a.vx=a.dir*215;a.x+=a.vx*dt;a.walk+=dt*9;}
    else{a.hit=false;setAi(a,'wind',.7,'warn');}
  }else if(a.ai==='wind'&&a.timer<=0){a.beat=0;setAi(a,'flop',flopDuration,'splash');}
  else if(a.ai==='flop'){
    const beat=Math.min(3,Math.floor(u(a)*3+.5));
    if(beat>a.beat){a.beat=beat;audio.fx('flop');burst(a.x,ground-4,'#c4deed',13,86);}
    a.vx=a.dir*170;a.x=clamp(a.x+a.vx*dt,begin()+60,gates[stage]-65);
    if(boss&&!a.hit&&Math.abs(boss.x-a.x)<105){
      a.hit=true;
      const {power,sting}=hero;
      Object.assign(hero,{power:38,sting:false});hitEnemy(boss,a.dir,false,1,true);Object.assign(hero,{power,sting});
    }
    if(a.timer<=0)setAi(a,'rise',.5);
  }else if(a.ai==='rise'&&a.timer<=0)setAi(a,'toke',1.5,'smoke');
}

// Brown Jipo is back from school, with a rusty knuckleduster and a rusty bicycle chain.
// At half health he smokes his pipe, and from then on everything he does is faster.
foes.bj={name:'BROWN JIPO',boss:true,hp:310,body:[29,132],sight:500,still:true,tune:'gym',fallTime:1.3,
  waits:e=>enemies.some(o=>o.home<e.home),
  blocks:(e,dir)=>e.ai==='pipe'&&shield(e,dir),
  tick(e,dt){
    const dist=Math.abs(hero.x-e.x),quick=e.high?.62:1;
    if(!e.started){e.started=true;e.n=0;face(e);say(e,'Megütlek!',1.6);setAi(e,'up',.9,'jipoYell');return;}
    if(!e.high&&e.hp<=e.max/2&&(e.ai==='idle'||e.ai==='rest')){face(e);setAi(e,'pipe',2.6,'lighter');return;}
    if(e.ai==='up'||e.ai==='rest'){if(e.timer<=0)setAi(e,'idle',0);}
    else if(e.ai==='pipe'){
      if(!e.puffed&&u(e)>.7){e.puffed=true;audio.fx('smoke');burst(e.x+e.dir*24,e.y-128,'#e9edf0',26,120);}
      if(e.timer<=0){e.high=true;say(e,'MEGÜTLEK!',1.5);audio.fx('jipoYell');setAi(e,'idle',0);}
    }else if(e.ai==='idle'){
      face(e);ram(e,60);
      const chain=e.n%2===1;
      if(dist>(chain?205:94)){roam(e,e.dir*(e.high?455:350),dt);e.walk+=dt*(e.high?21:16);return;}
      e.n++;e.chain=chain;e.left=chain?2:(e.high?5:3);
      if(e.n%4===1)say(e,'Megütlek!',1.2);
      blow(e,(chain?.72:.46)*quick,'warn');
    }else if(e.ai==='wind'){
      if(e.timer>.1)face(e);
      if(!e.chain&&dist>62)roam(e,e.dir*230,dt);
      if(e.timer<=0){e.other=!e.other;setAi(e,'swing',e.chain?.3:.16,e.chain?'chain':'jab');}
    }else if(e.ai==='swing'){
      if(!e.chain&&dist>58)roam(e,e.dir*200,dt);
      // The chain lashes far, but there is a moment before it is stretched out.
      if(!e.hit&&(e.chain?u(e)>.2&&inReach(e,236,96):inReach(e,98,100))){e.hit=true;damageHero(e,e.chain?17:15);}
      if(e.ai!=='swing'||e.timer>0)return;
      if(--e.left>0)blow(e,e.chain?.62*(e.high?.8:1):.2*quick);else setAi(e,'rest',e.high?.62:1.1);
    }
  },
  head:e=>e.active?[e.dir*6,-136]:[e.dir*50,-62],
  draw:e=>foes.jipo.draw(e),drawFall:(e,f)=>foes.jipo.drawFall(e,f)
};
function blow(e,wait,fx){e.hit=false;e.range=e.chain?236:100;setAi(e,'wind',wait,fx);}

foes.wheel={hp:88,body:[38,104],sight:520,fallTime:.8,
  tick(e,dt){
    const dist=Math.abs(hero.x-e.x);
    if(e.ai==='idle'){
      face(e);
      if(dist>430){roam(e,e.dir*120,dt);e.walk+=dt*3;}
      else{e.hit=false;e.range=400;setAi(e,'wind',.8,'rattle');}
    }else if(e.ai==='wind'){e.walk+=dt*26*u(e);if(e.timer<=0)setAi(e,'swing',1.35,'roll');}
    else if(e.ai==='swing'){
      e.walk+=dt*9;
      const free=roam(e,e.dir*450,dt);
      if(Math.random()<dt*30)burst(e.x-e.dir*30,ground-4,'#ffb257',2,120);
      if(!e.hit&&inReach(e,62,82,50)){e.hit=true;damageHero(e,22);}
      if(e.timer<=0||!free)setAi(e,'rest',1.15);
    }else if(e.timer<=0)setAi(e,'idle',0);
  },
  draw:wheel,
  drawFall(e,f){at(e.x+e.dir*f*60,e.y-40*sin(f*pi),e.dir,1);ctx.globalAlpha=1-f*f;ctx.rotate(f*1.5);wheel(e);restore();}
};
function wheel(e){
  const rest=e.ai==='rest';
  at(0,0,1,.14);glow(0,0,70,'#000000cc');restore();
  at((e.ai==='wind'?sin(time*70)*2:0),-52);ctx.rotate(rest?.1*sin(time*9):e.walk);
  for(let i=0;i<12;i++){ctx.rotate(pi/6);shape('M-6 -44L0 -58L6 -44Z','#a5593a',ink,1.6);}
  circle(0,0,44,null,ink,13);circle(0,0,44,null,'#8d4a2a',9);circle(0,0,47,null,'#c9793f',1.6);
  for(let i=0;i<3;i++){ctx.rotate(pi/3);line(-40,0,40,0,ink,7);line(-40,0,40,0,'#6b3b26',4);}
  // The poor fellow is tied over the spokes.
  const bone='#e1d3b6';
  for(const [a,b,c,d] of [[-2,4,-27,30],[4,4,27,30],[-4,-12,-32,-18],[4,-12,32,-18]]){line(a,b,c,d,ink,9);line(a,b,c,d,bone,5.4);circle(c,d,4.6,bone,ink,1.4);}
  line(0,-16,0,8,bone,6);for(let i=0;i<4;i++)line(-11+i,-12+i*5,11-i,-12+i*5,bone,3);
  at(0,-27);
  shape('M-13 2Q-15 -15 0 -15Q15 -15 13 2L8 5V11H-8V5Z',bone,ink,2);
  for(const x of [-5.5,5.5]){circle(x,-2,4.2,ink);circle(x,-2,1.7,rest?'#8a6':'#ff5328');}
  for(let i=0;i<3;i++)line(-4+i*4,6,-4+i*4,11,ink,1.3);
  restore();restore();
  if(rest)for(let i=0;i<3;i++){const a=time*4+i*2.1;circle(cos(a)*30,-118+sin(a)*6,3,'#ffe27a',ink,1);}
}

foes.fridge={hp:120,body:[36,126],sight:215,still:true,steady:true,fallTime:.9,
  tick(e,dt){
    if(e.ai==='idle'){
      face(e);
      if(Math.abs(hero.x-e.x)<200){e.hit=false;e.range=200;setAi(e,'wind',e.seen?.8:1,'creak');e.seen=true;}
      else if(e.seen){roam(e,e.dir*95,dt);e.walk+=dt*9;}
    }else if(e.ai==='wind'&&e.timer<=0)setAi(e,'swing',.42,'chomp');
    else if(e.ai==='swing'){
      roam(e,e.dir*300,dt);
      if(!e.hit&&inReach(e,84,88)){e.hit=true;damageHero(e,29);}
      if(e.timer<=0)setAi(e,'rest',1.35);
    }else if(e.ai==='rest'&&e.timer<=0)setAi(e,'idle',0);
  },
  draw:fridge,
  drawFall(e,f){at(e.x,e.y,e.dir,1);ctx.globalAlpha=1-f**3;ctx.rotate(-1.45*Math.min(1,f*1.8)**2);fridge(e,0,0,true);restore();}
};
function fridge(e,h,lunge,dead){
  const awake=e.active||dead,open=dead?1:e.ai==='wind'?h:e.ai==='swing'?1-u(e)**4:e.ai==='rest'?.45:awake?.12:0;
  const hop=e.ai==='swing'?sin(u(e)*pi)*28:awake?Math.abs(sin(e.walk))*7:0;
  at(0,0,1,.14);glow(0,0,62,'#000000cc');restore();
  if(awake)for(const i of [-1,1]){line(i*18,-18-hop,i*20,-3-hop*.5,ink,10);line(i*18,-18-hop,i*20,-3-hop*.5,'#b8b3a2',6);}
  at(0,-(awake?12:0)-hop);ctx.rotate(e.ai==='wind'?-.13*h:e.ai==='swing'?.2:0);
  shape('M-34 0V-112Q-34 -118 -28 -118H28Q34 -118 34 -112V0Z',awake?'#3a1218':'#8f9488',ink,3);
  if(awake){
    // Throat, shelves of leftovers and a long tongue.
    glow(6,-58,50,'#ff4a2a66');line(-26,-74,26,-74,'#7f8a86',3);circle(-12,-82,7,'#a8c65a',ink,1.5);box(2,-90,14,15,'#d9b24c');
    if(open>.4)shape('M-6 -30Q40 -34 '+(48+30*open)+' '+(-12+8*sin(time*12))+'Q34 -12 -8 -16Z','#e0566a',ink,2);
  }
  at(-34,0,1-open*.72,1);
  shape('M0 0V-112Q0 -118 6 -118H62Q68 -118 68 -112V0Z',vertical(-118,118,'#dcdccb','#a9ac9d','#7d7668'),ink,3);
  line(0,-76,68,-76,ink,2.4);box(56,-66,6,24,'#5d615c');box(56,-96,6,13,'#5d615c');
  shape('M0 -20Q12 -34 8 -50Q20 -38 26 -14L20 0H0Z','#9a5630aa');shape('M68 -110Q54 -104 58 -90L68 -84Z','#9a5630aa');
  box(14,-104,16,12,'#e6cf5c');box(22,-58,13,15,'#d8e6ea');
  for(const y of awake?[24,48]:[])circle(y,-97,7,'#fffbe0',ink,2),circle(y+2,-96,3,'#c4261c');
  if(awake)for(let i=0;i<9;i++)shape('M68 '+(-112+i*12)+'L'+(80+3*open)+' '+(-106+i*12)+'L68 '+(-100+i*12)+'Z','#f4ecd2',ink,1.3);
  restore();restore();
}

// ChuVee. Knives from the pocket, grenades for those who keep away, a stab for those who do not.
function knife(e,foe){
  shots.push({x:e.x+e.dir*46,y:ground-76,vx:e.dir*640,vy:0,life:1.7,age:0,knife:true,
    tick(s,dt){
      s.x+=s.vx*dt;s.y+=s.vy*dt;
      if(foe===ally&&standing()&&Math.abs(ally.x-s.x)<30){hurtAlly(15.048);s.life=0;return;}
      if(Math.abs(hero.x-s.x)<27&&s.y>hero.y-108&&s.y<hero.y){damageHero(s,14.364);if(!hero.dash){s.life=0;burst(s.x,s.y,'#dfe9ee',8);}}
    },
    draw(s){
      at(s.x,s.y,Math.sign(s.vx),1);ctx.rotate(s.age*21);
      shape('M0 -3L25 -3Q30 0 22 4H0Z','#e8f1f4',ink,1.6);box(-15,-4,16,8,'#4a2a1c');line(0,-6,0,6,gold,3);restore();
    }});
  audio.fx('knife');
}
function grenade(e,to){
  const t=.85,y=ground-96,from=e.x+e.dir*30;
  shots.push({x:from,y,vx:(to-from)/t,vy:(ground-9-y-.5*1100*t*t)/t,life:1.75,age:0,bomb:true,
    tick(s,dt){
      if(s.age<t){s.x+=s.vx*dt;s.vy+=1100*dt;s.y=Math.min(ground-9,s.y+s.vy*dt);}else s.y=ground-9;
      if(s.life>0)return;
      audio.fx('boom');shake=13;flash=Math.max(flash,.18);
      burst(s.x,ground-30,'#ff9a3a',46,420);burst(s.x,ground-20,'#5b5148',30,260);
      if(ally&&Math.abs(ally.x-s.x)<112)hurtAlly(34);
      if(Math.abs(hero.x-s.x)<112&&ground-hero.y<125)damageHero({x:s.x,age:1},32);
    },
    draw(s){
      if(s.age>t-.25){at(s.x,ground,1,.16);circle(0,0,112,'rgba(255,70,30,'+(.12+.14*(sin(s.age*30)>0))+')','#ff6a3a',3);restore();}
      at(s.x,s.y);ctx.rotate(s.age<t?s.age*13:.5);
      circle(0,0,10,'#4d6138',ink,2);line(-8,-3,8,-3,'#2c3a22',1.5);line(-8,4,8,4,'#2c3a22',1.5);box(-4,-15,8,6,'#8b8f86');line(4,-14,11,-5,'#c7ccc2',2.5);
      if(sin(s.age*34)>0)glow(0,-14,15,'#ff4a24');restore();
    }});
  audio.fx('pin');
}
// His beer opens the fight.
function drawBottle(){shape('M-6 12V-5Q-6 -9 -3 -12V-21H3V-12Q6 -9 6 -5V12Z','#6b3d16',ink,1.8);box(-5.5,-3,11,9,'#e9d9a6');box(-3.5,-23,7,3,gold);}
function bottle(e){
  const t=.7,x=e.x+e.dir*62,y=ground-160;
  shots.push({x,y,vx:(hero.x-x)/t,vy:(ground-50-y-450*t*t)/t,life:2,age:0,bottle:true,
    tick(s,dt){
      s.x+=s.vx*dt;s.vy+=900*dt;s.y+=s.vy*dt;
      const hit=Math.abs(hero.x-s.x)<30&&s.y>hero.y-108&&s.y<hero.y+6;
      if(hit)damageHero(s,15);
      if(hit&&!hero.dash||s.y>=ground-8){s.life=0;audio.fx('glass');burst(s.x,s.y,'#b9772e',22,210);burst(s.x,s.y,'#fff0c2',14,150);}
    },
    draw(s){at(s.x,s.y,1.25);ctx.rotate(s.age*15*Math.sign(s.vx));drawBottle();restore();}});
  audio.fx('knife');
}
// The lid of a dustbin, thrown flat. Jump it or dodge through it.
function frisbee(e,foe){
  shots.push({x:e.x+e.dir*56,y:ground-58,vx:e.dir*610,life:1.9,age:0,lid:true,
    tick(s,dt){
      s.x+=s.vx*dt;s.y=ground-52-8*Math.sin(s.age*9);
      if(Math.random()<dt*25)burst(s.x,s.y,'#b9683a',1,70);
      if(foe===ally&&standing()&&!s.hitAlly&&Math.abs(ally.x-s.x)<36){s.hitAlly=true;hurtAlly(30);}
      if(!s.hit&&Math.abs(hero.x-s.x)<40&&hero.y>s.y-8&&hero.y-108<s.y){s.hit=true;audio.fx('block');damageHero(s,27);}
    },
    draw(s){
      at(s.x,s.y);for(let i=1;i<4;i++)line(-Math.sign(s.vx)*(30+i*16),(i-2)*7,-Math.sign(s.vx)*(58+i*22),(i-2)*7,'#f1c39a66',3);
      ctx.rotate(.12*sin(s.age*22));at(0,0,1,.3);rustyLid(s.age*16);restore();restore();
    }});
  audio.fx('chain');
}
function rustyLid(turn){
  ctx.rotate(turn);
  circle(0,0,36,'#7b4327',ink,3);circle(0,0,30,'#94593a','#c98a5a',1.6);circle(0,0,17,'#6f3b23','#4b2617',2);
  for(const [x,y,r] of [[-20,-9,6],[14,20,7],[21,-13,4],[-8,23,4]])circle(x,y,r,'#b8652f');
  line(-9,0,9,0,ink,8);line(-9,0,9,0,'#8f9a9c',4);
}
const lidTime=7,lidAt=[.85,.35];
const calm=['knife','knife','nade','taunt'],mad=['flurry','nade','knife','flurry','nade','taunt'];
function strike(e,what){
  e.blows=(e.blows||0)+1;e.move=what;e.left=what==='flurry'?3:1;
  if(what==='taunt'){say(e,'Fuckoff ciga!');setAi(e,'taunt',1.5,'bark');return;}
  e.hit=false;e.range=what==='stab'?135:0;setAi(e,'wind',{stab:.56,nade:.78,lid:.85}[what]||.6,['stab','lid'].includes(what)?'warn':'pocket');
}
foes.chuvee={name:'CHUVEE',boss:true,hp:1154.25,scale:1.15,body:[40,148],sight:660,waits:true,steady:true,still:true,tune:'junk',fallTime:3,
  // Behind the lid only his back can be hurt.
  blocks(e,dir){
    if(!e.lid||dir===e.dir)return false;
    hero.stamina=Math.max(0,hero.stamina-6);
    burst(e.x+e.dir*44,ground-84,'#ffc27a',10,170);audio.fx('lidHit');
    return true;
  },
  tick(e,dt){
    // Every third blow is meant for Cutsu.
    if(e.ai==='idle')e.foe=standing()&&(e.blows||0)%3===2?ally:hero;
    const foe=e.foe===ally&&standing()?ally:hero,dist=Math.abs(foe.x-e.x);
    if(!e.started){e.started=true;e.n=0;face(e);say(e,'Mi a faszt keresel itt?');setAi(e,'taunt',1.9,'bark');return;}
    if(!e.greeted){if(!e.tossed&&e.timer<=1){e.tossed=true;bottle(e);}if(e.timer<=0){e.greeted=true;say(e,'Hadzsime!');setAi(e,'taunt',1.1,'bark');}return;}
    if(!e.called&&e.hp<=e.max*.7){
      // The leaf grows on the far side of the hero, away from the knives.
      e.called=true;
      const l=begin()+260,r=gates[stage]-260,x=hero.x-(Math.sign(e.x-hero.x)||1)*260;
      leaf={x:x<l?hero.x+300:x>r?hero.x-300:x,y:ground-92};audio.fx('holy');
    }
    if(e.lid)e.lidLeft-=dt;
    if(e.ai==='idle'){
      face(e,foe);
      if(e.lid){
        if(e.lidLeft<=0)strike(e,'lid');
        else if(dist<230&&e.backed!==e.blows){roam(e,-e.dir*150,dt);e.walk-=dt*8;if(e.timer<-.7)e.backed=e.blows;}
        else strike(e,'nade');
        return;
      }
      if(e.hp<=e.max*(lidAt[e.lids||0]??-1)){e.lids=(e.lids||0)+1;setAi(e,'dig',1.25,'rattle');return;}
      if(!e.mad&&e.hp<=e.max/2){e.mad=true;e.n=0;say(e,'HADZSIME!');setAi(e,'taunt',1.1,'bark');return;}
      if(dist>430){roam(e,e.dir*(e.mad?190:140),dt);e.walk+=dt*8;return;}
      if(dist<120&&e.last!=='stab'){strike(e,e.last='stab');return;}
      const list=e.mad?mad:calm;strike(e,e.last=list[e.n++%list.length]);
    }else if(e.ai==='dig'){
      if(Math.random()<dt*26)burst(e.x+e.dir*46,ground-14,pick(['#8d4a2a','#6d7376','#ffb257']),2,170);
      if(e.timer<=0){e.lid=true;e.lidLeft=lidTime;face(e,foe);audio.fx('lid');setAi(e,'rest',.35);}
    }else if(e.ai==='wind'){
      if(e.timer>.2)face(e,foe);
      if(e.timer<=0){
        setAi(e,e.move==='stab'?'swing':'throw',.26);
        if(e.move==='stab')audio.fx('cut');
        else if(e.move==='lid'){e.lid=false;frisbee(e,foe);}
        else if(e.move==='nade'){grenade(e,foe.x);if(e.mad)grenade(e,foe.x+foe.vx*.6+(foe.vx?0:e.dir*-170));}
        else knife(e,foe);
      }
    }else if(e.ai==='swing'){
      roam(e,e.dir*170,dt);
      if(!e.hit&&foe===ally&&(ally.x-e.x)*e.dir>-30&&dist<135){e.hit=true;hurtAlly(28);}
      if(!e.hit&&inReach(e,118,90)){e.hit=true;damageHero(e,26);}
      if(e.timer<=0)setAi(e,'rest',e.mad?.5:.75);
    }else if(e.ai==='throw'&&e.timer<=0){
      if(--e.left>0){face(e,foe);setAi(e,'wind',.3);}else setAi(e,'rest',e.mad?.6:.85);
    }else if(e.timer<=0)setAi(e,'idle',0);
  },
  onFall(e){shots=[];leaf=hemp=null;hero.smoke=0;e=fallen.at(-1);say(e,'Fuckoff... ciga...',2.6);},
  draw:chuvee,
  // Where his head is, also on the ground.
  head(e){const k=e.life?Math.min(1,(1-e.life/3)*3.5)**2:0;return [e.dir*(5-60*k-150*Math.sin(1.5*k)),-14*k-165*Math.cos(1.5*k)];},
  drawFall(e,f){
    const k=Math.min(1,f*3.5)**2;
    at(e.x-e.dir*60*k,e.y-14*k,e.dir,1);ctx.globalAlpha=clamp((1-f)*5,0,1);
    save();ctx.rotate(-1.5*k);chuvee(e,0);restore();restore();
  }
};
function chuvee(e,h){
  const ai=e.ai,wind=ai==='wind',fling=ai==='throw'||ai==='swing',k=u(e),walk=ai==='idle'&&e.vx?sin(e.walk):0;
  const skin='#b97a50',dark='#8d5535',loud=ai==='taunt'&&time-(e.said??-9)<1;
  at(0,0,1,.14);glow(0,0,74,'#000000cc');restore();
  at(0,0,e.scale||1.15);
  const breath=1.2*sin(time*3);
  // Jeans and boots.
  for(const i of [-1,1]){
    const x=i*17+i*walk*15,y=-Math.max(0,i*walk)*8;
    line(i*12,-50,x,-10+y,ink,27);line(i*12,-50,x,-10+y,i>0?'#35506e':'#263d57',22);
    shape('M'+(x-12)+' '+(y-12)+'H'+(x+9)+'L'+(x+21)+' '+(y-3)+'V'+y+'H'+(x-12)+'Z','#3a2418',ink,2.4);
  }
  at(0,breath*.5);ctx.rotate(fling?.13*sin(k*pi):ai==='dig'?.62*sin(Math.min(1,k*1.25)*pi):wind?-.08*h:loud?-.05:0);
  arm(-27,-100,ai==='taunt'?-52:-39,ai==='taunt'?-74:-76,ai==='taunt'?-34:-30,ai==='taunt'?-58:-52);
  // The ponytail swings behind him.
  const sway=6*sin(time*2.6)-e.vx*.05;
  shape('M-10 -138Q-34 -140 -36 -116Q'+(-42+sway)+' -92 '+(-35+sway)+' -74Q'+(-24+sway)+' -92 -24 -112L-8 -124Z','#14100f',ink,2);
  circle(-21,-131,4.5,'#b3261f',ink,1.5);
  // Vest over a proud belly.
  shape('M-28 -108Q-38 -82 -36 -60Q-34 -44 0 -43Q38 -44 42 -64Q42 -88 27 -108Z',skin,ink,3);
  shape('M-21 -110Q-35 -84 -35 -62Q-32 -48 2 -47Q36 -48 41 -65Q41 -86 23 -110L14 -110Q8 -97 -2 -97Q-11 -98 -13 -110Z',vertical(-110,66,'#34363c','#17181d'),ink,2);
  shape('M-34 -56Q4 -40 41 -58L39 -50Q4 -33 -32 -48Z','#4a2c1b',ink,2);box(0,-50,14,10,gold);
  line(-7,-99,2,-88,gold,2);line(10,-99,2,-88,gold,2);circle(2,-86,4,gold,ink,1);
  shape('M8 -78Q18 -70 30 -76',null,'#4b4e55',2);
  // Head: weathered face, moustache, black hair pulled back.
  at(4,-124);ctx.rotate(loud?-.14:ai==='rest'?.08:0);
  shape('M-11 8V20H11V8Z',dark,ink,2);
  shape('M-18 -12Q-18 -27 2 -28Q21 -27 21 -9L23 0L20 4Q20 18 6 19Q-12 18 -17 5Z',skin,ink,2.5);
  shape('M-18 2Q-25 -32 4 -32Q22 -31 21 -15Q8 -24 -4 -18Q-12 -14 -11 -2Z','#14100f',ink,2);
  circle(-12,1,4.5,skin,dark,1.5);
  line(4,-9,11,-7,ink,3);line(15,-7,21,-9,ink,3);
  for(const x of [8,17]){circle(x,-3,2.6,'#fff');circle(x+.8,-3,1.5,ink);}
  line(5,1,10,2,dark,1.4);line(1,5,4,12,dark,1.6);line(-2,-13,12,-15,dark,1.3);line(1,-17,12,-18,dark,1.2);
  shape('M14 -3L21 4L14 5',dark,null);
  if(loud)shape('M5 9Q13 6 20 9Q20 18 12 18Q5 17 5 9Z','#4b1010',ink,1.5);
  shape('M2 12Q4 5 13 6Q21 5 23 12Q18 9 13 10Q7 9 2 12Z','#14100f');shape('M8 18H17L13 24Z','#14100f');
  if(e.say!=='Fuckoff ciga!'||ai!=='taunt'){line(18,11,31,13,ivory,3);circle(32,13,2,'#ff6a2a');headSmoke(33,8,5,46,7);}
  restore();
  // The throwing arm: into the pocket, up behind the ear, out.
  if(ai==='taunt'){
    const toss=e.tossed&&!e.greeted?clamp((1-e.timer)*5,0,1):0;
    if(!e.tossed){at(58,-146,1.25);ctx.rotate(.15+.08*sin(time*9));drawBottle();restore();}
    arm(27,-101,50,-112+14*toss,57+17*toss,-139+45*toss);
  }
  else if(wind){
    const p=clamp(h*2.2-.9,0,1);
    arm(27,-101,mix(44,30,p),mix(-76,-122,p),mix(28,2,p),mix(-50,-140,p),h>.35?e.move:null);
  }else if(fling)arm(27,-101,48,-96,mix(74,52,k**3),mix(-92,-64,k**3),ai==='swing'?'stab':null);
  else if(ai==='dig')arm(27,-101,52,-78,62+5*sin(time*26),-38);
  else arm(27,-101,44,-76,36,-52);
  if(e.lid||ai==='dig'&&k>.72){
    const back=wind&&e.move==='lid'?h:0;
    at(mix(47,-34,back),mix(-80,-104,back),mix(.62,1,back),1.12);rustyLid(.4-back*2);restore();
  }
  if(ai==='taunt'&&e.say==='Fuckoff ciga!'){
    const t=time-e.said;
    if(t<.9){at(36+t*190,-112-t*130+t*t*300);ctx.rotate(t*15);line(-7,0,6,0,ivory,3.4);circle(7,0,2.2,'#ff6a2a');restore();}
  }
  restore();restore();
  function arm(x,y,ex,ey,hx,hy,item){
    line(x,y,ex,ey,ink,19);line(ex,ey,hx,hy,ink,17);line(x,y,ex,ey,skin,14.5);line(ex,ey,hx,hy,skin,12.5);
    circle(ex,ey,6.4,skin);line(mix(x,ex,.35)-4,mix(y,ey,.35),mix(x,ex,.35)+4,mix(y,ey,.35)+3,'#33505a',2.4);line(mix(x,ex,.6)-4,mix(y,ey,.6)+2,mix(x,ex,.6)+4,mix(y,ey,.6)-2,'#33505a',2.4);
    if(item==='nade'){circle(hx,hy-6,9,'#4d6138',ink,2);box(hx-3,hy-19,6,5,'#8b8f86');}
    else if(item){shape('M'+(hx+4)+' '+(hy-4)+'L'+(hx+32)+' '+(hy-6)+'L'+(hx+25)+' '+(hy+3)+'H'+(hx+4)+'Z','#e8f1f4',ink,1.6);}
    circle(hx,hy,8,skin,ink,2);
  }
}

function sky(){
  const shift=230+(camX-begin())*.07;
  ctx.drawImage(sky.image,-shift,-camY*.1,1372,772);
  at(2744-shift,-camY*.1,-1,1);ctx.drawImage(sky.image,0,0,1372,772);restore();
  box(0,0,W,H,vertical(0,H,'#2a0e0a66','#8a3a1688','#3a160a99'));
  if(flash>0)box(0,0,W,H,'rgba(255,220,180,'+flash*.5+')');
  // Far heaps and a crane with a magnet.
  for(let i=0;i<9;i++){
    const x=((i*230-(camX-begin())*.3)%2070+2070)%2070-250,y=560-randomAt(i+7)*110;
    shape('M'+(x-150)+' 560L'+(x-70)+' '+(y+20)+'L'+x+' '+y+'L'+(x+60)+' '+(y+35)+'L'+(x+170)+' 560Z','#1c1210e6');
  }
  const x=900-(camX-begin())*.16,s=sin(time*.6)*9;
  line(x,560,x,170,'#17100f',16);line(x-70,200,x+290,150,'#17100f',11);line(x,120,x+290,150,'#17100f',4);line(x,120,x,180,'#17100f',8);
  line(x+260,155,x+260+s,330,'#17100f',3);box(x+228+s,330,64,17,'#17100f');box(x+236+s,347,48,22,'#33211b');
  if(sin(time*3)>0)glow(x,118,20,'#ff3a2acc');
}
function car(x,y,c,i){
  at(x,y,i%2?-1:1,1);ctx.rotate((randomAt(i)-.5)*.07);
  shape('M-86 -2V-27Q-84 -34 -60 -36L-38 -58H24L48 -36Q84 -34 87 -24V-2Z',c,ink,3);
  shape('M-48 -37L-32 -53H-8V-37ZM0 -37V-53H20L36 -37Z','#141a1e');line(-20,-52,-30,-38,'#7f9296',1.6);
  shape('M30 -34Q52 -22 46 -2H70V-30ZM-80 -20L-58 -30L-50 -2H-80Z','#7c3f22b0');
  circle(-52,-3,14,'#0d0d10',ink,2);circle(52,-3,14,i%3?'#0d0d10':'#1b130f',ink,2);circle(-52,-3,6,'#6b5a48');circle(52,-3,6,'#6b5a48');
  circle(80,-22,5,'#b8b49a',ink,1.5);restore();
}
function floor(){
  box(camX-10,ground,W+20,400,vertical(ground,300,'#4b3222','#24160f','#0b0706'));
  line(camX-10,ground,camX+W+10,ground,'#a06a42',4);
  for(let i=Math.floor(camX/46)-1;i<camX/46+30;i++){
    const r=randomAt(i),x=i*46+r*30,y=ground+18+randomAt(i+500)*190;
    if(i%4===0)circle(x,y,9+r*6,null,'#6d7376',4);else if(i%3)line(x,y,x+12+r*16,y+(r-.5)*16,['#84492c','#5f686b','#77633a'][Math.abs(i)%3],4);
    else shape('M'+x+' '+y+'l14 -8l12 6l-5 11l-15 2Z','#5c3826',ink,1.5);
  }
}
function back(){
  const left=begin(),see=(x,r)=>left+x>camX-r&&left+x<camX+W+r;
  for(let i=0;i<13;i++){
    const x=170+i*205;if(!see(x,130))continue;
    for(let j=0;j<1+Math.floor(randomAt(i+40)*3.4);j++)car(left+x+(randomAt(i*5+j)-.5)*26,ground-j*52,rust[(i*2+j*3)%5],i*4+j);
  }
  // A veil keeps the wrecks behind the fighters.
  box(camX-20,ground-520,W+40,519,vertical(ground-520,519,'transparent','#140a0a8c','#140a0aa8'));
  if(see(60,330)){
    for(const x of [40,290]){box(left+x,ground-250,13,250,'#2b1c16');line(left+x+3,ground-250,left+x+3,ground,'#7d4a30',2);}
    shape('M'+(left+22)+' '+(ground-256)+'h300v62h-300Z','#6d2f1f',ink,4);
    label('VASTELEP',left+172,ground-233,29,'#f3dfb2',1);label('Vas · Színesfém · Pofon',left+172,ground-208,15,'#e5b56c',1);
  }
  for(const x of [760,1430,2140])if(see(x,80))for(let i=0;i<4;i++){circle(left+x+(i%2)*4,ground-12-i*17,1,ink);shape('M'+(left+x-32)+' '+(ground-1-i*17)+'q-7 -8 0 -16h64q7 8 0 16Z','#17171b','#3d3d44',2);}
  for(const x of [620,1250,1900])if(see(x,140)){
    // Fires burn in oil drums.
    at(left+x,ground);glow(0,-70,130,'#ff7a2a55');box(-22,-58,44,58,'#5a3323');for(const y of [-58,-38,-18])line(-23,y,23,y,ink,3);flame(0,-58,.75+.08*sin(time*8+x));restore();
  }
  remains();
}
// The dead Cutsu and his plant lie behind the fighters.
function remains(){
  if(ally?.ai==='down')allyBody();
  if(hemp)hempPlant();
}
function front(){
  if(ally){
    const down=ally.ai==='down';
    if(!down)allyBody();
    const top=ground-(ally.ai==='flop'?112:156);
    const tone=ally.ghost?'#a9d4ff':'#9dffbf';
    if(!down){
      label(ally.ghost?'CUTSU SZELLEME':'CUTSU',ally.x,top,16,tone,2,'Arial');
      box(ally.x-37,top+6,74,9,'#07120bd0');box(ally.x-35,top+8,70*clamp(ally.hp/ally.max,0,1),5,ally.ghost?'#6db4ff':'#4be884');
    }
    if(ally.age<1.6){at(camX,camY);ctx.globalAlpha=clamp((1.6-ally.age)*3,0,1);inked(ally.ghost?'CUTSU SZELLEME!':'JÖN CUTSU!',640,200,46,ally.ghost?['#ffffff','#c6e2ff','#4f97e8']:['#ffffff','#a9ffc6','#2fbf62'],ally.ghost?'#081a33':'#06280f');restore();}
  }
  if(hemp)hempHelp();
  if(!leaf)return;
  at(leaf.x,leaf.y+5*sin(time*3));glow(0,0,96,'#3eff85a8');circle(0,0,42,null,'#7effb2a8',2);
  hempLeaf(0,9);
  line(0,8,0,25,'#2fae5c',3);restore();
  at(camX,camY);label('Vedd fel a kenderlevelet: segít Cutsu!',640,200,touch.on?26:21,'#b6ffd0',1);restore();
}
function allyBody(){
  const down=ally.ai==='down';
  at(ally.x,ground,ally.dir,1);glow(0,-60,105,ally.ghost?'#6db4ff48':down?'#37e07a14':'#37e07a30');
  const body=()=>{if(down){at(38,-16);ctx.rotate(-1.5);}cutsu(ally,ally.ai==='wind'?u(ally):0);if(down)restore();};
  if(ally.ghost)tinted(body);else body();
  if(ally.puff)headSmoke(34,-124,8,90,17);
  restore();
}
function hempLeaf(x,y,size=1){
  at(x,y,size);
  for(const i of [-3,-2,-1,0,1,2,3]){
    at(0,0,1.15-Math.abs(i)*.2);ctx.rotate(i*.52);
    shape('M0 0L-5 -9L-4 -10L-7 -17L-5 -18L-6 -25L0 -38L6 -25L5 -18L7 -17L4 -10L5 -9Z','#46e07c','#0d5a2a',1.6);line(0,-2,0,-30,'#0f6d33',1.2);restore();
  }
  restore();
}
function hempPlant(){
  const k=clamp(hemp.age/growTime,0,1),high=104*smooth(k),ready=k>=1,sway=3*sin(time*1.8);
  at(hemp.x,ground);
  if(ready)glow(0,-62,96,'#3eff8566');
  shape('M0 2Q-5 '+(-high*.5)+' '+sway+' '+(-high),null,ink,7);shape('M0 2Q-5 '+(-high*.5)+' '+sway+' '+(-high),null,'#2fae5c',4);
  for(const [height,side] of [[.28,-1],[.42,1],[.58,-1],[.74,1]]){
    const grown=clamp((k-height*.8)*4,0,1);
    if(grown){at(sway*height,-high*height);ctx.rotate(side*1.05);hempLeaf(0,-3,.62*grown);restore();}
  }
  hempLeaf(sway,-high+6,.35+.5*k);
  restore();
}
function hempHelp(){
  if(hero.smoke){
    // First the rolling, then the drag.
    const rolling=hero.smoke>smokeTime/2,done=1-hero.smoke/smokeTime;
    at(hero.x,hero.y,hero.dir,1);
    if(rolling){at(22,-50+2*sin(time*24));ctx.rotate(.1*sin(time*24));box(-13,-4,26,8,'#f4ecd2');line(-11,0,11,0,'#4ba85c',3);restore();}
    else{line(13,-70,31,-67,ink,6);line(13,-70,31,-67,ivory,3.6);circle(32,-67,2.6,'#ff6a2a');headSmoke(34,-72,8,80,13);}
    restore();
    box(hero.x-37,hero.y-128,74,8,'#07120bd0');box(hero.x-35,hero.y-126,70*done,4,'#9dffbf');
  }
  const text=hero.smoke?(hero.smoke>smokeTime/2?'Betekered...':'Elszívod...'):hemp.age<growTime?'Cutsu meghalt. Kender nő belőle...':ripe()?(touch.on?'Koppints az italra: betekered és elszívod':'E    Betekered és elszívod'):'Menj a kenderhez, és hozd vissza Cutsut!';
  at(camX,camY);label(text,640,200,touch.on?26:21,'#b6ffd0',1);restore();
}
if(typeof Image!=='undefined'){sky.image=new Image();sky.image.src='egbolt.png';}

audio.extend(({noise,note})=>({fx:{
  chain(t){noise(3400,'bandpass',.5,.3,.004,t);for(let i=0;i<8;i++)note(1500+i%3*420,.06,.06,.001,t+i*.032,'triangle');note(120,.16,.14,.002,t+.06,'triangle',70);},
  lighter(t){for(let i=0;i<2;i++)noise(4200,'bandpass',.4,.04,.001,t+i*.22);noise(1100,'bandpass',.16,1.1,.1,t+.5);}
}}));
audio.extend(({noise,note})=>({fx:{
  rattle(t){for(let i=0;i<9;i++)note(700+Math.random()*700,.09,.04,.001,t+i*.07,'square',400);},
  roll(t){for(let i=0;i<8;i++)noise(320+i%2*240,'bandpass',.5,.12,.005,t+i*.13);},
  creak(t){note(190,.14,.7,.05,t,'sawtooth',420);noise(1400,'bandpass',.12,.6,.05,t);},
  chomp(t){noise(500,'lowpass',.9,.14,.002,t);note(160,.4,.16,.002,t,'triangle',60);},
  knife(t){noise(4600,'highpass',.3,.16,.004,t);note(1900,.07,.14,.002,t,'triangle',900);},
  pocket(t){noise(2400,'bandpass',.2,.12,.02,t);note(2600,.05,.08,.002,t+.18);},
  pin(t){note(3100,.13,.12,.001,t);note(2300,.08,.1,.001,t+.07);},
  glass(t){noise(5200,'highpass',.5,.3,.002,t);for(let i=0;i<6;i++)note(2300+Math.random()*2600,.08,.14,.001,t+i*.035);},
  boom(t){noise(260,'lowpass',1.4,.9,.003,t);note(95,.8,.6,.002,t,'sine',26);noise(1800,'bandpass',.3,.35,.003,t);},
  bark(t){for(const [d,f] of [[0,150],[.2,175],[.42,125]]){note(f,.22,.17,.012,t+d,'sawtooth',f*.72);noise(900,'bandpass',.4,.15,.01,t+d);}},
  summon(t){[392,494,587,784].forEach((f,i)=>note(f,.16,.5,.01,t+i*.09,'triangle'));noise(900,'bandpass',.2,1,.2,t);}
},tunes:{junk:{step:60/112/4,steps:64,play(n,t){
  // A dusty riff over an anvil.
  const riff=[82.4,0,82.4,98,0,82.4,0,110,82.4,0,82.4,123.5,0,116.5,110,98],f=riff[n%16]*(n>=48?.891:1);
  if(f){note(f,.22,.16,.004,t,'sawtooth');note(f*1.5,.1,.14,.004,t,'sawtooth');}
  if(n%8===0||n%16===10){note(110,.6,.2,.002,t,'sine',38);}
  if(n%16===4||n%16===12){noise(1900,'bandpass',.45,.14,.002,t);note(1240,.1,.22,.001,t,'square');}
  if(n%2===0)noise(7800,'highpass',.06,.04,.001,t);
  if(n>=32&&n%4===2)note([329.6,392,370,294][(n>>2)%4],.09,.22,.01,t,'sawtooth');
}}}}));
})();
