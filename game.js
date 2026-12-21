const canvas = document.querySelector('canvas');
// Where everything is drawn. Only tinted() swaps it for a while.
let ctx = canvas.getContext('2d',{alpha:false});
const W=1280,H=720, plank=404, edge=502, ground=980;
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
const rand=(l,h)=>l+Math.random()*(h-l);
const pick=arr=>arr[Math.floor(Math.random()*arr.length)];
const mix=(from,to,t)=>from+(to-from)*t;
const keys=new Set();
let scene='logo', elapsed=0, time=0, stage, camX=0,camY=0,shake=0,flash=0,red=0,freeze=0;
let hero, enemies=[], motes=[], choices=[], selected=0, gates=[], cleared=false, gateTime=0;
let nextStorm=7, attackBuffer=0, jumpBuffer=0, dodgeBuffer=0, combo=0, lastCut=-1;
let kills=0, deaths=0, revivals=0, best=null, awakenings=0;
// What does not come back on this stage: beaten bosses and collected potions.
let slain=new Set(), taken=new Set();
const zones=['Külső várfal','A kísértetvonat','A várkonyha','A holtak hídja','Varjúváros','Az iskola','A sajtpince','A vastelep'];
const finalStage=zones.length-1,priestStage=6;
const slowDuration=5;
let joint=null,tub=null,radio=null,candle=null;
// The leaf calls Cutsu, who then fights at the hero's side.
let leaf=null,ally=null;
// Grows out of him when he dies. Rolled and smoked, it brings back his soul.
let hemp=null;
// Those who still have something to say when they are beaten. Drawn by art.js.
let farewell=null;
const farewellTimes={cutsu:5,novice:3.6};
// Seconds left of the opening title, which fades over the play scene.
const openingTime=3.2;
let openingLeft=0;
// What somebody shouts. The bubble is drawn by art.js.
function say(e,text,length=1.5){e.say=text;e.said=time;e.sayFor=length;}
// Stages and enemies from their own files. lands is keyed by stage number, foes by enemy kind.
const lands={},foes={};
// Things thrown by those enemies: {x,y,vx,vy,life,age,tick(shot,dt),draw(shot)}.
let shots=[];
const roofs=[[2030,2450],[2570,2900],[3035,3790]];
const onRoof=x=>roofs.find(([l,r])=>x>=l&&x<=r);
let trainDist=0,clouds=[];
let fallen=[];
const weapons=[
  {id:'sword',name:'KARD',hint:'Kiegyensúlyozott',power:28,cost:18,duration:.34,delay:.4,reach:142,push:17},
  {id:'fist',name:'BOXER',hint:'Pörgős, pengés ütések',power:14.5,bossPower:12.5,cost:7,duration:.16,delay:.16,reach:96,push:12},
  {id:'axe',name:'BALTA',hint:'Lassú, széles csapás',power:42,cost:27,duration:.51,delay:.62,reach:179,push:28}
];
let weapon=weapons[0];
function selectWeapon(x){weapon=weapons[clamp(Math.floor((x-280)/240),0,2)];saveRun();}
const swingPhase=p=>clamp(1-p.cut/weapon.duration,0,1);
// Looks only. Drawn by hos.js.
const heads=['Kőfej','Hagymafej','Napfej','Vidra','Csontváz','Az eredeti','Pamacs','Csöves'];
// Where each look stands on the choice screen: four in a row, two rows.
const lookSpot=i=>({x:182+i%4*305,y:146+Math.floor(i/4)*252});
// The two ways on after a death: the left card is Enter, the right one is R.
const deathCards=[{x:450,key:'Enter'},{x:830,key:'KeyR'}],cardTop=392,cardBottom=528;
const deathCard=(x,y)=>y>=cardTop&&y<=cardBottom?deathCards.find(c=>Math.abs(x-c.x)<=175):null;
let runTime=0;
let head=0;
const gifts=[
 ['Vérhold','Minden elesett ellenfél után','15 életerőt nyersz.','leech'],
 ['Vasakarat','A támadásaid 20%-kal','erősebbek.','power'],
 ['Hollótoll','A kitérés feleannyi','állóképességbe kerül.','feather'],
 ['Kőszív','40 életerőt kapsz, a felső','határ is ennyivel nő.','heart'],
 ['Ezüstkehely','Két gyógyitalt kapsz.','Az italok többet gyógyítanak.','flask'],
 ['Sápadt láng','Az állóképességed 65%-kal','gyorsabban töltődik.','breath'],
 ['Denevérszárny','A levegőben is tudsz','még egyet ugrani.','wings'],
 ['Tüskevért','Aki megsebez, maga is','30 életerőt veszít.','thorns'],
 ['Főnixhamu','Ha elesel, egyszer fél','életerővel feltámadsz.','phoenix'],
 ['Szélcipő','Futás közben 15%-kal','gyorsabb vagy.','boots']
];
try {
  const save=JSON.parse(localStorage.getItem('hollovar.v1')||'{}');
  best=save.best??null;awakenings=+save.awakenings||0;head=clamp(save.head|0,0,heads.length-1);
  weapon=weapons.find(w=>w.id===save.weapon)||weapon;
} catch {}
function saveRun() {
  try{localStorage.setItem('hollovar.v1',JSON.stringify({best,awakenings,head,weapon:weapon.id}));}catch{}
}
// Everything that follows from the gifts and the weapon.
function build(){
  const p=hero,has=gift=>p.blessings.includes(gift);
  p.max=100+(has('heart')?40:0);
  p.power=weapon.power*(has('power')?1.2:1);
  p.medicine=1.05*(48+(has('flask')?20:0));
  p.flasks=has('flask')?5:3;
}
function state(s) {
  keys.clear();
  if(s==='dead'&&scene==='play')deaths++;
  scene=s;elapsed=0;
  attackBuffer=jumpBuffer=dodgeBuffer=0;
}
function wipeFight(){clouds=[];shots=[];fallen=[];farewell=null;}
function wipe(){
  camX=camY=red=shake=flash=freeze=0;
  combo=0;lastCut=-1;motes=[];trainDist=0;wipeFight();
}
function reset() {
  stage=kills=deaths=revivals=runTime=0;wipe();
  hero={x:438,y:plank,vx:0,vy:0,dir:1,walk:0,grounded:true,coyote:.1,hp:100,max:100,full:100,flasks:3,smoke:0,burn:0,flat:0,
    stamina:100,wait:0,inv:0,stun:0,dash:0,cut:0,recover:0,heal:0,potions:3,power:28,regen:33,cost:25,
    land:0,parry:0,guardWait:0,perfect:0,pickup:0,paint:0,crit:0,slow:0,leech:0,pace:1,thorns:0,wings:false,airJump:false,phoenix:false,reborn:0,medicine:48,sting:false,stung:0,blessings:[],hit:new Set()};
  build();
  gates=[2030,3790,5900,8840,9840,12840,14940,17640];
  spawn();
}
// Full health and flasks, and everybody but the bosses is back. A finished stage stays empty.
function rest(){
  const p=hero,kept={slain,taken},done=cleared;
  Object.assign(p,{hp:p.max,stamina:p.full,potions:Math.max(p.potions,p.flasks),paint:0,crit:0,slow:0,stun:0,inv:0,heal:0,smoke:0,perfect:0,reborn:0,burn:0,flat:0,cut:0,dash:0,recover:0,parry:0});
  spawn();
  ({slain,taken}=kept);cleared=done;
  ledges.forEach((l,i)=>{if(taken.has(i))l.potion=false;});
  enemies=cleared?[]:enemies.filter(e=>!slain.has(e.id));
}
// Where the hero enters the current stage.
const doorstep=()=>stage?gates[stage-1]+54:438;
// Back to the start of the stage with all the gifts.
function retry(){
  const x=doorstep();
  wipe();build();
  hero.phoenix=hero.blessings.includes('phoenix');
  Object.assign(hero,{x,y:stage?ground:plank,dash:0,vx:0,vy:0,dir:1,grounded:true,coyote:.1,lastSafe:x});
  rest();
  if(stage&&!lands[stage]?.drive){camX=clamp(hero.x-460,0,gates[stage]-925);camY=ground-528;}
}
function enemy(x,kind) {
  const own=foes[kind],boss=own?!!own.boss:['tata','novice','bboy'].includes(kind), heavy=kind==='heavy';
  const max=Math.round((1+.05*stage)*(own?own.hp:({tata:300,novice:490,bboy:290,heavy:101,cutsu:128,beaver:146,smoker:83,granny:152,jeep:62,bike:90})[kind]||61));
  return {x,y:ground,kind,boss,heavy,max,hp:max,dir:-1,walk:0,vy:0,vx:0,ai:'idle',timer:0,
    wind:0,range:0,hit:false,stun:0,blink:0,active:false,phase:0,intro:kind==='novice',scale:own?own.scale||1:kind==='novice'?1.6:kind==='bboy'?1.2:boss?1.83:heavy?1.21:1,
    turn:rand(1.7,3.8),home:x};
}
function spawn(){
  cleared=false;gateTime=0;leaf=ally=hemp=null;
  tub=stage===priestStage?{x:gates[stage-1]+980}:null;
  candle=stage===priestStage?{x:gates[stage-1]+798,fell:0}:null;
  radio=stage===1?{x:3622}:null;
  const land=lands[stage],left=stage?gates[stage-1]:500;
  joint={x:[1130,2760,5370,7170][stage]||left+(land?.joint||570),y:ground-177};
  const platforms=stage===0?[[1040,1210,98],[1325,1505,180]]:
    stage===2?[[4430,4610,96],[4740,4890,181],[5010,5170,245]]:[];
  ledges=platforms.map(([left,right,height],i)=>({id:i,left,right,y:ground-height,potion:i===platforms.length-1}));
  const kinds=stage===0?['smoker','crow','alinda']:['shade','crow',pick(['shade','heavy']),'heavy'];
  enemies=kinds.map((kind,i)=>enemy(left+560+i*310+rand(-54,54),kind));
  if(!stage){
    enemies[0].x=970;enemies[1].x=1380;enemies[2].x=1800;
  }
  if(stage===1){
    enemies[1]=enemy(0,'dardas');enemies[3]=enemy(3535,'bboy');
    enemies.forEach((e,i)=>{
      e.roof=roofs[Math.min(i,2)];
      if(i<2)e.x=e.roof[1]-rand(70,105);
    });
    enemies[2].x=3240+rand(-20,20);
  }
  if(stage===2)enemies=['granny','cutsu','dardas','granny',pick(['heavy','shade']),'tata'].map((k,i)=>enemy(left+385+i*306+rand(-25,25),k));
  if(land)enemies=land.enter(left,gates[stage]);
  enemies.forEach((e,i)=>{e.home=e.x;e.id=i;});
  slain=new Set();taken=new Set();
}
// A wooden shelf to jump on. The potion, if any, waits in the middle.
// A firm one cannot be knocked down, only the hero off it.
function shelf(left,right,height,potion=false,firm=false){ledges.push({id:ledges.length,left,right,y:ground-height,potion,firm});}
function takePotion(l){
  l.potion=false;taken.add(l.id);hero.potions++;hero.pickup=1.1;audio.fx('heal');
}
// The shelf under the hero gives way when somebody rams its posts, so it is no hiding place.
function ram(e,reach=45){
  const l=ledges.find(l=>hero.grounded&&hero.y===l.y&&hero.x>=l.left&&hero.x<=l.right);
  if(!l||e.x<l.left-reach||e.x>l.right+reach)return false;
  hero.grounded=false;
  if(l.firm){hero.y=l.y+3;hero.vy=120;shake=10;audio.fx('heavy');return true;}
  ledges=ledges.filter(k=>k!==l);
  if(l.potion)takePotion(l);
  for(let x=l.left+15;x<l.right;x+=30)burst(x,l.y+6,'#987456',8,170);
  shake=10;audio.fx('crack');
  return true;
}
// Moves an enemy within its stage. Returns false once it is stopped by the edge.
function roam(e,v,dt){
  const to=e.x+v*dt;
  e.vx=v;e.x=clamp(to,gates[stage-1]+60,gates[stage]-60);
  return e.x===to;
}
// Is the hero in front of the enemy, within reach and low enough to be hit?
function inReach(e,reach,height,behind=20){
  const dx=(hero.x-e.x)*e.dir;
  return dx>-behind&&dx<reach&&ground-hero.y<height;
}
function wear(i){head=i;saveRun();begin();}
function begin() {reset();openingLeft=openingTime;state('play');audio.start();}
function spend(n) {
  hero.stamina-=n;hero.wait=.55;
}
function burst(x,y,color,n,strength=220) {
  for(let i=0;i<n;i++) {
    const ttl=rand(.16,.78);
    motes.push({x,y,vx:rand(-strength,strength),vy:rand(-strength*1.3,36),ttl,life:ttl,size:rand(.8,3.8),color});
  }
}
// The deeper into the castle, the harder everybody hits.
const harm=n=>Math.round(n*(1.22+.045*stage));
function damageHero(e,amount) {
  const p=hero;
  amount=harm(amount);
  // After the last blow of the game nothing can hurt any more.
  if(scene!=='play'||cleared&&stage===finalStage)return;
  const parried=p.parry>0&&e.ai==='swing'&&(e.x-p.x)*p.dir>=-20;
  const evaded=p.dash>.19&&(e.ai||e.age!=null);
  if(parried||evaded){
    if(parried){
      p.parry=0;p.recover=0;p.inv=.32;
      e.ai='rest';e.timer=.54;e.stun=.48;
    }
    if(!p.perfect){
      p.perfect=.42;p.parried=parried;p.wait=0;p.stamina=Math.min(p.full,p.stamina+(parried?20:p.cost));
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
  if(p.thorns&&e.hp>0&&!e.intro){e.hp=Math.max(1,e.hp-p.thorns);e.blink=.14;burst(e.x,e.y-60,'#b9d977',14);}
  if(!p.hp&&p.phoenix){
    revivals++;p.phoenix=false;p.hp=p.max*.5;p.inv=2;p.reborn=1.6;red=0;
    burst(p.x,p.y-55,'#ff9a3a',60,320);audio.fx('ignite');
  }
  if(!p.hp){
    state('dead');audio.fx('dead');
  }
}
// The gift of the beaten priest: every blow goes on stinging for a while, but never finishes anybody.
const stingShare=.1,stingTime=2;
function sting(e,dt){
  const bite=Math.min(e.sting,e.stingRate*dt);
  e.sting-=bite;e.hp=Math.max(Math.min(e.hp,1),e.hp-bite);
  if(Math.random()<dt*16)burst(e.x+rand(-22,22),e.y-rand(30,100)*e.scale,'#c4e84e',1,50);
}
function hitEnemy(e,dir=hero.dir,critical=combo===3,force=1,fromAlly=false) {
  const p=hero;
  e.active=true;
  if(foes[e.kind]?.blocks?.(e,dir,force))return;
  if(e.ai==='toke'){
    burst(e.x-dir*20,e.y-90,'#dfeadf',12,120);audio.fx('holy');return;
  }
  if(e.intro){
    // Nothing can hurt him before the fight begins.
    burst(e.x-dir*24,e.y-96,'#ffe19a',12,150);audio.fx('holy');return;
  }
  const targetScale=!fromAlly && e.boss && weapon.bossPower ? weapon.bossPower/weapon.power : 1;
  const damage=p.power*targetScale*force*(critical?1.6:1);
  e.hp=Math.max(0,e.hp-damage);e.blink=.14;
  if(p.sting){e.sting=(e.sting||0)+damage*stingShare;e.stingRate=e.sting/stingTime;}
  const planted=e.kind==='beaver'&&e.ai!=='idle'||foes[e.kind]?.steady;
  if(!e.boss&&!planted&&(!e.heavy||e.ai==='idle')&&e.ai!=='flop')e.stun=.15;
  if(!planted)e.impulse=dir*weapon.push*(critical?1.45:1)*force*(e.boss?.23:1);
  const bleeds=weapon.id==='fist'&&e.kind!=='bike'&&e.kind!=='jeep';
  if(bleeds){burst(e.x,e.y-53*e.scale,'#c0182c',critical?30:18,critical?300:240);burst(e.x,e.y-53*e.scale,'#6e0a16',critical?14:8,150);}
  else burst(e.x,e.y-53*e.scale,'#ffc980',16);
  const impact=weapon.id==='axe'?1.3:weapon.id==='fist'?.65:1;
  shake=Math.max(shake,(critical?7:4)*impact*force);
  freeze=Math.max(freeze,(critical?.078:.038)*impact*force);
  audio.fx(weapon.id==='sword'?(critical?'heavy':'hit'):weapon.id+'Hit');
  if(!e.hp)defeat(e,dir);
}
function defeat(e,dir){
  const p=hero;
  if(e.kind==='tata')clouds=[];
  const life=foes[e.kind]?.fallTime||.47;
  if(farewellTimes[e.kind])farewell={...e,ai:e.kind==='novice'?'rest':'down',blink:0,vx:0,y:ground,life:farewellTimes[e.kind]};
  else fallen.push({...e,dir:foes[e.kind]?.fallTime?e.dir:dir,life,active:false,ai:'idle',blink:0});
  foes[e.kind]?.onFall?.(e);
  burst(e.x,e.y-62,'#131322',55,245);
  burst(e.x,e.y-50,'#bee9f3',27);
  // A beaten boss leaves a potion behind, so there is something to drink before the gate.
  if(e.boss){slain.add(e.id);p.potions++;}
  if(e.kind==='novice'){p.sting=true;p.stung=4;burst(p.x,p.y-60,'#c4e84e',40,200);audio.fx('holy');}
  kills++;
  p.hp=Math.min(p.max,p.hp+p.leech);
}
// Pick the closest visible opponent once at release. Arrows never steer in flight.
function tickPlayer(dt) {
  const p=hero, movement=+(keys.has('KeyD')||keys.has('ArrowRight'))- +(keys.has('KeyA')||keys.has('ArrowLeft'));
  for(const k of ['wait','stun','inv','cut','dash','recover','coyote','land','parry','guardWait','perfect','pickup','stung','paint','reborn','flat'])p[k]=Math.max(0,p[k]-dt);
  if(p.heal>0){
    p.heal=Math.max(0,p.heal-dt);
    if(!p.heal){
      p.potions--;p.hp=Math.min(p.hp+p.medicine,p.max);audio.fx('heal');
      burst(p.x,p.y-55,'#ee9461',26,95);
    }
  }
  if(p.burn>0){
    // Fire eats away at the hero, but never kills. Rolling puts it out.
    p.burn=p.dash?0:Math.max(0,p.burn-dt);p.hp=Math.max(Math.min(p.hp,1),p.hp-4*dt);
    if(Math.random()<dt*30)burst(p.x+rand(-16,16),p.y-rand(20,90),'#ff9a3a',1,60);
  }
  if(!p.wait&&!p.dash)p.stamina=Math.min(p.full,p.stamina+p.regen*dt);
  // All weapons go on while the attack is held down.
  const held=['Space','KeyJ','Fire'].some(k=>keys.has(k));
  if(!p.stun&&!p.dash&&!p.heal&&!p.parry) {
    if(!p.cut&&movement)p.dir=movement;
    if(dodgeBuffer>0&&p.stamina>=p.cost&&p.grounded&&p.cut<weapon.duration*.44) {
      if(movement)p.dir=movement;
      dodgeBuffer=0;p.dash=.32;p.inv=.37;p.cut=0;p.recover=.38;
      spend(p.cost);audio.fx('dash');
    } else if((attackBuffer>0||held)&&!p.recover&&p.stamina>=weapon.cost){
      combo=time-lastCut<.85?combo%3+1:1;
      p.hit.clear();p.cut=weapon.duration;p.recover=weapon.delay*(combo===3?1.4:1);
      lastCut=time;attackBuffer=0;spend(weapon.cost);audio.fx(weapon.id==='fist'?'jabWhoosh':'cut');
    }
    if(jumpBuffer>0&&!p.dash&&(p.coyote>0||p.airJump)){
      if(!p.coyote){p.airJump=false;burst(p.x,p.y-8,'#a9c4e8',16,120);}
      p.vy=-606;p.grounded=false;p.coyote=0;jumpBuffer=0;audio.fx('dash');
    }
  }
  if(p.dash)p.vx=p.dir*570;
  else if(!p.stun){
    p.vx=movement*(p.heal?45:p.parry?52:p.cut&&p.grounded?80:338*p.pace);
    if(p.cut&&p.grounded){
      const thrust=clamp((swingPhase(p)-.2)/.42,0,1);
      p.vx+=p.dir*Math.sin(thrust*Math.PI)*(weapon.id==='fist'?310:175);
    }
  }
  p.x+=p.vx*dt;
  const left=stage?gates[stage-1]+24:p.y>plank+4?edge:222;
  p.x=clamp(p.x,left,gates[stage]-(lands[stage]?.exitBlocked?155:24));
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
    p.y=floor;p.vy=0;p.grounded=true;p.coyote=.11;p.airJump=p.wings;
    if(roof)p.lastSafe=clamp(p.x,roof[0]+74,roof[1]-100);
    for(const ledge of ledges){
      if(ledge.potion&&floor===ledge.y&&Math.abs(p.x-(ledge.left+ledge.right)/2)<32){
        takePotion(ledge);burst(p.x,p.y-40,'#ffb156',32,127);
      }
    }
  } else p.grounded=false;
  if(p.y>ground+216){
    p.x=p.lastSafe||2115;p.y=ground;p.vy=p.vx=p.dash=p.inv=0;
    damageHero({x:p.x+1},20);p.vx=0;
  }
  const phase=swingPhase(p);
  if(p.cut&&phase>=.48&&phase<.72){
    const axe=weapon.id==='axe';
    const targets=enemies.filter(e=>{
      const dx=(e.x-p.x)*p.dir;
      return e.hp>0&&!p.hit.has(e)&&dx>=-26&&dx<weapon.reach+e.scale*13&&
        e.y-p.y<e.scale*110&&p.y-e.y<126&&!foes[e.kind]?.hidden?.(e)&&!lands[stage]?.waiting?.(e);
    }).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x));
    for(const e of targets){
      if(!axe&&p.hit.size)break;
      const splash=p.hit.size>0;
      p.hit.add(e);
      hitEnemy(e,p.dir,combo===3&&!splash,splash?.32:1);
    }
  }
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
  e.vx=e.dir*(car?350:524);e.x+=e.vx*dt;e.walk+=Math.abs(e.vx)*dt/26;
  if(!e.hit&&Math.abs(hero.x-e.x)<(car?118:77)&&ground-hero.y<(car?101:76)){
    damageHero(e,car?13:23);e.hit=true;
  }
  if(e.timer<0||e.x<left||e.x>right){
    e.ai='idle';e.x=clamp(e.x,left,right);
  }
}
// The second and third attacks of the common enemies punish rolling too early.
const patterns={shade:['cut','held','double'],heavy:['cut','slam'],smoker:['cut','double']};
const windUp={held:1.2,slam:1.15};
function surge(e,v,dt){
  const [l,r]=e.roof?[e.roof[0]+40,e.roof[1]-40]:[stage?gates[stage-1]+60:560,gates[stage]-60];
  e.vx=v;e.x=clamp(e.x+v*dt,l,r);
}
// A shock wave along the ground. Jump it or roll through.
function wave(e,dir){
  shots.push({x:e.x+dir*60,y:ground,vx:dir*330,vy:0,age:0,life:1.15,wave:true,
    tick(s,dt){
      s.x+=s.vx*dt;
      if(e.roof&&(s.x<e.roof[0]+20||s.x>e.roof[1]-20))s.life=0;
      if(!s.hit&&Math.abs(hero.x-s.x)<26&&ground-hero.y<36){s.hit=true;damageHero(s,20);}
    },
    draw:drawWave});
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
function tickCutsu(e,dt){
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
function setAi(e,ai,timer,fx){
  e.ai=ai;e.timer=e.wind=timer;
  if(fx)audio.fx(fx);
}
// Spins in on his head and sprays paint. Below half health he lights up:
// slower from then on, but every hit is critical.
function tickBboy(e,dt){
  const dx=hero.x-e.x,dist=Math.abs(dx),pace=e.high?.58:1;
  const glide=v=>{
    e.vx=v;e.walk+=dt*9*pace;
    const x=clamp(e.x+v*dt,e.roof[0]+48,e.roof[1]-70),free=x===e.x+v*dt;
    e.x=x;return free;
  };
  if(!e.started){
    e.started=true;e.dir=Math.sign(dx)||-1;setAi(e,'pose',1.15,'scratch');
  }else if(!e.high&&e.hp<=e.max/2&&['idle','rest','spin','away'].includes(e.ai)){
    e.dir=Math.sign(dx)||e.dir;setAi(e,'toke',2.6,'toke');
  }else if(e.ai==='pose'){
    if(e.timer<=0)e.ai='idle';
  }else if(e.ai==='toke'){
    if(e.timer<=0){e.high=true;setAi(e,'rest',.4,'high');}
  }else if(e.ai==='idle'){
    e.dir=Math.sign(dx)||1;
    if(hero.x<e.roof[0]){
      // Out of reach on the previous wagon. Wait by the radio.
      if(e.x<e.roof[1]-71)setAi(e,'away',.6,'spin');else setAi(e,'rest',.4);
    }else if(dist>170)setAi(e,'spin',1.3,'spin');
    else{e.hit=false;e.range=205;setAi(e,'wind',e.high?.98:.68,'shake');}
  }else if(e.ai==='spin'){
    if(!glide(e.dir*345*pace)||dx*e.dir<125||e.timer<=0)e.ai='idle';
    if(e.ai==='idle'&&dist>170)setAi(e,'rest',.3);
  }else if(e.ai==='away'){
    if(!glide(-e.dir*345*pace)||e.timer<=0)e.ai='idle';
  }else if(e.ai==='wind'){
    if(e.timer<=0)setAi(e,'swing',.52,'spray');
  }else if(e.ai==='swing'){
    if(!e.hit&&e.timer<.43&&dx*e.dir>-18&&dx*e.dir<205&&ground-hero.y<106){
      const hp=hero.hp;
      e.hit=true;damageHero(e,e.high?40:21);
      if(hero.hp<hp){
        hero.paint=1.9;hero.paintSeed=Math.floor(rand(1,900));
        for(const c of ['#ff3fa4','#39e1ff','#ffe23f'])burst(hero.x,hero.y-70,c,13,230);
        if(e.high){hero.crit=.95;shake=16;audio.fx('crit');}
      }
    }
    if(e.ai==='swing'&&e.timer<=0)setAi(e,'rest',e.high?1.2:.85);
  }else if(e.ai==='rest'&&e.timer<=0){
    if(++e.phase%3===0&&dist<190)setAi(e,'away',.5/pace,'spin');
    else e.ai='idle';
  }
}
const tubWater=58,tubSink=62;
// Cross blessing, then he backs into the altar candle. With his robe on fire he jumps into the tub,
// his splash knocks the chlorine into the water, it stings his hand until it catches fire, then palm charges.
function tickNovice(e,dt){
  const dx=hero.x-e.x,angry=e.hp<e.max*.5;
  const next=(ai,timer,fx)=>setAi(e,ai,timer,fx);
  const hop=(from,to,u,a,b)=>{e.x=mix(from,to,u);e.y=ground+mix(a,b,u)-640*u*(1-u);};
  const u=clamp(1-e.timer/e.wind,0,1);
  if(e.intro){
    if(e.ai==='idle'){e.dir=Math.sign(dx)||-1;next('bless',1.65,'bless');}
    else if(e.ai==='bless'){
      if(e.timer<=0){e.from=e.x;next('back',.5);}
    }else if(e.ai==='back'){
      // Pleased with himself, he steps back right into the candle.
      e.x=mix(e.from,candle.x-22,u);e.walk-=dt*7;
      if(e.timer<=0){
        candle.fell=time;e.burning=true;next('smell',.75,'flame');
        burst(candle.x,ground-100,'#ffb24a',14,110);
      }
    }else if(e.ai==='smell'){
      if(e.timer<=0){e.from=e.x;next('panic',1.1,'yelp');}
    }else if(e.ai==='panic'){
      // Runs about with his robe ablaze, then makes for the water.
      e.x=e.from-125*Math.sin(Math.PI*u);e.dir=u<.5?-1:1;e.walk+=dt*18;
      if(Math.random()<dt*40)burst(e.x+rand(-25,25),e.y-rand(20,90),Math.random()<.5?'#ff8a2e':'#ffd566',1,80);
      if(e.timer<=0){e.from=e.x;e.dir=1;next('leap',.62,'dash');}
    }else if(e.ai==='leap'){
      hop(e.from,tub.x,u,0,tubSink);
      if(e.timer<=0){
        next('soak',1.3,'splash');audio.fx('quench');e.dir=-1;shake=5;
        e.burning=false;e.singed=true;burst(tub.x,ground-tubWater-40,'#eef6f6',30,150);
        burst(tub.x,ground-tubWater,'#c4f0ff',46,260);
      }
    }else if(e.ai==='soak'){
      // The splash tips the chlorine bottle off the rim.
      if(!tub.spill&&u>.12){tub.spill=time;audio.fx('glug');}
      if(e.timer<=0)next('sting',.95,'sting');
    }else if(e.ai==='sting'){
      if(e.timer<=0){
        e.to=tub.x-185;next('exit',.6,'splash');
        burst(tub.x,ground-tubWater,'#c4f0ff',34,240);
      }
    }else if(e.ai==='exit'){
      hop(tub.x,e.to,u,tubSink,0);
      if(e.timer<=0){
        e.y=ground;next('ignite',.95,'ignite');shake=4;
        burst(e.x,ground,'#9fdcf2',18,110);
      }
    }else if(e.ai==='ignite'){
      e.dir=Math.sign(dx)||-1;
      if(e.timer<=0){e.intro=false;next('idle',0);}
    }
    return;
  }
  if(e.ai==='idle'){
    e.dir=Math.sign(dx)||1;
    if(Math.abs(dx)>610){
      e.vx=e.dir*170;e.x+=e.vx*dt;e.walk+=dt*7;
    }else{
      e.range=Math.min(610,Math.abs(dx)+90);e.hit=false;next('wind',angry?.56:.78,'flame');
    }
  }else if(e.ai==='wind'&&e.timer<=0){
    e.dir=Math.sign(dx)||e.dir;next('rush',1.15);
  }else if(e.ai==='rush'){
    e.vx=e.dir*(angry?545:450);
    e.x=clamp(e.x+e.vx*dt,gates[stage-1]+60,gates[stage]-60);e.walk+=dt*(angry?17:14);
    ram(e,60);
    if(Math.random()<dt*38)burst(e.x+e.dir*40,e.y-122,Math.random()<.5?'#ff8a2e':'#ffd566',1,70);
    if(dx*e.dir<-35||e.timer<=0)next('rest',.95);
    else if(dx*e.dir<118)next('swing',.34,'palm');
  }else if(e.ai==='swing'){
    e.vx=e.dir*130;e.x=clamp(e.x+e.vx*dt,gates[stage-1]+60,gates[stage]-60);
    if(!e.hit&&e.timer<.22&&e.timer>.05&&dx*e.dir>-30&&dx*e.dir<128&&ground-hero.y<104){
      e.hit=true;const hp=hero.hp;damageHero(e,32);
      if(hero.hp<hp)burst(hero.x,hero.y-62,'#ff8a2e',34,230);
    }
    if(e.ai==='swing'&&e.timer<=0)next('rest',angry?.9:1.2);
  }else if(e.ai==='rest'&&e.timer<=0)e.ai='idle';
}
function releaseGas(e,second){
  clouds.push({gas:true,x:e.x+e.dir*43,y:ground-68,vx:e.dir*(second?385:335),age:0});
  burst(e.x+e.dir*56,ground-67,'#d0e65f',17,79);
  shake=second?4:7;audio.fx(second?'toot':'fart');
}
const reachOf=e=>({heavy:125,granny:135,smoker:413})[e.kind]||102;
function tickEnemy(e,dt) {
  if(lands[stage]?.waiting?.(e))return;
  if(e.impulse){
    const shift=e.impulse*(1-Math.exp(-22*dt));
    e.impulse-=shift;
    if(Math.abs(e.impulse)<.1)e.impulse=0;
    e.x=clamp(e.x+shift,e.roof?e.roof[0]+34:535,e.roof?e.roof[1]-34:gates[stage]-28);
  }
  const dx=hero.x-e.x, dist=Math.abs(dx), angry=e.boss&&e.hp<e.max*.5;
  const own=foes[e.kind];
  // These bosses wait for the others to fall, unless the hero hits them first.
  const waits=own?.waits?.call?own.waits(e):(own?.waits||['bboy','tata'].includes(e.kind))&&enemies.some(o=>o!==e);
  if(!e.active&&waits)return;
  e.blink=Math.max(0,e.blink-dt);e.vx=0;
  if(e.sting>0)sting(e,dt);
  const vehicle=e.kind==='bike'||e.kind==='jeep';
  if(!e.active&&!e.boss&&!vehicle&&!own?.still){
    e.turn-=dt;
    if(e.turn<=0||Math.abs(e.x-e.home)>53&&(e.x-e.home)*e.dir>0){
      e.dir*=-1;e.turn=rand(2.4,4.2);
    }
    e.vx=e.dir*18;e.x+=e.vx*dt;e.walk+=dt*1.35;
  }
  // Nobody attacks a hero who just arrived and has not moved yet.
  if(!e.active&&Math.abs(hero.x-doorstep())>=60&&dist<(own?.sight||(e.boss?730:vehicle?640:e.kind==='smoker'?460:385))&&hero.y>ground-190){
    e.active=true;
  }
  if(!e.active)return;
  if(e.stun>0){e.stun-=dt;return;}
  e.timer-=dt;
  if(own){own.tick(e,dt);return;}
  if(e.kind==='tata'){tickTata(e,dt);return;}
  if(e.kind==='novice'){tickNovice(e,dt);return;}
  if(e.kind==='bboy'){tickBboy(e,dt);return;}
  if(e.kind==='cutsu'){tickCutsu(e,dt);return;}
  if(e.kind==='beaver'){tickBeaver(e,dt);return;}
  if(vehicle){tickVehicle(e,dt);return;}
  if(e.ai==='idle'){
    e.dir=Math.sign(dx)||1;
    const reach=reachOf(e);
    if(dist>reach){
      e.vx=e.dir*(e.heavy?76:109);
      e.x+=e.vx*dt;e.walk+=Math.abs(e.vx)*dt/34;
      if(e.roof)e.x=clamp(e.x,e.roof[0]+40,e.roof[1]-40);
    }else{
      const list=patterns[e.kind]||['cut'];
      e.move=list[e.phase++%list.length];e.second=false;
      e.ai='wind';e.range=reach+(e.move==='held'?150:48);
      e.wind=e.timer=e.kind==='granny'?1.03:e.kind==='smoker'?1.04:e.heavy?.92:.65;
      if(windUp[e.move])e.wind=e.timer=windUp[e.move];
      e.hit=false;audio.fx(e.kind==='smoker'?'bubbles':'warn');
    }
  }else if(e.ai==='wind'&&e.timer>0){
    if(e.move==='held'&&e.timer>.35)e.dir=Math.sign(dx)||e.dir;
  }else if(e.ai==='wind'){
    e.ai='swing';e.timer=.26;
    if(e.move==='slam'){wave(e,1);wave(e,-1);shake=8;audio.fx('heavy');}
    if(e.kind==='smoker'){
      clouds.push({x:e.x+e.dir*25,y:ground-82,vx:e.dir*241,age:0});
      e.hit=true;audio.fx('smoke');
    }else audio.fx(e.kind==='granny'?'granny':'cut');
  }else if(e.ai==='swing'){
    if(e.move==='held'&&dist>70)surge(e,e.dir*560,dt);
    if(!e.hit&&dist<(e.move==='held'?reachOf(e)+48:e.range)&&dx*e.dir>-20&&ground-hero.y<92){
      damageHero(e,e.kind==='granny'?36:e.heavy?27:18);e.hit=true;
    }
    if(e.ai==='swing'&&e.timer<=0&&e.move==='double'&&!e.second){
      // One more when everybody thinks it is over.
      e.second=true;e.hit=false;e.dir=Math.sign(dx)||e.dir;e.ai='wind';e.timer=e.wind=e.kind==='smoker'?.5:.36;
      if(e.kind!=='smoker')surge(e,e.dir*900,dt);
    }else if(e.timer<=0){e.ai='rest';e.timer=angry?.53:e.kind==='smoker'?1.38:e.heavy?1.25:.91;}
  }else if(e.ai==='rest'&&e.timer<=0)e.ai='idle';
}
// Attack is also the accept key, so a blow struck at the gate must not pick a gift.
const giftLock=.5;
function choose(i) {
  const p=hero, type=choices[i][3];
  p.blessings.push(type);build();
  if(type==='heart')p.hp+=40;
  if(type==='leech')p.leech=15;
  if(type==='feather')p.cost*=.5;
  if(type==='flask')p.potions+=2;
  if(type==='breath')p.regen*=1.65;
  if(type==='wings')p.wings=true;
  if(type==='thorns')p.thorns=30;
  if(type==='phoenix')p.phoenix=true;
  if(type==='boots')p.pace=1.15;
  p.hp=Math.min(p.max,p.hp+25);p.stamina=p.full;
  p.potions=Math.max(p.potions,p.flasks);
  wipeFight();stage++;p.x=gates[stage-1]+54;p.y=ground;p.vx=p.vy=p.dash=p.cut=p.burn=p.flat=0;p.grounded=true;
  p.lastSafe=p.x;spawn();
  if(lands[stage-1]?.drive){camX=hero.x-460;camY=ground-528;}
  state('play');audio.fx('heal');
}
function offerGifts(){
  const pool=gifts.filter(g=>!hero.blessings.includes(g[3]));
  choices=Array.from({length:3},()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
  selected=0;state('gift');
}
// A stage seen from above, behind the wheel. Its own file moves everything, hero included.
function drive(dt){
  lands[stage].tick(dt);
  if(scene!=='play')return;
  enemies=enemies.filter(e=>e.hp>0);
  if(!cleared&&!enemies.length&&!lands[stage].nextWave?.()){cleared=true;audio.fx('gate');}
  if(cleared&&lands[stage].parked&&(gateTime+=dt)>2)(lands[stage].after||offerGifts)();
}
function tick(dt){
  // Keep the hero, input buffer and camera on the real clock.
  const slowTime=scene==='play'?Math.min(dt,hero.slow):0;
  const worldDt=dt-2*slowTime/3;
  hero.slow-=slowTime;
  time+=worldDt;elapsed+=dt;
  flash=Math.max(0,flash-dt*1.45);red=Math.max(0,red-1.6*dt);
  shake=Math.max(0,shake-dt*37);hero.crit=Math.max(0,hero.crit-dt);
  if(scene==='logo'&&elapsed>3.9)state('title');
  if(scene==='play'){openingLeft=Math.max(0,openingLeft-dt);runTime+=dt;}
  if(time>nextStorm) {
    flash=.39;nextStorm=time+rand(10,20);audio.fx('thunder');
  }
  for(const m of motes){m.x+=m.vx*worldDt;m.y+=m.vy*worldDt;m.vy+=470*worldDt;m.life-=worldDt;}
  motes=motes.filter(m=>m.life>0);
  if(scene!=='play')return;
  if(lands[stage]?.drive){drive(dt);return;}
  if(farewell&&(farewell.life-=worldDt)<=0)farewell=null;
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
      damageHero(cloud,cloud.gas?24:21);cloud.age=3;
      burst(cloud.x,cloud.y,'#abe77e',20,114);
    }
  }
  clouds=clouds.filter(c=>c.age<2.5);
  for(const s of shots){s.age+=worldDt;s.life-=worldDt;s.tick(s,worldDt);}
  shots=shots.filter(s=>s.life>0);
  lands[stage]?.tick?.(worldDt);
  if(scene!=='play')return;
  if(!cleared&&!enemies.length&&!lands[stage]?.exitBlocked){
    cleared=true;audio.fx('gate');
    if(stage===finalStage){awakenings++;best=best==null?deaths:Math.min(best,deaths);saveRun();}
  }
  if(cleared) {
    gateTime+=dt;
    if(stage===finalStage&&gateTime>1.55)state('won');
    else if(stage<finalStage&&hero.x>gates[stage]-122&&gateTime>.4) {
      offerGifts();
    }
  }
  const lead=clamp(hero.vx*.17,-58,58);
  // Keep the tub in view while the final boss gets ready.
  const host=enemies.find(e=>e.intro&&e.active);
  const view=host?Math.max(hero.x-460,(hero.x+tub.x)/2-620):hero.x-460+lead;
  camX=mix(camX,clamp(view,0,gates[stage]-925),1-Math.exp(-(host?3:6)*dt));
  const down=hero.y>plank+120||camY>180;
  const target=down?clamp(Math.max(hero.y-405,camY>180?ground-600:0),0,ground-528):0;
  camY=mix(camY,target,1-Math.exp(-12*dt));
}
function action(k) {
  if(k==='KeyM'){audio.toggle();return;}
  if(k==='KeyF'){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{});return;}
  const ok=k==='Enter'||k==='Space'||k==='Click';
  // The run keys pressed while dying must not change the weapon, so after a death only the digits do.
  const arrows=['KeyA','KeyD','ArrowLeft','ArrowRight'];
  if(['title','dead','won'].includes(scene)&&(/^Digit[1-3]$/.test(k)||scene==='title'&&arrows.includes(k))){
    const step=k==='KeyD'||k==='ArrowRight'?1:2;
    weapon=weapons[k.startsWith('Digit')?+k.at(-1)-1:(weapons.indexOf(weapon)+step)%3];saveRun();return;
  }
  if(scene==='logo'&&ok){audio.start();state('title');return;}
  if(scene==='title'&&ok){selected=head;state('heads');return;}
  if(scene==='heads'){
    const n=heads.length;
    if(k==='KeyA'||k==='ArrowLeft')selected=(selected+n-1)%n;
    if(k==='KeyD'||k==='ArrowRight')selected=(selected+1)%n;
    if(k==='KeyW'||k==='ArrowUp'||k==='KeyS'||k==='ArrowDown')selected=(selected+4)%n;
    if(/^Digit[1-8]$/.test(k))wear(+k.at(-1)-1);
    else if(ok)wear(selected);
    else if(k==='Escape')state('title');
    return;
  }
  if(scene==='pause'&&(k==='Escape'||ok)){state('play');return;}
  if(scene==='gift'){
    if(k==='KeyA'||k==='ArrowLeft')selected=(selected+2)%3;
    if(k==='KeyD'||k==='ArrowRight')selected=(selected+1)%3;
    if(/^Digit[1-3]$/.test(k))choose(+k.at(-1)-1);
    else if(ok&&elapsed>giftLock)choose(selected);
    return;
  }
  // After a win the next run starts with the choice of looks.
  if(scene==='won'){
    if(elapsed>.72&&(ok||k==='KeyR')){selected=head;state('heads');}
    return;
  }
  if(scene==='dead'){
    if(elapsed>.72&&(ok||k==='KeyR')){k!=='KeyR'?retry():reset();state('play');}
    return;
  }
  if(scene!=='play')return;
  if(k==='Escape'){state('pause');return;}
  if(lands[stage]?.drive){lands[stage].press(k);return;}
  if(k==='KeyW'||k==='ArrowUp')jumpBuffer=.14;
  if(k==='KeyQ'&&!hero.guardWait&&!hero.cut&&!hero.heal&&!hero.dash&&!hero.stun){
    hero.parry=.19;hero.guardWait=.65;hero.recover=.34;
  }
  if(k==='Space'||k==='KeyJ'||k==='Click')attackBuffer=.18;
  if(k.startsWith('Shift')||k==='KeyK'||k==='RightClick')dodgeBuffer=.14;
  if(k==='KeyE'&&lands[stage]?.use?.())return;
  if(k==='KeyE'&&hero.potions&&hero.hp<hero.max&&!hero.heal&&!hero.dash&&!hero.cut&&!hero.stun&&!hero.parry)hero.heal=.57;
}
function keyDown(code){keys.add(code);action(code);}
function keyUp(code){
  keys.delete(code);
  if(['KeyW','ArrowUp'].includes(code)&&hero.vy< -400&&scene==='play')hero.vy=-400;
}
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
  if(!e.repeat)keyDown(e.code);
});
window.addEventListener('keyup',e=>keyUp(e.code));
canvas.addEventListener('contextmenu',e=>e.preventDefault());
function hovered(e) {
  const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;
  if(scene==='heads')return heads.map((_,i)=>i).find(i=>{const s=lookSpot(i);return Math.abs(x-s.x)<=146&&y>=s.y&&y<=s.y+236;});
  return [0,1,2].find(i=>Math.abs(x-(317+i*323))<=147&&y>=241&&y<=490);
}
function cursor(e){
  const r=canvas.getBoundingClientRect();
  return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height};
}
// Fingers belong to touch.js, the handlers below are for the mouse.
const finger=e=>e.pointerType==='touch'||e.pointerType==='pen';
canvas.addEventListener('pointermove',e=>{
  if(finger(e))return;
  if(scene==='gift'||scene==='heads')selected=hovered(e)??selected;
});
window.addEventListener('pointerup',()=>keys.delete('Fire'));
canvas.addEventListener('pointerdown',e=>{
  if(finger(e))return;
  const m=cursor(e);
  if(['title','dead','won'].includes(scene)&&m.y>=589&&m.y<=647&&Math.abs(m.x-640)<360){
    selectWeapon(m.x);return;
  }
  if(scene==='play'&&e.button===0)keys.add('Fire');
  if(scene==='heads'){const i=hovered(e);if(i!=null)wear(i);return;}
  if(scene==='gift'){const i=hovered(e);if(i!=null&&elapsed>giftLock)choose(i);return;}
  if(scene==='dead'){const c=deathCard(m.x,m.y);if(c)action(c.key);return;}
  action(e.button===2?'RightClick':'Click');
});
window.addEventListener('blur',()=>{keys.clear();if(scene==='play')state('pause');});
reset();

