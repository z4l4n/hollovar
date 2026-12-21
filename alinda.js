// The first boss: Alinda, who lives in a dustbin at the foot of the wall. She wears it and rolls over people in it.
// From half health on she stays on her feet and blows burning cherry brandy at them from afar.
(()=>{
const u=progress;
foes.alinda={name:'ALINDA',boss:true,hp:290,body:[36,150],sight:560,waits:true,still:true,steady:true,tune:'bin',fallTime:1.5,
  hidden:e=>!e.active,
  blocks:(e,dir)=>['peek','drink'].includes(e.ai)&&shield(e,dir),
  tick(e,dt){
    const dx=hero.x-e.x,dist=Math.abs(dx);
    if(!e.started){e.started=true;faceHero(e);say(e,'Mit bámulsz? Ez az ÉN kukám!',1.9);setAi(e,'peek',1.6,'lid');return;}
    if(!e.fire&&e.hp<=e.max/2&&(e.ai==='idle'||e.ai==='rest')){faceHero(e);setAi(e,'drink',2.7,'glug');return;}
    if(e.ai==='peek'||e.ai==='rest'){if(e.timer<=0)setAi(e,'idle',0);}
    else if(e.ai==='drink'){
      if(!e.lit&&u(e)>.66){e.lit=true;audio.fx('ignite');say(e,'Meggyes... nem. CSERESZNYE!',1.7);burst(e.x+e.dir*70,e.y-128,'#ff9a3a',40,240);shake=6;}
      if(e.timer<=0){e.fire=true;e.n=2;setAi(e,'idle',0);}
    }else if(e.ai==='idle'){
      faceHero(e);
      e.n??=0;
      if(dist>300||dist<160||e.walk>e.tired){e.tired=e.walk+6;next(e,dist);}
      else{surge(e,e.dir*215,dt);e.walk+=dt*13;}
    }else if(e.ai==='wind'){
      if(e.move==='swipe'&&e.timer>.15)faceHero(e);
      if(e.timer>0)return;
      e.hit=false;
      if(e.move==='roll'){e.back=false;setAi(e,'roll',1.9,'bin');}
      else if(e.move==='blow'){e.left=4;blow(e);}
      else setAi(e,'swing',e.move==='breath'?1.15:.28,e.move==='breath'?'breath':'cut');
    }else if(e.ai==='roll'){
      const v=e.back?540:490,x=e.x;
      surge(e,e.dir*v,dt);e.walk+=v*dt/31;
      e.beat=(e.beat||0)+dt;if(e.beat>.3){e.beat=0;audio.fx('bin');}
      // Like a steamroller: low enough to jump, and whoever stays is ironed flat.
      if(!e.hit&&Math.abs(hero.x-e.x)<56&&ground-hero.y<70&&hurt(e,21)){hero.flat=1.1;hero.stun=.5;hero.vx=0;}
      const past=(hero.x-e.x)*e.dir<-230,wall=Math.abs(e.x-x)<v*dt*.5;
      if(past||wall||e.timer<=0){
        if(wall){shake=7;audio.fx('heavy');}
        // She turns on the spot and comes back once more.
        if(!e.back){e.back=true;e.hit=false;faceHero(e);setAi(e,'roll',1.6,'scrape');}
        else setAi(e,'rest',1.15,'lid');
      }
    }else if(e.ai==='swing'){
      if(e.move==='blow'){
        if(e.timer<=0){if(--e.left)blow(e);else setAi(e,'rest',1);}
      }else if(e.move==='breath'){
        const k=u(e);
        if(k<.8&&!e.hit&&inReach(e,90+160*Math.min(1,k*3),112))hurt(e,18);
        if(e.ai==='swing'&&e.timer<=0)setAi(e,'rest',.95);
      }else{
        if(dist>64)surge(e,e.dir*330,dt);
        if(!e.hit&&inReach(e,122,118))hurt(e,15);
        if(e.ai==='swing'&&e.timer<=0){
          if((e.second=(e.second||0)+1)<3){faceHero(e);e.range=130;setAi(e,'wind',e.second===2?.42:.24);}
          else setAi(e,'rest',.8);
        }
      }
    }
  },
  head:e=>[e.dir*8,-181],
  draw:alinda,drawFall:(e,f)=>topple(e,f,alinda)
};
function next(e,dist){
  const move=dist>=150?(e.fire?'blow':'roll'):e.fire&&e.n%2===0?'breath':'swipe';
  e.n++;e.move=move;e.second=0;e.range={roll:460,breath:250,blow:0}[move]??130;
  setAi(e,'wind',{roll:.68,breath:.8,blow:.75}[move]||.42,{roll:'scrape',breath:'flame',blow:'flame'}[move]||'warn');
}
// A ball of burning brandy that sinks from her mouth to the ground. Low enough to jump, and a dodge goes through it.
function blow(e){
  faceHero(e);setAi(e,'swing',.46,'fireball');
  shots.push({x:e.x+e.dir*70,y:ground-118,vx:e.dir*460,life:1.8,age:0,fire:true,
    tick(s,dt){
      s.x+=s.vx*dt;s.y=ground-40-78*Math.exp(-s.age*6);
      if(Math.random()<dt*40)burst(s.x,s.y,Math.random()<.5?'#ff8a2e':'#ffd566',1,80);
      if(!s.hit&&Math.abs(hero.x-s.x)<32&&hero.y>s.y-30&&hero.y-112<s.y&&hurt(s,17))s.life=0;
    },
    draw:fireball});
}
// Her blows and her fire set the hero alight in the second phase. A roll on the ground puts it out.
function hurt(e,amount){
  const hp=hero.hp;
  e.hit=true;damageHero(e,amount);
  if(hero.hp===hp)return false;
  if(e.fire)hero.burn=3;
  return true;
}

// --- Drawing ---
const skinTone='#c99a78',dirt='#6b4a33',tin=['#9aa5aa','#6d787e','#434c52'];
function grime(...spots){for(const [x,y,r] of spots)circle(x,y,r,'#5a3d2a90');}
// The bin around its middle, 80 tall and 64 wide.
function bin(dent=0){
  shape('M-33 -40H33L29 40Q0 46 -29 40Z',vertical(-40,82,...tin),ink,3);
  for(let i=0;i<6;i++)line(-24+i*10,-32,-21+i*8.6,36,i%2?'#ffffff2c':'#1c232838',3);
  for(const y of [-38,0,38]){line(-33+Math.abs(y)*.02,y,33,y,ink,6);line(-32,y,32,y,'#aeb9bd',3);}
  shape('M-18 12q8 -6 14 2q4 9 -5 11q-10 1 -9 -13Z','#8a4f2c80');if(dent)shape('M8 -26q10 4 9 16',null,'#2c3438',3);
  for(const x of [-35,35])shape('M'+x+' -22q'+Math.sign(x)*9+' 7 0 16',null,'#30383c',4);
}
function lid(x,y,turn){
  at(x,y);ctx.rotate(turn);shape('M-36 2Q-30 -13 0 -14Q30 -13 36 2Z',vertical(-14,16,...tin),ink,2.6);line(-37,2,37,2,ink,5);line(-36,2,36,2,'#aeb9bd',2.4);
  shape('M-8 -14q8 -9 16 0',null,ink,5);shape('M-8 -14q8 -9 16 0',null,'#8b969b',2.4);restore();
}
function fishbone(x,y,turn,s=1){
  at(x,y,s);ctx.rotate(turn);
  line(-20,0,16,0,ink,5.4);for(let i=0;i<5;i++)line(-12+i*6,-8+i,-8+i*6,8-i,ink,4.4);
  line(-20,0,16,0,'#f3efdf',2.6);for(let i=0;i<5;i++)line(-12+i*6,-8+i,-8+i*6,8-i,'#f3efdf',2);
  shape('M14 -8Q30 -6 31 1Q28 9 14 7Z','#f3efdf',ink,1.8);circle(22,-1,2.6,ink);shape('M-18 0L-30 -9L-26 0L-30 9Z','#f3efdf',ink,1.8);restore();
}
// Long yellow hair, matted, with a fish skeleton for a hairpin.
function alindaHead(x,y,{shout,drunk,tilt=0,fire}={}){
  at(x,y);ctx.rotate(tilt);
  const w=4*sin(time*3.2);
  shape('M-12 -18Q-34 -10 '+(-30+w)+' 26L'+(-24+w)+' 20L'+(-22+w)+' 38L'+(-15+w)+' 26L'+(-11+w)+' 40L-5 20L2 -14Z',vertical(-18,58,'#e9c65a','#c99b34','#8d6a22'),ink,2.4);
  shape('M-14 -5Q-14 -20 2 -20Q18 -19 18 -3L22 5L17 7Q16 18 5 18Q-11 17 -14 6Z',skinTone,ink,2.3);
  grime([-6,10,4],[12,11,3],[2,-9,2.6]);
  shape('M-17 8Q-25 -25 2 -27Q22 -26 21 -9Q15 -16 10 -18L8 -10L1 -18L-3 -8L-8 -16Q-10 -2 -11 8Z','#e2bb4c',ink,2.2);
  shape('M-12 -18Q-4 -23 6 -21',null,'#fbe9a0',2.4);line(-14,0,-15,9,'#9b7526',2);
  fishbone(-2,-25,-.32+.05*sin(time*4),.82);
  for(const a of [6,14]){circle(a,-3,3.7,'#fff',ink,1);circle(a+(drunk?sin(time*4+a):1),-3,1.7,ink);line(a-3,3,a+3,3.4,'#7a5040',1.4);}
  line(0,-9,9,-7,'#a87c28',2.6);line(12,-7,19,-10,'#a87c28',2.6);circle(19,4,3,drunk||fire?'#e0614a':'#d18363');
  if(shout){shape('M4 9Q12 6 18 9Q19 18 12 18Q4 18 4 9Z','#4b1010',ink,1.5);box(8,8.5,3.4,3.4,ivory);box(14,8.5,2.6,3,ivory);}
  else shape('M6 11q5 3 10 -1',null,'#6b3326',2);
  if(fire&&!shout){const f=.6+.2*sin(time*20);flame(22,11,f*.55);}
  restore();
}
// Trousers that end in rags, above bare and filthy feet.
function ragLegs(e,hip,run){
  for(const i of [-1,1]){
    const a=e.walk+(i>0?pi:0),x=run?sin(a)*run:i*13,lift=run?Math.max(0,cos(a))*run*.6:0,y=-lift;
    limb([[i*8,hip],[x*.7+4,y-20]],15,i<0?'#3c4a5c':'#4d5f75');
    limb([[x*.7+4,y-18],[x,y-7]],8,skinTone);
    shape('M'+(x*.7-6)+' '+(y-28)+'H'+(x*.7+14)+'L'+(x*.7+13)+' '+(y-13)+'l-4 -5l-3 8l-4 -7l-4 6l-3 -8Z',i<0?'#3c4a5c':'#4d5f75',ink,2);
    shape('M'+(x-7)+' '+(y-9)+'Q'+(x+4)+' '+(y-13)+' '+(x+15)+' '+(y-4)+'Q'+(x+17)+' '+y+' '+(x+12)+' '+y+'H'+(x-7)+'Z',skinTone,ink,2);grime([x+2,y-4,3],[x+9,y-3,2]);
  }
}
function alinda(e){
  const ai=e.ai,k=u(e);
  groundShadow(62);
  if(!e.active){
    // Two eyes and a lock of hair under the lid.
    const look=.5+.5*sin(time*.9+1),up=look>.55?(look-.55)*26:0;
    at(0,-41);bin(1);restore();
    if(up>1){box(-24,-90-up,48,up+8,'#0a0d0f');for(const x of [-7,7]){circle(x,-84-up*.4,3.6,'#ffe9a8');circle(x-1.4,-84-up*.4,1.6,ink);}shape('M14 -84q10 8 6 26l-5 -8Z','#e2bb4c',ink,1.6);}
    lid(0,-82-up,up*.012);return;
  }
  if(ai==='roll'||ai==='wind'&&e.move==='roll'&&k>.45){
    const tip=ai==='roll'?1:smooth(clamp((k-.45)/.4,0,1)),turn=ai==='roll'?e.walk:0;
    at(0,mix(-41,-34,tip)-(ai==='wind'?3*Math.abs(sin(time*50))*tip:0));
    // Seen from the end, the lying bin is a wheel with a woman in it.
    if(tip<1){ctx.rotate(tip*1.2);bin(1);restore();return;}
    for(let i=0;i<3&&ai==='roll';i++)line(-48-i*16,-22+i*20,-78-i*22,-22+i*20,'#e8eef066',4);
    ctx.rotate(turn);
    circle(0,0,37,tin[1],ink,3.4);circle(0,0,32,'#15191c','#aeb9bd',3);
    for(let i=0;i<8;i++){const a=i*pi/4;line(cos(a)*33,sin(a)*33,cos(a)*37,sin(a)*37,ink,3);}
    shape('M-24 6Q-18 26 6 25Q24 20 24 4L8 8Z','#4d5f75',ink,2);
    at(2,-7,.72);alindaHead(0,0,{shout:true});restore();
    for(const i of [-1,1])shape('M'+(8+i*8)+' 18q8 2 11 9q-8 5 -14 -2Z',skinTone,ink,1.8);
    restore();return;
  }
  const run=Math.abs(e.vx)>20&&ai!=='swing',swipe=e.move==='swipe'&&(ai==='wind'||ai==='swing'),breath=['breath','blow'].includes(e.move)&&(ai==='wind'||ai==='swing');
  const peek=ai==='peek'?smooth(clamp(k*2.4,0,1)):1,duck=ai==='wind'&&e.move==='roll'?k/.45:0,bob=run?3*Math.abs(sin(e.walk)):0;
  if(peek>=1)ragLegs(e,-50,run?17:0);
  const rise=mix(0,37,peek)+bob,sit=mix(62,0,peek)+46*duck;
  at(0,-41-rise);
  ctx.rotate(ai==='swing'?.16:breath?-.16*k:ai==='rest'?.1*sin(time*6):run?.05*sin(e.walk):0);
  const lean=ai==='swing'?.2:ai==='wind'?-.14*k:0;
  at(0,-34+sit);ctx.rotate(lean);
  const drink=ai==='drink'?k:-1,gulp=drink>=0&&drink<.5?Math.min(1,drink*5):0,spark=drink>.5&&drink<.72;
  const s=ai==='swing'&&swipe?sin(Math.min(1,k*1.3)*pi*.72):0;
  limb([[-13,-26],[-27,-12],[-25,4]],9.5,skinTone);
  shape('M-17 -34Q-23 -12 -20 12H20Q24 -14 14 -34Q0 -40 -17 -34Z',vertical(-36,48,'#8b6f7e','#5c4856'),ink,2.5);
  shape('M-12 -6l10 -4l3 11l-11 3Z','#b08d4a',ink,1.5);line(-6,-34,2,10,'#463640',2);shape('M16 -30l5 8l-6 2Z',skinTone);
  shape('M-6 -44V-31Q0 -27 7 -31V-44Z',skinTone,ink,2);
  alindaHead(3,-54,{shout:ai==='swing'||ai==='peek'||breath||spark||drink>=.72,drunk:e.fire||gulp>0,tilt:-.75*gulp,fire:e.fire});
  // In her hand: the fish she had for dinner, or the bottle.
  const hand=drink>=0?mixPoint([30,-8],[20,-62],gulp):swipe?(ai==='swing'?[24+42*s,-34+10*s]:[-4-14*k,-50-12*k]):[31,-14];
  limb([[12,-27],[(hand[0]+12)/2+7,(hand[1]-27)/2+9],hand],10,skinTone);
  if(drink>=0||e.fire&&!swipe){
    at(...hand);ctx.rotate(-2.1*gulp+.25);
    shape('M-5 -20H4V-10Q9 -7 9 -1V17H-10V-1Q-10 -7 -5 -10Z','#a3162fd8',ink,2);box(-4,-25,7,6,'#b98a55');box(-9,-1,17,11,'#f2e6c8');
    circle(-3,5,2.6,'#c2152f');circle(3,6,2.6,'#c2152f');line(-3,3,1,0,'#3f7a35',1.4);line(3,4,1,0,'#3f7a35',1.4);restore();
  }else{at(...hand);fishbone(16,-4,ai==='swing'?.2:-.7,1.25);restore();}
  circle(...hand,6,skinTone,ink,1.8);grime([hand[0],hand[1],2]);
  if(spark){at(34,-46);box(-3,0,7,12,'#c23b30');flame(0,-2,.5+.2*sin(time*30));circle(0,9,5.4,skinTone,ink,1.8);restore();}
  if(drink>.66&&drink<.95){at(24,-44);ctx.rotate(-.25);fireCone(150,(drink-.66)/.29);restore();}
  if(breath&&ai==='swing'){at(24,-42);ctx.rotate(.3);fireCone(e.move==='blow'?120:225,k);restore();}
  if(breath&&ai==='wind')glow(24,-44,22+34*k,'#ff9a3ac0');
  restore();
  // The bin hides the rest of her.
  bin(1);
  for(const x of [-30,28]){circle(x,-38,5.6,skinTone,ink,1.8);}
  if(ai==='peek'&&peek<1)lid(0,-60-70*peek,.6*peek);
  if(e.fire)for(let i=0;i<3;i++){const f=(time*1.3+i/3)%1;ctx.globalAlpha=1-f;circle(-20+i*18+6*sin(time*5+i),-100-f*60,2.4,'#ffb45a');}
  restore();
}
const mixPoint=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k)];
function fireball(s){
  const on=clamp(s.life*4,0,1);
  at(s.x,s.y,Math.sign(s.vx),1);ctx.globalAlpha=on;
  glow(0,0,92,'#ff6a1a90');
  for(let i=7;i>0;i--){ctx.globalAlpha=on*(1-i/9);circle(-i*13,4*sin(time*24+i),22-i*2,i%2?'#ff5a1a':'#ff8f2a');}
  ctx.globalAlpha=on;ctx.rotate(-pi/2);flame(0,16,1.15);ctx.rotate(pi/2);
  circle(0,0,23,'#ff8420');circle(3,0,15,'#ffcf4d');circle(6,0,8,'#fff6cf');
  restore();
}
// Burning brandy, widest in the middle of its way.
function fireCone(length,k){
  const on=Math.min(1,k*3)*clamp((1-k)*5,0,1),far=length*Math.min(1,k*3);
  save();ctx.globalCompositeOperation='screen';ctx.globalAlpha*=on;
  glow(far*.5,0,far*.75,'#ff6a1a80');
  for(let i=0;i<26;i++){
    const f=(time*2.6+i/26)%1,x=f*far,y=(randomAt(i)-.5)*2*(10+50*f)+6*sin(time*22+i),r=5+24*Math.sin(Math.min(1,f*1.15)*pi*.8);
    ctx.globalAlpha=on*(1-f*.75);circle(x,y,r,['#ff5a1a','#ff8f2a','#ffc84a','#fff2b0'][i%4]);
  }
  restore();
}

