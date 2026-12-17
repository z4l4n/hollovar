// The old cemetery: a tunnelling gravedigger and a bed sheet ghost in slippers.
(()=>{
const start=()=>gates[3];
const margin=420,wide=3060;

audio.extend(({noise,note,bell,out,context})=>{
  // A hollow "oo", sung through two low resonances.
  function moan(t,d,from,to,level,tremble=.02){
    const ac=context(),reed=ac.createOscillator(),amp=out(0);
    reed.type='sawtooth';
    for(let i=0;i<=30;i++){
      const u=i/30;
      reed.frequency.linearRampToValueAtTime((from+(to-from)*Math.sin(Math.PI*u**.6))*(1+tremble*Math.sin(u*44)),t+.01+d*u);
      amp.gain.linearRampToValueAtTime(level*Math.min(1,u*9,(1-u)*4),t+.01+d*u);
    }
    for(const [f,v] of [[310,1],[720,.42],[2300,.05]]){
      const mouth=ac.createBiquadFilter(),part=ac.createGain();
      mouth.type='bandpass';mouth.frequency.value=f;mouth.Q.value=4;part.gain.value=v;
      reed.connect(mouth).connect(part).connect(amp);
    }
    reed.start(t);reed.stop(t+d+.03);
  }
  return {fx:{
    digScoop(t){noise(1500,'bandpass',.12,.16,.02,t);noise(320,'lowpass',.16,.2,.02,t+.04);noise(2300,'bandpass',.035,.3,.04,t+.62);},
    digDive(t){
      note(310,.13,.36,.02,t,'triangle',74);noise(380,'lowpass',.55,.5,.03,t+.24);
      for(let i=0;i<7;i++)noise(900+Math.random()*900,'bandpass',.12,.07,.004,t+.26+i*.05);
    },
    digRumble(t){
      noise(120,'lowpass',.7,1.1,.2,t);
      for(let i=0;i<9;i++){note(52+i%3*9,.1,.12,.02,t+i*.11,'triangle',40);noise(700,'bandpass',.07,.06,.004,t+i*.11+Math.random()*.04);}
    },
    digShake(t){for(let i=0;i<8;i++){noise(260,'lowpass',.3+i*.035,.1,.01,t+i*.074);note(84+i*13,.08+i*.008,.09,.01,t+i*.074,'triangle',60);}},
    digBurst(t){
      noise(420,'lowpass',.85,.5,.006,t);noise(1300,'bandpass',.22,.4,.02,t+.02);note(118,.3,.3,.004,t,'sine',38);
      note(233,.09,.26,.03,t+.04,'sawtooth',138);noise(1500,'bandpass',.2,.26,.05,t+.1);
    },
    digSwing(t){noise(820,'bandpass',.34,.3,.07,t);note(196,.1,.22,.03,t,'sawtooth',122);bell(930,.035,t+.17);},
    digGulp(t){
      note(540,.07,.1,.004,t+.14,'sine',980);
      for(let i=0;i<3;i++)note(170,.17,.11,.012,t+.42+i*.2,'sine',392);
      noise(1200,'bandpass',.1,.45,.1,t+1.06);
    },
    digGrave(t){noise(300,'lowpass',.55,.5,.02,t);note(92,.22,.5,.02,t+.12,'triangle',44);note(196,.14,.12,.004,t+.72,'triangle',92);noise(800,'bandpass',.2,.1,.003,t+.72);},
    ghostWind(t){moan(t,.8,150,260,.5,.05);noise(1300,'bandpass',.07,.8,.4,t);},
    ghostBoo(t){moan(t,.62,236,312,1.5,.018);moan(t,.6,118,157,.8,.02);noise(900,'bandpass',.12,.3,.03,t);},
    ghostFade(t){note(720,.045,.5,.08,t,'sine',1340);noise(2600,'bandpass',.05,.5,.2,t);},
    ghostFlee(t){
      note(620,.1,.22,.01,t,'triangle',1180);note(700,.09,.3,.01,t+.2,'triangle',1300);
      for(let i=0;i<10;i++)noise(1500,'bandpass',.16,.045,.003,t+.42+i*.085);
    }
  }};
});

// Digs in below the hero, shakes the earth and bursts out with the shovel.
function tickDigger(e,dt){
  const dx=hero.x-e.x,dist=Math.abs(dx);
  if(e.ai==='idle'){
    e.dir=Math.sign(dx)||1;e.chase=(e.chase||0)+dt;
    if(dist>275||dist>112&&e.chase>1.5){e.chase=0;setAi(e,'dive',.56,'digDive');}
    else if(dist>112){roam(e,e.dir*118,dt);e.walk+=dt*7.4;}
    else{e.chase=0;e.hit=false;e.range=146;setAi(e,'wind',.74,'warn');}
  }else if(e.ai==='dive'){
    if(e.timer<.27&&!e.sunk){e.sunk=true;burst(e.x+e.dir*14,ground-6,'#8a6a48',22,170);shake=Math.max(shake,3);}
    if(e.timer<=0){e.sunk=false;setAi(e,'tunnel',1.7,'digRumble');}
  }else if(e.ai==='tunnel'){
    e.dir=Math.sign(dx)||e.dir;e.walk+=dt*20;
    if(Math.random()<dt*34)burst(e.x-e.dir*18,ground-16,Math.random()<.5?'#8a6a48':'#5c4733',1,120);
    if(dist<18||!roam(e,e.dir*440,dt)||e.timer<=0){e.hit=false;setAi(e,'mound',.62,'digShake');}
  }else if(e.ai==='mound'){
    if(Math.random()<dt*46)burst(e.x+rand(-34,34),ground-12,'#a07c54',1,150);
    if(e.timer<=0){
      e.dir=Math.sign(dx)||e.dir;e.burst=true;setAi(e,'swing',.42,'digBurst');
      shake=Math.max(shake,7);burst(e.x,ground-14,'#8a6a48',34,300);burst(e.x,ground-10,'#55412f',20,220);
    }
  }else if(e.ai==='wind'){
    if(e.timer<=0){e.burst=false;setAi(e,'swing',.42,'digSwing');}
  }else if(e.ai==='swing'){
    if(!e.hit&&e.timer<.33&&e.timer>.07&&inReach(e,e.burst?98:140,90,e.burst?76:20)){e.hit=true;damageHero(e,24);}
    if(e.ai==='swing'&&e.timer<=0)setAi(e,'rest',1.55,'digGulp');
  }else if(e.ai==='rest'&&e.timer<=0)e.ai='idle';
}
// Sneaks up faded, turns solid to strike and needs a rest before it can fade again.
function tickGhost(e,dt){
  const dx=hero.x-e.x,dist=Math.abs(dx);
  if(e.ai!=='swing')e.y=Math.min(ground,e.y+dt*420);
  if(e.ai==='idle'){
    e.dir=Math.sign(dx)||1;e.lurk=(e.lurk||0)+dt;
    if(dist<190||e.lurk>1.6&&dist<430){e.lurk=0;e.hit=false;e.range=250;setAi(e,'wind',.76,'ghostWind');}
    else{roam(e,e.dir*168,dt);e.walk+=dt*10;}
  }else if(e.ai==='wind'){
    if(e.timer<=0){e.dir=Math.sign(dx)||e.dir;e.leap=clamp(dist-34,70,235)/.36;setAi(e,'swing',.44,'ghostBoo');}
  }else if(e.ai==='swing'){
    const u=clamp(1-e.timer/.44,0,1);
    if(e.timer>.08)roam(e,e.dir*e.leap,dt);
    e.y=ground-44*Math.sin(Math.PI*u);
    if(!e.hit&&e.timer<.35&&inReach(e,80,84,36)){e.hit=true;damageHero(e,19);}
    if(e.ai==='swing'&&e.timer<=0)setAi(e,'rest',1.3);
  }else if(e.ai==='rest'){
    if(e.timer<=0)setAi(e,'fade',.35,'ghostFade');
  }else if(e.ai==='fade'&&e.timer<=0)e.ai='idle';
}

// Values between timed key poses, eased.
function keyed(frames,u){
  let i=0;while(i<frames.length-2&&u>frames[i+1][0])i++;
  const [a,b]=[frames[i],frames[i+1]],f=clamp((u-a[0])/(b[0]-a[0]),0,1),k=f*f*(3-2*f);
  return a.slice(1).map((v,j)=>mix(v,b[j+1],k));
}
function limb(x,y,kx,ky,ex,ey,w,c,w2=w,c2=c){
  ctx.lineCap='round';ctx.lineJoin='round';
  line(x,y,kx,ky,ink,w+4);line(kx,ky,ex,ey,ink,w2+4);
  line(x,y,kx,ky,c,w);line(kx,ky,ex,ey,c2,w2);ctx.lineCap='butt';
}
function spade(x,y,angle){
  at(x,y);ctx.rotate(angle);ctx.lineCap='round';
  line(-60,0,40,0,ink,9);line(-60,0,40,0,'#8d5f38',5.4);line(-56,-1.4,34,-1.4,'#c08e58',1.5);
  shape('M-58 0L-68 -9V9Z',null,ink,8);shape('M-58 0L-68 -9V9Z',null,'#b07c46',4);
  line(28,0,44,0,'#39424b',9);
  shape('M40 -15L66 -14Q84 -7 92 0Q84 7 66 14L40 15Q45 0 40 -15Z',vertical(-15,30,'#dbe6ea','#8e9ca5','#59656f'),ink,2.4);
  shape('M48 -8L68 -7Q78 -3 83 0',null,'#f4fbfc',1.6);line(46,0,74,0,'#5d6973',1.6);
  shape('M74 -11Q86 -5 92 0Q86 6 75 11Q82 0 74 -11Z','#5b4532');ctx.lineCap='butt';restore();
}
function feltHat(x,y,turn){
  at(x,y);ctx.rotate(turn);
  shape('M-19 1Q-20 -24 -7 -25Q1 -20 9 -25Q21 -23 20 1Z',vertical(-25,27,'#4e5a44','#2b3328'),ink,2.4);
  shape('M-19 -8Q0 -3 20 -8V0H-19Z','#8d3c2c');
  shape('M-33 4Q-30 -3 -18 -2Q0 2 20 -2Q32 -4 35 3Q16 10 0 9Q-18 10 -33 4Z','#3c4636',ink,2.2);
  shape('M14 -7Q18 -30 31 -33Q29 -18 18 -6Z','#c9772f',ink,1.4);line(16,-8,28,-29,'#f3c272',1.2);
  restore();
}
function boot(x,y,turn){
  at(x,y);ctx.rotate(turn);
  shape('M-10 -30H9L10 -13L21 -10Q27 -6 25 0H-11Z',vertical(-30,30,'#e0b53a','#b98322','#7d5418'),ink,2.4);
  line(-10,-25,9,-25,'#f6dc7c',3);line(-6,-20,-7,-5,'#f3d46c',2);
  shape('M-11 -5Q0 -9 12 -5Q20 -8 25 -3V1H-12Z','#4b3726');line(-12,1,25,1,ink,3);restore();
}
// Moustached, big-bellied, in yellow rubber boots. The shovel guides both hands.
const swing=e=>(time*.5+e.home*.137)%1;
function digger(e,h){
  const u=clamp(1-e.timer/(e.wind||1),0,1),ai=e.ai;
  if(ai==='tunnel'||ai==='mound'){mound(e,u);return;}
  const moving=ai==='idle'&&Math.abs(e.vx)>1,digging=ai==='idle'&&!e.active;
  let pose,drink=0,rise=0;
  // Shovel x, y, angle, lean, crouch, then how far along the shaft each hand holds it.
  if(digging){
    const c=swing(e);
    pose=keyed([[0,32,-64,1.12,.08,2,-40,6],[.24,44,-34,1.2,.3,12,-40,4],[.34,42,-35,1.16,.31,12,-40,4],[.52,32,-62,.3,.08,5,-36,14],[.68,2,-98,-2.1,-.12,0,-34,18],[.76,0,-99,-2.2,-.12,0,-34,18],[1,32,-64,1.12,.08,2,-40,6]],c);
    if(c>.36&&c<.64)soil(pose);
    if(c>.62&&c<.95)thrown((c-.62)/.33);
  }else if(ai==='dive')pose=[20,-112,-1.35,0,0,-40,-8];
  else if(ai==='wind')pose=keyed([[0,-4,-104,-2.6,0,0,-44,-30],[.5,-12,-148,-2.45,-.16,4,-42,-12],[1,-17,-153,-2.6,-.22,7,-42,-12]],h);
  else if(ai==='swing'){
    pose=e.burst?keyed([[0,2,-150,-1.75,-.1,0,-42,-12],[.24,-10,-152,-2.3,-.18,0,-42,-12],[.42,44,-112,-.5,.1,2,-44,-12],[.58,56,-70,.3,.24,6,-44,-12],[.74,50,-54,.86,.32,10,-44,-12],[1,48,-52,.94,.28,10,-44,-12]],u)
      :keyed([[0,-17,-153,-2.6,-.22,7,-42,-12],[.15,-6,-154,-2,-.08,3,-42,-12],[.36,44,-112,-.5,.12,3,-44,-12],[.54,58,-70,.3,.26,6,-44,-12],[.72,52,-54,.86,.34,11,-44,-12],[1,50,-52,.94,.3,11,-44,-12]],u);
    rise=e.burst?1-clamp(u/.2,0,1):0;
  }else if(ai==='rest'){
    pose=[46,-47,1.5,.05,4+1.6*sin(time*5),-56,-56];
    drink=e.stun>0||e.timer>(e.wind>1?1.3:9)||e.timer<.24?0:1;
  }else pose=[-3,-103+Math.abs(sin(e.walk))*2,-2.62,.04,0,-44,-44];
  const [sx,sy,angle,lean,crouch,a,b]=pose,tired=ai==='rest';
  save();
  // Whatever goes below the path is in the earth.
  ctx.beginPath();ctx.rect(-260,-420,520,424);ctx.clip();
  if(ai==='dive'){
    // Hops, turns over and goes in head first.
    const hop=clamp(u/.46,0,1),down=clamp((u-.46)/.54,0,1);
    ctx.translate(16*u,-30*sin(hop*pi*.5)+down*205);
    ctx.translate(0,-66);ctx.rotate(hop**1.4*2.95);ctx.translate(0,66);
  }else if(rise)ctx.translate(0,rise*128);
  else{at(0,0,1,.13);glow(0,0,58,'#000000cc');restore();}
  const back=ai==='dive';
  if(back)spade(sx,sy,angle);
  for(const i of [-1,1]){
    const walk=moving?e.walk+(i>0?pi:0):0,step=moving?sin(walk)*18:0,lift=moving?Math.max(0,cos(walk))*10:0;
    const x=i*15+step+(ai==='swing'?i*9:0),y=-lift,kx=i*13+step*.55+5,ky=-34+crouch*.6-lift*.5;
    if(back){limb(i*10,-46,i*12+6*sin(time*31+i),-28,i*16+10*sin(time*31+i),-12,16,'#33465c');boot(i*16+10*sin(time*31+i),2,.3*sin(time*31+i));continue;}
    limb(i*11,-48+crouch,kx,ky,x,y-20,17,i<0?'#2b3c50':'#36495f');boot(x,y,moving&&lift>2?.25:0);
  }
  ctx.translate(0,crouch);ctx.translate(0,-46);ctx.rotate(lean);ctx.translate(0,46);
  // Everything below the shaft line is measured from the same origin as the pose.
  const local=(x,y)=>{const dy=y-crouch+46,c=cos(-lean),s=sin(-lean);return [x*c-dy*s,x*s+dy*c-46];};
  const hold=t=>local(sx+cos(angle)*t,sy+sin(angle)*t);
  const [ax,ay]=drink?[22,-101+2*sin(time*9)]:ai==='rest'?[-30,-58]:moving||ai==='idle'&&!digging?[-30+sin(e.walk)*10,-56]:hold(a);
  const [bx,by]=hold(b);
  if(!drink){limb(-19,-88,(ax-19)/2-9,(ay-88)/2+10,ax,ay,13,'#8a8271',11,'#a59a84');circle(ax,ay,7.4,'#c98a67',ink,1.8);}
  // Overalls over a worn shirt.
  shape('M-25 -93Q-38 -70 -33 -44Q-20 -33 0 -34Q24 -33 34 -46Q42 -66 25 -93Q0 -104 -25 -93Z',vertical(-98,64,'#b9ad95','#8c8271','#5f584d'),ink,2.8);
  shape('M-20 -75Q4 -69 27 -76Q42 -62 34 -45Q22 -33 0 -34Q-20 -33 -33 -45Q-36 -58 -33 -68Z',vertical(-76,42,'#4f6b88','#3a5069','#283a4e'),ink,2.2);
  for(const x of [-15,17]){line(x,-74,x-(x<0?4:-1),-97,'#3f5872',7);circle(x,-73,3,gold,ink,1);}
  shape('M-9 -66H15V-53Q3 -48 -9 -53Z','#334860','#6c88a5',1.4);line(-29,-58,-14,-53,'#617c98',1.6);line(21,-40,33,-50,'#22303f',2);
  shape('M4 -44Q13 -40 8 -36Q0 -37 4 -44Z','#4a3827');
  // Belt with the pálinka bottle and a small lantern.
  shape('M-34 -47Q0 -33 35 -48L34 -41Q0 -27 -33 -40Z','#2b1a12',ink,1.6);box(-4,-41,10,8,gold);
  if(!drink)bottle(20,-27,.12+.05*sin(time*3+e.walk));
  at(-29,-38);ctx.rotate(.12*sin(time*2.6+e.walk)+.05);
  line(0,0,0,8,ink,2.4);box(-7,8,14,19,ink);box(-5,11,10,13,vertical(11,13,'#ffdf8a','#f08a24'));line(0,11,0,24,'#4c2c12',1.4);
  glow(0,18,24,'#ff9d2e8c');restore();
  // Head.
  at(6,-109+(tired?3:0));ctx.rotate(drink?-.34:tired?.16:ai==='wind'?-.12:ai==='swing'?.1:.03*sin(time*2));
  shape('M-14 12L-11 23L13 23L14 10Z','#b87855',ink,2);
  circle(-18,3,6,'#c07e5a',ink,1.8);
  shape('M-19 -8Q-19 -24 2 -24Q22 -23 23 -5Q25 12 12 19Q-3 23 -14 14Q-20 6 -19 -8Z',vertical(-24,46,'#e2a47c','#cb855f'),ink,2.4);
  for(let i=0;i<9;i++)circle(-9+i*3.4,15+sin(i*2)*2.4,1,'#6f4a3a');
  const mad=ai==='wind'||ai==='swing';
  for(const x of [4,17]){
    if(drink||tired&&sin(time*2.3)>.2)shape('M'+(x-4)+' -4Q'+x+' -8 '+(x+4)+' -4',null,ink,2.2);
    else{circle(x,-5,4.8,ivory,ink,1.4);circle(x+1.4,-4.6,2.1,ink);}
  }
  line(-3,mad?-13:-12,9,mad?-9:-13,'#3a3531',5);line(13,mad?-8:-13,24,mad?-13:-11,'#3a3531',5);
  circle(20,3,7,'#d9543f',ink,1.8);circle(22,1,2,'#ffb09c');
  if(mad)shape('M4 14Q13 10 21 13Q19 23 11 22Q5 21 4 14Z','#471318',ink,1.4);
  shape('M16 8Q8 5 -1 10Q-11 18 -22 8Q-20 24 -4 21Q8 20 16 12Q23 20 34 18Q43 15 42 3Q35 10 28 8Q21 5 16 8Z',vertical(4,18,'#6a625a','#2f2b29'),ink,2);
  shape('M12 10Q3 11 -4 16M20 11Q28 15 37 11',null,'#8f867b',1.4);
  if(tired)for(let i=0;i<2;i++){const f=(time*1.1+i*.5)%1;shape('M'+(-13-i*7-f*7)+' '+(-16+f*20)+'q-3 6 0 8q4 -2 0 -8Z','#a9e2f7');}
  feltHat(1,-18,-.06);restore();
  if(drink)bottle(30,-104+2*sin(time*9),-2.15+.1*sin(time*9),1.15);
  if(drink){limb(-16,-87,1,-70,ax,ay,13,'#8a8271',11,'#a59a84');circle(ax,ay,7.4,'#c98a67',ink,1.8);}
  const [gx,gy]=local(sx,sy);
  if(!back)spade(gx,gy,angle-lean);
  limb(19,-87,mix(19,bx,.45)-5,mix(-87,by,.5)+13,bx,by,14,'#a89d87',12,'#b9ad95');circle(bx,by,8,'#d89b74',ink,1.8);
  line(bx-3,by-3,bx+4,by-4,'#9a6346',1.4);
  restore();
  if(ai==='swing'&&u>.2&&u<.8)arcSlash(-2.1+u*1.2,angle,e.burst?124:134,'#ffd9a18c');
}
function bottle(x,y,turn,s=1){
  at(x,y,s);ctx.rotate(turn);
  shape('M-7 -9Q-7 -14 -3 -15V-23H3V-15Q7 -14 7 -9V11H-7Z','#cfe8dca8',ink,1.8);
  box(-5.4,-4,10.8,13.4,'#f0c25ad0');box(-6,-3,12,9,ivory);line(-3,0,3,0,'#b5382c',1.6);line(-3,3,3,3,'#7c6a4c',1.2);
  box(-3.4,-27,6.8,5,'#7a4b28');line(-4,-9,-4,8,'#ffffffa0',1.4);restore();
}
function soil([x,y,angle]){
  // A load of earth on the blade.
  at(x+cos(angle)*62,y+sin(angle)*62);ctx.rotate(angle);
  shape('M-18 -8Q-10 -22 2 -19Q16 -22 18 -8Z','#5a4430',ink,2);circle(2,-13,3,'#7f6446');restore();
}
function thrown(f){
  for(let i=0;i<9;i++){
    const v=.7+randomAt(i*7)*.6,x=-46-f*62*v,y=-132-70*f*v+190*f*f;
    if(y<0)circle(x,y,2+randomAt(i)*4,i%2?'#6a5038':'#4a3827');
  }
}
// Only a running hump of earth with his hat on top.
function mound(e,u){
  const shaking=e.ai==='mound',grow=shaking?1+.5*u:.86+.06*sin(e.walk),j=shaking?3+5*u:1.4;
  const x=sin(time*83)*j*.6,top=-30*grow;
  if(shaking){
    // Its whole reach is dangerous once the bar fills.
    box(-76,-2,174,2,'#e65b3b91');box(11-87*u,-3,174*u,3,'#ffe091');
    at(0,0,1,.3);glow(0,0,60+70*u,'#ff6a2a7a');restore();
  }
  at(x,0);
  at(0,top+3+sin(time*61)*j*.5);feltHat(2,0,.1*sin(time*47)*j*.5);restore();
  shape('M'+-68*grow+' 4Q'+-46*grow+' -2 '+-34*grow+' '+top*.62+'Q'+-16*grow+' '+top*1.1+' 2 '+top+'Q'+20*grow+' '+top*1.12+' '+35*grow+' '+top*.6+'Q'+50*grow+' -3 '+70*grow+' 4Z',vertical(top,-top+4,'#7a5d41','#4b3827','#2a2019'),ink,2.6);
  for(let i=0;i<11;i++){
    const f=randomAt(i*5),a=(i/10-.5)*94*grow,s=1-Math.abs(i/5-1);
    circle(a,top*s*.72*(.5+f*.5)+1,2.5+f*5,i%2?'#8f7050':'#3a2b1f',i%3?null:ink,1);
  }
  if(shaking)for(let i=0;i<5;i++){
    const a=(i-2)*20*grow;shape('M'+a+' '+(top*(1-Math.abs(i-2)*.28)+3)+'l'+(i%2?5:-5)+' 8l'+(i%2?-7:6)+' 9',null,'#160f0b',2.4);
  }
  if(!shaking)for(let i=0;i<6;i++){
    const f=(time*2.6+i/6)%1;circle(-58-f*46,-7-sin(f*pi)*(16+i*3),4.5*(1-f)+1,i%2?'#7a5d41':'#4b3827');
  }
  for(const i of [-1,1])for(let k=0;k<3;k++){
    const f=(time*3+k/3+i*.2)%1;if(shaking)circle(i*(30+f*38),-10-sin(f*pi)*(24+18*u),3.4*(1-f)+1,'#8f7050');
  }
  restore();
}
// He drops into his own pit and a cross with his hat pops up.
function diggerFall(e,f){
  const t=f*1.5,sink=clamp((t-.16)/.36,0,1),pop=clamp((t-.58)/.16,0,1),gone=clamp((t-1.16)/.34,0,1);
  at(e.x,ground);ctx.globalAlpha=1-gone;
  at(0,0,1,.16);circle(0,0,62*Math.min(1,t*7),'#120d0a','#4b3827',6);restore();
  save();ctx.beginPath();ctx.rect(-240,-500,480,502);ctx.clip();
  if(sink<1){at(0,sink*sink*190,e.dir,1);ctx.rotate(-.25*sin(t*9));digger({...e,ai:'rest',timer:9,wind:1,stun:1,walk:0},0);restore();}
  if(pop){
    at(0,90*(1-pop)-12*sin(pop*pi));ctx.rotate(-.07+.16*Math.exp(-(t-.58)*7)*sin(t*40));
    for(const [x,y,w,hh] of [[-7,-86,14,92],[-31,-66,62,13]]){box(x-2,y-2,w+4,hh+4,ink);box(x,y,w,hh,vertical(y,hh,'#8f6a46','#573d29'));}
    line(-4,-80,-4,0,'#b58c60',1.5);line(-27,-63,27,-63,'#b58c60',1.5);
    inked('NA TESSÉK',0,-59,8.6,['#fff3cf','#f3dca4'],'#1d120b');
    feltHat(2,-84,-.14);restore();
  }
  restore();
  shape('M-64 4Q-48 -14 -24 -9Q-2 -17 22 -9Q48 -13 66 4Z','#4b3827',ink,2);
  for(let i=0;i<7;i++)circle(-46+i*15,-3-randomAt(i*3)*6,2+randomAt(i)*3,'#7a5d41');
  restore();
}

function hairyLeg(x,y,kx,ky,fx,fy,turn,back){
  limb(x,y,kx,ky,fx,fy-17,12,back?'#c08a6a':'#dca581',10);
  circle(kx,ky,6.6,back?'#c08a6a':'#e6b28e');shape('M'+(kx-4)+' '+(ky+1)+'q4 4 8 0',null,'#8d5a42',1.5);
  for(let i=0;i<9;i++){
    const f=i/8,s=i%2?1:-1,px=f<.5?mix(x,kx,f*2):mix(kx,fx,f*2-1),py=f<.5?mix(y,ky,f*2):mix(ky,fy-19,f*2-1);
    line(px+s*4,py,px+s*10,py+4,'#2d1a14',1.5);line(px-s*2,py-2,px-s*4,py+3,'#4a2d22',1.4);
  }
  at(fx,fy);ctx.rotate(turn);
  // Striped tube sock and a checked slipper.
  shape('M-7 -24H7V-6L10 -2H-8Z',ivory,ink,2);line(-6.4,-20,6.4,-20,'#b3322c',2.6);line(-6.4,-15,6.4,-15,'#2c5b98',2.6);
  shape('M-13 0Q-14 -11 -5 -11Q2 -4 10 -10Q25 -10 26 0Z','#8c4a2c',ink,2.2);
  for(const [a,b] of [[2,-5],[9,-7],[16,-6],[21,-3]]){line(a,b-2,a,0,'#d9a054',1.5);}line(0,-4,24,-4,'#d9a054',1.4);
  circle(13,-11,4,'#f2e6cf',ink,1.4);line(-14,1,26,1,ink,3);restore();
}
// A sheet with two holes. The legs belong to somebody who should have shaved.
function ghost(e,h){
  const ai=e.ai,u=clamp(1-e.timer/(e.wind||1),0,1),boo=ai==='swing',rest=ai==='rest';
  const solid=ai==='idle'?0:ai==='wind'?Math.min(1,u*5):ai==='fade'?1-u:1;
  const moving=ai==='idle'&&Math.abs(e.vx)>1,faded=1-solid;
  save();
  ctx.globalAlpha*=.34+.66*solid+.05*faded*sin(time*3.1);
  if(!boo){at(0,0,1,.13);glow(0,0,52,'#000000bb');restore();}
  if(faded)glow(0,-76,104,'rgba(150,235,235,'+.42*faded+')');
  const crouch=ai==='wind'?13*sin(Math.min(1,u*1.2)*pi*.5):rest?7+2*sin(time*9):0;
  const float=moving?Math.abs(sin(e.walk))*5:faded*3*sin(time*2.4);
  for(const i of [-1,1]){
    const walk=e.walk+(i>0?pi:0),step=moving?sin(walk)*16:0,lift=moving?Math.max(0,cos(walk))*13:0;
    if(boo){
      const kick=sin(u*pi);hairyLeg(i*11,-60,i*13-14*kick+(i>0?16*kick:0),-38-4*kick,i*13-(i<0?34:-26)*kick,-6*kick-(i<0?9*kick:0),(i<0?.9:-.35)*kick,i<0);
    }else hairyLeg(i*11,-62+crouch,i*15+step*.5+(rest||ai==='wind'?7:3),-38+crouch*.5-lift*.4,i*14+step,-lift,lift>3?.35:0,i<0);
  }
  ctx.translate(0,crouch-float-14);
  const tilt=boo?.2*sin(u*pi):ai==='wind'?-.14*h:rest?.07*sin(time*2.6):moving?.1:.03*sin(time*2);
  ctx.translate(0,-50);ctx.rotate(tilt);ctx.scale(1+(boo?-.07*sin(u*pi):ai==='wind'?.07*h:0),1+(boo?.13*sin(u*pi):ai==='wind'?-.06*h:0));ctx.translate(0,50);
  const raise=boo?1:ai==='wind'?h**.6:0,drop=rest?1:0,w=i=>sin(time*(boo?21:5)+i*1.5)*(boo?5:3);
  const hand=(i)=>[i*mix(mix(43,52,raise),33,drop),mix(mix(-68,-139,raise),-52,drop)+w(i*3)*.5];
  const [lx,ly]=hand(-1),[rx,ry]=hand(1),trail=boo?-22:moving?-11:0;
  // Outline of the sheet: over the head, out to both hidden hands, then a wavy hem.
  const hem=Array.from({length:7},(_,i)=>[40-i*13.6+trail*(i/6),-36-(i%2?9:0)+w(i)]);
  let d='M0 -136Q25 -137 27 -110Q'+mix(30,28,raise)+' '+mix(-96,-112,raise)+' '+(rx-7)+' '+(ry-9)+'Q'+(rx+9)+' '+(ry-7)+' '+(rx+5)+' '+(ry+9)+'Q'+mix(40,38,raise)+' '+mix(-48,-82,raise)+' 41 '+(-36+w(0));
  for(let i=1;i<7;i++){const [a,b]=hem[i-1],[x,y]=hem[i];d+='Q'+((a+x)/2+3)+' '+(Math.max(b,y)+7)+' '+x+' '+y;}
  d+='Q'+mix(-40,-38,raise)+' '+mix(-50,-82,raise)+' '+(lx-5)+' '+(ly+9)+'Q'+(lx-9)+' '+(ly-7)+' '+(lx+7)+' '+(ly-9)+'Q'+mix(-31,-29,raise)+' '+mix(-96,-112,raise)+' -27 -110Q-25 -137 0 -136Z';
  shape(d,vertical(-138,112,'#fbfaf0','#d8dde0','#94a2b2'),'#0d1420',3);
  save();ctx.clip(new Path2D(d));
  shape('M-60 -20Q-42 -84 -20 -131Q-40 -120 -70 -90Z','#7f8ea36b');
  for(const [x,k] of [[-17,-9],[2,4],[19,10]])shape('M'+x*.6+' -92Q'+(x+w(x)*.6)+' -60 '+(x+k+trail*.4)+' -24',null,'#8996a8a8',2.4);
  shape('M'+(rx-8)+' '+(ry+6)+'Q24 -92 21 -74M'+(lx+8)+' '+(ly+6)+'Q-24 -92 -22 -72',null,'#8996a89c',2.2);
  // A darned patch and an old stain.
  at(-14,-52);ctx.rotate(-.18);box(-9,-8,18,16,'#b9543f');for(const a of [-5,0,5])line(a,-8,a,8,'#e8c08a',1.4);line(-9,0,9,0,'#e8c08a',1.4);
  ctx.strokeStyle=ink;ctx.lineWidth=1.3;ctx.setLineDash([3,2.4]);ctx.strokeRect(-10.5,-9.5,21,19);ctx.setLineDash([]);restore();
  circle(19,-49,6.5,null,'#b9905e66',3);
  restore();
  // Clothes peg left on from the washing line.
  at(-9,-137);ctx.rotate(-.34);box(-3.4,-13,3,20,'#c98e4e');box(.8,-13,3,20,'#a56c35');box(-4,-3,8.4,3,'#8e99a3');
  ctx.strokeStyle=ink;ctx.lineWidth=1.3;ctx.strokeRect(-4,-13.6,8.2,21);restore();
  ghostFace(e,{boo,rest,h,u,faded});
  if(rest)for(let i=0;i<3;i++){
    const f=(time*1.25+i/3)%1;shape('M'+(-34-i*6-f*10)+' '+(-122+f*26)+'q-4 7 0 10q5 -3 0 -10Z','#a9e2f7',ink,1);
  }
  restore();
  if(boo){
    const pop=1-Math.exp(-u*9),x=22+26*u;
    at(x,-184-18*u,e.dir*(.5+.62*pop),.5+.62*pop);ctx.rotate(-.06+.035*sin(time*70));
    ctx.globalAlpha=clamp(Math.min(u*14,(1-u)*5),0,1);glow(0,0,104,'#7fe9ff70');
    inked('BÚÚÚ!',0,0,44,['#ffffff','#d6fbff','#63c6e6'],'#071a2a');restore();
  }
}
function ghostFace(e,{boo,rest,h,u,faded}){
  const x=rest?-5:7,gap=19;
  // In the rest pose the holes have slipped and only one eye finds its place.
  at(x,-108+(rest?5:0));ctx.rotate(rest?.2+.04*sin(time*7):0);
  for(const i of [0,1]){
    const r=boo?1.28:1,hx=-7+i*gap;
    at(hx,0,r,r);shape('M-7 1Q-8 -10 0 -10Q8 -9 7 2Q5 9 -1 9Q-6 8 -7 1Z','#10151f','#5d6b7c',1.6);
    if(!(rest&&i===0)){
      const mad=boo||h>.2;
      circle(1.6,-1,5,faded>.5?'#c9fff6':ivory);circle(2.8,-.4,mad?2.1:2.6,mad?'#c22a1c':ink);
      if(rest)shape('M-5 -2Q1 -8 7 -2L7 -8H-5Z','#dca581');
      if(h&&!boo){ctx.globalAlpha*=.5*h;softPuff(1,0,7+9*h,'#ff6a2a');}
    }else line(-4,1,4,-2,'#dca581',3.4);
    restore();
  }
  if(boo)shape('M-6 17Q3 12 14 17Q18 39 5 41Q-8 39 -6 17Z','#141019','#5d6b7c',1.8);
  else if(rest){at(5,20,1,1+.18*sin(time*9));shape('M-6 0Q0 -5 7 0Q7 9 1 10Q-6 8 -6 0Z','#6d7a8b','#4d5867',1.6);restore();}
  else shape('M-3 18Q5 '+(h?14:22)+' 13 17',null,'#6d7a8b',2.6);
  if(boo&&u<.8)shape('M-3 33Q4 27 11 33Q8 39 4 39Q-1 38 -3 33Z','#c2453f');
  restore();
}
// The sheet drops and its owner runs for it in his underpants.
function ghostFall(e,f){
  const t=f*1.7,run=Math.max(0,t-.42),way=-e.dir,air=ground-e.y;
  at(e.x,ground);
  save();ctx.globalAlpha=1-clamp((t-1.2)/.5,0,1);
  const drop=clamp(t/.4,0,1)**1.6,y=mix(-92-air,0,drop);
  at(0,y,1,mix(1,.2,drop));
  shape('M-44 6Q-56 -22 -34 -44Q-24 -86 2 -82Q28 -86 36 -46Q58 -26 45 6Q28 12 14 4Q0 14 -16 4Q-30 12 -44 6Z',vertical(-84,92,'#fbfaf0','#c9d0d6','#8c9aab'),'#0d1420',3);
  for(const x of [-9,11])shape('M'+(x-6)+' -50q6 -9 12 0q-6 10 -12 0Z','#10151f');restore();restore();
  const x=way*run*run*330+way*run*150,fade=1-clamp((t-1.35)/.35,0,1),p=time*21;
  at(x,-Math.abs(sin(p))*7*(run?1:0),way,1);ctx.globalAlpha=fade;
  for(const i of [-1,1]){
    const a=p+(i>0?pi:0),s=run?sin(a):i*.3,l=run?Math.max(0,cos(a)):0;
    hairyLeg(i*6,-52,i*7+s*16+7,-32-l*9,i*8+s*30,-l*24,l*.8,i<0);
  }
  const arm=run?sin(p*1.1)*12:0;
  for(const i of [-1,1])limb(i*15,-92,i*27,-112,i*17+arm*.5,-134+arm*i,9,i<0?'#c08a6a':'#dca581',8);
  shape('M-17 -100Q-22 -74 -17 -56H17Q24 -76 16 -100Q0 -106 -17 -100Z',vertical(-100,46,'#e8b28c','#c9906c'),ink,2.4);
  for(let i=0;i<7;i++)line(-8+i*3,-86+i%3*3,-10+i*3.2,-80+i%3*3,'#4a2d22',1.3);circle(3,-66,1.6,'#8d5a42');
  shape('M-19 -62H19L21 -42H3L0 -50L-4 -42H-21Z',ivory,ink,2.2);
  for(const [a,b] of [[-12,-53],[10,-51],[0,-57]])shape('M'+a+' '+(b+3)+'q-6 -5 -3 -7q3 -1 3 2q0 -3 3 -2q3 2 -3 7Z','#d0332f');
  at(2,-116);ctx.rotate(.08*sin(p));
  circle(0,0,17,'#e8b28c',ink,2.4);shape('M-17 -2Q-19 -10 -14 -13Q-12 -6 -15 4Z','#3b241c');
  for(const a of [-2,2,6])line(a,-17,a+sin(p+a)*3,-24,'#3b241c',1.8);
  for(const a of [2,12]){circle(a,-3,4.8,'#ffffff',ink,1.8);circle(a+1.4,-3,1.8,ink);}
  shape('M1 7Q8 4 13 8Q12 15 6 14Q1 13 1 7Z','#471318',ink,1.4);restore();
  restore();restore();
}

// The shared helpers draw on the screen. These paint scenery once on a canvas of its own.
function painted(w,h,scale,paint){
  const sheet=document.createElement('canvas');sheet.width=w*scale;sheet.height=h*scale;
  const g=sheet.getContext('2d');g.scale(scale,scale);g.lineJoin='round';
  const p={g,w,h,
    shape(d,c,stroke,width=1){const q=new Path2D(d);if(c){g.fillStyle=c;g.fill(q);}if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(q);}},
    line(x,y,x2,y2,c,width=1){g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.strokeStyle=c;g.lineWidth=width;g.stroke();},
    circle(x,y,r,c,stroke,width=1,flat=1){g.beginPath();g.ellipse(x,y,r,r*flat,0,0,7);if(c){g.fillStyle=c;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke();}},
    box(x,y,a,b,c){g.fillStyle=c;g.fillRect(x,y,a,b);},
    fade(y,b,...colors){const q=g.createLinearGradient(0,y,0,y+b);colors.forEach((c,i)=>q.addColorStop(i/(colors.length-1),c));return q;},
    haze(x,y,r,c,alpha,flat=1){
      g.save();g.translate(x,y);g.scale(1,flat);const q=g.createRadialGradient(0,0,0,0,0,r),a=v=>Math.round(v*255).toString(16).padStart(2,'0');
      q.addColorStop(0,c+a(alpha));q.addColorStop(.5,c+a(alpha*.42));q.addColorStop(1,c+'00');g.fillStyle=q;g.fillRect(-r,-r,2*r,2*r);g.restore();
    },
    put(x,y,turn,s,fn){g.save();g.translate(x,y);g.rotate(turn);g.scale(s,Math.abs(s));fn();g.restore();},
    words(str,x,y,size,c,font='Georgia'){g.font='bold '+size+'px '+font;g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(str,x,y);}
  };
  paint(p);return sheet;
}
// A bare tree, the same for the same seed.
function tree(p,x,y,size,seed,color,light){
  let n=seed*91;const r=()=>randomAt(n++);
  p.g.lineCap='round';
  (function branch(x,y,a,l,w,depth){
    const bend=(r()-.5)*.5,mx=x+cos(a+bend)*l*.5,my=y+sin(a+bend)*l*.5,ex=x+cos(a)*l,ey=y+sin(a)*l;
    p.line(x,y,mx,my,color,w);p.line(mx,my,ex,ey,color,w*.82);
    if(light&&w>2.4)p.line(x+w*.28,y,mx+w*.26,my,light,w*.16);
    if(!depth)return;
    for(let i=0,k=depth>3?2:2+(r()>.55);i<k;i++)branch(ex,ey,a+(i-(k-1)/2)*(.62+r()*.5)+(r()-.5)*.36+(depth<3?.05*Math.sign(cos(a)):0),l*(.62+r()*.2),w*.64,depth-1);
    if(depth>1&&r()>.4)branch(mx,my,a+(r()>.5?1:-1)*(.8+r()*.4),l*.48,w*.4,Math.max(0,depth-2));
  })(x,y,-pi/2+(r()-.5)*.3,size*.27,size*.074,5);
  p.g.lineCap='butt';
  p.shape('M'+(x-size*.09)+' '+(y+4)+'Q'+(x-size*.03)+' '+(y-size*.06)+' '+(x-size*.03)+' '+(y-size*.16)+'H'+(x+size*.03)+'Q'+(x+size*.035)+' '+(y-size*.06)+' '+(x+size*.1)+' '+(y+4)+'Z',color);
}
function cross(p,x,y,s,turn,color){
  p.put(x,y,turn,s,()=>p.shape('M-5 6V-46H-24V-57H-5V-84H6V-57H25V-46H6V6Z',color));
}
function crypt(p,x,y,s,color,lit){
  p.put(x,y,0,s,()=>{
    p.shape('M-76 6V-12H-68V-104H-82V-116L0 -162L82 -116V-104H68V-12H76V6Z',color);
    p.shape('M-5 -160V-196H-16V-203H-5V-216H5V-203H16V-196H5V-160Z',color);
    if(lit)p.shape('M-19 0V-58Q0 -86 19 -58V0Z',lit);
  });
}
const puff=()=>painted(320,96,1,p=>{
  for(const [x,y,r] of [[160,50,150],[96,56,88],[226,54,90],[150,38,80]])p.haze(x,y,r,'#ffffff',.34,.3);
});
function nightSky(){
  return painted(1440,800,1,p=>{
    p.g.drawImage(sky,318,40,760,422,0,0,1440,800);
    p.box(0,0,1440,800,'#1a0f3d52');
    p.g.globalCompositeOperation='color';p.box(0,0,1440,800,p.fade(0,800,'#4a3a86b0','#2f6f6ab8','#3c8a66c0'));
    p.g.globalCompositeOperation='source-over';
    p.box(0,0,1440,800,p.fade(0,800,'#05060f8c','#0d162459','#1b3d3480'));
    p.g.globalCompositeOperation='lighter';p.haze(1084,304,420,'#4f9c84',.42);p.haze(1084,304,182,'#b9d8b4',.46);p.g.globalCompositeOperation='source-over';
  });
}
// Distant hill with a chapel, crypts and leaning crosses, half lost in the fog.
const hills=()=>painted(1570,480,1.25,p=>{
  const c='#1d3138',y=x=>300-46*sin(x*.0042+.6)-16*sin(x*.0131);
  let d='M-5 490';for(let x=-5;x<=1575;x+=20)d+='L'+x+' '+y(x);
  p.shape(d+'L1575 490Z',p.fade(230,230,'#1d3138','#274447','#335650'));
  p.put(420,y(420)+6,0,1,()=>{
    p.shape('M-30 4V-92L-20 -98V-158L0 -216L20 -158V-98L26 -92V-60L92 -60L104 -44V4Z',c);
    p.shape('M-1 -214V-240M-8 -232H6',null,c,3);
    p.shape('M-7 -104V-122Q0 -134 7 -122V-104Z','#e0a14a');p.shape('M48 -14V-32Q54 -42 60 -32V-14ZM74 -14V-32Q80 -42 86 -32V-14Z','#a5703a');
  });
  for(const [x,s] of [[120,.72],[860,.82],[1270,.66]])crypt(p,x,y(x)+6,s,c,x===860&&'#7fb98a');
  for(let i=0;i<34;i++){
    const x=20+i*46+randomAt(i*3)*26,s=.22+randomAt(i*7)*.2;
    if(i%3)cross(p,x,y(x)+4,s,(randomAt(i*5)-.5)*.5,c);
    else p.put(x,y(x)+4,(randomAt(i*5)-.5)*.3,s*1.4,()=>p.shape('M-17 5V-36Q0 -62 17 -36V5Z',c));
  }
  for(const [x,s,k] of [[250,170,3],[640,210,8],[1050,180,12],[1440,220,5]])tree(p,x,y(x)+6,s,k,c);
  p.box(0,220,1570,260,p.fade(220,260,'#4c7a7000','#5b8c8052','#86b3a05c'));
});
// Nearer, darker rows of tombs and old trees.
const rows=()=>painted(2010,560,1.25,p=>{
  const c='#0e1a21',edge='#2b434a',y=x=>470-14*sin(x*.006)-7*sin(x*.021);
  for(const [x,s,k] of [[90,330,21],[760,400,17],[1420,360,29],[1930,380,33]])tree(p,x,y(x)+8,s,k,c);
  let d='M-5 565';for(let x=-5;x<=2015;x+=20)d+='L'+x+' '+y(x);
  p.shape(d+'L2015 565Z',p.fade(440,110,'#14242a','#0c161c'));
  crypt(p,470,y(470)+6,1.15,c,'#33574c');crypt(p,1180,y(1180)+6,1.35,c,'#2b4c46');crypt(p,1700,y(1700)+6,1.05,c);
  p.put(960,y(960)+5,0,1,()=>{
    // A weeping angel on a plinth.
    p.shape('M-27 4V-40H27V4ZM-21 -40Q-25 -84 -11 -104Q-21 -116 -10 -126Q3 -131 8 -118L10 -108Q24 -98 22 -74L19 -40Z',c);
    p.shape('M-10 -100Q-40 -152 -62 -154Q-58 -110 -36 -82Q-24 -68 -14 -66ZM12 -98Q34 -142 54 -144Q54 -104 34 -80Q22 -68 14 -68Z',c);
  });
  for(let i=0;i<29;i++){
    const x=10+i*70+randomAt(i*3+1)*36,s=.62+randomAt(i*11)*.4,t=(randomAt(i*5+2)-.5)*.42;
    if(i%3===0)cross(p,x,y(x)+5,s*1.1,t,c);
    else if(i%3===1)p.put(x,y(x)+5,t,s*1.3,()=>{p.shape('M-21 6V-42Q0 -72 21 -42V6Z',c);p.shape('M-20 -42Q0 -71 20 -42',null,edge,1.6);});
    else p.put(x,y(x)+5,t*.6,s*1.2,()=>{p.shape('M-19 6V-50H-24V-57H24V-50H19V6Z',c);p.line(-24,-57,24,-57,edge,1.6);});
  }
});

function stone(p,x,kind,turn,text,s=1){
  p.put(x,460,turn,s,()=>{
    const face=p.fade(-140,145,'#74848a','#4b5a62','#27323a');
    p.circle(0,2,74,'#05080b99',null,1,.14);
    p.shape('M-60 4V-11H60V4Z',p.fade(-12,16,'#5a6a71','#2a353c'),ink,2.4);p.line(-58,-10,58,-10,'#8ea0a6',1.4);
    const d=kind==='round'?'M-49 -10V-84Q-48 -134 0 -136Q48 -134 49 -84V-10Z':
      kind==='gothic'?'M-47 -10V-92Q-38 -126 0 -150Q38 -126 47 -92V-10Z':
      kind==='broken'?'M-50 -10V-112L-28 -119L-19 -108L-4 -121L12 -101L29 -107L50 -88V-10Z':
      'M-48 -10V-104H-56V-116H-30Q-28 -132 0 -134Q28 -132 30 -116H56V-104H48V-10Z';
    p.shape(d,face,ink,2.8);
    p.g.save();p.g.clip(new Path2D(d));
    p.shape('M-60 -10V-150H-41Q-39 -60 -38 -10Z','#94a6ab45');p.shape('M60 -10V-150H38Q41 -70 36 -10Z','#0a0f1459');
    for(let i=0;i<22;i++){const a=(randomAt(i*3+x)-.5)*100,b=-16-randomAt(i*7+x)*120;p.line(a,b,a+4+randomAt(i)*10,b+1,i%2?'#1e282e66':'#a5b4b833',1.4);}
    for(let i=0;i<9;i++)p.circle(-46+i*11.5,-12-randomAt(i*5+x)*9,5+randomAt(i+x)*7,i%2?'#3c5a37c0':'#54763fa8');
    for(let i=0;i<5;i++)p.circle(-44+randomAt(i+x*2)*30,-104-randomAt(i*9+x)*18,3+randomAt(i+x)*5,'#54763f80');
    p.g.restore();
    p.shape('M24 -126L15 -108L22 -97L13 -84',null,'#10171c',1.8);
    if(kind==='gothic')p.shape('M-3.4 -134V-126H-10V-120H-3.4V-104H3.4V-120H10V-126H3.4V-134Z','#1d272d');
    const top=kind==='gothic'?-88:kind==='broken'?-84:-96;
    text.forEach((row,i)=>{
      const size=row.length>10?11.5:row.length>8?13:14.5;
      p.words(row,0,top+i*18+1.4,size,'#0c1216');p.words(row,0,top+i*18,size,'#ddd0a4');
    });
  });
}
// Carved grave posts of oak, each with its own order of knobs, stars and tulips.
function kopjafa(p,x,turn,s,seed,ribbon){
  p.put(x,460,turn,s,()=>{
    p.circle(0,1,34,'#05080b99',null,1,.2);
    const wood=(a,b)=>p.fade(a,b,'#7b5638','#50361f','#2d1d14');
    let y=0;const part=(d,hh)=>{p.put(0,y,0,1,()=>{p.shape(d,wood(-hh,hh),ink,2.4);p.line(-5,-hh+3,-5,-3,'#a77c5066',2);});y-=hh;};
    part('M-13 4V-52H13V4Z',52);
    const parts=[['M-13 0L-19 -10L-13 -20H13L19 -10L13 0Z',20],['M-9 0Q-24 -14 -9 -28H9Q24 -14 9 0Z',28],['M-12 0V-9H-17V-17H17V-9H12V0Z',17],['M-7 0L-17 -15L-7 -30H7L17 -15L7 0Z',30]];
    for(let i=0;i<4;i++)part(...parts[(i+seed)%4]);
    part(seed%2?'M-8 0Q-24 -22 -15 -40L-7 -29L0 -46L7 -29L15 -40Q24 -22 8 0Z':'M-9 0Q-21 -18 0 -44Q21 -18 9 0Z',44);
    p.put(0,-30,0,1,()=>{p.shape('M0 -11L3 -3L11 0L3 3L0 11L-3 3L-11 0L-3 -3Z','#2f1d13');p.circle(0,0,15,null,'#2f1d13',1.8);});
    if(ribbon)['#a5302b','#d8d3c4','#3c6f48'].forEach((c,i)=>{p.shape('M-15 '+(-61+i*4)+'L15 '+(-59+i*4)+'L27 '+(-30+i*4+i)+'l5 -3L17 '+(-62+i*4)+'Z',c);});
  });
}
function railing(p,a,b,seed){
  // Old wrought iron, a little bent everywhere.
  const sag=x=>4*sin(x*.013+seed)+2*sin(x*.05);
  for(let x=a;x<=b;x+=22){
    const y=sag(x),t=(randomAt(x+seed)-.5)*.09;
    p.put(x,460,t,1,()=>{p.line(0,2,0,-74+y,'#0b1218',4);p.shape('M0 '+(-94+y)+'L6 '+(-76+y)+'L0 '+(-70+y)+'L-6 '+(-76+y)+'Z','#0b1218');p.line(-1,-4,-1,-70+y,'#33454d',1);});
  }
  for(const h of [20,62]){let d='M'+a+' '+(460-h+sag(a));for(let x=a;x<=b;x+=22)d+='L'+x+' '+(460-h+sag(x)*.8);p.shape(d,null,'#0b1218',5);p.shape(d,null,'#33454d',1.2);}
}
function entrance(p,x){
  for(const i of [-1,1])p.put(x+i*176,460,0,1,()=>{
    p.box(-30,-212,60,214,ink);p.box(-28,-210,56,210,p.fade(-210,210,'#6f7f86','#46555d','#232e36'));
    for(let r=0;r<9;r++){p.line(-28,-24-r*23,28,-24-r*23,'#141d24',2);const k=r%2?-8:10;p.line(k,-24-r*23,k,-1-r*23,'#141d24',2);p.line(-28,-26-r*23,28,-26-r*23,'#93a6ab40',1);}
    p.box(-38,-224,76,15,ink);p.box(-36,-222,72,11,'#63737a');p.line(-36,-221,36,-221,'#a5b6ba',1.6);p.box(-36,-14,72,16,ink);p.box(-34,-12,68,14,'#3c4a52');
    p.circle(0,-243,20,p.fade(-263,40,'#77888e','#2f3c44'),ink,2.6);p.circle(-6,-250,5,'#a5b6ba55');
    for(let k=0;k<10;k++)p.circle(-30+k*6.6,-222-randomAt(k+i)*4,3+randomAt(k*3)*5,'#4c6c3ba8');
  });
  // Arched sign between the pillars.
  for(const [w,c] of [[40,ink],[34,'#1b262d']])p.shape('M'+(x-158)+' 236Q'+x+' 136 '+(x+158)+' 236',null,c,w);
  p.shape('M'+(x-158)+' 218Q'+x+' 118 '+(x+158)+' 218',null,'#5f7279',2);
  const word='FELTÁMADUNK';
  [...word].forEach((c,i)=>{
    const f=(i+.5)/word.length,px=x-150+300*f,q=(px-x+158)/316,py=236*(1-q)**2+2*136*q*(1-q)+236*q*q,t=Math.atan2(200*(2*q-1),316);
    p.put(px,py,t,1,()=>{p.words(c,0,1.6,24,'#04070a');p.words(c,0,0,24,'#d3b480');});
  });
  p.shape('M'+(x-3)+' 168V132H'+(x-13)+'V125H'+(x-3)+'V108H'+(x+4)+'V125H'+(x+14)+'V132H'+(x+4)+'V168Z','#1b262d',ink,2);
  // One leaf of the gate still hangs, ajar.
  p.put(x-146,460,0,1,()=>{for(let i=0;i<5;i++){p.line(i*11,-6-i*2,i*11,-150+i*9,'#0b1218',4);p.line(i*11-1,-8,i*11-1,-146+i*9,'#3c5058',1);}p.line(0,-30,46,-38,'#0b1218',5);p.line(0,-118,46,-94,'#0b1218',5);});
  p.put(x+176,460,.05,1,()=>{p.box(-25,-152,50,42,ink);p.box(-23,-150,46,38,'#d8cfae');p.words('HÉTFŐN',0,-139,10.5,'#7d1f1a','Arial');p.words('ZÁRVA',0,-124,12.5,'#7d1f1a','Arial');p.circle(0,-154,2,ivory);});
}
function mausoleum(p,x){
  p.put(x,460,0,1,()=>{
    const wall=p.fade(-330,330,'#687980','#45555d','#222d35');
    p.shape('M-206 4V-14H206V4ZM-192 -14V-28H192V-14Z',p.fade(-28,32,'#5f7077','#2a363d'),ink,2.6);p.line(-190,-27,190,-27,'#93a6ab',1.6);p.line(-204,-13,204,-13,'#93a6ab',1.4);
    p.shape('M-160 -28V-214H160V-28Z',wall,ink,2.6);
    for(let r=0;r<8;r++){p.line(-160,-51-r*23,160,-51-r*23,'#1b252c',1.8);for(let k=0;k<6;k++){const a=-150+k*58+(r%2?24:0);p.line(a,-51-r*23,a,-28-r*23,'#1b252c',1.8);}}
    p.shape('M-46 -28V-128Q-42 -168 0 -180Q42 -168 46 -128V-28Z','#2d3a42',ink,3);
    p.shape('M-36 -28V-126Q-32 -158 0 -168Q32 -158 36 -126V-28Z',p.fade(-168,140,'#06110f','#0c2a22'));
    for(let i=-2;i<=2;i++)p.line(i*13,-28,i*13,-150+Math.abs(i)*9,'#0a1014',3.4);p.line(-36,-66,36,-66,'#0a1014',4);p.line(-36,-112,36,-112,'#0a1014',4);
    for(const i of [-142,-82,82,142]){
      p.shape('M'+(i-15)+' -28V-204H'+(i+15)+'V-28Z',p.fade(-204,176,'#87989d','#55666e','#313e46'),ink,2.4);
      for(const k of [-7,0,7])p.line(i+k,-36,i+k,-196,'#26323a88',2);p.line(i-10,-36,i-10,-196,'#b0c0c44d',2.4);
      p.shape('M'+(i-21)+' -28V-38H'+(i+21)+'V-28ZM'+(i-21)+' -203V-215H'+(i+21)+'V-203Z','#5f7077',ink,2);
    }
    p.shape('M-190 -214V-246H190V-214Z',p.fade(-246,32,'#7b8c92','#4c5b63'),ink,2.6);p.line(-188,-244,188,-244,'#b0c0c4',1.6);
    p.words('CSALÁDI  FÉSZEK',0,-228,20,'#10181d');p.words('CSALÁDI  FÉSZEK',0,-229.6,20,'#d9c796');
    p.shape('M-206 -246L0 -322L206 -246Z',p.fade(-322,76,'#708188','#3c4a52'),ink,3);p.shape('M-150 -253L0 -308L150 -253Z','#313e46','#1a242b',2);p.line(-204,-247,0,-321,'#a5b6ba',1.6);
    // Skull and crossed bones in the gable.
    p.put(0,-272,0,.82,()=>{
      for(const i of [-1,1]){p.line(-34*i,10,34*i,-12,'#8e9fa4',6);for(const [a,b] of [[-36,8],[-34,14],[36,-10],[34,-15]])p.circle(a*i,b,4.4,'#8e9fa4');}
      p.shape('M-17 -6Q-17 -26 0 -26Q17 -26 17 -6L12 4V11H-12V4Z','#a5b5b9','#1a242b',2);p.circle(-6,-6,4.6,'#1a242b');p.circle(7,-6,4.6,'#1a242b');p.line(-5,5,-5,11,'#1a242b',1.6);p.line(0,5,0,11,'#1a242b',1.6);p.line(5,5,5,11,'#1a242b',1.6);
    });
    p.put(0,-320,0,.5,()=>p.shape('M-7 0V-58H-28V-70H-7V-98H7V-70H28V-58H7V0Z','#5a6a71',ink,4));
    for(const [a,n,q] of [[-186,9,1],[-96,4,5],[58,5,3],[168,8,9]])for(let i=0;i<n;i++)p.circle(a+(i-n/2)*5+randomAt(i*3+q)*6,-247+randomAt(i*7+q)**2*15,2.5+randomAt(i*5+q)*5,i%2?'#33502fd0':'#4d6e3ac0');
    for(let i=0;i<7;i++){let d='M'+(-158+i*9)+' -212';for(let k=1;k<6;k++)d+='q'+(6*sin(i+k*2))+' 10 '+(3*sin(i*3+k))+' '+(12+randomAt(i+k)*9);p.shape(d,null,'#35502fb0',3.4);}
    p.line(-14,-116,-22,-100,'#1a1512',1.6);p.line(14,-116,22,-100,'#1a1512',1.6);
    p.put(0,-88,-.07,1,()=>{p.box(-33,-13,66,26,ink);p.box(-31,-11,62,22,'#7a5636');p.line(-30,-10,30,-10,'#a87d51',1.6);p.words('MEGTELT',0,1,13,'#f1e2b8','Arial');});
  });
}
function pit(p,x){
  p.put(x,460,0,1,()=>{
    p.shape('M-70 6Q-58 -28 -34 -34Q-22 -58 4 -54Q32 -56 42 -30Q64 -26 76 6Z',p.fade(-56,62,'#6f5640','#463424','#221a14'),ink,2.6);
    for(let i=0;i<20;i++){const a=(randomAt(i*3+x)-.5)*110,b=-4-randomAt(i*7+x)*(46-Math.abs(a)*.6);p.circle(a,b,2+randomAt(i+x)*5,i%2?'#8a6c4d':'#33261b');}
    p.line(-18,-34,14,-46,ivory,5);for(const [a,b] of [[-20,-36],[-19,-31],[15,-49],[17,-44]])p.circle(a,b,3.6,ivory);
  });
}
const tombs=()=>painted(wide,480,1.25,p=>{
  const X=x=>x+margin;
  railing(p,0,X(-210),1);railing(p,X(260),X(1060),2);railing(p,X(1560),wide,5);
  for(const [x,s,k] of [[545,430,41],[1856,450,57]])tree(p,X(x),466,s,k,'#101a1f','#3b5058');
  // Somebody is waiting for shinies on every old tree.
  for(const [x,y,d] of [[598,286,1],[1789,262,-1],[1919,318,1]])p.put(X(x),y,0,d,()=>{p.shape('M-15 5Q-12 -11 3 -13Q5 -22 13 -19L22 -15L14 -13Q16 2 2 6L-26 13Z','#05080c','#3b5058',1.2);p.circle(12,-16,1.6,'#e8b25a');});
  entrance(p,X(20));mausoleum(p,X(1231));
  stone(p,X(345),'round',-.05,['MONDTAM,','HOGY FÁJ']);
  kopjafa(p,X(455),.03,1,0,true);
  stone(p,X(792),'shoulder',.06,['VISSZAJÖVÖK','5 PERC']);
  kopjafa(p,X(866),-.06,.96,3);
  stone(p,X(942),'gothic',-.03,['ITT A WIFI','IS HALOTT'],.96);
  stone(p,X(1640),'broken',.05,['SZÓLT,','HOGY TART','A LÉTRA']);
  kopjafa(p,X(1537),-.04,1.02,1,true);
  stone(p,X(2096),'round',.07,['CSAK ÖT','PERCRE','DŐLT LE']);
  stone(p,X(2215),'shoulder',-.06,['FOGLALT']);
  kopjafa(p,X(2320),.05,.96,1);
  pit(p,X(706));pit(p,X(1918));
  // Spare shovel, bucket and a coffin lid left against a stone.
  p.put(X(1482),460,0,1,()=>{p.shape('M-17 4L-21 -28H21L17 4Z',p.fade(-28,32,'#7c8b90','#39464d'),ink,2.4);p.shape('M-21 -28Q0 -58 21 -28',null,'#2a353c',3);p.circle(0,-28,21,'#b9b0a0',ink,2,.2);});
  for(let i=0;i<190;i++){
    const x=randomAt(i*3+5)*wide,h=7+randomAt(i*7)*17,k=(randomAt(i)-.5)*12;
    p.shape('M'+(x-3)+' 462Q'+(x-1+k*.2)+' '+(460-h*.6)+' '+(x+k)+' '+(460-h)+'Q'+(x+3)+' '+(460-h*.5)+' '+(x+3)+' 462Z',i%3?'#263a2c':'#3c573c');
  }
});
function coffin(p,x,y,turn,who){
  p.put(x,y,turn,1,()=>{
    p.shape('M-96 -14L-82 -31H78L97 -14V24L80 33H-82L-96 24Z',p.fade(-31,64,'#6b4a30','#3d2a1c','#24180f'),'#050608',3);
    p.shape('M-86 -10L-76 -22H72L87 -10V19L74 26H-76L-86 19Z','#2a1116','#8e6a3f',1.6);
    if(who==='note'){
      p.put(4,2,-.06,1,()=>{p.box(-47,-16,94,32,'#050608');p.box(-45,-14,90,28,'#d8cfae');p.words('MINDJÁRT',0,-5.5,12,'#33261b');p.words('JÖVÖK',0,7,12,'#33261b');});
      p.shape('M-84 19Q-60 6 -50 19Z','#57616a');return;
    }
    const b='#c7c0a6';
    p.shape('M-82 22V6Q-66 -2 -52 8L-50 22Z','#69747c');
    for(let i=0;i<6;i++)p.shape('M'+(-28+i*8)+' 1Q'+(-22+i*8)+' 10 '+(-28+i*8)+' 19',null,b,2.6);
    p.line(-40,10,18,10,b,3.4);p.line(18,10,46,6,b,4.4);p.line(46,6,72,14,b,4);p.line(18,12,50,18,b,4.4);p.line(50,18,74,20,b,4);p.circle(19,10,6.5,b);
    p.circle(-57,-1,12,b,'#050608',1.4);p.box(-62,6,13,8,b);for(const a of [-60,-52])p.circle(a,-2,3.1,'#16100f');p.shape('M-60 10H-50',null,'#16100f',1.4);
    if(who==='reader'){
      p.shape('M-69 -5Q-62 -22 -47 -12L-74 -22Q-80 -20 -76 -14Z','#a53d38','#050608',1.4);p.circle(-78,-16,3.4,ivory);
      p.line(-24,8,-16,-6,b,3.4);p.line(-16,-6,-27,-12,b,3.2);p.put(-32,-11,-.2,1,()=>{p.box(-5,-8,15,15,'#3f6b5c');p.line(2,-8,2,7,'#d8cfae',2);});
    }else{
      p.line(-24,8,-14,-8,b,3.4);p.line(-14,-8,-30,-9,b,3.2);p.box(-37,-18,8,15,'#0b0f14');p.box(-36.4,-17,2.4,13,'#a9ecff');p.haze(-44,-8,34,'#8fe4ff',.55);
    }
  });
}
const earth=()=>painted(wide,400,1.25,p=>{
  const g=p.g,top=26;
  p.box(0,top,wide,374,p.fade(top,374,'#3b3127','#231d19','#100f10','#060709','#04050a'));
  for(let k=0;k<5;k++){
    let d='M0 '+(top+34+k*38);for(let x=0;x<=wide;x+=60)d+='L'+x+' '+(top+34+k*38+9*sin(x*.011+k*2)+5*sin(x*.037+k));
    p.shape(d,null,k%2?'#00000052':'#6a58442e',k%2?7:3);
  }
  for(let i=0;i<430;i++){
    const x=randomAt(i*3)*wide,f=randomAt(i*7),y=top+16+f*230,r=1.5+randomAt(i*11)**3*15*(1-f*.4);
    p.circle(x,y,r,r>6?p.fade(y-r,2*r,f<.5?'#5d6164':'#34383c','#15171a'):i%2?'#6f5a4233':'#0000004d',r>6?'#07080a':null,1.6,.72);
    if(r>6)p.line(x-r*.5,y-r*.42,x+r*.3,y-r*.5,'#a7b3b63d',1.4);
  }
  g.lineCap='round';
  for(const [x,k] of [[545,1],[1856,7]])for(let i=0;i<9;i++){
    let a=pi*(.14+i*.09),px=x+margin+(i-4)*9,py=top+6,w=11-Math.abs(i-4)*1.3;
    for(let s=0;s<9;s++){a+=(randomAt(i*9+s+k)-.5)*.6;const nx=px-cos(a)*21,ny=py+Math.abs(sin(a))*18;p.line(px,py,nx,ny,'#0b0a0a',w+2.4);p.line(px,py,nx,ny,'#3d2f24',w);px=nx;py=ny;w*=.8;}
  }
  for(let i=0;i<24;i++){
    const x=60+i*126+randomAt(i*5)*60,y=top+44+randomAt(i*9)*130;
    p.put(x,y,randomAt(i*3)*6,.8+randomAt(i)*.4,()=>{
      if(i%4===1){p.shape('M-13 -3Q-13 -19 1 -19Q15 -18 14 -3L9 4V10H-8V4Z','#a59e86','#0a0a0b',1.8);p.circle(-4,-5,3.9,'#100e0d');p.circle(6,-5,3.9,'#100e0d');p.line(-3,5,-3,10,'#100e0d',1.4);p.line(3,5,3,10,'#100e0d',1.4);}
      else{p.line(-15,0,15,0,'#0a0a0b',7);p.line(-15,0,15,0,'#938c76',4.4);for(const [a,b] of [[-16,-3],[-16,3],[16,-3],[16,3]])p.circle(a,b,3.7,'#938c76');}
    });
  }
  g.lineCap='butt';
  coffin(p,700+margin,top+96,-.03,'reader');coffin(p,1235+margin,top+104,.035,'phone');coffin(p,1720+margin,top+94,-.02,'note');
  // Worn wet path along the walking line, fringed by grass.
  let d='M0 '+(top+16);for(let x=0;x<=wide;x+=24)d+='L'+x+' '+(top+13+4*sin(x*.07)+3*sin(x*.19));
  p.shape(d+'V'+top+'H0Z',p.fade(top,18,'#7f8474','#4c4a3d','#2c261e'));
  p.box(0,top,wide,2.2,'#a9bda6');
  for(let i=0;i<260;i++){const x=randomAt(i*13)*wide;p.line(x,top+3+randomAt(i)*7,x+8+randomAt(i*3)*22,top+3+randomAt(i)*7,i%2?'#c3d6bf47':'#17140f66',1.4);}
  for(let i=0;i<420;i++){
    const x=randomAt(i*17+3)*wide,h=4+randomAt(i*7)*12,k=(randomAt(i*5)-.5)*9;
    p.line(x,top+2,x+k,top+2-h,i%3===0?'#7f9c6e':i%3?'#3d5638':'#587849',1.7);
  }
  for(let i=0;i<110;i++){const x=randomAt(i*23)*wide;p.line(x,top+12,x+(randomAt(i)-.5)*8,top+20+randomAt(i*3)*17,'#39452c',1.8);}
});
let art=null;
const gallery=()=>art||(art={puff:puff(),night:nightSky(),hills:hills(),rows:rows(),tombs:tombs(),earth:earth()});
function fog(x,y,w,h,alpha,tone){
  ctx.globalAlpha=alpha;ctx.drawImage(gallery().puff,x-w/2,y-h/2,w,h);ctx.globalAlpha=1;
}
// Red glass grave lights: x, height above the ground.
const lights=[[306,10],[322,0],[388,0],[470,0],[752,10],[832,0],[894,0],[988,10],[1112,28],[1128,28],[1352,28],[1600,0],[1684,10],[1552,0],[2058,10],[2134,10],[2148,0],[2256,0],[2304,0]];
function light(x,y,i){
  const f=.8+.13*sin(time*9+i*5)+.07*sin(time*23+i);
  glow(x,y-11,44*f,'#ff5a2a66');glow(x,y-13,17*f,'#ffb24ab8');
  box(x-6,y-18,12,18,ink);box(x-4.6,y-16.6,9.2,15.2,vertical(y-17,16,'#ff7a3c','#b5201c','#5e0e12'));
  shape('M'+(x-2.4)+' '+(y-7)+'Q'+(x-1.6)+' '+(y-12)+' '+(x+sin(time*11+i)*1.4)+' '+(y-16*f)+'Q'+(x+2.4)+' '+(y-11)+' '+(x+2.4)+' '+(y-7)+'Z','#ffe9a6');
  line(x-3.4,y-15,x-3.4,y-4,'#ffc9a08c',1.2);box(x-7,y-20,14,3.4,'#c79a4a');
}

lands[4]={
  joint:1880,hint:'Vigyázz, itt mozog a föld!',
  enter(left){
    shelf(left+1000,left+1160,94);shelf(left+1300,left+1460,180);shelf(left+1580,left+1742,252,true);
    return [[640,'digger'],[960,'ghost'],[1240,'crow'],[1490,pick(['shade','smoker'])],[1770,'ghost'],[1995,'digger']]
      .map(([x,kind],i)=>enemy(left+x+(i%5?rand(-25,25):0),kind));
  },
  sky(){
    const a=gallery(),x=camX-start()+margin,lift=452-camY;
    ctx.drawImage(a.night,-x*.07-6,-30+lift*.12,1440,800);
    if(flash>0)box(0,0,W,H,'rgba(206,255,232,'+flash*(.6+.4*sin(time*32))+')');
    ctx.drawImage(a.hills,-x*.16,122+lift*.35,1570,480);
    for(let i=0;i<5;i++)fog(((i*397-time*11-x*.22)%1900+1900)%1900-300,500+18*sin(i*3+time*.2)+lift*.5,900,170,.34);
    // Bats circling above the hill.
    for(let i=0;i<6;i++){
      const u=time*.21+i*1.05,f=sin(time*13+i*4)*7,s=.6+.25*(i%3);
      at(690+sin(u)*(310+i*22)-x*.1,232+sin(u*2+i)*62+i*9,s);
      shape('M0 2Q-7 -5 -10 '+(-4+f*.5)+'Q-17 '+(-9+f)+' -26 '+(-2+f)+'Q-18 '+(1+f*.5)+' -14 6Q-7 2 0 8Q7 2 14 6Q18 '+(1+f*.5)+' 26 '+(-2+f)+'Q17 '+(-9+f)+' 10 '+(-4+f*.5)+'Q7 -5 0 2Z','#0a141a');restore();
    }
    ctx.drawImage(a.rows,-x*.4,72+lift*.62,2010,560);
    for(let i=0;i<4;i++)fog(((i*503+time*17-x*.5)%2000+2000)%2000-360,522+12*sin(i*5+time*.26)+lift*.8,1040,150,.3);
  },
  tick(dt){
    // The scrape of the shovel gives a busy digger away.
    for(const e of enemies){
      if(e.kind!=='digger'||e.active||Math.abs(e.x-hero.x)>700)continue;
      const c=swing(e);if(c>.24&&c-dt*.5<=.24)audio.fx('digScoop');
    }
  },
  floor(){ctx.drawImage(gallery().earth,start()-margin,ground-26,wide,400);},
  back(){
    const left=start();
    ctx.drawImage(gallery().tombs,left-margin,ground-460,wide,480);
    const door=.6+.4*sin(time*1.7);glow(left+1231,ground-78,74,'rgba(96,255,176,'+.3*door+')');
    for(const [x,y] of [[-13,-96],[9,-96]])if(sin(time*.9)>.2&&(time*.37)%1>.06)circle(left+1231+x,ground+y+46,2.6,'#d8ff9c');
    lights.forEach(([x,y],i)=>{if(left+x>camX-60&&left+x<camX+W+60)light(left+x,ground-y,i);});
    for(const [x,y] of [[-156,196],[1058,212]])if(left+x>camX-140&&left+x<camX+W+140)lamp(left+x,ground-y,24,.9);
    // Will-o'-the-wisps over the graves.
    for(let i=0;i<6;i++){
      const x=left+430+i*340+sin(time*.5+i*2)*60,y=ground-128-26*sin(time*.9+i*1.7)-i%2*34,f=.6+.4*sin(time*3.1+i);
      if(x<camX-50||x>camX+W+50)continue;
      glow(x,y,34*f+8,'#6affc46e');circle(x,y,2.4+f,'#eafff2');
    }
  },
  front(){
    for(let i=0;i<7;i++){
      const x=start()-300+((i*463+time*(9+i%3*5))%2900);
      fog(x,ground-12+7*sin(time*.4+i*2),640,86,.2+.06*sin(time*.5+i));
    }
  }
};
foes.digger={hp:120,body:[34,128],sight:520,still:true,fallTime:1.5,tick:tickDigger,draw:digger,drawFall:diggerFall,
  hidden:e=>e.ai==='tunnel'||e.ai==='mound'||e.ai==='dive'&&e.timer<.26,
  onFall(){audio.fx('digGrave');}};
foes.ghost={hp:75,body:[32,138],sight:450,fallTime:1.7,tick:tickGhost,draw:ghost,drawFall:ghostFall,
  hidden:e=>e.ai==='idle',onFall(){audio.fx('ghostFlee');}};
})();
