const canvas = document.querySelector('canvas'), ctx = canvas.getContext('2d',{alpha:false});
const W=1280,H=720, plank=404, edge=502, ground=980;
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
const rand=(l,h)=>l+Math.random()*(h-l);
const pick=arr=>arr[Math.floor(Math.random()*arr.length)];
const mix=(from,to,t)=>from+(to-from)*t;
const keys=new Set();
let scene='logo', elapsed=0, time=0, stage, camX=0,camY=0,shake=0,flash=0,red=0,freeze=0;
let hero, enemies=[], motes=[], choices=[], selected=0, gates=[], cleared=false, gateTime=0;
let nextStorm=7, attackBuffer=0, jumpBuffer=0, dodgeBuffer=0, combo=0, lastCut=-1;
let kills=0, souls=0, record=0, awakenings=0;
const zones=['Külső várfal','A kísértetvonat','A várkonyha','A holtak hídja','A harangtorony'];
const finalStage=zones.length-1;
const slowDuration=5;
let joint=null;
const roofs=[[2030,2450],[2570,2900],[3035,3375],[3495,3790]];
const onRoof=x=>roofs.find(([l,r])=>x>=l&&x<=r);
let trainDist=0,clouds=[];
let archer=false,arrows=[],fallen=[],warning=0;
let ledges=[];
const gifts=[
 ['Vérhold','Minden elesett ellenfél után','15 életerőt nyersz.','leech'],
 ['Vasakarat','A támadásaid 20%-kal','erősebbek.','power'],
 ['Hollótoll','A kitérés feleannyi','állóképességbe kerül.','feather'],
 ['Kőszív','40 életerőt kapsz, a felső','határ is ennyivel nő.','heart'],
 ['Ezüstkehely','Két gyógyitalt kapsz.','Az italok többet gyógyítanak.','flask'],
 ['Sápadt láng','Az állóképességed 65%-kal','gyorsabban töltődik.','breath']
];
try {
  const save=JSON.parse(localStorage.getItem('hollovar.v1')||'{}');
  souls=+save.souls||0;record=+save.record||0;awakenings=+save.awakenings||0;
} catch {}
function saveRun() {
  try{localStorage.setItem('hollovar.v1',JSON.stringify({souls,record,awakenings}));}catch{}
}
function rank(){return Math.min(10,Math.floor(souls/3));}
function state(s) {
  if(scene!=='intro'||s!=='play')keys.clear();
  scene=s;elapsed=0;
  attackBuffer=jumpBuffer=dodgeBuffer=0;
}
function reset() {
  stage=0;kills=0;camX=camY=red=shake=flash=freeze=0;
  combo=0;lastCut=-1;motes=[];trainDist=0;clouds=[];arrows=[];fallen=[];warning=0;
  hero={x:438,y:plank,vx:0,vy:0,dir:1,walk:0,grounded:true,coyote:.1,hp:100+rank()*5,max:100+rank()*5,
    stamina:100,wait:0,inv:0,stun:0,dash:0,cut:0,recover:0,heal:0,potions:3,power:28,regen:33,cost:25,
    bowAngle:0,land:0,parry:0,guardWait:0,perfect:0,pickup:0,slow:0,leech:0,medicine:48,blessings:[],hit:new Set()};
  if(archer)hero.power=23;
  gates=[2030,3790,5900,8840,10370];
  spawn();
}
function enemy(x,kind) {
  const boss=kind==='tata', heavy=kind==='heavy';
  const max=({tata:535,heavy:101,cucu:128,beaver:184,smoker:83,granny:152,jeep:140,bike:90})[kind]||61;
  return {x,y:ground,kind,boss,heavy,max,hp:max,dir:-1,walk:0,vy:0,vx:0,ai:'idle',timer:0,
    wind:0,range:0,hit:false,stun:0,blink:0,active:false,phase:0,scale:boss?1.83:heavy?1.21:1,
    turn:rand(1.7,3.8),home:x};
}
function spawn(){
  cleared=false;gateTime=0;
  joint={x:[1130,2760,5370,7170,9410][stage],y:ground-177};
  const platforms=stage===0?[[1040,1210,98],[1325,1505,180]]:
    stage===2?[[4430,4610,96],[4740,4890,181],[5010,5170,245]]:[];
  ledges=platforms.map(([left,right,height],i)=>({left,right,y:ground-height,potion:i===platforms.length-1}));
  const left=stage?gates[stage-1]:500;
  const kinds=stage===0?['smoker','crow','crawler']:['shade','crow',pick(['shade','heavy']),'heavy'];
  enemies=stage===finalStage?[enemy(left+990,'tata')]:kinds.map((kind,i)=>enemy(left+560+i*310+rand(-54,54),kind));
  if(!stage){
    enemies[0].x=970;enemies[1].x=1380;
    Object.assign(enemies[2],{x:1830,boss:true,hp:205,max:205});
  }
  if(stage===1)enemies.forEach((e,i)=>{
    e.roof=roofs[i];e.x=e.roof[1]-rand(70,105);
  });
  if(stage===2)enemies=['granny','cucu',pick(['smoker','crow']),'granny',pick(['heavy','shade']),'granny'].map((k,i)=>enemy(left+385+i*306+rand(-25,25),k));
  if(stage===3){
    enemies=['bike','crow','jeep',pick(['smoker','shade']),'bike'].map((k,i)=>enemy(left+1100+i*419+rand(-40,40),k));
    enemies.unshift(enemy(left+408,'beaver'));
  }
  for(const e of enemies)e.home=e.x;
}
function begin() {reset();state('intro');audio.start();}
function spend(n) {
  hero.stamina-=n;hero.wait=.55;
}
function burst(x,y,color,n,strength=220) {
  for(let i=0;i<n;i++) {
    const ttl=rand(.16,.78);
    motes.push({x,y,vx:rand(-strength,strength),vy:rand(-strength*1.3,36),ttl,life:ttl,size:rand(.8,3.8),color});
  }
}
function damageHero(e,amount) {
  const p=hero;
  if(scene!=='play')return;
  const parried=p.parry>0&&e.ai==='swing'&&(e.x-p.x)*p.dir>=-20;
  const evaded=p.dash>.19&&(e.ai||e.age!=null);
  if(parried||evaded){
    if(parried){
      p.parry=0;p.recover=0;p.inv=.32;
      e.ai='rest';e.timer=.54;e.stun=.48;
    }
    if(!p.perfect){
      p.perfect=.42;p.parried=parried;p.wait=0;p.stamina=Math.min(100,p.stamina+(parried?20:p.cost));
      burst(p.x,p.y-55,'#ffecb4',29,190);
      audio.fx(parried?'parry':'evade');freeze=.06;
    }
    return;
  }
  if(p.inv>0||p.dash>0)return;
  p.hp=Math.max(0,p.hp-amount);p.stun=.23;p.inv=.86;p.cut=0;p.heal=0;
  p.vx=Math.sign(p.x-e.x||1)*310;p.vy=-135;p.grounded=false;
  red=.65;shake=11;freeze=.066;
  burst(p.x,p.y-53,'#bf4134',25);
  audio.fx('hurt');
  if(!p.hp){state('dead');audio.fx('dead');saveRun();}
}
function hitEnemy(e,dir=hero.dir,critical=combo===3) {
  const p=hero;
  e.active=true;
  e.hp=Math.max(0,e.hp-p.power*(critical?1.6:1));e.blink=.14;
  const planted=e.kind==='beaver'&&e.ai!=='idle';
  if(!e.boss&&!planted&&(!e.heavy||e.ai==='idle')&&e.ai!=='flop')e.stun=.15;
  if(!planted)e.x=clamp(e.x+dir*(e.boss?4:17),535,gates[stage]-28);
  if(e.roof)e.x=clamp(e.x,e.roof[0]+34,e.roof[1]-34);
  burst(e.x,e.y-53*e.scale,'#ffc980',16);
  shake=critical?7:4;freeze=critical?.078:.038;audio.fx(critical?'heavy':'hit');
  if(e.hp>0)return;
  if(e.kind==='tata')clouds=[];
  fallen.push({...e,dir,life:.47,active:false,ai:'idle',blink:0});
  burst(e.x,e.y-62,'#131322',55,245);
  burst(e.x,e.y-50,'#bee9f3',27);
  kills++;souls++;record=Math.max(record,kills);saveRun();
  p.hp=Math.min(p.max,p.hp+p.leech);
}
// Pick the closest visible opponent once at release. Arrows never steer in flight.
function shotAngle(p){
  let distance=820,angle=0;
  for(const e of enemies){
    if(!e.hp||e.kind==='crawler'&&!e.active)continue;
    const dx=(e.x-p.x)*p.dir;
    if(dx<0||dx>distance||e.x<camX||e.x>camX+W||e.y-camY>H+30)continue;
    const y=e.y-(e.kind==='crawler'||e.ai==='flop'?30:['crow','beaver'].includes(e.kind)?48:66*e.scale);
    const dy=y-(p.y-66);
    if(Math.hypot(dx,dy)>820)continue;
    distance=dx;
    const lead=dx+e.vx*p.dir*dx/980*(p.slow>0?1/3:1);
    angle=Math.atan2(dy,Math.max(1,lead));
  }
  return angle;
}
function tickPlayer(dt) {
  const p=hero, movement=+(keys.has('KeyD')||keys.has('ArrowRight'))- +(keys.has('KeyA')||keys.has('ArrowLeft'));
  for(const k of ['wait','stun','inv','cut','dash','recover','coyote','land','parry','guardWait','perfect','pickup'])p[k]=Math.max(0,p[k]-dt);
  if(p.heal>0){
    p.heal=Math.max(0,p.heal-dt);
    if(!p.heal){
      p.potions--;p.hp=Math.min(p.hp+p.medicine,p.max);audio.fx('heal');
      burst(p.x,p.y-55,'#ee9461',26,95);
    }
  }
  if(!p.wait&&!p.dash)p.stamina=Math.min(100,p.stamina+p.regen*dt);
  if(!p.stun&&!p.dash&&!p.heal&&!p.parry) {
    if((!p.cut||archer)&&movement)p.dir=movement;
    if(archer&&!p.cut)p.bowAngle=shotAngle(p);
    if(dodgeBuffer>0&&p.stamina>=p.cost&&p.grounded&&p.cut<.15) {
      if(movement)p.dir=movement;
      dodgeBuffer=0;p.dash=.32;p.inv=.37;p.cut=0;p.recover=.38;
      spend(p.cost);audio.fx('dash');
    } else if(archer&&(attackBuffer>0||keys.has('KeyJ')||keys.has('Fire'))&&!p.recover&&p.stamina>=13){
      const vx=Math.cos(p.bowAngle)*p.dir,vy=Math.sin(p.bowAngle);
      arrows.push({x:p.x,y:p.y-66,vx:vx*980,vy:vy*980,life:.84});
      p.cut=.22;p.recover=.43;attackBuffer=0;spend(13);audio.fx('bow');
    } else if(!archer&&attackBuffer>0&&!p.recover&&p.stamina>=18){
      combo=time-lastCut<.85?combo%3+1:1;
      p.hit.clear();p.cut=.34;p.recover=combo===3?.56:.4;
      lastCut=time;attackBuffer=0;spend(18);audio.fx('cut');
    }
    if(jumpBuffer>0&&p.coyote>0&&!p.dash){
      p.vy=-606;p.grounded=false;p.coyote=0;jumpBuffer=0;audio.fx('dash');
    }
  }
  if(p.dash)p.vx=p.dir*570;
  else if(!p.stun){
    p.vx=movement*(p.heal?45:p.parry?52:!archer&&p.cut&&p.grounded?80:338);
    if(!archer&&p.cut>.17&&p.cut<.28)p.vx+=p.dir*156;
  }
  p.x+=p.vx*dt;
  const left=stage?gates[stage-1]+24:p.y>plank+4?edge:222;
  p.x=clamp(p.x,left,gates[stage]-24);
  if(p.grounded)p.walk+=Math.abs(p.vx)*dt/22;
  const roof=stage===1&&onRoof(p.x);
  let floor=stage===1&&(!roof||p.y>ground+1)?Infinity:p.x<=edge&&p.y<=plank+1?plank:ground;
  p.vy+=1530*dt;
  if(p.vy>=0&&!keys.has('KeyS')&&!keys.has('ArrowDown')){
    for(const ledge of ledges){
      if(p.x>=ledge.left&&p.x<=ledge.right&&p.y<=ledge.y)floor=Math.min(floor,ledge.y);
    }
  }
  p.y+=p.vy*dt;
  if(p.y>=floor){
    if(!p.grounded&&p.vy>260){p.land=.16;audio.fx('land');burst(p.x,floor,'#94bfcd',13,82);shake=p.vy>750?6:2;}
    p.y=floor;p.vy=0;p.grounded=true;p.coyote=.11;
    if(roof)p.lastSafe=clamp(p.x,roof[0]+74,roof[1]-100);
    for(const ledge of ledges){
      if(ledge.potion&&floor===ledge.y&&Math.abs(p.x-(ledge.left+ledge.right)/2)<32){
        ledge.potion=false;p.potions++;p.pickup=1.1;
        audio.fx('heal');burst(p.x,p.y-40,'#ffb156',32,127);
      }
    }
  } else p.grounded=false;
  if(p.y>ground+216){
    p.x=p.lastSafe||2115;p.y=ground;p.vy=p.vx=p.dash=p.inv=0;
    damageHero({x:p.x+1},20);p.vx=0;
  }
  if(!archer&&p.cut>.065&&p.cut<.26){
    for(const e of enemies) {
      const dx=(e.x-p.x)*p.dir;
      if(e.hp>0&&!p.hit.has(e)&&dx>=-26&&dx<142+e.scale*13&&e.y-p.y<e.scale*110){
        if(e.kind==='crawler'&&!e.active)continue;
        p.hit.add(e);hitEnemy(e);
      }
    }
  }
  for(const a of arrows){
    a.x+=a.vx*dt;a.y+=a.vy*dt;a.life-=dt;
    if(a.y>=ground){a.life=0;burst(a.x,a.y,'#dab986',4,64);continue;}
    for(const e of enemies){
      const low=e.kind==='crawler'||e.ai==='flop';
      if(low&&!e.active)continue;
      if(e.hp>0&&Math.abs(e.x-a.x)<(low?63:e.kind==='jeep'?102:e.kind==='crow'?39:26*e.scale)&&
        a.y>e.y-(low?55:e.kind==='crow'?91:119*e.scale)&&a.y<e.y){
        hitEnemy(e,Math.sign(a.vx),false);a.life=0;break;
      }
    }
  }
  arrows=arrows.filter(a=>a.life>0);
  attackBuffer-=dt;jumpBuffer-=dt;dodgeBuffer-=dt;
}
function tickVehicle(e,dt) {
  const car=e.kind==='jeep';
  const left=gates[stage-1]+120,right=gates[stage]-96;
  if(e.ai!=='rush'){
    e.dir=Math.sign(hero.x-e.x)||1;
    if(e.ai==='idle'){
      e.ai='wind';e.timer=e.wind=car?1.46:1.15;audio.fx(car?'rev':'engine');
    }else if(e.timer<=0){
      e.ai='rush';e.hit=false;e.timer=car?1.95:1.47;
    }
    return;
  }
  e.vx=e.dir*(car?415:524);e.x+=e.vx*dt;e.walk+=Math.abs(e.vx)*dt/26;
  if(!e.hit&&Math.abs(hero.x-e.x)<(car?118:77)&&ground-hero.y<(car?101:76)){
    damageHero(e,car?31:23);e.hit=true;
  }
  if(e.timer<0||e.x<left||e.x>right){
    e.ai='idle';e.x=clamp(e.x,left,right);
  }
}
const flopDuration=1.08;
const treeLength=313;
function tickBeaver(e,dt){
  const dx=hero.x-e.x;
  if(e.ai==='idle'){
    e.dir=Math.sign(dx)||1;
    if(Math.abs(dx)>337){
      e.vx=e.dir*116;e.x+=e.vx*dt;e.walk+=dt*8;
    }else{
      e.ai='plant';e.timer=.38;e.root=e.x+e.dir*51;e.angle=0;e.hit=false;
    }
  }else if(e.ai==='plant'&&e.timer<=0){
    e.ai='grow';e.timer=.72;audio.fx('sprout');
    burst(e.root,ground-6,'#acdd71',18,143);
  }else if(e.ai==='grow'&&e.timer<=0){
    e.ai='gnaw';e.timer=.84;e.chips=0;
    e.fallDir=Math.sign(hero.x-e.root)||e.dir;
  }else if(e.ai==='gnaw'){
    if(.84-e.timer>=e.chips*.17){
      e.chips++;burst(e.root,ground-34,'#e6b479',9,98);audio.fx('gnaw');
    }
    if(e.timer<=0){e.ai='fall';e.timer=.66;audio.fx('crack');}
  }else if(e.ai==='fall'){
    e.angle=Math.PI*.5*clamp(1-e.timer/.66,0,1)**2;
    if(e.timer<=0){
      const offset=(hero.x-e.root)*e.fallDir;
      if(offset>=-12&&offset<treeLength+14&&ground-hero.y<58)damageHero(e,33);
      e.ai='rest';e.timer=1.3;shake=9;audio.fx('heavy');
      for(let j=0;j<6;j++)burst(e.root+e.fallDir*j*56,ground-14,j%2?'#86b462':'#c09564',10,130);
    }
  }else if(e.ai==='rest'&&e.timer<=0)e.ai='idle';
}
function tickCucu(e,dt){
  const dx=hero.x-e.x;
  if(e.ai==='idle'){
    e.dir=Math.sign(dx)||1;
    if(Math.abs(dx)>216){
      e.vx=e.dir*138;e.x+=e.vx*dt;e.walk+=dt*6.4;
    }else{
      e.ai='wind';e.timer=e.wind=.88;e.range=270;e.hit=false;
      audio.fx('warn');
    }
  }else if(e.ai==='wind'&&e.timer<=0){
    e.ai='flop';e.timer=flopDuration;e.beat=0;audio.fx('splash');
  }else if(e.ai==='flop'){
    const u=clamp(1-e.timer/flopDuration,0,1);
    const beat=Math.min(3,Math.floor(u*3+.5));
    if(beat>e.beat){
      e.beat=beat;
      audio.fx('flop');burst(e.x,ground-4,'#c4deed',13,86);
      shake=Math.max(shake,2);
    }
    e.vx=e.dir*(160-95*Math.cos(u*6*Math.PI));
    e.x=clamp(e.x+e.vx*dt,gates[stage-1]+60,gates[stage]-65);
    if(!e.hit&&Math.abs(hero.x-e.x)<94&&ground-hero.y<49){
      e.hit=true;damageHero(e,26);
    }
    if(e.timer<=0){e.ai='rest';e.timer=1.04;}
  }else if(e.ai==='rest'&&e.timer<=0)e.ai='idle';
}
function tickTata(e,dt){
  const dx=hero.x-e.x;
  if(e.ai==='idle'){
    e.dir=Math.sign(dx)||1;
    if(Math.abs(dx)>455){
      e.vx=e.dir*140;
      e.x+=e.vx*dt;e.walk+=dt*6.8;
    }else{
      // Commit to one side before the tell so the player can get behind him.
      e.ai='wind';e.range=620;e.double=e.hp<=e.max/2;
      e.timer=e.wind=e.double?.85:1.04;
      audio.fx('rumble');
    }
  }else if(e.ai==='wind'&&e.timer<=0){
    e.ai='blast';e.timer=e.double?.77:.32;
    e.second=e.double;
    releaseGas(e,false);
  }else if(e.ai==='blast'){
    if(e.second&&e.timer<=.29){
      e.second=false;
      releaseGas(e,true);
    }
    if(e.timer<=0){e.ai='rest';e.timer=e.double?.78:1.07;}
  }else if(e.ai==='rest'&&e.timer<=0)e.ai='idle';
}
function releaseGas(e,second){
  clouds.push({gas:true,x:e.x+e.dir*43,y:ground-68,vx:e.dir*(second?385:335),age:0});
  burst(e.x+e.dir*56,ground-67,'#d0e65f',17,79);
  shake=second?4:7;audio.fx(second?'toot':'fart');
}
function tickEnemy(e,dt) {
  const dx=hero.x-e.x, dist=Math.abs(dx), angry=e.boss&&e.hp<e.max*.5;
  const crawl=e.kind==='crawler';
  if(crawl&&enemies.length>1)return;
  e.blink=Math.max(0,e.blink-dt);e.vx=0;
  const vehicle=e.kind==='bike'||e.kind==='jeep';
  if(!e.active&&!e.boss&&!vehicle){
    e.turn-=dt;
    if(e.turn<=0||Math.abs(e.x-e.home)>53&&(e.x-e.home)*e.dir>0){
      e.dir*=-1;e.turn=rand(2.4,4.2);
    }
    e.vx=e.dir*18;e.x+=e.vx*dt;e.walk+=dt*1.35;
  }
  if(!e.active&&dist<(crawl?645:e.boss?730:vehicle?640:e.kind==='smoker'?460:385)&&hero.y>ground-190){
    if(crawl){
      if(!warning){warning=1.6;audio.fx('scrape');}
      const before=warning;
      warning=Math.max(0,warning-dt);
      if(before>.86&&warning<=.86){flash=.38;audio.fx('growl');}
      if(warning>0)return;
    }
    e.active=true;
  }
  if(!e.active)return;
  if(e.stun>0){e.stun-=dt;return;}
  e.timer-=dt;
  if(e.kind==='tata'){tickTata(e,dt);return;}
  if(e.kind==='cucu'){tickCucu(e,dt);return;}
  if(e.kind==='beaver'){tickBeaver(e,dt);return;}
  if(vehicle){tickVehicle(e,dt);return;}
  if(e.ai==='idle'){
    e.dir=Math.sign(dx)||1;
    const reach=crawl?122:e.heavy?125:e.kind==='granny'?135:e.kind==='crow'?117:e.kind==='smoker'?413:102;
    if(dist>reach){
      e.vx=e.dir*(crawl?(angry?258:184):e.heavy?76:109);
      e.x+=e.vx*dt;e.walk+=Math.abs(e.vx)*dt/34;
      if(e.roof)e.x=clamp(e.x,e.roof[0]+40,e.roof[1]-40);
    }else{
      e.ai='wind';e.phase++;
      e.range=reach+48;
      e.wind=e.timer=crawl?(angry?.51:.78):e.kind==='granny'?1.03:e.kind==='smoker'?1.04:e.heavy?.92:.65;
      e.hit=false;audio.fx(crawl?'growl':e.kind==='smoker'?'bubbles':'warn');
    }
  }else if(e.ai==='wind'&&e.timer<=0){
    e.ai='swing';e.timer=.26;
    if(e.kind==='smoker'){
      clouds.push({x:e.x+e.dir*25,y:ground-82,vx:e.dir*241,age:0});
      e.hit=true;audio.fx('smoke');
    }else audio.fx(crawl?'bite':e.kind==='granny'?'granny':'cut');
  }else if(e.ai==='swing'){
    if(!e.hit&&dist<e.range&&dx*e.dir>-20&&ground-hero.y<(crawl?52:92)){
      damageHero(e,crawl?24:e.kind==='granny'?36:e.heavy?27:18);e.hit=true;
    }
    if(e.timer<=0){e.ai='rest';e.timer=angry?.53:e.kind==='smoker'?1.38:e.heavy?1.25:.91;}
  }else if(e.ai==='rest'&&e.timer<=0)e.ai='idle';
}
function choose(i) {
  const p=hero, type=choices[i][3];
  p.blessings.push(type);
  if(type==='power')p.power*=1.2;
  if(type==='heart'){p.max+=40;p.hp+=40;}
  if(type==='leech')p.leech=15;
  if(type==='feather')p.cost*=.5;
  if(type==='flask'){p.medicine+=20;p.potions+=2;}
  if(type==='breath')p.regen*=1.65;
  p.hp=Math.min(p.max,p.hp+25);p.stamina=100;
  arrows=[];clouds=[];fallen=[];stage++;p.x=gates[stage-1]+54;p.y=ground;p.vx=p.vy=p.dash=p.cut=0;p.grounded=true;
  p.lastSafe=p.x;spawn();state('play');audio.fx('heal');
}
function tick(dt){
  // Keep the hero, input buffer and camera on the real clock.
  const slowTime=scene==='play'?Math.min(dt,hero.slow):0;
  const worldDt=dt-2*slowTime/3;
  hero.slow-=slowTime;
  time+=worldDt;elapsed+=dt;
  flash=Math.max(0,flash-dt*1.45);red=Math.max(0,red-1.6*dt);
  shake=Math.max(0,shake-dt*37);
  if(scene==='logo'&&elapsed>3.9)state('title');
  if(scene==='intro'&&elapsed>4.1)state('play');
  if(time>nextStorm) {
    flash=.39;nextStorm=time+rand(10,20);audio.fx('thunder');
  }
  for(const m of motes){m.x+=m.vx*worldDt;m.y+=m.vy*worldDt;m.vy+=470*worldDt;m.life-=worldDt;}
  motes=motes.filter(m=>m.life>0);
  if(scene!=='play')return;
  fallen=fallen.filter(e=>(e.life-=worldDt)>0);
  if(stage===1){
    const ties=Math.floor(trainDist/180);
    trainDist+=worldDt*520;
    if(Math.floor(trainDist/180)!==ties)audio.fx('rail');
  }
  tickPlayer(dt);
  if(joint&&Math.abs(hero.x-joint.x)<40&&Math.abs(hero.y-66-joint.y)<56){
    burst(joint.x,joint.y,'#80ffad',24,92);
    hero.slow=slowDuration;joint=null;audio.fx('slow');
  }
  enemies=enemies.filter(e=>e.hp>0);
  for(const e of enemies)tickEnemy(e,worldDt);
  for(const cloud of clouds){
    cloud.age+=worldDt;cloud.x+=worldDt*cloud.vx;
    cloud.y=ground-(cloud.gas?32+36*Math.exp(-cloud.age*9):43+39*Math.exp(-cloud.age*7));
    if(Math.abs(hero.x-cloud.x)<(cloud.gas?54:41)&&hero.y>cloud.y-27&&hero.y<ground+80){
      damageHero(cloud,cloud.gas?31:21);cloud.age=3;
      burst(cloud.x,cloud.y,'#abe77e',20,114);
    }
  }
  clouds=clouds.filter(c=>c.age<2.5);
  if(scene!=='play')return;
  if(!cleared&&!enemies.length){
    cleared=true;audio.fx('gate');
    if(stage===finalStage){awakenings++;saveRun();}
  }
  if(cleared) {
    gateTime+=dt;
    if(stage===finalStage&&gateTime>1.55)state('won');
    else if(stage<finalStage&&hero.x>gates[stage]-122&&gateTime>.4) {
      const pool=gifts.filter(g=>!hero.blessings.includes(g[3]));
      choices=Array.from({length:3},()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
      selected=0;state('gift');
    }
  }
  const lead=clamp(hero.vx*.17,-58,58);
  camX=mix(camX,clamp(hero.x-460+lead,0,gates[stage]-925),1-Math.exp(-6*dt));
  const down=hero.y>plank+120||camY>180;
  const target=down?clamp(Math.max(hero.y-405,camY>180?ground-600:0),0,ground-528):0;
  camY=mix(camY,target,1-Math.exp(-12*dt));
}
function action(k) {
  if(k==='KeyM'){audio.toggle();return;}
  if(k==='KeyF'){if(document.fullscreenElement)document.exitFullscreen();else canvas.requestFullscreen?.().catch(()=>{});return;}
  const ok=k==='Enter'||k==='Space'||k==='Click';
  if(['title','dead','won'].includes(scene)&&['KeyA','KeyD','ArrowLeft','ArrowRight','Digit1','Digit2'].includes(k)){
    archer=['KeyD','ArrowRight','Digit2'].includes(k);return;
  }
  if(scene==='logo'&&ok){audio.start();state('title');return;}
  if(scene==='title'&&ok){begin();return;}
  if(scene==='intro'&&k==='Escape'){state('play');return;}
  if(scene==='pause'&&(k==='Escape'||ok)){state('play');return;}
  if(scene==='gift'){
    if(k==='KeyA'||k==='ArrowLeft')selected=(selected+2)%3;
    if(k==='KeyD'||k==='ArrowRight')selected=(selected+1)%3;
    if(/^Digit[1-3]$/.test(k))choose(+k.at(-1)-1);
    else if(ok)choose(selected);
    return;
  }
  if(scene==='won'||scene==='dead'){
    if(elapsed>.72&&(ok||k==='KeyR')){reset();state('play');}
    return;
  }
  if(scene!=='play')return;
  if(k==='Escape'){state('pause');return;}
  if(k==='Space'||k==='KeyW'||k==='ArrowUp')jumpBuffer=.14;
  if(k==='KeyQ'&&!archer&&!hero.guardWait&&!hero.cut&&!hero.heal&&!hero.dash&&!hero.stun){
    hero.parry=.19;hero.guardWait=.65;hero.recover=.34;
  }
  if(k==='KeyJ'||k==='Click')attackBuffer=.18;
  if(k.startsWith('Shift')||k==='KeyK'||k==='RightClick')dodgeBuffer=.14;
  if(k==='KeyE'&&hero.potions&&hero.hp<hero.max&&!hero.heal&&!hero.dash&&!hero.cut&&!hero.stun&&!hero.parry)hero.heal=.57;
}
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
  if(!e.repeat){keys.add(e.code);action(e.code);}
});
window.addEventListener('keyup',e=>{
  keys.delete(e.code);
  if(['Space','KeyW','ArrowUp'].includes(e.code)&&hero.vy< -400&&scene==='play')hero.vy=-400;
});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
function hovered(e) {
  const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;
  return [0,1,2].find(i=>Math.abs(x-(317+i*323))<=147&&y>=241&&y<=490);
}
function cursor(e){
  const r=canvas.getBoundingClientRect();
  return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height};
}
canvas.addEventListener('pointermove',e=>{
  if(scene==='gift')selected=hovered(e)??selected;
});
window.addEventListener('pointerup',()=>keys.delete('Fire'));
canvas.addEventListener('pointerdown',e=>{
  const m=cursor(e);
  if(['title','dead','won'].includes(scene)&&m.y>=589&&m.y<=647&&Math.abs(m.x-640)<200){
    archer=m.x>=640;return;
  }
  if(scene==='play'&&archer&&e.button===0)keys.add('Fire');
  if(scene==='gift'){const i=hovered(e);if(i!=null)choose(i);return;}
  action(e.button===2?'RightClick':'Click');
});
window.addEventListener('blur',()=>{keys.clear();if(scene==='play')state('pause');});
reset();

