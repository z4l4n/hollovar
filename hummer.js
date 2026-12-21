// Stage 5: Crow Town, seen from above. An old farmer lends the hero his yellow Hummer, the radio raps,
// and once every crow has been run over, the car has to be parked in front of the school.
// Then the farmer turns on the witness with his scythe, seen from the side, until a crow runs him over in his own car.
(()=>{
const land=4,size=[1860,1300],road='#23262c',topSpeed=470;
// Everything that stops a car: x, y, width, height, how tall it is, its colour and what its roof says.
const houses=[
  [234,234,130,290,.34,'#6b4a3f','KOCSMA'],[460,234,146,150,.22,'#3f6b5d','HOLLÓ ABC'],
  [234,804,140,262,.4,'#59606b','TEMPLOM'],[470,804,136,262,.3,'#8a5a30','ISKOLA'],
  [1500,250,180,120,.22,'#8a3a32','PAJTA']
].map(([x,y,w,h,tall,c,name])=>({x,y,w,h,tall,c,name}));
const trees=[[533,470],[1320,1225]].map(([x,y])=>({x:x-13,y:y-13,w:26,h:26,tree:true,tall:.2}));
const fence=[[-200,-200,size[0]+400,200],[-200,size[1],size[0]+400,200],[-200,0,200,size[1]],[size[0],0,200,size[1]]].map(([x,y,w,h])=>({x,y,w,h}));
// The car park of the school: three bays along its wall. A teacher took the first one, the middle one is for the hero.
const lot={x:618,y:798,w:190,h:276},bay={x:704,y:936},parkTime=.5;
const parked=[[848,'#8c2f38']].map(([y,c])=>({x:644,y:y-29,w:120,h:58,c}));
const gate=fence.at(-1),stableEnd=2600;
const solids=[...houses,...trees,...fence,...parked,
  {x:1860,y:0,w:740,h:570},{x:1860,y:760,w:740,h:540},{x:stableEnd,y:0,w:100,h:1300}];
// Two blocks of town in the west, with pavement around them. Between them runs the road.
const townEdge=830,street=665,track=1320;
const blocks=[[190,380],[760,350]].map(([y,h])=>({x:190,y,w:460,h}));
const lamps=blocks.flatMap(b=>[[b.x+8,b.y+8],[b.x+b.w-8,b.y+b.h-8],[b.x+b.w-8,b.y+8],[b.x+8,b.y+b.h-8]]);
// The farmer's corn covers the rest, with two dirt tracks across. The car flattens it.
const fields=[[850,50,420,500],[1370,50,440,500],[850,770,420,480],[1370,770,440,480]].map(([x,y,w,h])=>({x,y,w,h}));
const barn=houses.at(-1),inYard=(x,y)=>x>barn.x-45&&x<barn.x+barn.w+45&&y>barn.y-45&&y<barn.y+barn.h+75;
// Nitro bottles: one at the end of the main street, one at the bottom of the corn. They come back after a while.
const bottles=[[930,street],[track,1090]],nitroTime=2.4,nitroBack=12;
const junk=[[700,240,'bin'],[760,500,'cone'],[730,530,'cone'],[420,470,'bin'],[610,440,'box'],[150,540,'hydrant'],[690,790,'hydrant'],[420,1090,'bench'],[540,1090,'bench'],[130,820,'bin'],[770,1180,'box'],[740,1210,'box'],
  [1060,180,'scarecrow'],[1600,480,'scarecrow'],[1060,1010,'scarecrow'],[1600,1010,'scarecrow'],[1450,570,'bale'],[1500,585,'bale'],[1270,300,'bale'],[1370,860,'bale'],[1120,760,'bale'],[1720,400,'bale']];
// Plain crows feed in tight flocks and seldom run away, the fierce ones dive at the car.
const flock=[[740,300],[560,1200],[1000,200],[1150,430],[1430,150],[1740,480],[980,930],[1150,1120],[1500,1010],[1710,1150]]
  .flatMap(([x,y])=>[[0,0],[54,20],[-32,48],[16,-52]].map(([a,b])=>[x+a,y+b]));
const angry=[[1320,110],[1770,665],[1560,860],[1010,560]];
const fieldGoal=35;
let car,marks,stains,props,floats,corn,nitros,bar=0;
// The farmer tells his story once in a run, not after every death.
let told=null;
// Once the car is parked the stage is a side-view fight. A death in it starts again at the fight.
let duel=false,witness=null;

const driveKeys='A D   Kormány     ↑   Gáz     ↓   Fék, tolatás     SHIFT   Kézifék     SPACE   Duda     E   Szerelés';
const touchRows=[['Bal hüvelykujj oldalra','Kormány'],['Bal hüvelykujj lefelé','Fék és tolatás'],['Duda','Megdermednek a varjak'],['Kézifék nyomva tartva','Csúszás'],['Ital','Szerelés']];
lands[land]={
  get exitBlocked(){return duel&&(enemies.some(e=>e.kind==='gazda')||shots.some(s=>s.runOver));},
  get silentDialogue(){return car?.intro>0||car?.talk>0||duel&&enemies.some(e=>e.kind==='gazda'&&e.ai==='talk');},
  get drive(){return !duel;},rain:false,tune:'gazda',size,solids,get car(){return car;},get quiet(){return car.intro>0;},get parked(){return car.parked>=parkTime;},bay,
  get controls(){return duel?null:driveKeys;},
  get touchHelp(){return duel?null:touchRows;},
  after(){enemies=startDuel();},
  floor(){duelFloor();},back(){duelBack();},
  help:[['A  /  D','Kormány'],['↑  /  W','Gáz'],['↓  /  S','Fék és tolatás'],['Shift','Kézifék, csúszáshoz'],['Space','Duda: megdermednek tőle a varjak'],['E','Szerelés gyógyitalból']],
  enter(){
    car={a:0,vx:0,vy:0,steer:0,speed:0,slide:0,honk:-9,bump:0,chain:0,last:-9,beat:0,born:time,count:fieldGoal,hits:0,survivors:[],nitro:0,parked:0,clean:0,cx:640,cy:street,intro:told===hero?0:introTime};
    told=hero;joint=null;
    if(witness===hero)return startDuel();
    duel=false;
    marks=[];stains=[];floats=[];props=junk.map(([x,y,kind])=>({x,y,kind}));joint=null;
    nitros=bottles.map(([x,y])=>({x,y,wait:0}));
    corn=[];for(const f of fields)for(let y=f.y+18;y<f.y+f.h;y+=32)for(let x=f.x+14;x<f.x+f.w-8;x+=34)if(!inYard(x,y))corn.push({x:x+rand(0,11),y:y+rand(0,9),kind:corn.length%cornKinds});
    Object.assign(hero,{x:320,y:street,vx:0,vy:0,dash:0,cut:0,heal:0,parry:0,slow:0,burn:0,flat:0,stun:0});
    camera(1);
    return [...flock,...angry].map(([x,y],i)=>Object.assign(enemy(x,'varju'),{y,fierce:i>=flock.length,turnTo:rand(-Math.PI,Math.PI),z:0,timer:rand(.5,3)})).map(e=>(pushOut(e,16),e));
  },
  nextWave(){
    if(car.open)return false;
    if(!car.talk){
      car.talk=12;car.vx=car.vy=car.speed=car.nitro=0;
    }
    return true;
  },
  tick:dt=>duel||tick(dt),press,draw(){if(car.intro>0)story();else town();},hud:dashboard
};
foes.varju={hp:1,body:[16,30],tick(){},draw(){}};

// --- Driving ---
const held=(...codes)=>codes.some(k=>keys.has(k));
function press(k){
  if(car.talk){
    if(car.talk<11.5&&['Space','Enter','KeyJ','Click'].includes(k))openStable();
    return;
  }
  if(car.intro>0){if(introTime-car.intro>.5&&['Space','Enter','KeyJ','KeyE','Click'].includes(k))setOff();return;}
  if(k==='Space'||k==='KeyJ'||k==='Click')horn();
  if(k==='KeyE'&&hero.potions&&hero.hp<hero.max&&!cleared){hero.potions--;hero.hp=Math.min(hero.max,hero.hp+hero.medicine);audio.fx('wrench');float(hero.x,hero.y-50,'MEGSZERELVE','#ffcf8a');}
}
function setOff(){car.intro=0;car.born=time;audio.fx('motor');}
function horn(){
  if(hero.stamina<30)return;
  hero.stamina-=30;hero.wait=.4;car.honk=time;audio.fx('horn');
  for(const e of enemies)if(Math.hypot(e.x-hero.x,e.y-hero.y)<330&&e.ai!=='dive'){e.ai='frozen';e.timer=1.5;e.z=0;pushOut(e,16);}
}
function float(x,y,text,c){floats.push({x,y,text,c,age:0});}
// Pushes a circle out of everything solid. Returns the last wall normal, if there was one.
function pushOut(o,r){
  let wall=null;
  for(const b of solids){
    if(b===gate&&car.open)continue;
    const x=clamp(o.x,b.x,b.x+b.w),y=clamp(o.y,b.y,b.y+b.h);let dx=o.x-x,dy=o.y-y,d=Math.hypot(dx,dy);
    if(d>=r)continue;
    if(!d){
      // The centre is inside: out through the nearest side.
      const [far,nx,ny]=[[o.x-b.x,-1,0],[b.x+b.w-o.x,1,0],[o.y-b.y,0,-1],[b.y+b.h-o.y,0,1]].sort((p,q)=>p[0]-q[0])[0];
      o.x+=nx*(far+r);o.y+=ny*(far+r);wall=[nx,ny];continue;
    }
    dx/=d;dy/=d;o.x+=dx*(r-d);o.y+=dy*(r-d);wall=[dx,dy];
  }
  return wall;
}
function hurtCar(from,amount){
  if(cleared||hero.inv>0)return false;
  damageHero({x:from.x,y:from.y,hp:0},amount);
  return true;
}
function steerCar(dt){
  const turn=+held('KeyD','ArrowRight')- +held('KeyA','ArrowLeft'),gas=held('KeyW','ArrowUp'),brake=held('KeyS','ArrowDown'),hand=held('ShiftLeft','ShiftRight','KeyK');
  let c=Math.cos(car.a),s=Math.sin(car.a),fwd=car.vx*c+car.vy*s,side=car.vy*c-car.vx*s;
  const top=topSpeed*hero.pace*(car.nitro>0?1.55:1);
  if(car.nitro>0){car.nitro-=dt;fwd=Math.min(top,fwd+1500*dt);}
  else if(fwd>top)fwd=Math.max(top,fwd-500*dt);
  if(gas&&fwd<top)fwd=Math.min(top,fwd+(fwd<0?900*dt:(665-570*fwd/top)*dt));
  if(brake)fwd=fwd>15?fwd-820*dt:Math.max(-245,fwd-440*dt);
  if(!gas&&!brake)fwd*=Math.exp(-.7*dt);
  if(hand)fwd*=Math.exp(-1.1*dt);
  if(car.nitro>0)fwd=Math.min(fwd,top);
  // Feathers on the road are as good as ice.
  car.feathers=stains.slice(-14).some(p=>Math.hypot(p.x-hero.x,p.y-hero.y)<58);
  side*=Math.exp(-(hand?1.5:car.feathers?3.2:9)*dt);
  car.steer=mix(car.steer,turn,1-Math.exp(-18*dt));
  car.a+=car.steer*3.48*clamp(Math.abs(fwd)/95,0,1)*Math.sign(fwd)*(hand?1.45:1)*(1-.22*Math.min(1,Math.abs(fwd)/top))*dt;
  // The speed keeps its old direction for a moment, that is what makes the car slide.
  car.vx=c*fwd-s*side;car.vy=s*fwd+c*side;
  hero.x+=car.vx*dt;hero.y+=car.vy*dt;
  car.speed=fwd;car.slide=Math.abs(side);
  car.bump=Math.max(0,car.bump-dt);
  for(const at of [38,0,-38]){
    const c=Math.cos(car.a),s=Math.sin(car.a),spot={x:hero.x+c*at,y:hero.y+s*at},x=spot.x,y=spot.y,wall=pushOut(spot,28);
    if(!wall)continue;
    hero.x+=spot.x-x;hero.y+=spot.y-y;
    const into=car.vx*wall[0]+car.vy*wall[1];
    if(into>=0)continue;
    car.a+=clamp((c*wall[1]-s*wall[0])*at*.0016,-.06,.06);
    car.vx-=into*1.3*wall[0];car.vy-=into*1.3*wall[1];
    if(into<-190&&!car.bump){
      car.bump=.5;shake=Math.min(12,-into*.03);audio.fx('crash');burst(spot.x-wall[0]*28,spot.y-wall[1]*28,'#ffd08a',14,200);
      // A wall may dent the car, but never finishes it.
      if(into<-300&&!cleared&&!(hero.inv>0)){hero.hp=Math.max(Math.min(hero.hp,1),hero.hp-harm(5));red=.35;}
    }
  }
  if((car.slide>70||brake&&fwd>120)&&Math.hypot(car.vx,car.vy)>90){
    for(const i of [-1,1])marks.push([hero.x-c*38-s*i*22,hero.y-s*38+c*i*22,car.a]);
    if(marks.length>520)marks.splice(0,2);
    if(time-(car.squeal??-9)>.32){car.squeal=time;audio.fx('skid');}
  }
  car.beat+=dt*(1+Math.abs(fwd)/160);if(car.beat>.3){car.beat=0;audio.fx('motor');}
}
// Where something is as seen from the car: ahead and to the right.
function seen(o){const c=Math.cos(car.a),s=Math.sin(car.a),x=o.x-hero.x,y=o.y-hero.y;return [x*c+y*s,y*c-x*s];}
function splat(e){
  e.hp=0;kills++;car.hits++;hero.hp=Math.min(hero.max,hero.hp+hero.leech);
  car.chain=time-car.last<2.6?car.chain+1:1;car.last=time;
  stains.push({x:e.x,y:e.y,a:rand(0,6),s:rand(1,1.5)});
  burst(e.x,e.y,'#11131f',34,260);burst(e.x,e.y,'#a3202a',14,190);
  const drift=car.slide>85;
  if(!e.stabled||car.chain%6===0)float(e.x,e.y-24,car.chain>1?car.chain+'x  '+['DUPLA KÁR!','TOLLPÁRNA!','KÁR ÉRTÜK!','VARJÚAPOKALIPSZIS!'][Math.min(car.chain-2,3)]:drift?'DRIFTKÁR!':'KÁR!',car.chain>1||drift?'#ffd23f':'#fff1cf');
  if(!e.stabled||car.chain%3===0){shake=Math.max(shake,5);freeze=e.stabled?.012:.03;audio.fx('splat');}
}
function tickCrow(e,dt){
  if(e.stabled){
    if(!car.landed||car.air)return;
    const [x,y]=seen(e);
    if(Math.abs(x)<76&&Math.abs(y)<42&&Math.hypot(car.vx,car.vy)>60)splat(e);
    return;
  }
  const dx=hero.x-e.x,dy=hero.y-e.y,dist=Math.hypot(dx,dy),speed=Math.hypot(car.vx,car.vy),few=enemies.length<=4;
  const go=(a,v)=>{e.x+=Math.cos(a)*v*dt;e.y+=Math.sin(a)*v*dt;};
  e.timer-=dt;
  const [ahead,right]=seen(e),touching=Math.abs(ahead)<70&&Math.abs(right)<38;
  // With nitro nothing stops the car.
  if(touching&&(car.nitro>0||(e.ai==='dive'?ahead>20&&car.speed>170:speed>85))){splat(e);return;}
  if(e.ai==='dive'){
    e.z=34*Math.sin(clamp(1-e.timer/e.wind,0,1)*Math.PI);go(e.turnTo,600);
    if(touching&&!e.hit){e.hit=true;if(hurtCar(e,10)){audio.fx('peck');car.vx*=.6;car.vy*=.6;}}
    if(e.timer<=0){e.z=0;e.ai='rest';e.timer=1.5;pushOut(e,16);}
    return;
  }
  if(e.ai==='wind'){
    // Aims at where the car is going.
    e.turnTo=Math.atan2(dy+car.vy*.38,dx+car.vx*.38);
    if(e.timer<=0){e.ai='dive';e.hit=false;e.timer=e.wind=Math.min(1.1,dist/600+.28);audio.fx('caw');}
    return;
  }
  if(e.ai==='flee'){go(e.turnTo,e.pace);e.z=6;if(e.timer<=0){e.ai='rest';e.timer=rand(.7,1.2);e.z=0;}}
  else if(e.ai==='hunt'){
    // The last ones come looking for the car themselves.
    e.turnTo=Math.atan2(dy,dx);e.z=26;go(e.turnTo,260);
    if(dist<330){e.z=0;pushOut(e,16);e.ai='rest';e.timer=.5;}
    return;
  }else if(e.ai==='frozen'||e.ai==='rest'){if(e.timer<=0){e.ai='idle';e.timer=rand(.6,1.6);}}
  else if(e.fierce&&dist<(few?560:420)){e.ai='wind';e.wind=e.timer=few?.6:.8;audio.fx('warn');}
  else if(!e.fierce&&dist<165&&speed>105){
    // Most of them only stare at the headlights. The rest hop off to the nearer side of the road.
    if(Math.random()<.65){e.ai='rest';e.timer=rand(.9,1.5);return;}
    e.ai='flee';e.timer=rand(.35,.55);e.pace=rand(95,135);e.turnTo=car.a+(right>0?1:-1)*rand(.5,1.15);if(Math.random()<.5)audio.fx('caw');
  }else if(few&&dist>700)e.ai='hunt';
  else if(e.timer<=0){e.turnTo=rand(-Math.PI,Math.PI);e.timer=rand(1,3);e.stroll=.5;}
  else if(e.stroll>0){e.stroll-=dt;go(e.turnTo,46);}
  pushOut(e,16);
}
function openStable(){
  car.open=true;car.talk=0;car.count=36;car.hits=0;
  for(let col=0;col<12;col++)for(let row=-1;row<=1;row++){
    const x=2080+col*32;
    enemies.push(Object.assign(enemy(x,'varju'),{stabled:true,y:street+row*29+rand(-4,4),turnTo:rand(-3,3),z:0}));
  }
  audio.fx('gate');
}
// The ramp guides the wheels into the chute. Keep momentum through the landing.
function stableRun(dt){
  if(car.air){
    car.air=Math.max(0,car.air-dt);
    hero.x=1850+260*(1-car.air/.36);
    if(!car.air){
      car.landed=true;car.skid=true;car.nitro=0;
      shake=11;audio.fx('crash');audio.fx('skid');burst(hero.x,street,'#ffca73',40,300);
    }
  }else if(car.skid){
    const braking=held('KeyS','ArrowDown','ShiftLeft','ShiftRight','KeyK');
    car.speed=Math.max(0,car.speed-(braking?805:720)*dt);
    hero.x+=car.speed*dt;
    car.a=(braking?.19:.12)*Math.sin((1-car.speed/720)*Math.PI);
    for(const i of [-1,1])marks.push([hero.x-38,street+i*22-car.a*38,car.a]);
    if(!car.speed){car.skid=false;car.a=0;car.slide=0;}
    else car.slide=car.speed*Math.sin(car.a);
  }else{
    hero.x+=720*dt;
    hero.y=mix(hero.y,street,Math.min(1,dt*22));
    if(hero.x>=1850){hero.x=1850;hero.y=street;car.air=.36;audio.fx('dash');}
  }
  car.vx=car.speed;car.vy=0;
}
function tick(dt){
  for(const bird of car.survivors){
    bird.x+=Math.cos(bird.turnTo)*430*dt;
    bird.y+=Math.sin(bird.turnTo)*430*dt;
    bird.z+=90*dt;
  }
  if(car.survivors.length&&car.survivors[0].z>260)car.survivors=[];
  if(car.talk){car.talk-=dt;if(car.talk<=0)openStable();return;}
  if(car.intro>0){
    const t=introTime-car.intro,pass=at=>t<at&&t+dt>=at;
    if(pass(.2)||pass(1.3))audio.fx('caw');if(pass(keysAt))audio.fx('keys');
    car.intro-=dt;if(car.intro<=0)setOff();
    return;
  }
  for(const k of ['inv','reborn','pickup','perfect','wait'])hero[k]=Math.max(0,hero[k]-dt);
  if(!hero.wait)hero.stamina=Math.min(hero.full,hero.stamina+hero.regen*dt);
  if(lands[land].parked)car.vx=car.vy=car.speed=car.slide=car.nitro=0;else if(car.launch&&(!car.landed||car.skid))stableRun(dt);
  else{
    steerCar(dt);
    if(car.open&&!car.launch&&hero.x>1700&&Math.abs(hero.y-street)<88&&
       (hero.x>=1850||car.vx>0||hero.x>1780)){
      car.launch=true;car.nitro=1;car.speed=car.vx=720;car.a=car.vy=car.steer=0;
      audio.fx('nitro');float(1740,street-55,'NITRO!','#7fe3ff');
    }
  }
  if(cleared)park(dt);
  for(const e of enemies){
    if(e.hp>0)tickCrow(e,dt);
    if(scene!=='play')return;
    if(!car.open&&car.hits>=fieldGoal){
      // The remaining birds fly away without granting kills or healing.
      car.survivors=enemies.filter(o=>o.hp>0);
      for(const bird of car.survivors){
        bird.ai='flee';bird.z=10;
        bird.turnTo=Math.atan2(bird.y-hero.y,bird.x-hero.x);
      }
      enemies=[];
      break;
    }
  }
  for(const n of nitros){
    n.wait=Math.max(0,n.wait-dt);const [x,y]=seen(n);
    if(!n.wait&&Math.abs(x)<84&&Math.abs(y)<52){n.wait=nitroBack;car.nitro=nitroTime;shake=Math.max(shake,5);audio.fx('nitro');float(n.x,n.y-40,'NITRO!','#7fe3ff');burst(n.x,n.y,'#7fe3ff',26,260);}
  }
  for(const p of props){
    if(p.hit){p.hit+=dt;continue;}
    const [x,y]=seen(p);
    if(Math.abs(x)<70&&Math.abs(y)<40){p.hit=.001;p.vx=car.vx;p.vy=car.vy;car.vx*=.9;car.vy*=.9;audio.fx(p.kind==='hydrant'?'splash':'crash');burst(p.x,p.y,p.kind==='hydrant'?'#bfe8ff':p.kind==='bale'?'#e0bd55':'#c99a5c',18,220);shake=Math.max(shake,3);}
  }
  props=props.filter(p=>!p.hit||p.kind==='hydrant'||p.hit<.8);
  for(const p of corn)if(!p.flat){const [x,y]=seen(p);if(Math.abs(x)<66&&Math.abs(y)<34){p.flat=true;p.a=car.a;if(Math.random()<.3)burst(p.x,p.y,'#d9b84a',3,120);}}
  for(const f of floats)f.age+=dt;
  floats=floats.filter(f=>f.age<1.2);
  hero.vx=hero.vy=0;hero.dir=1;
  camera(1-Math.exp(-5*dt));
}
// Standing still in the free bay is enough, nose in or tail in.
function park(dt){
  car.clean+=dt;
  if(lands[land].parked)return;
  const inside=Math.abs(hero.x-bay.x)<46&&Math.abs(hero.y-bay.y)<32&&Math.abs(Math.sin(car.a))<.42;
  // The kerb must not throw the car out again, so it rolls to a stop by itself in there.
  if(inside&&!held('KeyW','ArrowUp','KeyS','ArrowDown')){const k=Math.exp(-7*dt);car.vx*=k;car.vy*=k;}
  const inBay=inside&&Math.hypot(car.vx,car.vy)<45;
  car.parked=inBay?car.parked+dt:0;
  if(lands[land].parked){audio.fx('keys');audio.fx('gate');burst(hero.x,hero.y,'#ffd23f',40,260);}
}
const halfW=640/.86,halfH=360/.86;
function camera(k){
  car.zoom=mix(car.zoom??1.1,1.12-.26*clamp(Math.hypot(car.vx,car.vy)/topSpeed,0,1),Math.min(1,k*.5));
  car.cx=mix(car.cx,clamp(hero.x+car.vx*.42,halfW-150,(car.open?stableEnd:size[0])-halfW+150),k);car.cy=mix(car.cy,clamp(hero.y+car.vy*.32,halfH-150,size[1]-halfH+150),k);
  camX=car.cx-640;camY=car.cy-360;
}

// --- The town from above ---
const poly=(points,c,stroke,w=1)=>{ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();if(c){ctx.fillStyle=c;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke();}};
const oval=(x,y,rx,ry,turn,c,stroke,w=1)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,turn,0,7);if(c){ctx.fillStyle=c;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke();}};
// Tall things lean away from the middle of the picture, as they did in the old top-down crime games.
const up=(x,y,h)=>[x+(x-car.cx)*h,y+(y-car.cy)*h];
const near=(b,r=420)=>b.x<car.cx+halfW+r&&b.x+(b.w||0)>car.cx-halfW-r&&b.y<car.cy+halfH+r&&b.y+(b.h||0)>car.cy-halfH-r;
const lighter=(c,k)=>'#'+[1,3,5].map(i=>Math.round(clamp(parseInt(c.slice(i,i+2),16)*k,0,255)).toString(16).padStart(2,'0')).join('');
function grass(x,y,w,h){
  box(x,y,w,h,'#22362a');
  for(let i=0;i<w*h/2600;i++){const gx=x+8+randomAt(i+x)*(w-16),gy=y+12+randomAt(i+y+7)*(h-16);line(gx,gy,gx+4,gy-9,i%2?'#37553d':'#2c4634',2.4);}
}
function streets(){
  box(-900,-900,size[0]+1800,size[1]+1800,'#0c1512');box(0,0,...size,road);
  for(let i=0;i<60;i++)circle(randomAt(i)*townEdge,randomAt(i+500)*size[1],3+randomAt(i+90)*13,i%3?'#1d2026':'#2a2e35');
  for(const y of [95,street,1205])for(let x=215;x<620;x+=74)box(x,y-2.5,38,5,'#c9b465a0');
  for(const x of [95,740])for(const [from,to] of [[215,550],[785,1090]])for(let y=from;y<to;y+=74)if(x<lot.x||y<lot.y-40)box(x-2.5,y,5,38,'#c9b465a0');
  for(const b of blocks){
    for(let i=0;i<7;i++){if(b.x>500)box(b.x-180+i*25,b.y+b.h-56,14,44,'#d7d7cf70');if(b.y>500)box(b.x+b.w-56,b.y-180+i*25,44,14,'#d7d7cf70');}
    box(b.x-5,b.y-5,b.w+10,b.h+10,'#0f1114');box(b.x,b.y,b.w,b.h,'#565b60');box(b.x+5,b.y+5,b.w-10,b.h-10,'#474c51');
    for(let i=1;i<b.w/46;i++){line(b.x+i*46,b.y,b.x+i*46,b.y+34,'#383c41',2);line(b.x+i*46,b.y+b.h-34,b.x+i*46,b.y+b.h,'#383c41',2);}
    for(let i=1;i<b.h/46;i++){line(b.x,b.y+i*46,b.x+34,b.y+i*46,'#383c41',2);line(b.x+b.w-34,b.y+i*46,b.x+b.w,b.y+i*46,'#383c41',2);}
    box(b.x+34,b.y+34,b.w-68,b.h-68,'#34383d');
  }
  grass(440,414,166,120);
  carPark();
  // Out of town: grass verges, two dirt tracks with ruts, and the ploughed earth under the corn.
  grass(townEdge,0,size[0]-townEdge,size[1]);
  box(townEdge,street-85,size[0]-townEdge,170,'#4a3826');box(track-44,0,88,size[1],'#4a3826');
  for(const i of [-1,1]){line(townEdge,street+i*24,size[0],street+i*24,'#37291b',13);line(track+i*22,0,track+i*22,size[1],'#37291b',11);}
  for(let i=0;i<46;i++){const x=townEdge+randomAt(i)*(size[0]-townEdge);circle(x,street-76+randomAt(i+60)*152,2+randomAt(i+9)*5,i%2?'#5f4a33':'#33261a');}
  for(const f of fields){
    box(f.x-8,f.y-8,f.w+16,f.h+16,'#2a1d13');box(f.x,f.y,f.w,f.h,'#3a2a1c');for(let y=f.y+14;y<f.y+f.h;y+=32)line(f.x,y,f.x+f.w,y,'#2a1d13',6);
  }
  box(barn.x-40,barn.y-40,barn.w+80,barn.h+110,'#4a3826');
  // The fence of the farmer.
  for(const y of [12,size[1]-12]){line(townEdge+20,y,size[0]-10,y,'#7a5a38',5);for(let x=townEdge+20;x<size[0];x+=70)box(x-5,y-8,10,16,'#9a7448');}
  line(size[0]-12,10,size[0]-12,size[1]-10,'#7a5a38',5);for(let y=20;y<size[1];y+=70)box(size[0]-20,y-5,16,10,'#9a7448');
  // Wet asphalt.
  for(const [x,y,w] of [[300,690,90],[700,120,60],[730,960,70],[420,1230,80]])oval(x,y,w,w*.35,.3,'#5d7f9c2e');
}
function carPark(){
  box(lot.x-4,lot.y-4,lot.w+4,lot.h+8,'#0f1114');box(lot.x,lot.y,lot.w,lot.h,'#33373d');
  box(lot.x,lot.y,9,lot.h,'#d9b13b');for(let y=lot.y;y<lot.y+lot.h;y+=24)box(lot.x,y,9,12,ink);
  for(let i=0;i<4;i++)box(lot.x+9,lot.y+4+i*88,158,5,'#e9e6da');
  const free=cleared&&!lands[land].parked;
  if(free){const k=.5+.5*sin(time*5);box(lot.x+9,bay.y-41,158,82,'rgba(57,225,140,'+(.16+.22*k)+')');glow(bay.x,bay.y,150,'#39e18c60');}
  at(bay.x+22,bay.y);ctx.rotate(-pi/2);label('P',0,3,52,free?'#b6ffd0':'#e9e6da90',0,'"Arial Black",Arial');restore();
}
// A small car of a teacher, seen from above.
function teacherCar(b){
  at(b.x+b.w/2,b.y+b.h/2);box(-58,-25,118,56,'#00000070');
  for(const x of [-36,36])for(const i of [-1,1])box(x-11,i*25-5,22,10,ink);
  shape('M-50 -26H44Q60 -22 60 0Q60 22 44 26H-50Q-60 20 -60 0Q-60 -20 -50 -26Z',b.c,ink,2.6);
  shape('M-36 -20H24V20H-36Z',lighter(b.c,.8),ink,1.6);shape('M14 -20L28 -17V17L14 20Z','#16283a',ink,1.6);shape('M-38 -19L-46 -16V16L-38 19Z','#16283a',ink,1.6);
  for(const i of [-1,1]){circle(55,i*16,3.6,'#cfc9ae',ink,1);box(-59,i*17-4,4,8,'#8f2620');}
  restore();
}
// Hundreds of plants are in the picture at once, so each kind is painted only once.
const cornKinds=6,leaves=[];
function cornLeaves(kind){
  if(leaves[kind])return leaves[kind];
  const c=leaves[kind]=document.createElement('canvas'),g=c.getContext('2d');c.width=c.height=96;g.scale(2,2);g.translate(24,24);g.lineCap='round';
  for(let i=0;i<5;i++){const a=i*1.257+kind*.9;g.strokeStyle=i%2?'#6f8a3c':'#4f6e30';g.lineWidth=5;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*18,Math.sin(a)*18);g.stroke();}
  g.beginPath();g.arc(3,-2,5,0,7);g.fillStyle='#e6c04e';g.fill();g.strokeStyle=ink;g.lineWidth=1;g.stroke();
  return c;
}
function cornPlant(p){
  if(p.flat){at(p.x,p.y);ctx.rotate(p.a);line(-16,0,18,0,'#8a7a38',4);line(-2,0,10,-8,'#6f7a34',3);circle(12,3,4,'#d9b84a');restore();return;}
  const [x,y]=up(p.x,p.y,.07),sway=1.6*sin(time*2+p.x*.02);
  line(p.x,p.y,x,y,'#4c5f2a',4);ctx.drawImage(cornLeaves(p.kind),x-24+sway,y-24,48,48);
}
function house(b){
  const h=b.tall,[x0,y0]=up(b.x,b.y,h),[x1,y1]=up(b.x+b.w,b.y+b.h,h),walls=[];
  if(car.cx<b.x)walls.push([[b.x,b.y],[b.x,b.y+b.h],.5]);if(car.cx>b.x+b.w)walls.push([[b.x+b.w,b.y+b.h],[b.x+b.w,b.y],.62]);
  if(car.cy<b.y)walls.push([[b.x+b.w,b.y],[b.x,b.y],.42]);if(car.cy>b.y+b.h)walls.push([[b.x,b.y+b.h],[b.x+b.w,b.y+b.h],.78]);
  box(b.x-9,b.y-9,b.w+18,b.h+18,'#00000055');
  for(const [p,q,k] of walls){
    const spot=(u,v)=>up(mix(p[0],q[0],u),mix(p[1],q[1],u),h*v);
    poly([spot(0,0),spot(1,0),spot(1,1),spot(0,1)],lighter(b.c,k),ink,2);
    const n=Math.max(2,Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])/52)),rows=Math.max(1,Math.round(h*9));
    for(let i=0;i<n;i++)for(let j=0;j<rows;j++){
      const lit=randomAt(i*7+j*13+b.x*.3+b.y)>.66,u0=(i+.25)/n,u1=(i+.75)/n,v0=(j+.28)/rows,v1=(j+.78)/rows;
      poly([spot(u0,v0),spot(u1,v0),spot(u1,v1),spot(u0,v1)],lit?'#f2bd5f':'#10151d');
    }
  }
  const w=x1-x0,d=y1-y0;
  box(x0,y0,w,d,lighter(b.c,.92));box(x0+7,y0+7,w-14,d-14,lighter(b.c,.68));
  ctx.strokeStyle=ink;ctx.lineWidth=3;ctx.strokeRect(x0,y0,w,d);
  if(b.name==='TEMPLOM'){line(x0+w/2,y0+18,x0+w/2,y0+d-18,gold,12);line(x0+w*.25,y0+d*.35,x0+w*.75,y0+d*.35,gold,12);return;}
  for(let i=0;i<3;i++){const x=x0+w*(.12+.32*i),y=y0+(i%2?d-34:12);box(x,y,28,22,'#171b21');box(x+3,y+3,22,16,'#707980');line(x+6,y+8,x+22,y+8,'#3d444a',2);line(x+6,y+13,x+22,y+13,'#3d444a',2);}
  if(b.name){
    const tall=d>w*1.2,s=Math.min(40,(tall?d:w)/b.name.length*1.05);
    at(x0+w/2,y0+d/2);if(tall)ctx.rotate(-pi/2);
    const half=b.name.length*s*.42+12;box(-half,-s*.72,half*2,s*1.44,'#0a0e15');label(b.name,0,2,s,b.name==='ISKOLA'?'#ffd98c':'#f3ead2',1,'"Arial Black",Arial');restore();
  }
}
function tree(b){
  const x=b.x+13,y=b.y+13;circle(x,y,30,'#00000050');
  line(x,y,...up(x,y,.14),'#3b2a1d',11);
  for(const [h,r,c] of [[.12,42,'#16281d'],[.17,33,'#21402b'],[.22,21,'#2f5a39']]){const [a,d]=up(x,y,h);for(let i=0;i<6;i++){const t=i*pi/3+h*9+.03*sin(time*2+i+x);circle(a+cos(t)*r*.55,d+sin(t)*r*.55,r*.6,c);}}
}
function junkItem(p){
  const t=p.hit||0;
  if(p.kind==='hydrant'&&t){
    glow(p.x,p.y,70,'#9fdcff60');
    for(let i=0;i<12;i++){const f=(time*1.6+i/12)%1,a=i*2.4;circle(p.x+cos(a)*f*46,p.y+sin(a)*f*46-60*f*(1-f),5*(1-f)+1.5,'#d4f1ff');}
    return;
  }
  at(p.x+(p.vx||0)*t,p.y+(p.vy||0)*t,1+sin(Math.min(1,t/.8)*pi)*.5);ctx.rotate(t*12);ctx.globalAlpha=clamp((.8-t)*5,0,1);
  if(p.kind==='bin'){circle(0,0,15,'#59656b',ink,2.4);circle(0,0,10,'#2e363b','#8b969b',2);}
  else if(p.kind==='cone'){box(-11,-11,22,22,'#20242a');circle(0,0,9,'#e2602f',ink,1.6);circle(0,0,5.6,'#f4f0e4');circle(0,0,2.6,'#e2602f');}
  else if(p.kind==='box'){box(-17,-17,34,34,ink);box(-15,-15,30,30,'#a7793f');line(-15,0,15,0,'#e0c088',5);}
  else if(p.kind==='bale'){circle(0,0,19,'#c99c3c',ink,2.4);for(const r of [13,7])circle(0,0,r,null,'#8f6a22',2);}
  else if(p.kind==='scarecrow'){line(-27,0,27,0,ink,9);line(-26,0,26,0,'#8a5a30',5);shape('M-13 -8H13L16 12H-16Z','#8d2f2a',ink,2);for(const i of [-1,1])for(const j of [-1,0,1])line(i*25,0,i*33,j*6,'#e0bd55',2.4);circle(0,-3,13,'#c99c3c',ink,2);circle(0,-3,7,'#8f6a22',ink,1.4);}
  else if(p.kind==='bench'){for(const y of [-9,-1,7]){box(-28,y-3,56,7,ink);box(-27,y-2,54,5,'#8a5a30');}}
  else{circle(0,0,12,'#b3262e',ink,2.4);circle(0,0,5,'#f0c75e',ink,1.4);for(const i of [-1,1])box(i*13-4,-4,8,8,'#b3262e');}
  restore();
}
// A crow from above.
function topCrow(e){
  const big=e.fierce?1.6:1.3,air=e.z>0,frozen=e.ai==='frozen',wind=e.ai==='wind';
  oval(e.x+e.z*.4,e.y+3+e.z*.9,17*big,11*big,e.turnTo,'#00000070');
  if(wind){
    const k=1-e.timer/e.wind;
    circle(e.x,e.y,54-28*k,null,'#ff5a32',3);
    save();ctx.globalAlpha=.25+.4*k;line(e.x,e.y,e.x+cos(e.turnTo)*210*k,e.y+sin(e.turnTo)*210*k,'#ff5a32',16);restore();
  }
  at(e.x,e.y-e.z*.6,big*(1+e.z*.008));
  glow(0,0,30,e.fierce?'#ff3a2290':'#a9c4ff60');
  ctx.rotate(e.turnTo+(frozen?.12*sin(time*60):0));
  const out=air||wind?26+8*(air?sin(time*(e.ai==='dive'?16:30)):.6):0;
  shape('M-12 -4L-28 -8L-25 0L-28 8L-12 4Z','#0b0f18','#7486a3',1.5);
  for(const i of [-1,1]){
    if(out)shape('M8 '+i*5+'Q4 '+i*(out+4)+' -8 '+i*(out+8)+'L-9 '+i*out*.8+'L-16 '+i*(out+1)+'L-15 '+i*out*.6+'L-21 '+i*out*.6+'L-12 '+i*5+'Z','#141b2b','#7486a3',1.5);
    else shape('M7 '+i*4+'Q-2 '+i*13+' -20 '+i*7+'L-10 '+i*2+'Z','#1a2336','#7486a3',1.3);
  }
  const peck=e.ai==='idle'&&!(e.stroll>0)?Math.max(0,sin(time*5+e.home))*4:0;
  shape('M-13 0Q-8 -9 6 -7Q13 -5 13 0Q13 5 6 7Q-8 9 -13 0Z','#0d121d','#7486a3',1.4);
  circle(13+peck,0,6.4,'#0d121d','#7486a3',1.3);shape('M18 -3L'+(29+peck)+' 0L18 3Z',e.fierce?'#e2602f':'#c2cad0',ink,1);
  for(const i of [-1,1])circle(15+peck,i*3.4,1.9,e.fierce?'#ff4a2a':'#ffe08a');
  if(frozen)for(let i=0;i<3;i++){const a=time*6+i*2.1;circle(cos(a)*19,sin(a)*19,2.6,'#ffe48a');}
  restore();
}
function nitroBottle(n){
  if(n.wait){if(n.wait<1.5)circle(n.x,n.y,30*(1-n.wait/1.5),null,'#7fe3ff',3);return;}
  glow(n.x,n.y,95,'#3fc8ff80');circle(n.x,n.y,40+5*sin(time*5),null,'#7fe3ffb0',3);
  at(n.x,n.y-4+4*sin(time*3),1.25);ctx.rotate(.3);
  box(-6,-34,12,12,'#c8ced2');box(-11,-37,22,6,ink);shape('M-13 -18Q-13 -25 -6 -25H6Q13 -25 13 -18V22Q13 27 8 27H-8Q-13 27 -13 22Z','#2f8fe0',ink,2.6);
  box(-13,-9,26,20,'#f2f6fa');label('N₂O',0,1,12,'#12467c',0,'"Arial Black",Arial');line(-8,-19,-8,-12,'#bfe6ff',3);restore();
}
// The Hummer. Yellow, square and as wide as the lane.
function hummer(){
  const broken=hero.hp<hero.max*.35;
  at(hero.x,hero.y+5);ctx.rotate(car.a);box(-64,-34,128,70,'#00000070');restore();
  const lift=car.air?Math.sin(Math.PI*car.air/.36):0;
  at(hero.x,hero.y-56*lift,1+.24*lift);ctx.rotate(car.a);
  if(car.nitro>0)for(const i of [-1,1]){const l=70+26*sin(time*47+i*2);glow(-80,i*15,60,'#3fc8ff90');shape('M-58 '+(i*15-9)+'Q-84 '+(i*15-13)+' '+(-58-l)+' '+i*15+'Q-84 '+(i*15+13)+' -58 '+(i*15+9)+'Z','#3fa8ff');shape('M-58 '+(i*15-5)+'L'+(-58-l*.6)+' '+i*15+'L-58 '+(i*15+5)+'Z','#e6fbff');}
  if(hero.inv>0&&sin(time*42)<0)ctx.globalAlpha=.55;
  for(const [x,front] of [[38,1],[-38,0]])for(const i of [-1,1]){at(x,i*30);if(front)ctx.rotate(car.steer*.45);box(-14,-7,28,14,ink);for(let j=0;j<4;j++)line(-10+j*7,-6,-10+j*7,6,'#3a4048',2);restore();}
  shape('M-58 -27Q-60 -30 -54 -30H52Q62 -28 62 -18V18Q62 28 52 30H-54Q-60 30 -58 27Z',vertical(-30,60,'#f6c545','#e0a21b','#a8700f'),ink,3);
  box(61,-25,7,50,ink);for(let i=0;i<7;i++)box(57,-15+i*4.6,6,2.6,'#20242a');
  shape('M24 -24H54V24H24Z','#eab32f','#8a5c0c',1.6);line(39,-20,39,20,'#8a5c0c',2);box(28,-14,9,28,'#1a1e24');
  for(const i of [-1,1]){circle(57,i*21,4.4,'#fff6cf',ink,1.4);box(-60,i*21-4,5,8,'#e0342a');line(8,i*30,14,i*37,ink,5);}
  shape('M10 -24L24 -21V21L10 24Z','#16283a',ink,2);line(13,-18,21,-15,'#9fc4da',2.4);
  shape('M-46 -25H10V25H-46Z','#d8981a',ink,2.2);shape('M-40 -19H-12V19H-40Z',null,'#1a1e24',3);for(let i=0;i<3;i++)line(-40,-9+i*9,-12,-9+i*9,'#1a1e24',2);
  box(5,-21,7,42,ink);for(let i=0;i<5;i++)circle(8.5,-16+i*8,2.8,'#fff3c4');
  circle(-60,0,13,ink);circle(-60,0,6,'#5b636b');
  if(broken){line(30,-18,48,-8,ink,2);line(40,-13,44,4,ink,2);}
  // The hero looks out of the sunroof.
  circle(-4,0,17,'#0d1117',ink,2);at(-4,0,1.25);ctx.rotate(car.steer*.35+.06*sin(time*9));for(const i of [-1,1])circle(-2,i*11,5,'#181e2a',ink,1.4);headTop(head);restore();
  restore();
  if(broken)for(let i=0;i<7;i++){const f=(time*.9+i/7)%1;ctx.globalAlpha=(1-f)*.6;circle(hero.x+cos(car.a)*40+f*26,hero.y+sin(car.a)*40-f*50,6+f*17,'#59616a');}
  ctx.globalAlpha=1;
}
function beams(){
  save();ctx.globalCompositeOperation='screen';
  at(hero.x,hero.y);ctx.rotate(car.a);
  for(const i of [-1,1]){const g=ctx.createRadialGradient(60,i*20,8,60,i*20,360);g.addColorStop(0,'#ffe9b070');g.addColorStop(1,'#ffe9b000');poly([[58,i*20],[400,i*20-110],[400,i*20+110]],g);}
  restore();restore();
}
function drawStable(){
  if(!near({x:1700,y:street,w:900}))return;
  box(1840,540,790,250,'#2d1c17');
  for(let x=1860;x<stableEnd;x+=20){
    box(x,570,19,190,x%40?'#765035':'#805839');
    for(let i=0;i<5;i++){
      const y=580+randomAt(x+i)*170;
      line(x,y,x+8,y+5,'#c0914d',1.6);
    }
  }
  for(const y of [540,760]){
    for(let x=1840;x<2620;x+=60){
      box(x,y,58,30,'#802e25');box(x,y,58,5,'#cc7553');box(x,y,8,30,'#522119');
      if(x%120===40){glow(x,y+15,85,'#ffb74c70');circle(x,y+15,5,'#ffe898');}
    }
  }
  box(2600,570,24,190,'#9b4e30');
  label('ISTÁLLÓ',2080,555,20,ivory,4,'Arial');
  if(!car.open){
    box(1844,570,24,190,'#89392b');
    for(const i of [-1,1])line(1845,665+i*94,1866,665-i*94,'#e1b979',4);
    return;
  }
  if(!car.landed){
    box(1740,582,120,166,'#25272c');
    for(const y of [582,736])for(let x=1740;x<1860;x+=24)box(x,y,13,12,gold);
    for(let x=1756;x<1850;x+=32){
      at(x,street);shape('M-12 -39L12 0L-12 39H0L24 0L0 -39Z','#ffcc52');restore();
    }
    if(!car.launch)nitroBottle({x:1700,y:street,wait:0});
  }else if(cleared)label('←  KIJÁRAT',1920,street,21,'#b6ffd0',2,'Arial');
}
function town(){
  save();
  ctx.translate(640,360);if(shake)ctx.translate(rand(-shake,shake)*.6,rand(-shake,shake)*.6);ctx.scale(car.zoom,car.zoom);ctx.translate(-car.cx,-car.cy);
  streets();drawStable();
  for(const [x,y,a] of marks){at(x,y);ctx.rotate(a);box(-6,-4,12,8,'#0a0c0f66');restore();}
  for(const p of corn)if(p.flat&&near(p,30))cornPlant(p);
  for(const s of stains){
    at(s.x,s.y,s.s);ctx.rotate(s.a);
    for(let i=0;i<7;i++)circle(cos(i*2.1)*randomAt(i)*20,sin(i*2.1)*randomAt(i+4)*20,5+randomAt(i+9)*6,'#5f101899');
    for(let i=0;i<11;i++){const a=i*2.4;at(cos(a)*(12+i*2.6),sin(a)*(12+i*2.6));ctx.rotate(a*1.7);shape('M-10 0Q0 -6 10 0Q0 6 -10 0Z','#10141f','#5b6d8a',1);restore();}
    restore();
  }
  for(const p of corn)if(!p.flat&&near(p,30))cornPlant(p);
  for(const p of props)if(near(p))junkItem(p);
  for(const n of nitros)nitroBottle(n);
  for(const b of parked)if(near(b))teacherCar(b);
  for(const e of enemies)if(!e.z&&near(e))topCrow(e);
  beams();
  if(time-car.honk<.5){const k=(time-car.honk)*2;ctx.globalAlpha=1-k;for(let i=0;i<3;i++)circle(hero.x,hero.y,330*Math.max(0,k-i*.12),null,'#ffe08a',5);ctx.globalAlpha=1;}
  hummer();
  for(const e of enemies)if(e.z&&near(e))topCrow(e);
  for(const e of car.survivors)if(near(e))topCrow(e);
  save();ctx.globalCompositeOperation='screen';for(const [x,y] of lamps)if(near({x,y}))glow(x,y,170,'#ffb45a38');restore();
  for(const [x,y] of lamps)if(near({x,y})){const [a,b]=up(x,y,.16);line(x,y,a,b,ink,6);line(x,y,a,b,'#5d666e',3);circle(a,b,7,'#ffe3a0',ink,2);}
  const far=b=>Math.hypot(b.x+b.w/2-car.cx,b.y+b.h/2-car.cy);
  for(const b of [...houses,...trees].filter(b=>near(b)).sort((p,q)=>far(q)-far(p)))b.tree?tree(b):house(b);
  for(const m of motes){ctx.globalAlpha=Math.max(0,m.life/m.ttl);line(m.x,m.y,m.x-m.vx*.028,m.y-m.vy*.028,m.color,m.size);}
  for(const f of floats){ctx.globalAlpha=clamp((1.2-f.age)*4,0,1);inked(f.text,f.x,f.y-34*f.age-10,(26+16*Math.exp(-f.age*9))*Math.min(1,f.age*8+.1),[f.c,f.c,'#ffffff']);}
  restore();
  for(let i=0;i<70;i++){const f=(time*2.4+randomAt(i))%1,x=randomAt(i+40)*1300-10,y=randomAt(i+80)*730;ctx.globalAlpha=.3*(1-f);line(mix(640,x,1+.12*(1-f)),mix(360,y,1+.12*(1-f)),x,y,'#b5cfe2',1.4);}
  ctx.globalAlpha=1;box(0,0,W,H,'#04081f2e');
}

