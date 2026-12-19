// Boss in the corridor of the school: the overgrown repeater who flips everybody off.
// Finger gun, a lighter refill that hurts him too, and from half health on trousers of a truly golden age.
(()=>{
const u=progress,ease=smooth;
foes.fuckos={name:'FUCKOS GYEREK',boss:true,hp:270,body:[34,140],sight:560,still:true,steady:true,tune:'kazetta',fallTime:1.5,
  // The teacher in the gym is the only one who comes after him.
  waits:e=>enemies.some(o=>o!==e&&o.kind!=='tanar'&&o.x<e.x+200),
  blocks:(e,dir)=>['yoghurt','more','flash'].includes(e.ai)&&shield(e,dir),
  tick(e,dt){
    const dx=hero.x-e.x,dist=Math.abs(dx);
    if(!e.started){e.started=true;e.n=0;faceHero(e);say(e,'Nyami, joghurt!',1.9);setAi(e,'yoghurt',2.1,'slurp');return;}
    if(!e.big&&e.hp<=e.max*.5&&['idle','rest','finger','west'].includes(e.ai)){e.big=true;faceHero(e);setAi(e,'flash',1.9,'flashbulb');return;}
    if(e.ai==='yoghurt'){
      if(e.timer<=0){e.messy=true;say(e,'More!',1.5);setAi(e,'more',1.4,'more');}
    }else if(e.ai==='more'||e.ai==='finger'||e.ai==='west'||e.ai==='cough'||e.ai==='flash'){
      if(e.ai==='flash'&&u(e)>.35&&!e.popped){e.popped=true;flash=.39;shake=6;}
      if(e.ai==='cough'&&Math.random()<dt*16)burst(e.x+e.dir*26,e.y-118,'#8b9299',2,70);
      if(e.timer<=0)setAi(e,'idle',0);
    }else if(e.ai==='idle'){
      faceHero(e);
      const move=e.next??=['gun',e.big?'stomp':'kick','gas','gun',e.big?'stomp':'kick'][e.n++%5],want={gun:430,gas:200,kick:100,stomp:360}[move];
      // Somebody who runs away from the kick gets a bullet.
      e.hunt=(e.hunt||0)+dt;
      if(dist>want&&e.hunt<1.5){roam(e,e.dir*(e.big?205:255),dt);e.walk+=dt*(e.big?9:12);return;}
      e.move=dist>want+60&&move!=='gas'?'gun':move;e.next=null;e.hunt=0;e.hit=false;
      e.left=e.move==='gun'?e.big?5:3:1;e.range={kick:118,gas:265}[e.move]||0;
      setAi(e,'wind',{gun:.62,kick:.46,gas:1.05,stomp:.6}[e.move],{gas:'hiss',gun:'cock'}[e.move]||'warn');
    }else if(e.ai==='wind'){
      if(e.timer>.12)faceHero(e);
      if(e.timer>0)return;
      if(e.move==='gun')shoot(e);
      else if(e.move==='gas')setAi(e,'swing',1.05,'breath');
      else if(e.move==='stomp'){e.from=e.x;e.to=clamp(hero.x,gates[stage-1]+60,gates[stage]-60);setAi(e,'jump',.72,'dash');}
      else setAi(e,'swing',.3,'cut');
    }else if(e.ai==='fire'){
      if(e.timer<=0){if(--e.left>0){faceHero(e);shoot(e);}else taunt(e);}
    }else if(e.ai==='swing'){
      const k=u(e);
      if(e.move==='gas'){
        if(k<.82&&!e.hit&&inReach(e,90+175*Math.min(1,k*3),112)){const hp=hero.hp;e.hit=true;damageHero(e,20);if(hero.hp<hp)hero.burn=2;}
        if(e.ai!=='swing'||e.timer>0)return;
        // It burns him as well, though he never finishes himself off.
        e.hp=Math.max(1,e.hp-e.max*.05);e.blink=.2;burst(e.x+e.dir*18,e.y-116,'#ff9a3a',22,170);setAi(e,'cough',2.1,'cough');
      }else{
        if(dist>56)roam(e,e.dir*210,dt);
        if(!e.hit&&inReach(e,112,92)){e.hit=true;damageHero(e,17);}
        if(e.ai==='swing'&&e.timer<=0)taunt(e);
      }
    }else if(e.ai==='jump'){
      const k=u(e);
      e.x=mix(e.from,e.to,k);e.y=ground-720*k*(1-k);
      if(!e.hit&&k>.6&&dist<66&&hero.y>e.y-20){e.hit=true;damageHero(e,24);}
      if(e.timer<=0){e.y=ground;ram(e,60);shake=11;audio.fx('heavy');wave(e,1);wave(e,-1);taunt(e);}
    }else if(e.ai==='rest'&&e.timer<=0)setAi(e,'idle',0);
  },
  head:e=>[e.dir*6,-150],
  draw:fuckos,drawFall:(e,f)=>topple(e,f,fuckos)
};
// Both hands up, the message is clear. This is the time to hit him.
function taunt(e){if(scene!=='play'||e.ai==='rest')return;faceHero(e);
  // Now and then he shows where he thinks he comes from, with a wink.
  if(e.n%3===2){say(e,'West Side!',1.3);setAi(e,'west',e.big?1.3:1.5,'taunt');return;}
  if(e.n%3===0)say(e,'More!',1);setAi(e,'finger',e.big?1.15:1.35,'taunt');}
// Every second bullet flies low, so it has to be jumped. The others can be rolled through too.
function shoot(e){
  setAi(e,'fire',e.left===1?.45:.34,'pew');
  shots.push({x:e.x+e.dir*64,y:ground-(e.left%2?62:40),vx:e.dir*600,life:1.3,age:0,bullet:true,
    tick(s,dt){s.x+=s.vx*dt;if(Math.abs(hero.x-s.x)<22&&s.y>hero.y-104&&s.y<hero.y){damageHero(s,11);if(!hero.dash)s.life=0;}},
    draw(s){at(s.x,s.y,Math.sign(s.vx),1);glow(0,0,24,'#ffd75a90');for(let i=0;i<3;i++)line(-18-i*13,0,-10-i*13,0,'#fff2c070',4-i);shape('M-9 -5H5Q14 -4 14 0Q14 4 5 5H-9Z','#ffe08a',ink,2);restore();}});
}

// --- Drawing ---
const skin='#a8704a',skinDark='#7d4e32',denim='#34507f',denimDark='#263c62';
const shirt='M-20 -60Q-33 -56 -38 -37L-28 -31Q-37 -12 -31 3Q0 14 33 3Q41 -12 29 -31L38 -37Q34 -56 19 -60Q0 -55 -20 -60Z';
// One trouser leg. With wide it swells up like a tent.
function leg(side,hip,knee,foot,wide,c){
  const a=15+24*wide,b=13+30*wide;
  limb([hip,knee,foot],a,c,b);
  shape('M'+(foot[0]-b*.62)+' '+(foot[1]-3)+'L'+(foot[0]+b*.62)+' '+(foot[1]-3)+'L'+(foot[0]+b*.68)+' '+(foot[1]+6)+'H'+(foot[0]-b*.68)+'Z',c,ink,2);
  if(wide>.3)for(let i=0;i<3;i++)shape('M'+(knee[0]-a*.4)+' '+(knee[1]+i*9-4)+'q'+a*.4+' 6 '+a*.8+' 0',null,'#1b2c4a',1.8);
  shoe(foot[0]+3,foot[1]+10,'#f2f0ea');
}
function middleFinger(x,y,s=1,turn=0){
  at(x,y,s);ctx.rotate(turn);
  line(0,-4,0,-22,ink,9);line(0,-4,0,-21,skin,5.4);
  shape('M-9 -7Q-9 -11 -4 -10H5Q10 -11 10 -6V5Q4 11 -7 8Z',skin,ink,2);line(-4,-9,-4,-2,skinDark,1.4);line(4,-9,4,-2,skinDark,1.4);line(-8,1,3,1,skinDark,1.4);restore();
}
// Four fingers up, the middle two crossed: a W.
function westSide(x,y,s=1,turn=0){
  at(x,y,s);ctx.rotate(turn);
  const fingers=[[-7,-5,-17,-25],[7,-5,17,-25],[3,-6,-5,-28],[-3,-6,5,-28]];
  for(const [a,b,c,d] of fingers){line(a,b,c,d,ink,8);line(a,b,c,d,skin,4.8);}
  shape('M-10 -7Q0 -12 10 -7L9 6Q0 11 -9 6Z',skin,ink,2);line(-7,3,5,-1,ink,7);line(-7,3,5,-1,skin,4);restore();
}
function fuckos(e){
  const ai=e.ai,k=u(e),run=ai==='idle'&&Math.abs(e.vx)>20,gas=e.move==='gas'&&(ai==='wind'||ai==='swing');
  const grow=e.big?ai==='flash'?ease(clamp((k-.35)/.5,0,1)):1:0,wide=grow*(1+.04*sin(time*9)),flip=ai==='finger'||ai==='more',west=ai==='west';
  at(0,ground-e.y);groundShadow(54+26*wide);restore();
  if(!e.active){loiter(e);return;}
  const bob=run?3*Math.abs(sin(e.walk)):1.2*sin(time*3),air=ai==='jump';
  save();ctx.scale(1.06,1.06);
  for(const i of [-1,1]){
    const a=e.walk+(i>0?pi:0),x=run?sin(a)*(20+8*wide):i*(13+17*wide),lift=run?Math.max(0,cos(a))*14:0;
    const kick=ai==='swing'&&e.move==='kick'&&i>0?sin(Math.min(1,k*1.2)*pi):0;
    leg(i,[i*(5+4*wide),-56],kick?[26,-58-8*kick]:[x*.75+5,-32-lift*.5-(air?10:0)],kick?[26+42*kick,-12-46*kick]:[x,-11-lift-(air?10:0)],wide,i<0?denimDark:denim);
  }
  if(wide>.3)at(0,0,e.dir,1),label('05',-e.dir*16,-34,15+4*wide,'#f0c75e',0,'"Arial Black",Arial'),restore();
  at(0,-56-bob);
  ctx.rotate(ai==='cough'?.42+.08*sin(time*21):gas?ai==='swing'?.12:-.16*k:ai==='swing'?-.22:run?.14:flip?-.07:west?-.1+.03*sin(time*6):0);
  box(-25-3*wide,-2,52+6*wide,8,'#15181e');box(-3,-5,9,9,'#f0c75e');
  const far=west?[-34,-34,-18,-14]:flip?[-34,-58,-40,-84]:gas?[8,-30,28,-58]:ai==='cough'?[-8,-18,10,-8]:run?[-24,-28,-14,-10+9*sin(e.walk)]:ai==='flash'?[-38,-52,-30,-78]:[-25,-28,-16,-8];
  limb([[-14,-52],far.slice(0,2),far.slice(2)],13,skinDark);
  // The shirt, with a bandana knotted over the letters.
  shape(shirt,vertical(-60,68,'#22252c','#15171c'),ink,2.6);
  at(0,-25,e.dir,1);label('2PAC',2,4,19,'#f5f2e8',0,'"Arial Black",Arial');shape('M-14 -13Q0 -20 14 -13L14 -8Q0 -14 -14 -8Z','#b3262e');shape('M13 -13l7 -3l-2 5l4 3l-8 -1Z','#b3262e');restore();
  shape('M-13 -58Q2 -32 16 -58',null,ink,6);shape('M-13 -58Q2 -32 16 -58',null,'#f0c75e',3.8);
  shape('M-12 -72V-58Q1 -51 14 -58V-72Z',skinDark,ink,2);
  face(e,2,-82,{open:ai==='more'||ai==='cough'||ai==='swing'||gas&&ai==='swing',drink:ai==='yoghurt'?k:-1,puffed:gas&&ai==='wind'?k:0,wink:west&&k>.28&&k<.8});
  if(e.big&&ai!=='flash')crown(-116);
  if(flip)middleFinger(far[2],far[3],1.15,-.12+.1*sin(time*13));else circle(far[2],far[3],6.2,skinDark,ink,2);
  let near=[25,-30,32,-12];
  if(ai==='yoghurt'){const lift=sin(Math.min(1,k*1.5)*pi*.5);near=[30,-40+6*lift,mix(30,20,lift),mix(-32,-72,lift)];}
  else if(west){const lift=ease(clamp(k*6,0,1));near=[mix(28,44,lift),mix(-32,-34,lift),mix(32,66,lift),mix(-12,-56,lift)];}
  else if(flip)near=[35,-58,44,-88];
  else if(e.move==='gun'&&(ai==='wind'||ai==='fire'))near=ai==='fire'?[32,-54,56-9*Math.max(0,1-k*3),-53-8*Math.max(0,1-k*3)]:[mix(26,32,k),-50,mix(16,56,k),mix(-18,-53,k)];
  else if(gas)near=ai==='wind'?[34,-60,26,-76]:[36,-52,40,-70];
  else if(ai==='cough')near=[24,-44,18,-66];
  else if(run)near=[24,-30,34,-24-9*sin(e.walk)];
  else if(ai==='flash')near=[38,-52,30,-78];
  else if(air)near=[36,-66,52,-84];
  limb([[14,-52],near.slice(0,2),near.slice(2)],13.5,skin);
  const [x,y]=near.slice(2);
  if(ai==='yoghurt'){
    const tip=-1.5*clamp(k*1.7-.2,0,1);at(x+4,y-2);ctx.rotate(tip);
    shape('M-10 -15H10L7 12H-7Z','#f4a7bd',ink,2);box(-12,-18,24,4,'#e9e6df');at(0,0,e.dir,1);label('JOGI',0,-1,8.5,'#8d2440',0,'"Arial Black",Arial');restore();restore();circle(x,y+2,6,skin,ink,2);
  }else if(west)westSide(x,y,1.45,.14+.12*sin(time*8));
  else if(flip)middleFinger(x,y,1.3,.1+.1*sin(time*13+1));
  else if(e.move==='gun'&&(ai==='wind'||ai==='fire')){
    // Two fingers held sideways, thumb for a hammer.
    at(x,y);ctx.rotate(ai==='fire'?-.5*Math.max(0,1-k*3):0);
    line(2,-2,22,-2,ink,10);line(2,-2,21,-2,skin,6);line(0,-4,2,-15,ink,8);line(0,-4,2,-14,skin,4.6);circle(0,1,7,skin,ink,2);
    if(ai==='fire'&&k<.35){glow(32,-2,34,'#ffd75acc');shape('M24 -2L34 -11L33 -5L46 -2L33 1L34 8Z','#fff2b0');}restore();
  }else circle(x,y,6.2,skin,ink,2);
  if(gas){
    // The refill can in one hand, a lighter in the other.
    at(far[2],far[3]);ctx.rotate(-.5);box(-6,-26,12,30,ink);box(-4.5,-24,9,27,'#3f86c4');box(-4.5,-13,9,8,'#f3d23f');box(-2.5,-31,5,6,'#c8ced2');restore();circle(far[2],far[3],6,skinDark,ink,2);
    at(x,y);box(-4,-15,8,13,'#e2602f');if(ai==='swing'||k>.75)flame(0,-15,.36+.08*sin(time*30));restore();
    if(ai==='wind')for(let i=0;i<6;i++){const f=(time*2+i/6)%1;ctx.globalAlpha=1-f;circle(mix(far[2]+2,16,f),mix(far[3]-28,-76,f)+3*sin(i*3),2+3*f,'#b9e4ff');}
    ctx.globalAlpha=1;
    if(ai==='swing'){at(22,-76);ctx.rotate(.14);fire(k);restore();}
  }
  restore();
  if(ai==='cough')for(let i=0;i<7;i++){const f=(time*.8+i/7)%1;ctx.globalAlpha=(1-f)*.65;circle(34+f*34,-122-f*46+6*sin(i*2+time*3),5+f*15,'#59616a');}
  ctx.globalAlpha=1;
  if(ai==='flash')pose(k,e.dir);
  restore();
}
// He leans on the wall with his cup and waits for his turn.
function loiter(e){
  const b=sin(time*2);
  limb([[-5,-56],[-9,-32],[-12,-11]],15,denimDark,13);shoe(-10,0,'#f2f0ea');
  limb([[5,-56],[21,-36],[4,-18]],15,denim,13);shoe(8,-8,'#f2f0ea',.5);
  at(0,-56+b);ctx.rotate(-.1);limb([[-14,-52],[-24,-28],[-14,-8]],13,skinDark);
  shape(shirt,'#1b1d23',ink,2.6);at(0,-25,e.dir,1);label('2PAC',2,4,19,'#f5f2e8',0,'"Arial Black",Arial');restore();
  shape('M-12 -72V-58Q1 -51 14 -58V-72Z',skinDark,ink,2);face(e,2,-82,{drink:-1});
  limb([[14,-52],[28,-36],[30,-56]],13.5,skin);shape('M22 -74H42L39 -50H25Z','#f4a7bd',ink,2);box(20,-77,24,4,'#e9e6df');circle(31,-56,6,skin,ink,2);restore();
}
// A round, sleepy face with a double chin, thin moustache and a flat cap. He should have left school ten years ago.
function face(e,x,y,{open,drink=-1,puffed=0,wink=false}){
  at(x,y);ctx.rotate(drink>=0?-.35*clamp(drink*2,0,1):0);
  shape('M-18 8Q-15 24 3 25Q20 24 21 9Z',skinDark,ink,2.2);
  shape('M-19 -5Q-19 -22 2 -22Q21 -21 21 -5L24 2L21 5Q25 12 18 17Q10 21 0 20Q-18 19 -20 7Z',skin,ink,2.3);
  if(puffed)circle(17,9,5+4*puffed,skin,ink,1.6);
  shape('M-22 -7Q-24 -27 2 -28Q22 -28 25 -13Q31 -11 33 -7Q22 -5 14 -9Q-4 -13 -22 -7Z','#b3262e',ink,2.2);shape('M-20 -11Q0 -18 24 -12',null,'#8d1d25',2);circle(2,-28,2.2,'#8d1d25',ink,1);
  circle(-12,3,4.2,skin,skinDark,1.6);circle(-12,8.5,2.2,'#f0c75e');
  // Heavy lids, one of them lower than the other.
  for(const [a,lid] of [[6,0],[16,1.2]]){if(wink&&a===16){shape('M11.5 -3Q16 2.5 20.5 -3',null,ink,2.4);line(20,-3,23,-5,ink,1.8);line(12,-6.5,20,-5,skinDark,2);jewel(31,-12,5,'#fff6c8');continue;}circle(a,-2,3.6,'#fff',ink,.8);circle(a+1,-1,1.7,ink);shape('M'+(a-4)+' '+(-1.6+lid)+'Q'+(a-4)+' -6.4 '+a+' -6.4Q'+(a+4)+' -6.4 '+(a+4)+' '+(-1.6+lid)+'Z',skinDark,ink,.8);}
  shape('M11 0Q16 3 14.5 5.5Q11 7 8.5 5',null,skinDark,2.2);
  if(open)shape('M5 10Q12 7.5 19 10Q19 17 12 17Q5 17 5 10Z','#4b1010',ink,1.4);else shape('M6 12.5Q12 10.5 18 12.5Q12 16.5 6 12.5Z','#7a4034',ink,1);
  line(5,9.2,11,7.8,'#1d1410',1.6);line(13,7.8,19,9.2,'#1d1410',1.6);shape('M9 18.5H15L12 21.5Z','#1d1410');
  // A yoghurt moustache for the rest of the fight.
  if(e.messy)shape('M2 8Q6 4 11 7Q16 4 21 8Q19 11 14.5 9.5Q10 8 5 10Z','#fdfbf4','#d8cfc0',1);
  restore();
}
function fire(k){
  const on=Math.min(1,k*3)*clamp((1-k)*5,0,1),far=265*Math.min(1,k*3);
  save();ctx.globalCompositeOperation='screen';glow(far*.5,0,far*.7,'#3f8aff70');
  for(let i=0;i<28;i++){const f=(time*2.6+i/28)%1,r=5+23*sin(Math.min(1,f*1.15)*pi*.8);ctx.globalAlpha=on*(1-f*.75);circle(f*far,(randomAt(i)-.5)*2*(8+46*f)+6*sin(time*22+i),r,f<.25?'#6fb4ff':['#ff5a1a','#ff8f2a','#ffc84a','#fff2b0'][i%4]);}
  restore();
}
function crown(y){at(4,y);ctx.rotate(.22);shape('M-19 8L-24 -12L-11 -2L0 -20L11 -2L24 -12L19 8Z','#f0c75e',ink,2.4);for(const i of [-1,0,1])circle(i*10,3,2.4,'#b3262e');restore();}
// Flashbulbs, a crooked crown, and the trousers fill with air.
function pose(k,dir){
  for(let i=0;i<5;i++){const f=(k*3+i*.37)%1;if(f<.3){const a=1-f/.3,x=-120+i*62,y=-60-randomAt(i+3)*110;ctx.globalAlpha=a;glow(x,y,70,'#ffffff');jewel(x,y,9,'#ffffff');}}
  ctx.globalAlpha=1;
  const drop=ease(clamp(k*2.2,0,1));
  crown(mix(-236,-176,drop));
  at(0,-214,dir,1);inked('BIGGIE FLASH',0,0,24+10*Math.exp(-k*9),['#fff','#ffe9a0','#f0c75e'],'#1a0a04');restore();
}

audio.extend(({noise,note,bell})=>({fx:{
  slurp(t){for(let i=0;i<9;i++){noise(900+i*90,'bandpass',.22,.13,.03,t+i*.17);note(230+i*22,.06,.12,.02,t+i*.17,'sine',330+i*22);}},
  more(t){note(170,.3,.16,.02,t,'sawtooth',190);note(205,.32,.42,.02,t+.17,'sawtooth',120);noise(700,'bandpass',.4,.5,.02,t);},
  hiss(t){noise(6200,'highpass',.3,.95,.05,t);noise(3400,'bandpass',.14,.9,.05,t);},
  cock(t){noise(2600,'bandpass',.4,.05,.001,t+.1);noise(1900,'bandpass',.45,.06,.001,t+.26);},
  pew(t){note(1500,.2,.17,.002,t,'triangle',240);noise(2400,'bandpass',.35,.09,.001,t);},
  cough(t){for(const d of [0,.3,.55,1.05,1.3]){noise(620,'bandpass',.75,.17,.004,t+d);note(190,.18,.15,.004,t+d,'sawtooth',105);}},
  taunt(t){note(392,.09,.12,.004,t,'square');note(311,.09,.26,.004,t+.13,'square',290);},
  flashbulb(t){noise(5200,'highpass',.5,.16,.001,t+.66);for(let i=0;i<7;i++)note(90+i*34,.1,.2,.02,t+.7+i*.12,'triangle',130+i*40);bell(784,.08,t+.66);}
},tunes:{kazetta:{step:60/91/4,steps:64,play(n,t){
  // Piano stabs over a lazy beat, as if from a worn cassette.
  const s=n%16,bar=n>>4,p=1+.006*Math.sin(n*.4),root=[49,49,58.27,55][bar];
  if([0,7,10].includes(s))note(140,.7,.26,.002,t,'sine',40);
  if(s===4||s===12){noise(1800,'bandpass',.6,.17,.002,t);note(205,.2,.11,.002,t,'triangle',140);}
  if(s%2===0)noise(8000,'highpass',s%4?.12:.07,.045,.002,t+(s%4?.018:0));
  if([0,3,8,11].includes(s))note(root*(s===11?1.335:1)*p,.36,.3,.01,t,'triangle');
  if([0,6,14].includes(s))for(const k of [8,9.514,11.986])note(root*k*p,.055,.36,.004,t,'triangle',root*k*p*.995);
  if(bar===3&&s===8)for(let i=0;i<4;i++)note(i%2?900:420,.07,.07,.008,t+i*.08,'sawtooth',i%2?400:950);
}}}}));
})();
