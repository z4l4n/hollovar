const ink='#070b12', gold='#d3b480', ivory='#efe9d9';
const sky=new Image(), tower=new Image(), logo=new Image(), kitchen=new Image();
kitchen.src='konyha.png';
sky.src='egbolt.png';tower.src='torony.png';logo.src='vajda-studios.svg';
const pi=Math.PI,sin=Math.sin,cos=Math.cos;
const randomAt=i=>{const f=sin(i*78.23+47.172)*43758.54;return f-Math.floor(f);};
const save=()=>ctx.save(),restore=()=>ctx.restore();
function at(x,y,sx=1,sy=sx){save();ctx.translate(x,y);ctx.scale(sx,sy);}
function box(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);}
function shape(d,c,stroke,width=1) {
  const path=new Path2D(d);
  if(c){ctx.fillStyle=c;ctx.fill(path);}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke(path);}
}
function line(x,y,x2,y2,c,w=1){
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();
}
function circle(x,y,r,c,stroke,w=1){
  ctx.beginPath();ctx.arc(x,y,r,0,2*pi);
  if(c){ctx.fillStyle=c;ctx.fill();}
  if(stroke){ctx.lineWidth=w;ctx.strokeStyle=stroke;ctx.stroke();}
}
function glow(x,y,r,c){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'transparent');
  box(x-r,y-r,2*r,2*r,g);
}
function vertical(y,h,...colors){
  const g=ctx.createLinearGradient(0,y,0,y+h);
  colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
  return g;
}
function lamp(x,y,len,s=1){
  at(x,y,s);ctx.rotate(.09+.057*sin(time*1.95+x));
  line(0,0,0,len,ink,2);
  for(let i=0;i<len;i+=7)circle(0,i,2,null,'#181619',1.5);
  ctx.translate(0,len);
  shape('M-3 -5H3L5 1L14 10H11L9 35L12 37L1 44L-2 44L-12 37L-9 35L-11 10H-14L-5 1Z',ink,'#665242');
  box(-8,11,16,22,vertical(11,22,'#cd5214','#ffc063','#ff7711'));
  glow(0,22,89+9*sin(time*6+x),'#fa68146b');
  glow(0,22,39,'#ffa019a8');
  shape('M-3 29Q-5 25 1 17L4 27L2 31H-2Z','#fff8ba');
  for(let i of [-5,5])line(i,10,i*.73,34,'#301d10',1.4);
  line(-9,33,9,33,'#f8ab45');restore();
}
function skyLayer() {
  if(stage===2){
    const scroll=clamp((camX-3300)*.112,0,208);
    ctx.drawImage(kitchen,-scroll,-76,1490,838);
    glow(1300-scroll,466,207+sin(time*6)*10,'#f8721e47');
    box(0,0,W,H,'#0e071233');return;
  }
  const offset=stage===1?145+camX*.084:stage===3?1180+(camX-5400)*.08:stage===finalStage?1290:camX*.084;
  const h=772, y=-camY*.103;
  ctx.drawImage(sky,-offset,y,1372,h);
  at(2744-offset,y,-1,1);ctx.drawImage(sky,0,0,1372,h);restore();
  box(0,0,W,H,'#03132726');
  if(stage===finalStage)box(0,0,W,H,'#52142738');
  if(stage===3)box(0,0,W,H,'#1b3f393d');
  if(flash>0)box(0,0,W,H,'rgba(200,225,255,'+flash*(.6+.4*sin(time*32))+')');
  // Mist between the distant castle and the battlements.
  for(let i=0;i<5;i++){
    at(((i*381+1900-time*13-camX*.28)%1900+1900)%1900-300,535+60*sin(i*31+time*.15),1,.25);
    glow(0,0,420,'#bfdef230');restore();
  }
  for(let i=0;i<8;i++){
    const u=time*.069+i*.177, x=1450-(time*28+90*i+camX*.3)%1680,y=252+sin(u*3)*47+24*sin(i*77);
    at(x,y,.44+randomAt(i)*.45);ctx.rotate(-.16*sin(u*6));
    const a=sin(time*5+i*4)*6;
    shape('M-12 '+a+'Q-6 -4 0 0Q5 -4 12 '+a+'Q6 -1 0 3Q-6 -1 -12 '+a,'#101e27d0');restore();
  }
}
function timber(x,y,w,h,ang) {
  at(x,y);ctx.rotate(ang);
  box(0,0,w,h,vertical(0,h,'#987456','#48352a','#211a1b','#0e1015'));
  for(let i=0;i<100;i++){
    const a=randomAt(i*9)*w,b=randomAt(i*7)*h;
    line(a,b,Math.min(w,a+randStatic(i,8,105)),b+randomAt(i)*2-1,i%3?'#08080b69':'#b2917544',randomAt(i)*1.6);
  }
  line(0,0,w,0,'#a5bac1',2);
  for(let i=0;i<4;i++)line(w-18+i*3,h*.3+i*2,w+randomAt(i)*5,h*.4+i*2,'#483426',1.5);
  restore();
}
function randStatic(i,l,h){return l+randomAt(i)*(h-l);}
function opening(){
  if(camX>590)return;
  ctx.drawImage(tower,-222,-27,550,970);
  ctx.drawImage(tower,0,500,1024,511,-222,942,550,321);
  glow(112,275,68,'#ff9b3136');
  timber(143,565,256,22,-.65);
  timber(127,plank,edge-127,27,0);
  timber(144,plank+28,241,10,0);
  for(const x of [154,236,362,475]){
    box(x,plank-1,12,30,vertical(plank,30,'#67727a','#20272b','#0b0c11'));
    circle(x+6,plank+10,3,'#05080b','#65584b');
    for(let i=0;i<3;i++)line(x-8+i*3,plank-1,x-5+i*3,plank+28,'#695442',1.7);
  }
  lamp(364,plank+33,63,1.1);
  // A taut support chain running back to the masonry.
  for(let i=0;i<27;i++) {
    at(156+i*6.25,249+i*5.7+sin(i/27*pi)*17);
    ctx.rotate(.9-.4*i/27);ctx.scale(1,.51+i%2*.29);
    circle(0,0,5.6,null,'#0b0f14',2.45);line(-4,-4,2,-5,'#72808a',.9);restore();
  }
  circle(157,249,10,'#0d1016','#4c4945',3);
}
function spike(x,y,h) {
  box(x-1.6,y-h,3.2,h,ink);
  at(x,y-h);
  shape('M0 -19L5 -4L1 3L6 -1L4 5H-4L-6 -1L-1 3L-5 -4Z',ink);
  restore();
}
function bridge() {
  const y=ground;
  at(0,y);
  const start=Math.max(0,Math.floor((camX-480)/240));
  for(let i=start;i<=Math.ceil((camX+W-480)/240);i++){
    const x=480+i*240;
    at(x,0);
    if(i>0&&stage!==2){
      save();ctx.globalAlpha=.72;
      line(0,-39,240,-39,ink,5);line(0,-47,240,-47,'#1a2631',3);
      for(let j=0;j<10;j++)spike(12+j*24,0,57);
      restore();
      box(-12,-79,24,80,'#111923');box(-17,-83,34,8,'#202834');
      shape('M-10 -83L0 -107L10 -83Z','#141c26');
    }
    if(i%3===1&&stage!==2){
      at(0,-12);
      box(-4,-196,8,206,ink);
      shape('M-7 -190L0 -240L7 -191L20 -205L8 -180L-8 -180L-20 -205Z',ink);
      shape('M0 -134Q4 -181 55 -184L61 -190L0 -192Z',null,ink,4);
      lamp(54,-187,31,.89);restore();
    }
    ctx.drawImage(tower,70,260,453,425,0,0,241,230);
    box(0,0,241,235,vertical(0,205,'#07111d80','#05080de8','#03050b'));
    for(let j=0;j<4;j++){
      const left=j*60;
      box(left,-1,59,18,vertical(0,16,'#637889','#1c2834','#0c1018'));
      line(left,0,left+59,0,'#94b1c2',2);
      for(let k=0;k<8;k++){
        const a=left+randomAt(k*41+i+j)*44;
        line(a,2+k,a+randomAt(k+17)*15,2+k,'#b8e4f23d',1);
      }
    }
    box(0,20,240,5,'#212a32');box(0,26,240,4,'#05090e');
    shape('M0 39Q75 29 118 106V219H0ZM240 39Q165 29 122 106V219H240Z','#02050a99','#242a2f',3);
    box(106,33,28,185,'#10171e');box(101,39,38,10,'#222831');
    restore();
  }
  restore();
}
function pillars(){
  if(stage!==finalStage)return;
  if(camX<680)return;
  for(let i=12;i<23;i++){
    let x=1700+i*378-camX*.83;
    if(x<-405||x>W+345)continue;
    at(x,ground-camY+15);
    ctx.globalAlpha=.61;
    shape('M-30 20V-730H61V-479Q65 -402 189 -526Q317 -402 320 -479V-730H408V20H335V-243Q333 -333 189 -459Q45 -333 43 -243V20Z','#0a1520');
    box(-40,-273,95,24,'#14202d');box(-50,-291,116,14,'#172431');
    box(-21,-244,13,281,'#1c2831');
    if(i%2===0){
      line(43,-331,149,-331,ink,6);
      shape('M62 -330H138V-123L122 -167L113 -149L98 -93L82 -136L71 -104Z','#511822');
      shape('M98 -286L118 -252L98 -216L78 -252Z',null,'#ad8966',2);
      circle(98,-252,22,null,'#ad8966',2);
    }
    restore();
  }
}
function gate(x,open) {
  at(x,ground);
  const m=open?'#f4dfae':'#cc694e';
  for(let a of [-1,1]) {
    at(0,0,a,1);
    shape('M60 0V-176Q65 -228 0 -283V-312L70 -249L85 -309L105 -214V0Z','#10151e','#38414a',3);
    box(56,-198,55,18,'#222933');box(61,-182,6,182,'#4a4341');
    box(53,-15,63,15,'#27292e');
    restore();
  }
  shape('M-59 0V-177Q-58 -237 0 -281Q58 -237 59 -177V0Z',vertical(-281,281,'#02050a','#04060b',open?'#dca863':'#331623'));
  if(!open)for(let i=-48;i<=48;i+=16)box(i,-213,5,213,'#20222a');
  glow(0,-114,117,open?'#fee6a588':'#c53c243f');
  circle(0,-114,32,'#080d15',m,1.5);
  shape('M0 -160L17 -114L0 -68L-17 -114Z',null,m,2);
  shape('M0 -137L6 -114L0 -91L-6 -114Z',m);
  restore();
}
function sword(angle,enemy,boss){
  at(13,-52);ctx.rotate(angle);
  const c=enemy?'#be6947':'#d5e5e9',len=boss?106:99;
  shape('M6 -5L'+(len-14)+' -3L'+len+' 0L'+(len-12)+' 4L6 6Z',enemy?'#562f30':'#4c6877',c,1.1);
  shape('M9 0L'+len+' 0L'+(len-12)+' 4L9 6Z',enemy?'#fc8663':'#adc3cd');
  line(8,0,len-13,0,'#1c3038',1.3);
  shape('M4 13L7 3L6 -3L4 -13L9 -10L13 -2L12 3L9 11Z',gold,'#201712');
  line(-14,0,6,0,'#462d21',5);
  circle(-15,0,3.8,gold);
  if(boss)for(let i=0;i<5;i++)shape('M'+(15+i*11)+' -5l9 -9l-3 10Z','#9a795f');
  restore();
}
function arcSlash(a,b,r,color){
  at(0,-54);ctx.beginPath();
  ctx.arc(0,0,r,a,b);
  ctx.arc(0,0,r-10,b,a,true);
  ctx.fillStyle=color;ctx.fill();
  ctx.beginPath();ctx.arc(0,0,r+4,a,b);ctx.strokeStyle='#ffeddcc9';ctx.lineWidth=1.6;ctx.stroke();
  restore();
}
function figure(p,npc=false){
  if(creatures[p.kind]){creature(p);return;}
  const boss=p.boss,s=p.scale||1,wind=npc&&p.ai==='wind',swing=npc&&p.ai==='swing';
  const step=p.grounded===false?.64:Math.abs(p.vx)>1?sin(p.walk):0;
  const bob=sin(time*2.75+p.x*.027)*1.4-Math.abs(step)*3;
  const roll=p.dash>0,cut=p.cut>0, h=wind?1-p.timer/p.wind:0;
  const running=!npc&&p.grounded&&!roll&&!cut&&!p.stun&&!p.heal&&Math.abs(p.vx)>150;
  const anim=sin(time*4+p.x*.011)*6+(npc?0:clamp(p.vy*.021,-12,16));
  if((npc||p.grounded)&&!roll){
    at(p.x,p.y,s,s*.126);glow(0,0,59,'#000000dd');restore();
  }
  if(wind){
    const l=p.dir>0?p.x:p.x-p.range,w=p.range;
    box(l,p.y-12,w,12,vertical(p.y-12,12,'#fc542600','#ff462574'));
    box(l,p.y-3,w,2,'#e8724c');box(p.dir>0?l:l+w*(1-h),p.y-4,w*h,3,'#ffecac');
  }
  at(p.x,p.y,s*p.dir,s);
  if(p.land>0&&p.grounded&&!roll)ctx.scale(1+.045*p.land/.16,1-.115*p.land/.16);
  if(p.blink>0)ctx.rotate(-.16*p.blink/.14);
  if(p.perfect>0)glow(0,-60,105,'#ffd89577');
  if(p.inv>0&&!roll&&sin(time*42)<0)ctx.globalAlpha=.5;
  if(scene==='dead'&&!npc){ctx.translate(0,-6);ctx.rotate(-Math.min(1,elapsed*2)*1.42);}
  if(roll){
    ctx.translate(0,-36);ctx.rotate(2*pi*(1-p.dash/.32));ctx.scale(.85,.62);ctx.translate(0,57);
  }
  if(boss){
    glow(0,-92,91,'#fe6a263f');
    circle(0,-94,32,null,'#edb971',.7);circle(0,-94,36,null,'#f4775677',1);
    for(let i=0;i<26;i++){
      const a=i/13*pi+time*.22;
      line(cos(a)*32,sin(a)*32-94,cos(a)*40,sin(a)*40-94,'#e5a464',.55);
    }
  }
  // Individually planted feet and articulated knees.
  if(running)runLegs(p);
  else for(let i of [-1,1]){
    const x=i*(13+step*17),lift=Math.max(0,i*cos(p.walk)*11)*+(Math.abs(p.vx)>1);
    const flight=clamp((p.vy+560)/1190,0,1);
    const y=p.grounded===false?i===1?mix(-26,-3,flight):mix(-6,-19,flight):-lift;
    const knee=x*.65+6+lift*.6+(p.grounded===false?10:0);
    line(i*4,-50+bob,knee,-25+y*.5,ink,16);
    line(knee,-25+y*.5,x,y-6,ink,12);
    at(x,y);
    shape('M-6 0L-5 -12L5 -12L7 -7L14 -4L15 0Z','#090b11','#161d26');
    line(-5,-11,6,-11,'#685549',2);
    restore();
    line(knee+5,-22+y*.5,x+5,y-12,'#637180',1.1);
  }
  if(running){
    ctx.translate(0,-46+4*cos(p.walk*2));ctx.rotate(.57+.045*sin(p.walk*2));ctx.translate(0,46);
    const reach=sin(p.walk)*33;
    line(5,-78,reach,-57,'#101722',13);
    line(reach,-57,reach+23,-63-reach*.45,'#0c101b',11);
    circle(reach+24,-63-reach*.45,6,'#0b111c','#696055');
  }else{
    ctx.translate(0,bob+(p.heal?9:0));
    ctx.rotate(p.stun?-.18:cut&&!archer?(combo===2?-.08:.14):wind?-.11:step&&!archer?.08:0);
  }
  const fl=anim-(Math.abs(p.vx)>1?20:0),tail=-70+fl*.55;
  // Cloak silhouette, fraying edges, folds and a wind-blown silk tie.
  shape('M-7 -94Q-26 -89 -29 -65Q-41 -37 '+(tail-14)+' '+(-30+fl)+'L'+tail+' '+(-24+fl)+'L-60 -14L-51 -19L-48 -11L-35 -19L-44 -8L-26 -17L-23 -11L-12 -17L2 -13L12 -32L0 -81Z',vertical(-90,80,'#111a25','#05070e','#10111b'),'#0c1018',1.4);
  shape('M-12 -85Q-34 -43 '+tail+' '+(-24+fl)+'Q-30 -30 -12 -85M-10 -69Q-23 -36 -43 -21Q-23 -29 -10 -69M-6 -65L-28 -18L-12 -28Z','#1b2430');
  shape('M-12 -89Q-32 -68 -21 -52L-29 -22L-4 -29L6 -21L21 -28L8 -54L16 -80L9 -90Z','#080d16','#121821');
  shape('M-17 -77L7 -84L13 -71L4 -56L-14 -53Z',npc?'#342832':'#1c2633');
  shape('M-11 -52L6 -53L19 -29L9 -22L2 -42L-3 -23L-24 -20Z','#111927');
  line(-17,-80,9,-56,'#503c36',5);line(-17,-81,9,-57,'#9b7955',1);
  line(-16,-51,10,-55,'#46302a',6);line(-16,-54,10,-58,'#aa8d60',1);
  box(3,-58,7,7,'#b49766');box(4,-57,5,4,ink);
  if(!npc){
    const tip=-101+fl*.68;
    shape('M-3 -88C-42 '+(-86+anim)+' -58 '+(-62+fl)+' '+tip+' '+(-75+fl)+'L'+(tip+15)+' '+(-66+fl)+'L'+(tip+5)+' '+(-64+fl)+'Q-67 '+(-57+fl)+' -45 '+(-68+anim)+'Q-18 -81 -5 -77Z','#821e2a');
    shape('M-12 -83Q-55 '+(-56+anim)+' '+(tip+18)+' '+(-55+fl)+'Q-53 '+(-52+fl)+' -5 -81Z','#501727');
  }
  if(npc){
    shape('M-16 -84L-15 -101L-5 -114L10 -108L19 -92L12 -77L3 -74Z','#131722','#b29d7c',1);
    shape('M-13 -99L12 -105L19 -93L3 -95L6 -79L-8 -84Z','#38323a');
    shape('M-8 -93L20 -96L13 -90L3 -89L2 -82Z','#060912');
    shape('M-17 -90L-26 -122L-8 -104L0 -132L8 -104L19 -119L15 -98L-4 -94Z',boss?'#b18c52':'#333039','#bb9970',.85);
    shape('M-16 -81L-37 -86L-26 -67L-12 -66L-7 -76L11 -81L26 -73L21 -61L12 -65L-6 -63Z','#2e2a34','#997956');
    glow(9,-92,wind?33:15,'#ff3e1acc');line(4,-92,16,-94,'#ffb876',2);
  } else {
    shape('M-22 -76Q-22 -91 -16 -101L-15 -110Q-9 -120 3 -120Q14 -119 18 -105L22 -98L15 -95L12 -84L4 -80L-3 -82Z','#0a101a','#334453',1);
    shape('M-19 -85Q-13 -104 4 -113L15 -108Q11 -122 -2 -118Q-17 -115 -19 -85','#1c2734');
    shape('M-13 -91Q-6 -109 14 -108L21 -98L17 -94L12 -85L5 -82L-5 -86Z','#01040a');
    shape('M-14 -90Q-9 -110 12 -111L22 -98L14 -106Q-1 -105 -14 -90','#455565');
    shape('M-22 -83Q-9 -82 1 -89L15 -86L12 -78L-8 -76L-19 -79Z','#631822');
    line(-13,-80,11,-84,'#bd4340',1.6);
    glow(11,-96,8,'#ffd77b82');line(9,-95,14,-96,'#ffdf95',1.35);
    circle(-9,-78,3,gold);
  }
  let angle=.77+.04*sin(time*2);
  if(npc)angle=wind?-1.3-.94*h:swing?-2.25+(1-p.timer/.26)*3.54:.96;
  const progress=clamp((.34-p.cut)/.27,0,1);
  if(cut)angle=combo===2?1.26-progress*3.1:combo===3?-2.76+progress*4.12:-2.6+progress*3.65;
  if(p.parry>0)angle=-1.24;
  if(p.heal)angle=1.68;
  if(archer&&!npc)bow(p,running);
  else if(running){
    const arm=-15-sin(p.walk)*23;
    line(-10,-73,arm-9,-57,'#131d29',13);
    line(arm-9,-57,arm-2,-38,'#1e2b37',10);
    line(arm-7,-50,arm-3,-38,'#877256',2);
    at(arm-14,13);sword(2.41+sin(p.walk)*.15,false,false);restore();
    circle(arm-2,-39,6,ink,'#a89576');
  }else{
  sword(angle,npc,boss);
  shape('M-11 -79L-19 -71L-14 -56L1 -49L14 -47L16 -56L-2 -63L-1 -72Z','#0d141e','#344051',1);
  shape('M-8 -81L-20 -77L-21 -69L-5 -66L1 -73Z','#202a36','#6d7276',1);
  for(let i=0;i<3;i++)line(-8+i*4,-54+i,-4+i*4,-62+i,'#816c53',1.5);
  circle(12,-52,5,'#141620','#a18865');
  }
  if(swing)arcSlash(angle-1.6,angle,boss?122:128,'#fa7849bc');
  if(!archer&&cut&&p.cut<.265){
    if(combo===2)arcSlash(angle,angle+1.6,126,'#ade8ffbd');
    else arcSlash(angle-1.6,angle,combo===3?148:128,combo===3?'#ffe3aabf':'#d3efff9f');
  }
  if(p.parry>0)arcSlash(-1.32,.48,87,'#d7f0ffa8');
  if(wind)glow(6,-80,25+35*h,'#ff60259e');
  if(p.heal)glow(0,-52,85,'#ffaf48a9');
  if(p.blink>0)glow(0,-61,62,'#fffbddcc');
  restore();
  if(npc&&!boss&&p.active){
    const y=p.y-143*s;
    box(p.x-32,y,64,5,ink);box(p.x-31,y+1,62*p.hp/p.max,3,'#c55945');
  }
}
function weather(){
  for(let l=0;l<3;l++){
    ctx.beginPath();
    for(let i=0;i< [650,300,75][l];i++){
      const t=time*(630+l*267+randomAt(i*9)*347);
      const x=((randomAt(i+746*l)*1480-camX*(.5+l*.28)-t*.235)%1480+1480)%1480-90;
      const y=((randomAt(i*53+l)*860+t-camY)%860+860)%860-65;
      const n=(9+l*10)*(.65+.9*randomAt(i+50));
      ctx.moveTo(x,y);ctx.lineTo(x-n*.235,y+n);
    }
    ctx.lineWidth=.77+l*.35;ctx.strokeStyle=['#b8dafa38','#caecff43','#d2e7ff42'][l];ctx.stroke();
  }
  ctx.beginPath();
  for(let i=0;i<126;i++){
    const u=(time*2.65+randomAt(i+88))%1;
    const x=i<39?130+randomAt(i)*366-camX:randomAt(i)*W;
    if(i>38&&x+camX<480)continue;
    const y=(i<39?plank:ground)-camY;
    ctx.moveTo(x-u*8,y-u*(1-u)*26);ctx.lineTo(x-u*8+1,y-u*(1-u)*26-1.6);
  }
  ctx.lineWidth=1.3;ctx.strokeStyle='#bee7fb88';ctx.stroke();
}
function label(str,x,y,size,c=ivory,spacing=0,font='Georgia',align='center') {
  ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=c;
  ctx.font=size+'px '+font;ctx.letterSpacing=spacing+'px';
  ctx.fillText(str,x+(align==='center'?spacing*.5:0),y);ctx.letterSpacing='0px';
}
function jewel(x,y,w,c=gold) {
  at(x,y,w);
  shape('M0 -1.7L1 0L0 1.7L-1 0Z',c);
  restore();
}
function ornament(x,y,w){
  for(const d of [-1,1]){
    at(x,y,d,1);
    line(12,0,w,0,'#c7ab788e');
    line(18,3,w*.52,3,'#c7ab785c');
    jewel(17,0,2.4);restore();
  }
  jewel(x,y,5);circle(x,y,11,null,'#b390606e');
}
function hud() {
  const p=hero;
  save();
  box(0,0,W,127,vertical(0,127,'#000812a8','transparent'));
  at(62,60);
  circle(0,0,30,'#0c1119',gold,1.3);
  circle(0,0,25,null,'#695742');
  shape('M0 -20L4 -7L19 -14L13 -3L5 2L0 18L-5 2L-13 -3L-19 -14L-4 -7Z',gold);
  jewel(0,-2,3.8,ink);
  restore();
  for(let i=0;i<2;i++){
    const w=i?194:244,ratio=i?p.stamina/100:p.hp/p.max;
    at(96,44+i*21);
    box(-1,-1,w+2,14,'#897555');box(0,0,w,12,'#100e14');
    box(2,2,(w-4)*ratio,8,vertical(2,8,...(i?['#a2cdba','#518878']:['#e36756','#8a2330'])));
    jewel(w+4,6,3);restore();
  }
  label(Math.ceil(p.hp)+' / '+p.max,105,30,13,ivory,1,'Georgia','left');
  label('E   ·   Gyógyital   × '+p.potions,101,103,15,gold,.5,'Georgia','left');
  label(zones[stage].toUpperCase(),1230,44,17,ivory,3,'Georgia','right');
  label('ESC   Szünet'+(audio.muted?'      M   Néma':''),1230,74,13,gold,1,'Arial','right');
  if(p.slow>0){
    label('BULLET TIME',640,46,19,'#c7ffdc',4);
    box(537,67,206,5,'#102319');box(539,68,202*p.slow/slowDuration,3,'#87ffc0');
  }
  if(stage===0&&p.x<665){
    box(0,H-122,W,122,vertical(598,122,'transparent','#03060cdd'));
    label('A D   Futás     SPACE   Ugrás     '+(archer?'J   Lövés előre':'J   Vágás     Q   Hárítás')+'     SHIFT   Kitérés     E   Gyógyítás',640,669,17,ivory,1,'Arial');
  }else if(cleared&&stage<finalStage){
    label('Lépj a fénybe   ›',640,633,26,ivory,2);
  }else if(stage===1&&p.x<2290) {
    label('Ugorj át a vagonok között!     SPACE',640,645,19,ivory,1);
  }
  const boss=enemies.find(e=>e.boss&&e.active);
  if(p.perfect>0)label(p.parried?'HÁRÍTÁS':'TÖKÉLETES KITÉRÉS',640,153,20,gold,3);
  else if(p.pickup>0)label('+1 GYÓGYITAL',640,153,20,gold,3);
  if(!boss&&!cleared&&enemies.every(e=>e.x<camX)){
    label('‹   Ellenfél maradt mögötted',640,653,20,gold);
  }
  if(boss) {
    label(boss.kind==='crawler'?'A KÚSZÓ':'FINGÓS TATA',640,612,22,ivory,5);box(320,639,640,12,gold);box(321,640,638,10,ink);
    box(323,642,634*boss.hp/boss.max,6,'#b53734');
    jewel(315,645,6);jewel(965,645,6);
  }
  restore();
}
function roleChoice(){
  label('1   KARDOS',538,619,16,archer?'#8a949e':gold,2,'Arial');
  label('2   ÍJÁSZ',742,619,16,archer?gold:'#8a949e',2,'Arial');
  jewel(640,617,4);
  const x=archer?742:538;
  line(x-47,638,x+47,638,gold);
}
function menu() {
  const mid=640;
  if(scene==='title'){
    box(0,428,W,292,vertical(428,292,'transparent','#030610a6','#03060af2'));
    save();ctx.shadowBlur=15;ctx.shadowColor='#030710';
    label('HOLLÓVÁR',mid,551,77,ivory,14);
    roleChoice();
    label('ENTER   /   KEZDÉS',mid,682,16,'#e9d8b8',4,'Arial');
    restore();return;
  }
  if(scene==='intro'||scene==='play')return;
  box(0,0,W,H,'#02060de0');
  if(scene==='gift'){
    label('Válassz áldást',mid,140,48,ivory,3);ornament(mid,200,137);
    choices.forEach(([name,a,b,type],i)=>{
      const x=317+i*323,lit=selected===i;
      box(x-147,241,294,249,lit?gold:'#635846');
      box(x-146,242,292,247,lit?'#23232a':'#0b111a');
      if(lit)glow(x,295,140,'#d58a3636');
      at(x,300);circle(0,0,26,null,gold);ctx.rotate(gifts.findIndex(g=>g[3]===type)*pi/6);
      jewel(0,0,12);jewel(0,0,7,ink);jewel(0,0,3);restore();
      label(name,x,368,27,lit?ivory:gold,1);
      label(a,x,419,17);label(b,x,444,17);
      label(String(i+1),x,517,17,gold);
    });
    label('A  /  D    Választás          ENTER    Elfogadás',mid,599,16,'#eee1ce',1,'Arial');
    label('A kapun átlépve 25 életerőt visszanyersz.',mid,647,16,gold);
  } else if(scene==='pause'){
    label('SZÜNET',mid,137,47,ivory,9);ornament(mid,196,157);
    const rows=[['A  /  D','Futás'],['Space','Ugrás'],['J  /  Bal kattintás','Támadás'],['Shift  /  Jobb kattintás','Kitérés'],['E','Gyógyital'],['M',audio.muted?'Hang be':'Hang ki'],['F','Teljes képernyő']];
    rows[1][0]='Space  /  W  /  ↑';
    rows.splice(3,0,['S  /  ↓','Leugrás a felső pallóról']);
    if(archer)rows[2][1]='Lövés előre (nyomva tartható)';
    else rows.splice(3,0,['Q','Hárítás']);
    rows.forEach(([key,act],i)=>{label(key,606,244+i*36,20,gold,0,'Georgia','right');label(act,674,244+i*36,20,ivory,0,'Georgia','left');});
    label('ESC    VISSZA',mid,601,17,gold,3,'Arial');
  }else{
    label(scene==='dead'?'ELBUKTÁL':'KITISZTULT A LEVEGŐ',mid,222,scene==='dead'?60:44,scene==='dead'?'#d16955':ivory,7);
    ornament(mid,289,198);
    label('Legyőzött ellenfelek   '+kills+'       /       Rekord   '+record,mid,350,23);
    label('Összegyűjtött lelkek   '+souls+'       ·       Kezdő életerő   +'+rank()*5,mid,408,20,gold);
    label(rank()===10?'Elérted a legmagasabb szintet.':'Minden harmadik lélek után 5 életerővel erősebben térsz vissza.',mid,458,17);
    label('ENTER    ÚJ MENET',mid,571,16,ivory,3,'Arial');
    roleChoice();
  }
}
function jointPickup(){
  at(joint.x,joint.y+4*sin(3*time));
  glow(0,0,66,'#3eff858c');
  circle(0,0,33,null,'#7effb295',1.5);
  for(let i=0;i<5;i++){
    const a=1.2566*i+time*1.6;
    jewel(36*cos(a),36*sin(a),2.1,'#a4ffca');
  }
  ctx.rotate(-.43);
  shape('M-25 -3L19 -7L23 0L19 7L-25 3Z',ivory,'#233c2c',1.5);
  line(-16,-4,-16,4,'#937457',2);
  line(-12,2,15,-3,'#a79c8a',1);
  shape('M19 -6L25 -4L24 5L19 6L21 0Z','#fa5528');
  glow(22,0,12,'#ffb84ab3');
  shape('M24 -7C40 -19 17 -18 33 -31',null,'#e1fff2cb',2);
  restore();
}
function draw(){
  ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
  box(0,0,W,H,'#030406');
  if(scene==='logo'){
    save();ctx.globalAlpha=clamp(Math.min(elapsed/.65,(3.9-elapsed)/.7),0,1);
    ctx.drawImage(logo,348,214,584,292);restore();return;
  }
  save();
  if(shake)ctx.translate(rand(-shake,shake),rand(-shake,shake));
  skyLayer();pillars();
  at(-camX,-camY);
  opening();
  if(stage===1)train();else bridge();
  for(const l of ledges){
    if(l.left>camX+W||l.right<camX)continue;
    const w=l.right-l.left;
    at(l.left,l.y);
    for(const x of [13,w-19]){
      box(x,7,9,ground-l.y-7,'#15141a');
      line(x+3,17,w/2,80,'#231d20',8);
      line(x+8,7,x+8,ground-l.y,'#554746',1.5);
    }
    timber(0,0,w,14,0);
    for(const x of [11,w-21]){
      box(x,-1,12,17,'#24313b');circle(x+6,6,2,gold);
    }
    if(l.potion){
      at(w/2,-27+sin(time*3)*4);
      glow(0,-2,49,'#ffb74292');
      shape('M-5 -16H5V-8Q18 7 6 12H-6Q-18 7 -5 -8Z','#bf3f23','#ffe6a3',2);
      box(-6,-19,12,5,gold);circle(-4,1,2.4,ivory);restore();
    }
    restore();
  }
  if(camX+W>gates[stage]-121)gate(gates[stage],cleared);
  if(joint&&scene!=='intro'&&scene!=='title')jointPickup();
  if(warning>.50&&warning<.86){
    at(enemies[0].x-46,ground-81,-.77,.77);ctx.globalAlpha=.6;
    crawler(enemies[0],0,0);restore();
  }
  for(const e of fallen){
    const f=1-e.life/.47;
    at(e.x+e.dir*f*45,e.y);ctx.globalAlpha=1-f;
    ctx.rotate(e.dir*Math.min(1,f*1.65)*(e.kind==='jeep'?.25:1.47));
    ctx.translate(-e.x,-e.y);figure(e,true);restore();
  }
  for(const e of enemies)if(e.kind==='beaver')turboTree(e);
  for(const e of enemies)if(e.x<camX+W+170)figure(e,true);
  figure(hero);
  missileLayer();
  for(const cloud of clouds)smokeCloud(cloud);
  for(const m of motes){
    ctx.globalAlpha=Math.max(0,m.life/m.ttl);
    line(m.x,m.y,m.x-m.vx*.028,m.y-m.vy*.028,m.color,m.size);
  }
  restore();if(stage!==2)weather();restore();
  const v=ctx.createRadialGradient(640,342,216,640,342,760);
  v.addColorStop(0,'#00081700');v.addColorStop(1,'#01040cbd');box(0,0,W,H,v);
  if(hero.slow>0&&scene==='play'){
    save();
    ctx.globalAlpha=Math.min(1,hero.slow*2.7);
    ctx.globalCompositeOperation='color';box(0,0,W,H,'#19f878da');
    ctx.globalCompositeOperation='screen';box(0,0,W,H,'#00502c48');
    restore();
  }
  if(red)box(0,0,W,H,'rgba(155,15,12,'+red*.42+')');
  if(scene==='play')hud();
  menu();
  if(scene==='title'&&elapsed<1)box(0,0,W,H,'rgba(3,4,6,'+(1-elapsed)+')');
  canvas.style.cursor=['title','logo','gift','dead','won','pause'].includes(scene)?'pointer':'none';
}
let lastFrame;
function frame(now) {
  let dt=lastFrame?Math.min(.075,(now-lastFrame)*.001):0;
  lastFrame=now;
  audio.update(enemies.some(e=>e.boss&&e.active)&&scene==='play',warning>0);
  if(scene!=='pause'&&scene!=='gift'){
    if(freeze>0)freeze-=dt;
    else while(dt>0){
      const step=Math.min(1/90,dt);
      tick(step);dt-=step;
      if(scene==='gift'||freeze>0)break;
    }
  }
  draw();
  requestAnimationFrame(frame);
}
Promise.all([sky.decode(),tower.decode(),logo.decode(),kitchen.decode()]).then(()=>requestAnimationFrame(frame));
// A full stride with separate contact, recoil, passing and flight poses.
const stride=[
 [24,-1,22,-25],[7,0,17,-23],[-14,-1,2,-23],[-35,-7,-13,-27],
 [-44,-22,-17,-30],[-30,-33,-2,-29],[-7,-26,20,-38],[21,-16,27,-37]
];
function runLegs(p){
  const phase=p.walk*4/pi;
  for(let i=0;i<2;i++){
    const t=(phase+4*i)%8,a=stride[Math.floor(t)],b=stride[(Math.floor(t)+1)%8];
    const [x,y,kx,ky]=a.map((v,j)=>mix(v,b[j],t%1));
    const col=i?'#151d29':'#070910';
    line(0,-46+4*cos(p.walk*2),kx,ky,'#070a12',18);
    line(kx,ky,x,y-5,'#050810',14);
    line(kx,ky,x,y-6,col,10);
    line(0,-46+4*cos(p.walk*2),kx,ky,col,13);
    at(x,y-5);ctx.rotate(x<0?.85:-.08);
    shape('M-7 5V-8H6L8 -2L15 2V5Z',col,'#090d14',2);line(-5,-6,5,-6,'#a17c55',2);
    restore();
  }
}
function bow(p,run){
  at(run?-19:0,run?-54:-66);
  ctx.rotate(run?2.36:scene==='play'||scene==='pause'?p.bowAngle:.51);
  const a=run?19:37,b=run?a-12:p.cut>0?16:-9;
  line(0,-9,a,0,'#192535',11);line(0,-11,a,-3,'#626974',1.4);
  line(-7,-8,-21,6,ink,11);line(-21,6,b,0,'#263141',9);
  at(a,0);
  shape('M-18 -49C-13 -33 10 -30 0 0C10 30 -13 33 -18 49',null,'#26171a',6);
  shape('M-18 -49C-13 -33 10 -30 0 0C10 30 -13 33 -18 49',null,'#d3a25e',2.4);
  line(-18,-48,b-a,0,'#c7c9bd');line(-18,48,b-a,0,'#c7c9bd');
  circle(0,0,6,'#211d1b',gold);
  if(!run&&!p.cut){
    line(b-a,0,22,0,'#e1d3ac',2);
    shape('M29 0L19 -4V4Z','#a6b6c3');
  }
  restore();restore();
}
function missileLayer(){
  for(const a of arrows){
    at(a.x,a.y);ctx.rotate(Math.atan2(a.vy,a.vx));
    line(-70,0,1,0,'#dbbc82',2.2);line(-102,0,-13,0,'#f9d09e77',1.5);
    shape('M5 0L-8 -5V5ZM-56 0L-66 -5H-76L-71 0L-76 5H-66Z','#f0f3db');restore();
  }
}
function smokeCloud(m){
  at(m.x,m.y,Math.sign(m.vx),1);
  ctx.globalAlpha=clamp(2.5-m.age,0,1);
  if(m.gas){
    glow(0,0,104,'#ccff3977');
    for(let i=0;i<15;i++){
      const f=i*5.6+m.age*11;
      const r=10+randomAt(i)*13;
      const x=38-i*7,y=sin(f)*13+4;
      circle(x,y,r,i%2?'#7b9b26cb':'#accc39b8','#d7ec6a69',1);
      if(i%3===0)circle(x-4,y-8,3,'#dafb78');
    }
    for(let i=0;i<4;i++){
      const f=(m.age*2+i/4)%1;
      circle(-24+i*17,-10-f*29,3+f*4,null,'#e4ff88ae',1.6);
    }
    restore();return;
  }
  glow(0,0,93,'#99fc4d8c');
  for(let i=0;i<22;i++){
    const f=i*5+time*3;
    circle(cos(f)*24-i*1.3,sin(f)*16,10+randomAt(i)*15,i%2?'#a1cf6b64':'#31594484');
    circle(cos(f)*33,sin(f)*26,1.8,'#dcff9a');
  }
  restore();
}
function crow(e,h,lunge){
  const walk=sin(e.walk*2.7),bob=e.vx?Math.abs(walk)*7:sin(time*4)*2;
  for(const i of [-1,1]){
    const x=i*(14+walk*7);
    line(x,-19,x,0,'#ad8452',4);line(x,-4,x+10,-1,'#caa46d',3);
  }
  at(lunge*48,-bob);ctx.rotate(-h*.2+lunge*.12);
  shape('M-29 -38L-77 -44L-66 -36L-79 -37L-44 -22Z','#060b17','#455160');
  shape('M-25 -78Q14 -108 35 -77Q57 -58 43 -28Q31 -6 -5 -11Q-54 -12 -48 -47Q-42 -68 -25 -78Z','#0a101c','#475469',1.8);
  shape('M-22 -70Q13 -81 29 -64Q23 -50 31 -48Q12 -18 -33 -28L-50 -19L-45 -30L-65 -21L-48 -45Z','#1e263b');
  for(let j=0;j<5;j++)shape('M-42 '+(-49+j*5)+'q32 -1 46 -14q-10 15 -46 14','#344156');
  shape('M-22 -77L-36 -94L-16 -87L-22 -97L1 -89L19 -87L36 -69L17 -58L-12 -67Z','#0b0f18');
  shape('M27 -72Q57 -74 69 -57L37 -60L56 -53L31 -54Z','#7c8790','#111519',2);
  glow(16,-74,15,'#ff5532');circle(16,-74,3,'#ffdd8c');
  line(6,-80,25,-76,'#03060a',3);
  at(50,-60);ctx.rotate(h*-.53-lunge*.15);
  line(-6,0,17,0,'#60351d',7);line(13,-9,13,9,gold,4);
  shape('M16 -5L73 -1Q62 10 16 7Z','#c7d7e0','#526373');
  line(17,-2,67,-1,'#fff');restore();restore();
}
function smoker(e,h,lunge){
  const a=sin(time*3)*2;
  for(let i of [-1,1]){
    const x=i*(14+sin(e.walk)*9);
    line(0,-55,x,-7,'#191826',17);line(x-4,-4,x+12,-4,'#352628',8);
  }
  at(0,a);
  shape('M-19 -87L14 -88L23 -45L33 -24L-30 -30Z','#245348','#d2a965',2);
  shape('M-19 -83L11 -85L23 -50L-20 -71Z','#a53d2c');
  line(-20,-72,20,-50,'#dfaf41',5);
  for(let j=0;j<11;j++){
    const x=-21+j*3;
    shape('M'+x+' -112q-19 25 '+(-13+j*.3+a)+' 57',null,j%2?'#1a1220':'#382224',5);
  }
  // Two hands support the vessel, two lift the hose.
  for(const [x,y,ex,ey,tx,ty] of [[-18,-76,-46,-62,-46,-45],[-19,-59,-29,-32,-48,-22],[15,-76,39,-60,22,-88],[15,-58,30,-32,45,-57]]){
    line(x,y,ex,ey,'#392830',12);line(ex,ey,tx,ty,'#754232',9);
    circle(tx,ty,5.6,'#91573c',gold,1.6);
  }
  at(-47,-21);
  shape('M-15 0Q-19 -12 -5 -18L-3 -28H3L5 -18Q19 -12 15 0Z','#32736a',gold,2);
  line(0,-50,0,-18,gold,4);
  shape('M-11 -52L-5 -43H5L11 -52Z','#973e21',gold,2);
  line(-9,-9,9,-9,gold,2);circle(0,-52,5,'#f17832');
  glow(0,-53,18+h*41,'#ffa219cb');restore();
  shape('M-47 -50C-15 -62 60 14 44 -62Q40 -80 18 -90',null,'#170f19',6);
  shape('M-47 -50C-15 -62 60 14 44 -62Q40 -80 18 -90',null,'#b5864e',2);
  at(4+lunge*8,-99);
  circle(0,0,18,'#814932','#151522',2);
  shape('M-14 3L6 10L18 6L12 24L-12 16Z','#170f18');
  shape('M-27 -6Q-33 -31 -9 -32Q12 -34 21 -10Z','#27614d','#0d1219',2);
  line(-28,-13,16,-16,'#bd3c31',7);line(-25,-8,20,-10,'#edc345',4);
  line(5,-3,15,-5,'#181316',4);circle(11,-2,1.9,'#e6be65');
  circle(15,8,2+h*2,ink);restore();
  if(h)glow(23,-91,h*41,'#a7ed62ab');
  restore();
}
function crawler(e,h,lunge){
  const phase=e.walk*1.52;
  at(lunge*64-h*14,0);
  for(let i of [-1,1]){
    const wave=sin(phase)*i,knee=-52+wave*16,ankle=knee-26;
    line(-22,-29,knee,-12,'#27242c',14);
    line(knee,-12,ankle,-10,'#80726b',10);
    line(ankle,-10,ankle-12,-4,'#baa48a',8);
    for(let j=0;j<4;j++)circle(ankle-10-j*2,-4+j*.45,2,'#d6b69e');
  }
  at(0,2*sin(phase*2)-h*6);
  shape('M-45 -33Q-23 -61 15 -52L39 -38L27 -15L9 -10L13 -18L-11 -8L-5 -18L-42 -14Z','#241e23','#746452',2);
  for(let j=0;j<8;j++)line(-34+j*7,-35-10*sin(j*.41),-26+j*7,-20,'#534537',3);
  at(42+lunge*15,-34);ctx.rotate(h*.23);
  shape('M-16 -1Q-20 -28 6 -21L21 -10L18 11L1 14L-15 6Z','#aba08b','#372935',2);
  shape('M-26 8Q-21 -31 8 -24L19 -16L3 -17L11 -4L-1 -11L-3 15L-15 8L-17 19Z','#110e13');
  shape('M4 3L25 1L20 12L4 13Z','#3c1011');
  for(let j=0;j<5;j++)shape('M'+(6+j*3.4)+' 3l2 5l1 -5Z',ivory);
  shape('M4 8L24 '+(10+h*10)+'L11 '+(15+h*10)+'Z','#b39b86');
  glow(11,-6,17,'#fc2f13bd');circle(11,-6,2.4,'#ffdb93');
  restore();restore();
  for(let i of [-1,1]){
    const f=sin(phase)*i,x=41+f*33,y=-4-Math.max(0,i*cos(phase))*9;
    line(8,-38,3+f*25,-15,'#443933',14);
    line(3+f*25,-15,x,y,'#8e8279',8);
    for(let k=0;k<4;k++)line(x,y-3+k*1.6,x+15-k*2,y+2,'#b6a48c',2);
  }
  restore();
}
function creature(e){
  if(e.kind==='crawler'&&!e.active&&!e.life)return;
  const h=e.ai==='wind'?1-e.timer/e.wind:0;
  const lunge=e.ai==='swing'?sin(e.timer/.26*pi):0;
  at(e.x,e.y,e.dir,1);
  if(h){
    box(0,-2,e.range,2,'#e65b3b91');box(0,-3,e.range*h,3,'#ffe091');
    glow(18,-60,42*h,'#fc49146b');
  }
  if(e.blink>0)ctx.rotate(-.12*e.blink/.14);
  creatures[e.kind](e,h,lunge);
  if(e.blink>0)glow(0,-50,74,'#fffae8c1');
  restore();
  if(e.active&&!e.boss){
    const barY=e.y-(e.ai==='flop'?90:151);
    box(e.x-32,barY,64,5,ink);box(e.x-31,barY+1,62*e.hp/e.max,3,'#c55945');
  }
}
const creatures={crow,smoker,crawler,granny,bike,jeep,cucu,beaver,tata};
function tata(e,h){
  const firing=e.ai==='blast',turned=e.ai==='wind'||firing;
  const lift=firing?1:Math.min(1,h*1.5);
  const stride=e.vx?sin(e.walk):0;
  const recoil=firing?Math.max(0,sin(e.timer*13))*8:0;
  at(0,0,turned?-1:1,1);
  // Rubber boots, with the back heel lifted during the wind-up.
  for(const i of [-1,1]){
    const up=i<0?lift:0;
    const x=i*(24+17*stride)-15*up,y=-37*up-(e.vx?Math.max(0,i*cos(e.walk))*12:0);
    line(13*i,-81,x,y-37,'#27222b',32);
    at(x,y);ctx.rotate(-up*.46);
    shape('M-18 -60H16L13 -20Q17 -15 29 -13L35 -7V0H-19V-10L-15 -21Z',
      vertical(-59,58,'#6a8040','#34472b','#1f3022'),ink,3);
    box(-19,-62,36,7,'#caa04d');line(8,-49,7,-23,'#94a965',3);
    line(-19,-3,34,-3,'#11161b',7);
    for(let j=-16;j<=31;j+=8)box(j,-3,5,4,'#070d0e');
    restore();
  }
  at(recoil,-83+3*sin(time*2.7)+3*Math.abs(stride));ctx.rotate(lift*.31);
  // Checked work shirt, suspenders and high-waisted trousers.
  const shirt='M-42 -69Q-73 -55 -59 -8Q-66 20 -29 25L47 20Q84 7 61 -37L36 -69Z';
  shape(shirt,'#923d32','#271920',3);
  save();ctx.clip(new Path2D(shirt));
  for(let i=-75;i<78;i+=18){
    line(i,-72,i+8,26,'#341d26a6',7);
    line(-70,i,75,i-6,'#36192391',8);
    line(i-6,-72,i+2,26,'#ecae624f',1.7);
  }
  restore();
  for(const i of [-1,1]){
    line(i*32,-66,i*39,1,'#35292a',11);
    line(i*32,-66,i*39,1,'#aa804f',5);
    box(i*39-6,-9,12,11,gold);
  }
  shape('M-59 -1Q6 10 67 -8L59 20Q-11 38 -53 21Z','#292631','#161621',2);
  line(-56,2,54,-2,'#674531',8);box(0,-6,16,12,gold);
  // Thick, tapered beard and a peaked flat cap.
  at(1,-90);ctx.rotate(-lift*.26);
  shape('M-31 -14Q-41 21 -20 36L25 37L43 9L34 -19Z','#ca8761','#281b21',2.4);
  circle(-23,9,10,'#b06952',ink,2);
  shape('M-21 -1L-14 15L5 22L37 13L46 32Q49 61 34 85L32 72L18 104L12 87L2 99L-3 72L-12 77L-16 46L-25 20Z',
    vertical(8,94,'#35252a','#17131c','#090a10'),'#110e18',2);
  for(let i=0;i<6;i++){
    const a=-15+i*10;
    shape('M'+a+' 30q-4 18 '+(12-i*3)+' '+(34+18*sin(i*.7)),null,i%2?'#544047':'#443539',2);
  }
  line(4,4,36,4,'#3a2b29',3);
  for(const x of [11,34]){
    circle(x,5,10,'#291d21','#c9a771',2);
    circle(x+3,5,3,e.double?'#fa5d27':'#ffce70');
    line(x-7,-7,x+7,-4,'#b0a393',5);
  }
  shape('M-3 20Q12 9 23 19Q41 9 50 23Q30 29 22 22Q10 32 -5 25Z','#514048');
  circle(24,13,9,'#d97852','#643028',1.4);
  shape('M-39 -8L-35 -26Q-13 -50 21 -38L49 -19L34 -10L-29 -1Z',
    vertical(-41,40,'#a28b67','#6a5946','#372e2a'),'#19141b',3);
  shape('M-13 -13Q29 -26 58 -13L63 -8Q34 -6 15 -8L-26 -1Z','#362c29','#18151c',2);
  shape('M-30 -14Q-21 -34 0 -39Q17 -34 26 -20M-9 -16Q-8 -32 0 -39',null,'#53463a',2);
  restore();
  line(-46,-52,-61,-20,'#53232b',24);line(-61,-21,-34,1,'#7d322d',23);
  circle(-32,1,11,'#cc865d','#381e22',2);
  line(-34,-3,-27,2,'#955337',2);
  restore();
  if(turned)glow(-55,-71,25+35*lift,'#ceff5899');
  restore();
}
function cucu(e,h){
  const flop=e.ai==='flop',rise=e.ai==='rest'?clamp((e.timer-.62)/.42,0,1):0;
  const u=flop?clamp(1-e.timer/flopDuration,0,1):0;
  const down=flop?1:rise||h**3,beat=u*6*pi;
  const bob=flop?Math.abs(cos(beat/2))*13:Math.abs(sin(e.walk))*3;
  const tilt=-down*1.39+(flop?.22*sin(beat):.04*sin(time*4));
  if(flop)fishBuff(flopDuration-e.timer,e.dir);
  if(flop){
    at(0,-12,1,.21);
    ctx.beginPath();ctx.arc(0,0,103,beat-2.6,beat);
    ctx.strokeStyle='#c2f9f3b3';ctx.lineWidth=7;ctx.stroke();restore();
  }
  // The hips slide across the tiles while the two feet sweep in alternating arcs.
  at(0,-44-bob);
  for(const i of [-1,1]){
    const stride=sin(e.walk)*i,phase=beat+i*1.14;
    const x=mix(i*16+stride*12,56+38*cos(phase),down);
    const y=mix(37+bob-Math.max(0,i*cos(e.walk)*9),-8+29*sin(phase),down);
    const kx=x*.55+7,ky=y*.45-12*down;
    line(0,0,kx,ky,'#141727',22);line(kx,ky,x,y,'#171926',17);
    line(kx+4,ky,x+3,y-3,'#5d6381',2);
    at(x,y);ctx.rotate(down*(.88+.66*cos(phase)));
    shape('M-9 -6H7L18 1V6H-9Z','#d47734',ink,2);line(-9,6,18,6,ivory,3);restore();
  }
  ctx.rotate(tilt);
  shape('M-26 -45Q-52 -40 -48 3L-32 6L-16 -23L28 -20L45 -1Q53 -28 24 -48Z','#124c54',ink,3);
  for(const i of [-1,1]){
    const x=i*41,y=-3+down*(i===1?-31:16);
    line(i*29,-36,x,y,'#256d72',16);circle(x,y,8,'#ce8663',ink,1.5);
  }
  shape('M-22 -53Q-39 -74 -44 -46L-29 -31Q-48 -11 -34 9Q-4 18 37 10Q51 -14 26 -46Z',
    vertical(-56,69,'#409394','#18636a','#0d3f51'),ink,2.4);
  shape('M-17 -5H19L29 6H-24Z','#123f4a','#498e8e');
  line(-33,9,34,10,'#0e2429',5);
  at(3,-21,e.dir,1);
  ctx.font='bold 22px Arial';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle='#fff0c7';ctx.fillText('cucu',0,0);restore();
  at(3,-69);ctx.rotate(flop?.18*sin(beat):.07);
  shape('M-24 -6Q-25 -27 3 -26Q23 -23 24 -3Q37 17 10 23Q-23 27 -24 -6Z','#e7a075','#251826',2);
  circle(-20,4,6,'#cf825d');circle(22,6,3,'#bd6555');
  for(let i=0;i<8;i++)circle(-20+i*6,-12-11*sin(i*.46),9-i%3,'#392431','#231c26',1);
  shape('M-21 -10Q0 -17 24 -10L33 -14Q25 -22 3 -21L-24 -17Z','#ec8b37',ink,1.5);
  for(const x of [3,20]){
    line(x-4,-6,x+4,-4,'#352229',2.4);
    if(flop)line(x-4,1,x+3,-2,ink,2);else circle(x,0,2.5,ink);
  }
  if(flop)circle(12,13,5,'#4e1723');
  else shape('M3 11Q12 16 19 10',null,'#632e2a',2);
  restore();restore();
}
// A brief proc flash. The glowing fish and its name pop in and fade out together.
const fishFlash=.78;
function fishBuff(t,dir){
  if(t>=fishFlash)return;
  const pop=Math.exp(-t*14),wave=1-Math.exp(-t*7);
  at(0,-158-22*t,dir*(1+.6*pop),1+.6*pop);
  ctx.globalAlpha=clamp(Math.min(t*28,(fishFlash-t)/.3),0,1);
  glow(0,0,128,'#0060ffa8');glow(0,0,58+34*pop,'#169fffed');
  circle(0,0,36+46*wave,null,'#8bdfff66',2.4-1.6*wave);
  for(let i=0;i<12;i++){
    const a=pi*i/6+t*.9,r=46+6*wave,l=i%2?9:19;
    line(r*cos(a),r*sin(a),(r+l)*cos(a),(r+l)*sin(a),'#adeaff',i%2?1.2:2);
  }
  ctx.shadowColor='#36aaff';ctx.shadowBlur=16;
  for(const i of [-1,1]){
    at(i*(8*wave),0,i,1);
    shape('M66 -47Q104 0 66 47Q84 0 66 -47Z',vertical(-47,94,'#2b8cff','#e3fbff','#2b8cff'));
    shape('M84 -29Q106 0 84 29Q95 0 84 -29Z','#7fcfff');
    restore();
  }
  at(0,0,1.3*dir,1.3);
  shape('M-16 -8Q-4 -21 8 -22L15 -12M-4 9L5 22L15 10','#1179ff','#a2e8ff',2);
  shape('M-18 0Q5 -30 32 0Q6 29 -18 3L-34 15Q-27 0 -34 -15Z',
    vertical(-16,32,'#d4faff','#308aff','#0039ab'),'#d2faff',2.4);
  shape('M12 -9Q5 0 12 9M-2 -3L-9 5L1 3',null,'#d2faff',2);
  circle(19,-3,3.8,ink,'#e1faff',1.5);
  restore();
  ctx.font='bold 30px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.letterSpacing='2px';ctx.lineJoin='round';
  ctx.strokeStyle='#04122e';ctx.lineWidth=7;ctx.strokeText('Döglődő hal',1,-76);
  ctx.fillStyle=vertical(-90,28,'#ffffff','#c9f3ff','#4fb2ff');ctx.fillText('Döglődő hal',1,-76);
  restore();
}
function turboTree(e){
  if(e.ai==='idle'||(e.ai==='rest'&&e.timer<.82))return;
  const growth=e.ai==='grow'?clamp(1-e.timer/.72,0,1):1;
  if(e.ai==='plant'){
    const u=clamp(1-e.timer/.38,0,1);
    at(e.x+e.dir*(23+28*u),ground-46+u*41-21*sin(pi*u));
    glow(0,0,32,'#bcff51bf');circle(0,0,7,'#e1ca66','#663e22',2);
    shape('M0 -3Q-14 -6 -11 -17Q1 -18 0 -3M0 -3Q13 -2 14 -14Q1 -14 0 -3','#a9fb5a',ink);
    restore();return;
  }
  const cutting=e.ai==='gnaw',fall=e.ai==='fall';
  if(cutting||fall){
    at(e.root,ground,e.fallDir,1);
    box(0,-6,treeLength,6,'#cb3e27b0');
    for(let i=0;i<6;i++)shape('M'+(21+i*52)+' -13l12 9l-12 8l5 -8Z','#ffcb82');
    restore();
  }
  at(e.root,ground-13);
  if(e.ai==='rest')ctx.globalAlpha=clamp((e.timer-.82)/.48,0,1);
  ctx.rotate(e.angle*(e.fallDir||1));
  ctx.scale(.18+growth*.82,Math.max(.01,growth*(1+.11*sin(growth*pi))));
  const notch=cutting?e.chips*3:0;
  shape('M-20 12L-14 -87L-13 -178L-54 -227L-45 -232L-6 -197L3 -269L11 -262L8 -163L48 -206L55 -199L12 -139L18 9Z','#69452f','#211b1b',3);
  for(let j=0;j<4;j++)line(-11+j*7,-6,-7+j*4,-139,'#b07945',1.7);
  if(notch){
    at(0,0,e.dir,1);
    shape('M-20 -33L'+(-18+notch)+' -20L-20 -11Z','#ffd187',ink,1.3);restore();
  }
  for(let i=0;i<18;i++){
    const x=sin(i*2.39)*(70-i*2),y=-194-i*5.2;
    circle(x,y,25+8*cos(i*3),'#162a26','#0a1519',2);
    circle(x-3,y-9,19+7*cos(i*3),i%2?'#426643':'#305743');
    shape('M'+x+' '+y+'q-7 -18 10 -16q2 12 -10 16','#88a84a');
  }
  if(e.ai==='grow')glow(0,-treeLength+40,95,'#cbff6788');
  restore();
}
function beaver(e){
  const gnaw=e.ai==='gnaw',bite=gnaw?sin(e.timer*37):0;
  const crouch=e.ai==='plant'?1-e.timer/.38:gnaw?.8:0;
  const step=sin(e.walk)*8;
  at(-25,-26);ctx.rotate(.13*sin(time*6));
  shape('M-1 -5Q-71 -34 -68 -5Q-64 23 -4 9Z','#4a3330','#19191f',3);
  for(let i=0;i<6;i++)line(-62+i*8,-10,-53+i*8,6,'#896248',2);
  restore();
  for(const i of [-1,1]){
    at(i*(16+step),-4);shape('M-10 3V-10H4L13 2Z','#774227',ink,2);restore();
  }
  at(0,-47+crouch*11+Math.abs(step)*.32);
  shape('M-34 32Q-55 18 -35 -20Q-11 -48 14 -19Q45 -10 33 31Q3 46 -34 32Z',
    vertical(-26,65,'#bf713e','#854121','#472824'),'#22191a',3);
  shape('M0 32Q-12 5 10 -8Q29 -3 29 26Z','#d8965c');
  at(10+5*bite,-26+22*crouch);ctx.rotate(.29*crouch);
  circle(-18,-17,10,'#79412b',ink,2);circle(-18,-17,5,'#cd7747');
  circle(1,0,25,'#9b552d',ink,2);
  circle(13,-6,7,ivory);circle(16,-5,4,ink);line(4,-16,20,-11,ink,3);
  for(let i=0;i<2;i++)box(19+i*8,10+bite*3,7,14,'#fff0c4');
  circle(20,7,11,'#e4ad75');circle(28,0,6,ink);
  for(let i=0;i<3;i++)line(14,6+i*3,-4,4+i*6,'#513531',1.2);
  restore();
  line(-10,-2,20,10,'#613423',16);circle(22,9,8,'#b57242',ink,2);
  restore();
}
function train(){
  const y=ground;
  const k=(trainDist+camX*.7)%535;
  for(let i=0;i<4;i++){
    at(camX+i*535-k,ground);
    box(-8,-460,16,729,'#14202aae');
    box(-61,-435,122,10,'#14202aae');
    shape('M-54 -435Q214 -319 481 -435',null,'#131c25a8',3);
    restore();
  }
  box(camX,y+172,1280,20,'#070d17');
  for(let i=0;i<29;i++)box(camX+i*49-trainDist%49,y+182,37,8,'#35363a');
  for(const [l,r] of roofs){
    const w=r-l;
    at(l,y);
    box(0,11,w,164,vertical(11,164,'#182633','#311f22','#0f111b'));
    box(0,0,w,25,vertical(0,25,'#bbc7c8','#314156','#0b111a'));
    box(4,27,w-8,3,'#ab8653');box(4,131,w-8,3,'#ab8653');
    const count=Math.floor(w/62);
    for(let i=0;i<count;i++){
      const x=(i+.5)*w/count;
      box(x-24,42,48,79,ink);
      box(x-21,45,42,73,vertical(44,72,'#e2af66','#5c3c28','#1e1a20'));
      line(x,42,x,121,ink,3);line(x-24,70,x+24,70,ink,4);
      if(i%2)glow(x,65,58,'#ff983e4a');
    }
    for(let i of [36,w-36]){
      circle(i,153,31,ink,'#424450',4);
      at(i,153);ctx.rotate(trainDist/31);
      for(let j=0;j<5;j++){ctx.rotate(pi/5);line(-27,0,27,0,'#37363d',3);}
      circle(0,0,9,'#9b7955');restore();
    }
    for(let i=9;i<w;i+=29)circle(i,14,2,'#61717a');
    restore();
  }
}
function granny(e,h,lunge){
  const swing=e.ai==='swing',w=sin(e.walk*1.6);
  for(let i of [-1,1]){
    const x=i*(22+w*8);
    line(x,-19,x,-4,'#9b795a',12);line(x-6,-4,x+12,-4,'#19121a',9);
  }
  at(lunge*17,-2+Math.abs(w)*2);
  shape('M-28 -102Q-46 -94 -39 -70Q-64 -46 -54 -14Q-2 0 57 -11Q45 -33 49 -52Q49 -69 27 -89Q19 -109 -28 -102Z','#45263c','#171422',3);
  shape('M-22 -90L18 -98Q52 -68 43 -48L52 -20Q32 -8 -9 -17Q-30 -46 -10 -67Z','#b7a481','#291c22',2);
  for(let i=0;i<6;i++){
    const x=1+(i%2)*25,y=-65+Math.floor(i/2)*19;
    for(let j=0;j<5;j++)circle(x+cos(j*1.257)*3,y+sin(j*1.257)*3,2,'#763343');
    circle(x,y,1.9,'#dab65f');
  }
  shape('M-39 -68Q-2 -57 46 -65L46 -58Q-2 -49 -39 -61Z','#632435');
  at(-3,-102);ctx.rotate(-h*.68+.07*sin(time*2.7));
  circle(-24,-31,17,'#898289','#2b1f26',2);
  circle(-18,-35,9,'#c7beb2');
  circle(-6,-11,28,'#b3a99e','#281e29',2.4);
  shape('M-19 -14Q-4 -14 5 -34L23 -21L27 -2Q34 25 6 22Q-23 23 -19 -14Z','#bd8867','#301b20',2);
  circle(-12,-1,6,'#a95747');circle(22,-6,4,'#a95747');
  for(const x of [0,19]){
    circle(x,-10,7,'#231720','#65443c',1);
    circle(x+2,-11,1.6,'#ffe391');line(x-6,-19,x+5,-20,'#534446',2);
  }
  shape('M-9 0Q7 9 26 -2Q17 30 -9 0Z','#410f19','#64151b',2);
  shape('M-6 2Q7 9 23 0Q13 17 -6 2Z','#f1e4c9');
  for(let j=0;j<5;j++)line(2+j*4,5,3+j*4,8,'#623d32');
  if(swing){circle(10,9,10,'#370e17');line(6,5,14,5,ivory,3);}
  circle(-17,-2,4,'#dab775');
  restore();
  line(-28,-87,-37,-59,'#5b3045',22);
  line(-37,-59,15,-59,'#bd8867',13);
  at(13,-63);ctx.rotate(swing?-1.86+clamp(1-e.timer/.26,0,1)*2.37:-.77-h*1.37);
  line(0,0,98,0,'#2c1715',11);line(0,0,98,0,'#9c5d35',7);
  at(104,0,1.52,1);circle(0,0,15,'#af7041','#35211d',2);
  circle(3,0,9,'#684029');restore();circle(0,0,9,'#b98362');restore();
  if(swing)arcSlash(-1.6,.19,141,'#eeaa6677');
  restore();
}
function jeep(e,h){
  const rush=e.ai==='rush',lampOn=rush||h>.28;
  at(0,(rush?2:h)*sin(time*38));
  if(lampOn){
    shape('M64 -66L390 -138V0L64 -47Z','#ffc25829');
    shape('M121 -61L405 -98V-8L121 -51Z','#ffe29633');
  }
  box(-103,-47,215,29,ink);
  for(const x of [-80,57,104]){
    at(x,-24,x===104?.72:1,1);ctx.rotate(e.walk);
    circle(0,0,25,'#070a0d','#303438',2);
    for(let i=0;i<16;i++){
      ctx.rotate(pi/8);line(20,0,25,0,'#1c2123',4);
    }
    circle(0,0,14,'#5e6361','#bdbaa3',2);circle(0,0,9,'#292f34');
    for(let i=0;i<5;i++){ctx.rotate(pi*.4);circle(6,0,1.8,'#bfb598');}
    restore();
  }
  shape('M-122 -35L-119 -80L-108 -119L9 -122L74 -118L99 -83L134 -74L136 -32H87Q78 -71 47 -55Q30 -49 27 -29H-50Q-58 -67 -92 -54L-109 -32Z',vertical(-121,93,'#adc0aa','#637e65','#354b40','#202d29'),ink,3);
  shape('M-112 -83L-103 -113L-59 -114V-82ZM-53 -82V-114H5L20 -82ZM13 -114L69 -112L91 -83L30 -82Z','#101923','#c1c9b9',1.8);
  shape('M-105 -85L-101 -110L-74 -111L-97 -85ZM32 -112L53 -111L78 -85L57 -85Z','#42617288');
  line(-58,-80,-54,-35,'#141e1d',2);line(22,-80,24,-33,'#141e1d',2);
  line(-116,-64,36,-63,'#99ac95',2);box(-47,-76,16,4,ink);box(-123,-72,9,18,'#b62d21');
  box(-128,-40,24,7,'#858983');box(-51,-34,75,5,'#a1a494');
  // Skeleton in the front side window.
  circle(-18,-101,11,'#e1ddc2');box(-22,-100,13,13,'#e1ddc2');
  for(const x of [-18,-9]){circle(x,-100,3.8,ink);circle(x,-100,1.5,'#fc5427');}
  line(-19,-91,-9,-91,'#31212c',1.5);
  line(-24,-85,8,-91,ivory,4);line(4,-96,12,-82,'#49504d',4);
  box(15,-89,14,10,'#22292b');
  shape('M31 -80L99 -82L135 -74H65Z','#94a791');
  box(62,-73,75,39,'#0c1415');box(57,-37,85,9,'#8e928c');
  for(let i=0;i<5;i++)line(82,-65+i*4,117,-65+i*4,'#75837b',1.8);
  for(const x of [72,126]){
    box(x-6,-73,12,5,'#ffa035');
    circle(x,-57,10,lampOn?'#ffebac':'#939c95','#414744',2);
    if(lampOn){glow(x,-57,48+13*h,'#ffb03dbd');circle(x,-57,6,ivory);}
  }
  // Counter-mirror the plate when the vehicle travels left.
  at(99,-33,e.dir,1);
  box(-41,-11,82,22,ink);box(-39,-9,78,18,'#eee8cd');
  label('AUE 420',0,1,16,ink,.5,'Arial');
  restore();restore();
}
function bike(e,h){
  const rush=e.ai==='rush';
  at(0,rush?sin(time*45)*1.8:0);
  for(const x of [-51,54]){
    at(x,-26);ctx.rotate(e.walk);
    circle(0,0,27,'#0a0a11','#45444a',2);
    circle(0,0,18,'#25272c','#8d7863',3);
    for(let j=0;j<6;j++){ctx.rotate(pi/6);line(-16,0,16,0,'#8e7862',1.8);}
    circle(0,0,7,'#191b22','#636472');restore();
  }
  if(rush){
    shape('M-65 -43L-119 -47L-96 -43L-143 -39L-67 -36Z','#f25718');
    glow(-85,-43,59,'#fe56198b');
  }
  shape('M-87 -58L-49 -62L-13 -50L13 -75L42 -69L23 -25H-17L-41 -50L-84 -49Z','#5f2029','#15111b',4);
  for(let i=0;i<3;i++)line(-23,-38+i*6,14,-38+i*6,'#77747a',3);
  line(-74,-33,-14,-25,'#8a877c',7);
  line(54,-26,27,-84,'#918b82',6);
  line(31,-75,18,-87,'#19161e',5);
  circle(44,-69,11,'#e6ba71','#271922',3);
  if(h||rush)shape('M45 -75L310 -128V0L44 -61Z','#ffc56e2e');
  glow(47,-69,42+h*72,'#ffb039bc');circle(48,-70,5,'#fff9bf');
  const lean=rush?15:0;
  line(-21,-63,-27+lean,-101,'#160f19',22);
  for(let j=0;j<4;j++)line(-31+lean-j*2,-94+j*7,-15+lean-j*1.5,-90+j*7,'#c4b598',3);
  line(-26+lean,-99,1,-77,'#d0c1a8',7);line(1,-77,28,-83,'#d0c1a8',6);
  line(-23,-62,3,-50,ink,13);line(3,-50,-12,-29,'#161622',13);
  at(-21+lean,-114);ctx.rotate(.25);
  shape('M-16 -5Q-14 -23 3 -19Q19 -17 17 -3L12 5L14 17L-4 18L-9 7Z','#e1d3b6','#1b1520',2);
  shape('M-15 -4Q-4 -8 19 -3Q19 -25 -5 -21Q-19 -21 -15 -4Z','#252431','#a54132',2);
  for(const x of [0,13]){circle(x,1,5,ink);circle(x,1,2,'#ff5328');}
  line(-2,11,13,11,ink,1.7);
  for(let j=0;j<4;j++)line(j*4,9,j*4,15,ink);
  restore();restore();
}