// The radio plays it, the dashboard shows the words.
const lyrics=['Gurul a Hummer, dübörög a láda,','varjú a zebrán, lesz ma itt lárma.','Nehéz a fejem, láncom aranyból,','kár-kár a csőröd, kiszállsz a dalból.','Balra a templom, jobbra a suli,','toll van a rácson, szól ez a buli.','Dudálok egyet, megáll az ütő,','üres a környék, pihen a küllő.'];
function dashboard(){
  if(car.talk){
    box(0,0,W,H,'#02061195');
    box(58,208,1164,300,'#120f13f5');line(58,208,1222,208,gold,3);
    farmer(1110,459,4+time%5);
    label('TATA',108,253,23,gold,4,'Arial','left');
    ['Köszönöm a segítséget fiatalember! De van még egy kis teendő...',
     'betereltem még egy csomót az istállómba, azokra még ránéznél kérlek?',
     'Van egy jó rámpa is előtte, bírja a súlyt, ha érted a célzást... :)']
      .forEach((row,i)=>label(row,108,308+i*44,25,ivory,0,'Georgia','left'));
    label(touch.on?'Duda   /   Tovább':'SPACE   /   Tovább',108,465,19,gold,2,'Arial','left');
    return;
  }
  if(car.open&&!cleared)label(car.launch?'ISTÁLLÓ':'Hajts a keleti földúton a nitrós rámpára!  →',640,125,21,gold,1,'Arial');
  const big=touch.on?1.25:1,top=touch.on?176:146;
  at(1238,110,big);box(-214,0,222,58,'#04070cc0');box(-214,0,222,3,gold);
  label('VARJÚ',-198,30,18,gold,2,'Arial','left');label(car.hits+' / '+car.count,-6,30,27,ivory,1,'"Arial Black",Arial','right');restore();
  at(62,top,big);box(-32,0,308,52,'#04070cc0');box(-32,0,4,52,'#39e18c');
  label('HOLLÓ FM  96.6',-16,15,13,'#39e18c',2,'Arial','left');label('♪ '+lyrics[bar],-16,36,14.5,ivory,0,'Arial','left');
  for(let i=0;i<9;i++){const h=4+9*Math.abs(sin(time*(5+i%3*2)+i*1.7));box(204+i*7,20-h,4,h,'#39e18c');}
  restore();
  if(!touch.on)label(Math.round(Math.abs(car.speed)*.28)+' km/h',1230,648,27,ivory,1,'"Arial Black",Arial','right');
  // Arrows on the edge of the screen lead to the nearest crows.
  const shown=(cleared?lands[land].parked?[]:[{...bay,home:true}]:enemies).map(e=>({e,x:(e.x-car.cx)*car.zoom,y:(e.y-car.cy)*car.zoom})).sort((p,q)=>Math.hypot(p.x,p.y)-Math.hypot(q.x,q.y)).slice(0,4);
  for(const {e,x,y} of shown){
    if(Math.abs(x)<600&&Math.abs(y)<330)continue;
    const k=Math.min(560/Math.abs(x||1),262/Math.abs(y||1));
    at(640+x*k,372+y*k,1+.12*sin(time*7));ctx.rotate(Math.atan2(y,x));shape('M-15 -15L17 0L-15 15L-7 0Z',e.home?'#39e18c':e.fierce?'#ff5a32':gold,ink,3);restore();
  }
  if(cleared){
    const done=lands[land].parked,seenFor=done?gateTime:car.clean;
    if(done||seenFor<2.6){
      save();ctx.globalAlpha=clamp(Math.min(seenFor*3,done?1:(2.6-seenFor)*3),0,1);box(0,130,W,150,vertical(130,150,'transparent','#02050bdd','transparent'));
      inked(done?'LEPARKOLVA':'TISZTA AZ ISTÁLLÓ',640,192,62,['#fff6d8','#ffd23f','#e2602f'],'#1a0a04');label(done?'Kezdődik a tanítás!':'Irány az iskola!',640,246,25,ivory,2);restore();
    }
    if(!done){
      label(hero.x>1860?'Tolass ki az istállóból!  ←':'Állj be az iskola parkolójába, a zölden villogó helyre!',640,600,touch.on?25:22,'#b6ffd0',1);
      if(car.parked){box(560,622,160,10,'#07120bd0');box(562,624,156*clamp(car.parked/parkTime,0,1),6,'#39e18c');}
    }
  }else if(!car.open&&time-car.born<6)label('Üss el '+fieldGoal+' varjút a kukoricásban! A vörös szemű visszatámad, a kék palack nitro.',640,600,touch.on?25:22,ivory,1);
}

