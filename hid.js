// Stage 4: the bridge of the dead. It has no great lord, only Mókusbarát at its far end.
(()=>{
const land=3;
const u=progress,ease=smooth,face=faceHero,shadow=groundShadow;
// His bicycle stays where he got off.
let leftBike=null;
lands[land]={
  grace:2180,
  enter(left){
    leftBike=null;
    return ['beaver','bike','crow','jeep','dardas','mokus'].map((kind,i)=>
      enemy(left+[408,1100,1500,1900,2060,2690][i]+(i&&i<4?rand(-40,40):0),kind));
  },
  back(){
    if(!leftBike)return;
    at(leftBike.x,ground,leftBike.dir,1);ctx.rotate(-.16);bicycle(.4,false);restore();
  },
  front(){for(const e of enemies)if(e.kind==='mokus')ilaBuff(e);}
};

// Mókusbarát. Rides people down, heals himself with ILA, then turns his back wheel into a chainsaw.
function cast(e){e.cast=time;e.ila=6;e.pulse=.5;say(e,'ILA!',1.2);setAi(e,'cast',1.15,'ila');}
foes.mokus={name:'MÓKUSBARÁT',boss:true,hp:330,body:[42,146],sight:520,waits:true,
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


audio.extend(({noise,note,bell})=>({fx:{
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
  }
}}));
})();