audio.extend(({noise,note})=>({fx:{
  lid(t){noise(3200,'bandpass',.45,.25,.001,t);for(const [f,d] of [[640,0],[910,.02],[1330,.03]])note(f,.12,.6,.001,t+d,'triangle',f*.97);},
  bin(t){noise(700,'bandpass',.45,.2,.004,t);for(const [f,d] of [[210,0],[333,.04],[470,.11]])note(f,.12,.22,.002,t+d,'triangle',f*.9);},
  fireball(t){noise(700,'bandpass',.7,.5,.02,t);note(140,.16,.4,.02,t,'sawtooth',55);},
  breath(t){noise(900,'bandpass',.7,1.1,.08,t);noise(260,'lowpass',.6,1.1,.1,t);note(90,.14,1,.1,t,'sawtooth',60);}
},tunes:{bin:{step:60/118/4,steps:128,play(n,t){
  // Low strings, a rising minor motif and alternating floor drums.
  const s=n%16,b=n>>4,r=[73.42,73.42,58.27,65.41,73.42,87.31,58.27,55][b];
  if(!s){
    for(const ratio of [1,1.5,2.378])note(r*ratio,.12,2.1,.16,t,'triangle',r*ratio*.997);
  }
  if([0,3,8,11,14].includes(s)){
    const f=r*(s===3||s===11?3:2);
    note(f,.17,.35,.024,t,'triangle');note(f*2,.034,.22,.025,t);
  }
  if([0,8,11].includes(s)||b%2&&s===14){
    note(s===0?122:176,.42,.38,.003,t,'sine',48);
    noise(450,'lowpass',.38,.29,.006,t);
  }
  if(s===4||s===12)noise(1200,'bandpass',.13,.22,.009,t);
  const f=(b<4?[293.66,349.23,329.63,261.63,233.08,293.66,261.63,220]:[440,392,349.23,329.63,293.66,261.63,277.18,220])[b%4*2+(s>=8?1:0)];
  if(s===0||s===8)for(const d of [1,1.005])note(f*d,.072,1.25,.12,t,'triangle',f*d*.995);
}}}}));
})();