// --- The story: the farmer, his corn and his car, seen from the side ---
const introTime=12,speechAt=3,keysAt=10,farmland=590;
const words='A k*rva életbe a kukoricámat hát nem lezabálja a rosseb álljon beléje, hé Te, itt a kulcs, jöhet egy kis driftelés a tollakon? :))';
function cornRow(x0,x1,y,s,seed){
  for(let x=x0;x<x1;x+=30*s){
    const r=randomAt(x+seed),h=(112+r*42)*s,w=(5*sin(time*1.7+x*.02))*s,eaten=r>.55;
    shape('M'+x+' '+y+'Q'+(x+w*.4)+' '+(y-h*.5)+' '+(x+w)+' '+(y-h),null,'#4b5c2a',5*s);
    for(let i=0;i<4;i++){const d=i%2?1:-1,ly=y-h*(.25+i*.17);shape('M'+(x+w*.3)+' '+ly+'q'+d*18*s+' '+-22*s+' '+d*33*s+' '+6*s+'q'+-d*14*s+' '+-8*s+' '+-d*33*s+' '+3*s+'Z',i%2?'#5f7a35':'#476029');}
    at(x+w*.6+6*s,y-h*.62,s);ctx.rotate(.3);oval(0,0,6,15,0,eaten?'#cdbb8a':'#e6b93c',ink,1.6);if(!eaten)for(let i=-2;i<3;i++)line(-5,i*5,5,i*5,'#a97c1e',1.2);else shape('M-5 -9L3 -5L-3 0L4 5L-2 10',null,'#7d6b42',2);restore();
  }
}
function diner(x,y,s,i){
  at(x,y,s);const k=Math.max(0,sin(time*6+i*2));ctx.rotate(.5*k);crowBody();restore();
  for(let j=0;j<3;j++){const f=(time*1.5+j/3+i*.3)%1;circle(x+34*s+f*18*s,y-18*s+f*f*60*s,2.6*s,'#e6b93c');}
}
function crowBody(){
  for(const i of [-5,5])line(i,-12,i,2,'#ad8452',3);
  shape('M-20 -30L-50 -20L-46 -28L-54 -30L-22 -44Z','#060b17','#455160',1.4);
  shape('M-24 -44Q0 -64 20 -46Q30 -30 14 -14Q-8 -4 -24 -20Z','#0a101c','#56657d',1.8);shape('M-20 -42Q4 -48 8 -26Q-8 -16 -36 -20Z','#1e263b');
  circle(18,-52,13,'#0a101c','#56657d',1.6);shape('M28 -56L48 -47L27 -46Z','#8f9aa3',ink,1.5);circle(21,-55,3,'#ffdd8c');line(14,-61,25,-58,ink,2.6);
}
// Hat, moustache, blue work coat and gumboots.
function farmer(x,y,t){
  const speaking=t>speechAt&&t<speechAt+6.6,looking=t<speechAt,give=clamp((t-keysAt+.5)*3,0,1);
  at(x,y,looking?1.25:-1.25,1.25);
  groundShadow(50);
  for(const i of [-1,1]){limb([[i*8,-52],[i*10,-28],[i*11,-12]],15,'#3d3a36');shape('M'+(i*11-8)+' -22H'+(i*11+8)+'L'+(i*11+9)+' -6L'+(i*11+18)+' 0H'+(i*11-9)+'Z','#1f2a22',ink,2);}
  at(0,-52);ctx.rotate(looking?.1:speaking?.04*sin(time*8):0);
  limb([[-14,-46],[-26,-26],looking?[8,-62]:[-18,-4]],12,'#2c4a72');
  shape('M-19 -52Q-28 -22 -23 18Q0 24 25 18Q28 -24 17 -52Q0 -58 -19 -52Z',vertical(-54,74,'#4a74a8','#34567f','#233c5c'),ink,2.6);line(3,-48,4,18,'#1b2e48',2);for(let i=0;i<4;i++)circle(8,-36+i*14,2,'#c8d3de');
  shape('M-9 -56L2 -42L12 -56Z','#b9463c',ink,1.6);
  at(2,-72);
  const jaw=speaking?4*Math.abs(sin(time*15)):0;
  shape('M-17 -8Q-17 -22 2 -22Q19 -21 19 -5L25 2L19 5Q18 '+(17+jaw)+' 5 '+(18+jaw)+'Q-12 17 -16 5Z','#d99a78',ink,2.4);
  circle(-10,2,4.4,'#d99a78','#9c5f43',1.5);circle(22,1,4.4,'#d87058');
  for(const a of [7,16])circle(a,-5,2.2,ink);line(1,-12,10,-9,'#dcdcd4',3.6);line(13,-9,21,-12,'#dcdcd4',3.6);
  if(jaw)shape('M6 11h12v'+jaw+'h-12Z','#4b1010');
  shape('M0 10Q10 1 25 9Q18 14 12 11Q6 15 0 10Z','#e6e6de',ink,1.6);
  shape('M-27 -15Q0 -23 30 -14L27 -19Q16 -22 15 -24Q12 -38 1 -37Q-13 -37 -15 -23Q-19 -19 -25 -19Z','#4c3b28',ink,2.4);line(-15,-23,15,-23,'#8a2d28',4);
  restore();
  const hand=looking?[26,-76]:[mix(25,44,give),mix(-8,-42,give)];
  limb([[14,-46],looking?[30,-50]:[26,-28],hand],12.5,'#3a6090');circle(...hand,6.4,'#d99a78',ink,2);
  if(looking){at(24,-78);for(const i of [0,1]){box(-2,-9+i*10,28,10,ink);box(0,-7+i*10,24,6,'#39424a');circle(27,-4+i*10,5.4,'#9fd0ea',ink,2);}restore();}
  else if(t<keysAt){at(hand[0],hand[1]+9);ctx.rotate(.3*sin(time*12));bunch();restore();}
  restore();restore();
}
function bunch(){circle(0,0,5,null,gold,2.6);for(const a of [-.4,.3]){save();ctx.rotate(a);line(0,5,0,18,'#dfe6ea',3);line(0,14,5,14,'#dfe6ea',3);restore();}box(-5,5,7,8,'#e0a21b');}
function parkedHummer(x,y){
  at(x,y,1.2);
  oval(0,0,150,12,0,'#00000070');
  shape('M-132 -28V-66L-122 -72L-112 -112H24L50 -74L122 -66L130 -56V-28Z',vertical(-112,86,'#f6c545','#e0a21b','#9c670d'),ink,3.4);
  shape('M-103 -104H-62V-74H-110Z','#16283a',ink,2.4);shape('M-54 -104H-10V-74H-54Z','#16283a',ink,2.4);shape('M-2 -104H20L40 -74H-2Z','#16283a',ink,2.4);
  for(const a of [-92,-40,10])line(a,-98,a-9,-82,'#8fb6cf',2.6);
  for(const a of [-58,-6])line(a,-74,a,-32,'#8a5c0c',2.4);box(-48,-62,14,5,ink);box(4,-62,14,5,ink);
  box(-110,-119,128,6,ink);for(let i=0;i<4;i++)circle(-2+i*9,-124,5,'#fff3c4',ink,1.6);
  box(116,-58,17,30,ink);circle(120,-50,6,'#fff6cf',ink,2);glow(128,-50,50,'#ffe9b060');box(-136,-56,7,16,'#e0342a');
  shape('M-146 -98h14v44h-14Z',ink);
  for(const w of [-84,78]){circle(w,-24,29,ink);circle(w,-24,24,'#23282e');for(let i=0;i<12;i++){const a=i*pi/6;line(w+cos(a)*23,-24+sin(a)*23,w+cos(a)*29,-24+sin(a)*29,'#4a525a',4);}circle(w,-24,13,'#aeb6bb',ink,2);circle(w,-24,5,ink);}
  restore();
}
function story(){
  const t=introTime-car.intro,keep=[camX,camY];
  camX=camY=0;
  skyLayer();
  if(t<speechAt-.15){
    // Through the binoculars: dinner is served.
    box(0,470,W,250,'#1c1710');
    at(0,0);ctx.translate(-30*sin(t*1.3)-20,12*sin(t*2.1));
    cornRow(90,1260,640,2.3,3);for(const [x,y,s,i] of [[330,420,1.7,0],[620,350,1.9,1],[880,430,1.6,2],[480,600,2.1,3],[800,610,2.2,4]])diner(x,y,s,i);
    restore();
    mask();ctx.drawImage(lens,0,0,W,H);
    line(640,320,640,380,'#0f2a1a90',2);line(610,350,670,350,'#0f2a1a90',2);
  }else{
    box(0,farmland-60,W,200,vertical(farmland-60,200,'#1d2a1c','#1a1610','#0a0806'));
    cornRow(690,1300,farmland-6,1,9);for(const [x,y,s,i] of [[770,470,.8,0],[905,455,.85,1],[1040,478,.8,2],[1180,460,.9,3]])diner(x,y,s,i);
    cornRow(720,1300,farmland+34,1.15,4);
    parkedHummer(190,farmland+26);
    heroFigure({...hero,x:400,y:farmland+30,vx:0,vy:0,walk:0,dir:1,cut:0,dash:0,inv:0,scale:1.25});
    farmer(590,farmland+30,t);
    if(t>=keysAt){const k=Math.min(1,(t-keysAt)/.6);if(k<1){at(mix(535,425,k),mix(500,540,k)-170*k*(1-k),1.5);ctx.rotate(k*9);bunch();restore();}else{glow(424,545,46,'#ffe08a90');at(424,540,1.4);bunch();restore();}}
    bubble(words,600,farmland-158,t-speechAt-.2,6.7);
  }
  [camX,camY]=keep;
  box(0,0,W,46,'#000');box(0,H-46,W,46,'#000');
  label(touch.on?'Koppints a dudára a továbblépéshez':'SPACE   Tovább',touch.on?W/2:1240,H-22,touch.on?20:15,gold,1,'Arial',touch.on?'center':'right');
  const dark=Math.max(1-t*2.5,1-car.intro*2.5);if(dark>0)box(0,0,W,H,'rgba(0,0,0,'+Math.min(1,dark)+')');
}
// Black around two overlapping circles, cut out on a page of its own.
let lens=null;
function mask(){
  if(lens)return;
  lens=document.createElement('canvas');lens.width=W;lens.height=H;
  const c=lens.getContext('2d');c.fillStyle='#020304';c.fillRect(0,0,W,H);c.globalCompositeOperation='destination-out';
  for(const x of [465,815]){const g=c.createRadialGradient(x,350,280,x,350,322);g.addColorStop(0,'#000');g.addColorStop(1,'transparent');c.fillStyle=g;c.beginPath();c.arc(x,350,322,0,7);c.fill();}
}

// --- The farmer's revenge: a side-view fight in front of the school ---
const threat='Köszönöm a segítséget, de most akkor megöllek, mert te vagy a szemtanú. Én nem fizetek az állatvédőknek miattad, te gyíkarcú!';
const wreckTime=3.4,hitShare=.4,runFrom=1000;
function startDuel(){
  duel=true;witness=hero;cleared=false;gateTime=0;shots=[];clouds=[];joint=null;
  const left=gates[land-1],x=left+260;
  Object.assign(hero,{x,y:ground,vx:0,vy:0,dir:1,grounded:true,coyote:.1,dash:0,cut:0,heal:0,parry:0,stun:0,lastSafe:x});
  camX=clamp(x-460,0,gates[land]-925);camY=ground-528;
  const e=enemy(left+720,'gazda');e.home=e.x;e.id=0;e.dir=-1;
  return [e];
}
function duelFloor(){
  const l=camX-60,w=W+120;
  box(l,ground,w,400,vertical(ground,320,'#3b2d1d','#120d08'));
  line(l,ground,l+w,ground,ink,4);
  for(let x=Math.floor(l/70)*70;x<l+w;x+=70)line(x+randomAt(x)*30,ground+14+randomAt(x+3)*30,x+randomAt(x)*30+24,ground+16+randomAt(x+3)*30,'#5a4630',2);
}
function duelBack(){
  const x0=Math.floor((camX-80)/39)*39;
  cornRow(x0,camX+W+80,ground-60,1.05,9);
  cornRow(x0+18,camX+W+80,ground-4,1.3,4);
}
// The farmer with his scythe. A low sweep to jump, an overhead chop to roll from, and below half health a whirl.
foes.gazda={name:'KASZÁS TATA',boss:true,hp:330,scale:1.25,body:[34,150],sight:900,still:true,steady:true,tune:'gazda',fallTime:wreckTime,
  blocks:(e,dir)=>e.ai==='talk'&&shield(e,dir),
  tick(e,dt){
    const dist=Math.abs(hero.x-e.x),mad=e.hp<e.max/2;
    if(!e.started){e.started=true;faceHero(e);say(e,threat,5.4);setAi(e,'talk',5.6);return;}
    if(e.ai==='talk'){faceHero(e);if(e.timer<=0)setAi(e,'idle',0);return;}
    if(!e.mad&&mad&&['idle','rest'].includes(e.ai)){e.mad=true;faceHero(e);say(e,'Na megállj, te gyík!',1.6);setAi(e,'whet',1.1,'whet');return;}
    if(e.ai==='whet'){
      if(Math.random()<dt*20)burst(e.x+e.dir*30,e.y-210,'#ffe6a0',2,120);
      if(e.timer<=0)setAi(e,'idle',0);
    }else if(e.ai==='idle'){
      faceHero(e);
      if(dist>(e.mad?240:180)){roam(e,e.dir*(e.mad?165:130),dt);e.walk+=dt*7;return;}
      const moves=e.mad?['sweep','chop','whirl']:['sweep','chop'];
      e.n=(e.n||0)+1;e.move=moves[e.n%moves.length];e.hit=false;e.slammed=false;
      const [wind,range]={sweep:[.66,205],chop:[.86,180],whirl:[.9,260]}[e.move];
      e.range=range;setAi(e,'wind',wind,'warn');
    }else if(e.ai==='wind'){
      if(e.timer>.2)faceHero(e);
      if(e.timer<=0)setAi(e,'swing',e.move==='whirl'?1.3:e.move==='chop'?.26:.3,e.move==='chop'?'heavy':'scythe');
    }else if(e.ai==='swing'){
      if(e.move==='whirl'){
        roam(e,e.dir*240,dt);e.walk+=dt*10;
        if((e.spin=(e.spin||0)+dt)>.38){e.spin=0;e.hit=false;audio.fx('scythe');}
        if(!e.hit&&dist<115&&ground-hero.y<110){e.hit=true;damageHero(e,15);}
      }else{
        if(e.move==='chop'&&!e.slammed){e.slammed=true;shake=8;burst(e.x+e.dir*165,ground-6,'#8a6a3e',18,170);}
        if(!e.hit&&inReach(e,e.move==='chop'?180:205,e.move==='sweep'?62:150)){e.hit=true;damageHero(e,e.move==='chop'?28:21);}
      }
      if(e.ai==='swing'&&e.timer<=0)setAi(e,'rest',e.mad?.6:.85);
    }else if(e.ai==='rest'&&e.timer<=0)setAi(e,'idle',0);
  },
  head:e=>[e.dir*8,-222],
  onFall:runOver,
  draw:gazda,
  drawFall(e,f){
    const t=f*wreckTime,hit=wreckTime*hitShare;
    if(t<hit){at(e.x,e.y,e.dir,1);ctx.rotate(.06*sin(time*9));gazda({...e,ai:'daze',vx:0});restore();return;}
    const k=t-hit;
    at(e.x+560*k,ground-(760*k-520*k*k),e.dir,1);ctx.globalAlpha=clamp((wreckTime-hit-k)*3,0,1);ctx.rotate(-9*k);
    ctx.translate(0,90);gazda({...e,ai:'daze',vx:0});restore();
  }
};
// A crow took the yellow Hummer from the car park. It comes in from the left and does not brake.
function runOver(e){
  const body=fallen.at(-1),x=e.x,from=x-runFrom,speed=runFrom/(wreckTime*hitShare);
  if(body)say(body,'Mi a...? A Hummerem!',1.3);
  audio.fx('nitro');
  shots.push({runOver:true,x:from,age:0,life:wreckTime,
    tick(s,dt){
      s.x=from+speed*s.age;
      if(Math.random()<dt*30)burst(s.x-150,ground-10,'#8a6a3e',2,120);
      if(!s.honked&&s.age>.5){s.honked=true;audio.fx('horn');}
      if(!s.bang&&s.x>=x-120){s.bang=true;shake=14;audio.fx('crash');audio.fx('caw');burst(x,ground-110,'#d99a78',20,260);burst(x,ground-110,'#4a74a8',20,260);}
    },
    draw(s){
      parkedHummer(s.x,ground-6);
      at(s.x,ground-6,1.2);
      shape('M-54 -104H18L38 -75H-54Z','#91c9de',ink,2);
      save();ctx.beginPath();ctx.rect(-58,-172,110,97);ctx.clip();
      at(-26,-44+2*sin(s.age*28),1.38);crowBody();restore();
      restore();line(-55,-74,38,-74,ink,3);restore();
      at(s.x,ground-6,1.2);for(let i=0;i<4;i++)line(-150-i*30,-40-i*14,-190-i*40,-40-i*14,'#ffffff40',3);restore();
    }});
}
// Hat, moustache, blue work coat, gumboots and a scythe. Everything faces right, the caller mirrors.
function gazda(e){
  const ai=e.ai,k=progress(e),ease=smooth,h=ai==='wind'?k:0;
  const walking=ai==='idle'&&Math.abs(e.vx)>10||ai==='swing'&&e.move==='whirl',step=walking?sin(e.walk):0;
  at(0,0);groundShadow(56);restore();
  at(0,0,1.25);
  // The blade sweeps through the stubble: nothing shows below the ground.
  if(ai!=='daze'){ctx.beginPath();ctx.rect(-400,-600,800,601);ctx.clip();}
  for(const i of [-1,1]){
    const s=i*step*10;
    limb([[i*8,-52],[i*10+s,-28],[i*11+s*1.4,-12]],15,'#3d3a36');
    shape('M'+(i*11+s*1.4-8)+' -22H'+(i*11+s*1.4+8)+'L'+(i*11+s*1.4+9)+' -6L'+(i*11+s*1.4+18)+' 0H'+(i*11+s*1.4-9)+'Z','#1f2a22',ink,2);
  }
  // Where the hands hold the shaft, and where it points. 0 is forward, negative turns it up.
  // The sweep is flat, along the ground: the shaft turns from behind him to the front, seen edge-on halfway.
  let pivot=[20,-30],a=-1.75,lean=0,flat=1;
  if(e.move==='sweep'&&ai==='wind'){pivot=[mix(20,14,h),mix(-30,-34,h)];a=mix(-1.75,-2.84,h);lean=-.1*h;}
  else if(e.move==='sweep'&&ai==='swing'){pivot=[18,-34];a=.3;flat=mix(-1,1,ease(k));lean=.16;}
  else if(e.move==='chop'&&ai==='wind'){pivot=[mix(20,4,h),mix(-30,-74,h)];a=mix(-1.75,-2.5,h);lean=-.16*h;}
  else if(e.move==='chop'&&ai==='swing'){pivot=[mix(4,32,ease(k)),mix(-74,-22,ease(k))];a=mix(-2.5,.6,ease(k));lean=.26*ease(k);}
  else if(e.move==='whirl'&&ai==='wind'){pivot=[mix(20,10,h),-26];a=mix(-1.75,-3,h);lean=-.12*h;}
  else if(e.move==='whirl'&&ai==='swing'){pivot=[18,-26];a=time*20;}
  else if(ai==='whet'){pivot=[4,-24];a=-1.57;}
  else if(ai==='daze'){pivot=[30,-60];a=-.6;lean=-.1;}
  at(0,-52);ctx.rotate(lean);
  const grip=[pivot[0]+cos(a)*36*flat,pivot[1]+sin(a)*36],elbow=(s,hd)=>[(s[0]+hd[0])/2,(s[1]+hd[1])/2+10];
  limb([[-14,-46],elbow([-14,-46],grip),grip],12,'#2c4a72');
  shape('M-19 -52Q-28 -22 -23 18Q0 24 25 18Q28 -24 17 -52Q0 -58 -19 -52Z',vertical(-54,74,'#4a74a8','#34567f','#233c5c'),ink,2.6);line(3,-48,4,18,'#1b2e48',2);for(let i=0;i<4;i++)circle(8,-36+i*14,2,'#c8d3de');
  shape('M-9 -56L2 -42L12 -56Z','#b9463c',ink,1.6);
  at(2,-72);
  const jaw=ai==='talk'||ai==='whet'&&k<.5?4*Math.abs(sin(time*15)):ai==='daze'?5:0;
  shape('M-17 -8Q-17 -22 2 -22Q19 -21 19 -5L25 2L19 5Q18 '+(17+jaw)+' 5 '+(18+jaw)+'Q-12 17 -16 5Z','#d99a78',ink,2.4);
  circle(-10,2,4.4,'#d99a78','#9c5f43',1.5);circle(22,1,4.4,'#d87058');
  for(const x of [7,16])circle(x,-5,2.2,e.mad?'#b3262e':ink);
  if(ai==='daze'){line(1,-14,10,-12,'#dcdcd4',3.6);line(13,-12,21,-14,'#dcdcd4',3.6);}
  else{line(1,-14,10,-8,'#dcdcd4',3.6);line(13,-8,21,-14,'#dcdcd4',3.6);}
  if(jaw)shape('M6 11h12v'+jaw+'h-12Z','#4b1010');
  shape('M0 10Q10 1 25 9Q18 14 12 11Q6 15 0 10Z','#e6e6de',ink,1.6);
  shape('M-27 -15Q0 -23 30 -14L27 -19Q16 -22 15 -24Q12 -38 1 -37Q-13 -37 -15 -23Q-19 -19 -25 -19Z','#4c3b28',ink,2.4);line(-15,-23,15,-23,'#8a2d28',4);
  restore();
  if(ai==='swing'&&e.move==='sweep'){ctx.globalAlpha=.3;oval(pivot[0]+10,pivot[1]+44,150,20,0,null,'#e8eef2',10);ctx.globalAlpha=1;}
  if(ai==='swing'&&e.move==='whirl'){ctx.globalAlpha=.25;ctx.beginPath();ctx.arc(...pivot,130,a-2,a);ctx.strokeStyle='#e8eef2';ctx.lineWidth=16;ctx.stroke();ctx.globalAlpha=1;}
  scythe(...pivot,a,flat);
  limb([[14,-46],elbow([14,-46],pivot),pivot],12.5,'#3a6090');circle(...pivot,6.4,'#d99a78',ink,2);circle(...grip,6,'#d99a78',ink,2);
  if(ai==='whet'){const y=-150+20*sin(time*18);circle(18,y,6.4,'#d99a78',ink,2);box(20,y-4,14,8,'#8d8f86');}
  restore();restore();
}
function scythe(x,y,a,flat=1){
  at(x,y,flat,1);ctx.rotate(a);
  line(-34,0,112,0,ink,9);line(-34,0,112,0,'#8a5a30',5);line(30,-1,30,1,ink,12);line(30,0,30,0,'#6b4220',8);
  shape('M106 -4Q134 -8 156 14Q166 34 158 56Q150 32 128 16Q118 10 106 6Z',vertical(-8,64,'#eef3f5','#aab4ba','#6d777e'),ink,2);
  shape('M112 -1Q136 -2 154 18',null,'#ffffffb0',1.6);
  restore();
}

// Formants of the vowels, enough for a robot to rap.
const voices={a:[620,1050],'á':[800,1350],e:[580,1750],'é':[400,2150],i:[300,2250],'í':[300,2300],o:[460,850],'ó':[420,780],'ö':[420,1500],'ő':[390,1500],u:[320,760],'ú':[300,700],'ü':[300,1750],'ű':[300,1780]};
const flow=lyrics.map(text=>{
  const list=[...text.toLowerCase()].filter(c=>voices[c]),beat=new Map();
  list.forEach((v,i)=>beat.set(Math.floor(i*14.4/list.length),v));
  return beat;
});
audio.extend(({noise,note,bell,out,context})=>{
  function speak(v,t,strong,last,pitch=1,vol=1){
    const ac=context(),level=out(0),wave=ac.createOscillator(),long=last?.3:.14,f=(strong?128:112)*(last?.92:1)*pitch;
    wave.type='sawtooth';wave.frequency.setValueAtTime(f*1.08,t);wave.frequency.exponentialRampToValueAtTime(f*(last?.72:.94),t+long);
    level.gain.setValueAtTime(0,t);level.gain.linearRampToValueAtTime((strong?1.25:.95)*vol,t+.012);level.gain.exponentialRampToValueAtTime(.001,t+long);
    for(const hz of voices[v]){const band=ac.createBiquadFilter();band.type='bandpass';band.frequency.value=hz;band.Q.value=6;wave.connect(band).connect(level);}
    wave.start(t);wave.stop(t+long+.02);
    noise(strong?2600:3800,'bandpass',.1*vol,.035,.002,t);
  }
  function caw(t,k){for(const d of [0,.17]){note(640,.11*k,.15,.012,t+d,'sawtooth',390);noise(1500,'bandpass',.36*k,.14,.012,t+d);}}
  return {fx:{
    motor(t){const v=Math.min(1,Math.abs(car?.speed||0)/topSpeed),f=44+70*v;note(f,.1+.05*v,.34,.06,t,'sawtooth',f*1.05);noise(170+300*v,'lowpass',.16,.34,.08,t);},
    skid(t){note(920,.035,.34,.04,t,'sawtooth',760);noise(2300,'bandpass',.18,.36,.05,t);},
    horn(t){for(const f of [233,294,349])note(f,.13,.55,.015,t,'sawtooth',f*.995);},
    splat(t){noise(900,'lowpass',.9,.2,.002,t);noise(3400,'bandpass',.3,.16,.004,t);note(190,.45,.2,.002,t,'sine',48);caw(t+.03,.6);},
    caw(t){caw(t,1);},
    peck(t){noise(1800,'bandpass',.6,.1,.001,t);note(420,.16,.2,.002,t,'triangle',150);},
    nitro(t){noise(900,'bandpass',.7,1.1,.02,t);noise(5200,'highpass',.3,1.6,.05,t);note(90,.35,1.4,.03,t,'sawtooth',420);},
    crash(t){noise(700,'lowpass',.8,.35,.002,t);noise(3000,'bandpass',.3,.25,.002,t);for(const f of [310,470,720])note(f,.09,.4,.002,t,'triangle',f*.8);},
    wrench(t){for(let i=0;i<4;i++)note(1300+i%2*300,.1,.08,.002,t+i*.11,'triangle');bell(392,.07,t+.45);},
    keys(t){for(let i=0;i<6;i++)note(2100+i%3*420,.07,.09,.002,t+i*.07,'triangle');},

    scythe(t){noise(2200,'bandpass',.5,.24,.05,t);note(1400,.04,.2,.02,t,'sine',700);},
    whet(t){for(let i=0;i<4;i++)noise(5200,'bandpass',.35,.14,.01,t+i*.22);},

  },tunes:{gazda:{step:60/94/4,steps:128,play(n,t){
    // A slow swaying beat, a sliding bass, a whining lead, and the rapper over it. During the story only the beat.
    const s=n%16,quiet=car?.intro>0;bar=n>>4;
    const root=[55,55,65.4,58.3,55,55,43.65,51.9][bar];
    if([0,3,10].includes(s)||bar%2&&s===7)note(150,quiet?.3:.75,.3,.002,t,'sine',38);
    if([0,3,6,10].includes(s))note(root*(s===6?1.5:1),quiet?.2:.42,s===10?.75:.4,.008,t,'triangle',root*(s===10?.75:1));
    if(quiet)return;
    if(s===4||s===12){noise(1500,'bandpass',.65,.17,.002,t);noise(1700,'bandpass',.4,.09,.002,t+.022);note(220,.16,.1,.002,t,'triangle',150);}
    if(s%2===0||s===13||s===15)noise(8600,'highpass',s%4===2?.15:.08,s===14?.17:.04,.002,t);
    if(s===0||s===11)for(const k of [4,4.756,5.993])note(root*k,.05,.45,.005,t,'triangle');
    const whine=[0,0,0,0,880,0,0,784,0,0,659.3,0,698.5,0,659.3,0][s];
    if(whine&&bar%2)note(whine*.985,.05,.42,.05,t,'sine',whine);
    const v=flow[bar].get(s);
    if(v)speak(v,t,s%4===0,![...flow[bar].keys()].some(k=>k>s));
    if(s===15&&bar%4===3)noise(5200,'bandpass',.2,.3,.1,t);
  }}}};
});
})();
