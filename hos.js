// The hero: street clothes of today with one of three far too large heads, or one of five whole looks.
// Everything looks right, figure() in art.js mirrors.
const coat=['#2b3443','#181e2a','#0c1018'],cargo='#39414a',cargoDark='#23292f',hoodie='#7c1d29';
// The five looks after the three heads: drawing only, the joints and the weapon stay where they are.
const OTTER=3,BONES=4,HOOD=5,PUFF=6,TRAMP=7;
const fur=['#8a5a32','#6b4428','#4a2d18'],bone='#ece6d0',puffPink=['#ffd3e6','#f6a9cb','#d97aa8'],skin='#e8b48c';
// Arm and hand colours of each look: [arm, running arm, hand].
function armColors(){
  return {[OTTER]:[fur[1],fur[2],'#4a2d18'],[BONES]:[bone,'#d8d0b4','#d8d0b4'],[HOOD]:['#131d29','#101722','#0b111c'],
    [PUFF]:[puffPink[1],puffPink[2],puffPink[1]],[TRAMP]:[skin,'#d9a27a','#e2a982']}[head]||[coat[0],'#141a25','#22262c'];
}
function lookTrouser(hip,knee,foot,front){
  save();ctx.lineCap=ctx.lineJoin='round';
  if(head===OTTER){
    for(const [grow,col] of [[5,ink],[0,front?fur[0]:fur[1]]]){line(...hip,...knee,col,16+grow);line(...knee,...foot,col,12.5+grow);}
    line(mix(hip[0],knee[0],.3)+3,mix(hip[1],knee[1],.3),knee[0]+3,knee[1],'#a87648',2);
  }else if(head===BONES){
    for(const [grow,col] of [[4,ink],[0,front?bone:'#bdb59e']]){line(...hip,...knee,col,5.5+grow);line(...knee,...foot,col,4.5+grow);}
    circle(...knee,4.6,front?bone:'#bdb59e',ink,1.6);circle(...hip,5.5,'#bdb59e',ink,1.4);
  }else if(head===HOOD){
    line(...hip,...knee,ink,16);line(...knee,...foot,ink,12);
    line(knee[0]+5,knee[1]+3,foot[0]+5,foot[1]-2,'#637180',1.1);
  }else if(head===PUFF){
    for(const [grow,col] of [[5,ink],[0,front?puffPink[1]:puffPink[2]]]){line(...hip,...knee,col,15+grow);line(...knee,...foot,col,13+grow);}
  }else{
    // Bare shins under torn shorts.
    for(const [grow,col] of [[5,ink],[0,front?skin:'#c9946e']])line(...knee,...foot,col,11+grow);
    const short=[mix(hip[0],knee[0],1.08),mix(hip[1],knee[1],1.08)];
    for(const [grow,col] of [[5,ink],[0,front?'#5d6522':'#454b18']])line(...hip,...short,col,18+grow);
    if(front){
      circle(mix(hip[0],knee[0],.45)+2,mix(hip[1],knee[1],.45),3.4,'#b9a35a');
      circle(mix(hip[0],knee[0],.8)-3,mix(hip[1],knee[1],.8),2.6,'#b9a35a');
    }
    const a=Math.atan2(knee[1]-hip[1],knee[0]-hip[0]);
    at(...short);ctx.rotate(a-pi/2);shape('M-11 -2L-7 7L-3 0L1 8L5 0L9 6L11 -2Z',front?'#5d6522':'#454b18',ink,1.4);restore();
  }
  restore();
}
function lookTrainer(x,y,turn,front){
  at(x,y);ctx.rotate(turn);
  if(head===OTTER){
    shape('M-8 0V-9Q0 -13 8 -8L17 -3Q19 1 15 1H-8Z',front?fur[2]:'#3a2414',ink,2);
    for(const t of [6,11,16])line(t,-2,t+2,1,'#2a180c',1.6);
  }else if(head===BONES){
    for(const t of [-4,2,8,13])line(-6,-6,t,-1,front?bone:'#bdb59e',3);circle(-6,-7,4,front?bone:'#bdb59e',ink,1.2);
  }else if(head===HOOD){
    shape('M-6 0L-5 -12L5 -12L7 -7L14 -4L15 0Z','#090b11','#161d26');line(-5,-11,6,-11,'#685549',2);
  }else if(head===PUFF){
    shape('M-9 0Q-10 -12 2 -12Q16 -10 17 -2Q17 1 13 1H-9Z',front?puffPink[1]:puffPink[2],ink,2);line(-7,-1,14,-1,'#e48ab3',2);
  }else{
    shape('M-8 0V-9Q-2 -12 4 -9L14 -5Q18 -2 16 1H-8Z',front?skin:'#c9946e',ink,1.8);
    for(const t of [9,12.5,15.5])circle(t,-2,1.8,front?'#f0c4a0':'#d0a080',ink,.8);
  }
  restore();
}
function lookCoat(fl){
  if(head===OTTER){
    const t=fl*.6;
    shape('M-12 -46Q-40 -40 '+(-58+t)+' '+(-14+fl*.3)+'Q'+(-70+t)+' '+(-4+fl*.3)+' '+(-62+t)+' '+(-2+fl*.3)+'Q-40 -14 -8 -34Z',vertical(-46,46,fur[1],fur[2]),ink,2.2);
    shape('M-15 -88Q-28 -72 -24 -50Q-20 -36 -10 -32H12Q24 -40 21 -62Q18 -82 8 -89Z',vertical(-89,58,...fur),ink,2.4);
    shape('M-2 -84Q14 -78 14 -60Q12 -42 2 -38Q-6 -50 -6 -66Z','#e8d2b0',ink,1.4);
    for(const [x,y] of [[-16,-70],[-18,-56],[-12,-44]])line(x,y,x+5,y+3,'#a87648',1.6);
  }else if(head===BONES){
    line(-3,-88,-3,-44,ink,8);line(-3,-88,-3,-44,bone,4);
    for(let i=0;i<4;i++){const y=-80+i*8,w=15-i*1.5;shape('M-3 '+y+'Q'+(-3-w)+' '+(y+2)+' '+(-3-w+3)+' '+(y+7),null,ink,5);shape('M-3 '+y+'Q'+(-3+w)+' '+(y+2)+' '+(-3+w-3)+' '+(y+7),null,ink,5);
      shape('M-3 '+y+'Q'+(-3-w)+' '+(y+2)+' '+(-3-w+3)+' '+(y+7),null,bone,2.6);shape('M-3 '+y+'Q'+(-3+w)+' '+(y+2)+' '+(-3+w-3)+' '+(y+7),null,bone,2.6);}
    shape('M-15 -50Q-3 -42 10 -50L12 -40Q-3 -34 -16 -40Z',bone,ink,2);
    shape('M-14 -88Q-3 -92 10 -88',null,ink,6);shape('M-14 -88Q-3 -92 10 -88',null,bone,3);
    glow(-3,-66,16,'#7fe8ff30');
  }else if(head===HOOD){
    const tail=-70+fl*.55,anim=fl;
    shape('M-7 -94Q-26 -89 -29 -65Q-41 -37 '+(tail-14)+' '+(-30+fl)+'L'+tail+' '+(-24+fl)+'L-60 -14L-51 -19L-48 -11L-35 -19L-44 -8L-26 -17L-23 -11L-12 -17L2 -13L12 -32L0 -81Z',vertical(-90,80,'#111a25','#05070e','#10111b'),'#0c1018',1.4);
    shape('M-12 -85Q-34 -43 '+tail+' '+(-24+fl)+'Q-30 -30 -12 -85M-10 -69Q-23 -36 -43 -21Q-23 -29 -10 -69M-6 -65L-28 -18L-12 -28Z','#1b2430');
    shape('M-12 -89Q-32 -68 -21 -52L-29 -22L-4 -29L6 -21L21 -28L8 -54L16 -80L9 -90Z','#080d16','#121821');
    shape('M-17 -77L7 -84L13 -71L4 -56L-14 -53Z','#1c2633');
    shape('M-11 -52L6 -53L19 -29L9 -22L2 -42L-3 -23L-24 -20Z','#111927');
    line(-17,-80,9,-56,'#503c36',5);line(-17,-81,9,-57,'#9b7955',1);
    line(-16,-51,10,-55,'#46302a',6);line(-16,-54,10,-58,'#aa8d60',1);
    box(3,-58,7,7,'#b49766');box(4,-57,5,4,ink);
    const tip=-101+fl*.68;
    shape('M-3 -88C-42 '+(-86+anim)+' -58 '+(-62+fl)+' '+tip+' '+(-75+fl)+'L'+(tip+15)+' '+(-66+fl)+'L'+(tip+5)+' '+(-64+fl)+'Q-67 '+(-57+fl)+' -45 '+(-68+anim)+'Q-18 -81 -5 -77Z','#821e2a');
    shape('M-12 -83Q-55 '+(-56+anim)+' '+(tip+18)+' '+(-55+fl)+'Q-53 '+(-52+fl)+' -5 -81Z','#501727');
  }else if(head===PUFF){
    circle(4,-68,44,vertical(-112,88,...puffPink),ink,3);
    shape('M-30 -86Q-24 -104 -4 -108',null,'#ffffffa0',3);
  }else{
    // Bare belly, an open ragged vest and a rope for a belt.
    shape('M-13 -86Q0 -90 13 -84L17 -54Q14 -40 0 -40Q-14 -40 -15 -54Z',vertical(-90,52,'#f0c09a',skin,'#c98e66'),ink,2);
    for(const [x,y] of [[-2,-74],[4,-70],[0,-64],[6,-60],[-4,-58]])line(x,y,x+2,y+3,'#8a8a8a',1.2);
    circle(2,-50,1.8,'#a0603c');
    shape('M-14 -88Q-24 -66 -20 -40L-16 -34L-12 -40L-8 -33L-4 -42L-6 -64Q-7 -80 -4 -88Z',vertical(-88,56,'#a8782e','#8a5c1e','#6a4414'),ink,2);
    shape('M10 -86Q20 -74 18 -56L16 -40L12 -46L9 -38L8 -60Q8 -76 6 -86Z','#7a5018',ink,2);
    for(const [x,y,r] of [[-14,-60,4],[-11,-46,3],[13,-62,3]])circle(x,y,r,'#c9a44a90');
    line(-15,-43,17,-41,ink,5);line(-15,-43,17,-41,'#c8b37a',3);
  }
}
function lookHead(which){
  if(which===OTTER){
    circle(-8,-40,5,fur[1],ink,1.8);circle(8,-42,5,fur[1],ink,1.8);
    shape('M-20 -10Q-26 -34 -6 -44Q14 -48 24 -34Q34 -28 32 -18Q30 -6 16 -4Q-8 2 -20 -10Z',vertical(-48,46,...fur),ink,2.6);
    shape('M10 -22Q22 -28 32 -20Q32 -8 18 -6Q8 -8 10 -22Z','#e8d2b0',ink,1.6);
    shape('M26 -25Q32 -26 33 -21Q30 -18 26 -20Z',ink);
    circle(13,-31,3.2,ink);circle(14,-32,1,'#ffffff');
    line(20,-15,26,-13,ink,1.6);
    for(const [a,b] of [[-17,-12],[-13,-17],[-9,-21]]){line(24,a+4,40,b+2,'#f4ead6',1);}
  }else if(which===BONES){
    shape('M-18 -12Q-26 -36 -6 -46Q16 -50 24 -32Q28 -22 24 -16L22 -8Q8 -4 -10 -6Z',vertical(-50,46,'#fbf7ea',bone,'#b9b19a'),ink,2.6);
    shape('M2 -8L24 -10L22 2Q10 6 0 2Z',bone,ink,2);
    for(let i=0;i<5;i++)line(4+i*4,-9,4+i*4,-3,ink,1.4);
    shape('M6 -34Q14 -38 20 -32Q20 -24 12 -24Q6 -26 6 -34Z','#0b0d12',ink,1.2);
    glow(13,-29,8,'#7fe8ff88');circle(13,-29,1.8,'#bff4ff');
    shape('M22 -22L26 -16L21 -16Z','#0b0d12');
    shape('M-12 -38L-6 -30L-10 -24',null,'#8e8670',1.4);
  }else if(which===HOOD){
    ctx.translate(-2,84);
    shape('M-22 -76Q-22 -91 -16 -101L-15 -110Q-9 -120 3 -120Q14 -119 18 -105L22 -98L15 -95L12 -84L4 -80L-3 -82Z','#0a101a','#334453',1);
    shape('M-19 -85Q-13 -104 4 -113L15 -108Q11 -122 -2 -118Q-17 -115 -19 -85','#1c2734');
    shape('M-13 -91Q-6 -109 14 -108L21 -98L17 -94L12 -85L5 -82L-5 -86Z','#01040a');
    shape('M-14 -90Q-9 -110 12 -111L22 -98L14 -106Q-1 -105 -14 -90','#455565');
    shape('M-22 -83Q-9 -82 1 -89L15 -86L12 -78L-8 -76L-19 -79Z','#631822');
    line(-13,-80,11,-84,'#bd4340',1.6);
    glow(11,-96,8,'#ffd77b82');line(9,-95,14,-96,'#ffdf95',1.35);
    circle(-9,-78,3,gold);
  }else if(which===PUFF){
    // The round body is the head too, its face sits on the front.
    shape('M-24 -20L-30 -46L-8 -30Z',puffPink[1],ink,2.2);shape('M-24 -24L-27 -40L-13 -30Z','#3b2433');
    shape('M14 -30L26 -50L30 -24Z',puffPink[1],ink,2.2);shape('M17 -30L25 -44L27 -27Z','#3b2433');
    shape('M-2 -26Q-10 -36 2 -40Q12 -40 8 -30Q4 -26 0 -30',null,ink,4.4);shape('M-2 -26Q-10 -36 2 -40Q12 -40 8 -30Q4 -26 0 -30',null,puffPink[0],2.4);
    for(const x of [12,32]){circle(x,4,8.5,'#ffffff',ink,2);circle(x+2,5,5.5,'#2f7fa8');circle(x+2,5,2.6,ink);circle(x,2,2,'#ffffff');}
    shape('M18 20Q22 24 26 20',null,ink,2);
    glow(40,16,9,'#ff7fae90');glow(4,16,7,'#ff7fae70');
  }else{
    // Bald and grinning, with a big grey beard.
    shape('M-14 -16Q-24 -14 -22 -24Q-20 -32 -14 -28',null,'#cfcfcf',5);
    shape('M-18 -10Q-24 -34 -6 -46Q14 -52 24 -36Q30 -26 26 -14Q20 -2 4 -2Q-12 -2 -18 -10Z',vertical(-50,48,'#f6caa4',skin,'#c98e66'),ink,2.6);
    circle(-8,-22,5,'#d9a07a',ink,1.6);
    shape('M2 -37Q10 -42 16 -36M17 -37Q23 -41 28 -35',null,'#f4f4f0',4);
    circle(11,-30,2.4,ink);circle(23,-30,2.4,ink);
    shape('M17 -28L22 -20L16 -19',null,'#a86a44',2);
    shape('M-10 -16Q-12 4 -2 22Q8 38 18 26Q30 16 30 -4Q28 -14 22 -14Q16 -8 8 -10Q0 -16 -10 -16Z',vertical(-16,50,'#f2f2ee','#cfcfcf','#a9a9a9'),ink,2);
    for(const [x,y] of [[0,0],[6,10],[14,4],[10,18],[20,12]])line(x,y,x+1,y+6,'#9a9a9a',1.2);
    shape('M8 -12Q16 -2 26 -12Q24 -4 16 -2Q10 -4 8 -12Z','#5a1414',ink,1.4);shape('M12 -8Q16 -4 21 -8Q18 -4 14 -5Z','#d8283a');
    box(13,-12,3,3,'#f4f0e0');
  }
}
function lookTop(which){
  if(which===OTTER){circle(0,0,11,fur[1],ink,2);circle(-5,-8,3,fur[2]);circle(-5,8,3,fur[2]);circle(9,0,3,'#e8d2b0');}
  else if(which===BONES){circle(0,0,10.5,bone,ink,2);line(-4,-4,2,1,'#8e8670',1.4);circle(6,-3,2,'#0b0d12');circle(6,3,2,'#0b0d12');}
  else if(which===HOOD){circle(0,0,12,'#0a101a','#334453',2);circle(3,0,6,'#01040a');circle(5,0,1.6,'#ffdf95');}
  else if(which===PUFF){circle(0,0,13,puffPink[1],ink,2);shape('M-2 0Q-6 -6 0 -8Q6 -8 4 -2',null,ink,2.4);}
  else{circle(0,0,11,skin,ink,2);circle(-2,0,7,'#f6caa4');circle(9,0,4,'#cfcfcf');}
}
// Baggy trouser leg with a side pocket, gathered over a fat trainer.
function trouser(hip,knee,foot,front){
  if(head>=OTTER){lookTrouser(hip,knee,foot,front);return;}
  const c=front?cargo:cargoDark;
  for(const [grow,col] of [[5,ink],[0,c]]){
    save();ctx.lineCap=ctx.lineJoin='round';
    line(...hip,...knee,col,16+grow);line(...knee,...foot,col,12.5+grow);restore();
  }
  if(!front)return;
  const x=mix(hip[0],knee[0],.8),y=mix(hip[1],knee[1],.8);
  at(x,y);ctx.rotate(Math.atan2(knee[0]-hip[0],hip[1]-knee[1]+50)*-.5);shape('M-5 -6H6V5H-5Z','#4b555f',ink,1.3);line(-5,-3,6,-3,'#6b7680',1.3);restore();
}
function trainer(x,y,turn,front){
  if(head>=OTTER){lookTrainer(x,y,turn,front);return;}
  at(x,y);ctx.rotate(turn);
  shape('M-8 0V-11Q-2 -15 5 -12L9 -7L17 -4Q19 0 16 1H-8Z',front?'#e9e6df':'#a9a8a6',ink,2);
  shape('M-7 -11L4 -12L7 -8L-1 -5Z','#b3262e');line(-8,0,16,0,'#ffffff',2.6);line(-8,2,16,2,ink,1.3);restore();
}
function heroRunLegs(p){
  const phase=p.walk*4/pi,hip=-46+4*cos(p.walk*2);
  for(let i=0;i<2;i++){
    const t=(phase+4*i)%8,a=stride[Math.floor(t)],b=stride[(Math.floor(t)+1)%8];
    const [x,y,kx,ky]=a.map((v,j)=>mix(v,b[j],t%1));
    trouser([0,hip],[kx,ky],[x,y-9],i);trainer(x,y,x<0?.85:-.08,i);
  }
}
function heroFigure(p){
  const step=p.grounded===false?.64:Math.abs(p.vx)>1?sin(p.walk):0,s=p.scale||1;
  const bob=sin(time*2.75+p.x*.027)*1.4-Math.abs(step)*3;
  const phase=swingPhase(p),fist=weapon.id==='fist',axe=weapon.id==='axe';
  const easeAt=(start,end)=>smooth(clamp((phase-start)/(end-start),0,1));
  const wind=easeAt(0,.27),sweep=easeAt(.27,.68),returning=easeAt(.68,1);
  const extend=easeAt(.24,.5)*(1-easeAt(.56,1));
  const roll=p.dash>0,cut=p.cut>0,running=p.grounded&&!roll&&!cut&&!p.stun&&!p.heal&&Math.abs(p.vx)>150;
  const anim=sin(time*4+p.x*.011)*6+clamp(p.vy*.021,-12,16);
  if(p.grounded&&!roll){at(p.x,p.y,s,s*.126);glow(0,0,59,'#000000dd');restore();}
  at(p.x,p.y,s*p.dir,s);
  if(p.land>0&&p.grounded&&!roll)ctx.scale(1+.045*p.land/.16,1-.115*p.land/.16);
  // Ironed flat by a dustbin, then popping back into shape.
  if(p.flat>0){const k=Math.min(1,p.flat*3.4);ctx.scale(1+.75*k+.1*sin(p.flat*30)*(1-k),1-.8*k);}
  if(p.burn>0){glow(0,-50,80,'#ff8a2e70');for(let i=0;i<4;i++)flame(-18+i*12,-24-i%2*34,.62+.16*sin(time*19+i));}
  if(p.perfect>0)glow(0,-60,105,'#ffd89577');
  if(p.inv>0&&!roll&&sin(time*42)<0)ctx.globalAlpha=.5;
  if(scene==='dead'){ctx.translate(0,-6);ctx.rotate(-Math.min(1,elapsed*2)*1.42);}
  if(roll){ctx.translate(0,-36);ctx.rotate(2*pi*(1-p.dash/.32));ctx.scale(.85,.62);ctx.translate(0,57);}
  if(running)heroRunLegs(p);
  else for(const i of [-1,1]){
    const x=i*(13+step*17),lift=Math.max(0,i*cos(p.walk)*11)*+(Math.abs(p.vx)>1),flight=clamp((p.vy+560)/1190,0,1);
    const y=p.grounded===false?i===1?mix(-26,-3,flight):mix(-6,-19,flight):-lift;
    const knee=x*.65+6+lift*.6+(p.grounded===false?10:0);
    trouser([i*4,-48+bob],[knee,-26+y*.5],[x,y-10],i>0);trainer(x,y,p.grounded===false?.3:0,i>0);
  }
  if(running){
    ctx.translate(0,-46+4*cos(p.walk*2));ctx.rotate(.45+.045*sin(p.walk*2));ctx.translate(0,46);
    const reach=sin(p.walk)*33;
    limb([[4,-76],[reach,-57],[reach+20,-62-reach*.45]],11,armColors()[1]);circle(reach+22,-63-reach*.45,5.6,armColors()[2],ink,1.6);
  }else{
    ctx.translate(0,bob+(p.heal?9:0));
    ctx.rotate(p.stun?-.18:cut?(-.12*wind+.29*sweep)*(1-returning):step?.08:0);
  }
  heroCoat(anim-(Math.abs(p.vx)>1?20:0));
  at(2,-84);ctx.rotate(running?-.3:p.heal?-.35:.03*sin(time*2.1));heroHead(head);restore();
  const ready=scene==='heads'?-1.12:(axe?-.82:.33)+.04*sin(time*2);
  let angle=ready;
  const reverse=combo===2&&!axe;
  if(cut){
    const from=reverse?1.32:axe?-2.65:-2.2,to=reverse?-1.95:axe?.35:.64;
    angle=mix(mix(angle,from,wind),to,sweep);
    angle=mix(angle,ready,returning);
  }
  if(p.parry>0)angle=-1.24;
  if(p.heal)angle=-2.56;
  const x=running?-2-sin(p.walk)*23:13+(fist?46:10)*extend-6*wind*(1-sweep);
  const y=running?-40:p.parry?-81:-52-(fist?15:7)*extend;
  limb([[-9,-76],[x*.5-17+extend*14,y+3],[x,y]],11.5,armColors()[0]);
  at(x,y);
  if(fist){
    ctx.rotate(p.parry?-1:running?1.5:-.14);
    for(let i=-1;i<=1;i++)shape(`M12 ${i*7-2.6}L43 ${i*9-.6}L12 ${i*7+2.6}Z`,'#c9d9e2',ink,1.4);
    shape('M-9 -9L10 -12Q19 -8 16 9L-8 10Z','#583422',ink,2);
    for(let i=-1;i<=1;i++)circle(13,i*7,4.7,gold,ink,1.5);
    line(-8,-8,-8,8,'#dabb86',4);
  }else{
    if(running)angle=2.88+sin(p.walk)*.12;
    if(scene==='heads')ctx.scale(axe?.68:.92,axe?.68:.92);
    if(axe){
      ctx.rotate(angle);
      line(-23,0,133,0,ink,10);line(-23,0,133,0,'#a26234',6);
      shape('M113 -15L134 -19Q129 6 148 24Q128 41 96 30Q119 16 113 -15Z',vertical(-19,55,'#455366','#879dad','#e3edf3'),ink,3);
      shape('M96 30Q128 41 148 24L144 18Q128 31 104 26Z','#f4e3ba');
      circle(123,0,5,gold,ink,2);
    }else{at(-13,52);sword(angle,false,false);restore();}
    circle(0,0,6,armColors()[2],'#a89576',1.4);
  }
  restore();
  if(cut&&phase>.3&&phase<.78){
    save();ctx.globalAlpha*=Math.sin((phase-.3)/.48*pi);
    if(fist){
      for(const i of [-1,0,1])line(x-28,y+i*6,x+9,y+i*8,'#ffdea2',2);
    }else{
      const trail=1.55*Math.sin(sweep*pi)+.2;
      arcSlash(reverse?angle:angle-trail,reverse?angle+trail:angle,axe?168:126,axe||combo===3?'#ffe3aabf':'#d3efff9f');
    }
    restore();
  }
  if(p.parry>0)arcSlash(-1.32,.48,87,'#d7f0ffa8');
  if(p.heal)glow(0,-52,85,'#ffaf48a9');
  restore();
}
// A long open parka with a frayed tail over a red hoodie, a chest bag and a gold chain.
function heroCoat(fl){
  if(head>=OTTER){lookCoat(fl);return;}
  const t=-58+fl*.5,e=-20+fl*.8;
  shape('M-13 -86Q-27 -70 -28 -50Q-36 -34 '+t+' '+(e-6)+'L'+(t+7)+' '+(e+3)+'L'+(t+6)+' '+(e+11)+'L'+(t+17)+' '+(e+7)+'L-33 -10L-25 -18L-17 -9L-9 -19L-2 -50Z',vertical(-86,78,...coat),ink,2.4);
  shape('M-16 -70Q-26 -44 '+(t+12)+' '+(e+1)+'M-11 -58Q-18 -34 -25 -17',null,'#3b475a',1.6);
  shape('M'+(t+3)+' '+(e-5)+'L'+(t+13)+' '+(e+6),null,'#c8d6de',2.4);
  shape('M-13 -84Q0 -90 13 -83L15 -46Q0 -40 -13 -46Z',hoodie,ink,2);
  shape('M-8 -58H10V-48Q1 -45 -8 -48Z','#651521',ink,1.2);
  shape('M-15 -86Q-24 -66 -18 -38L-5 -34Q-6 -62 -4 -84Z',vertical(-86,52,...coat),ink,2);
  shape('M11 -84Q20 -74 19 -58L17 -38L10 -36Q13 -60 8 -82Z',coat[1],ink,2);
  line(-5,-82,-6,-37,'#8794a0',1.4);
  // Strap and bag.
  line(-15,-80,11,-56,ink,6.4);line(-15,-80,11,-56,'#4d565e',3.8);
  shape('M3 -62H16V-50H3Z','#59636c',ink,1.8);line(5,-57,14,-57,'#c8d6de',1.6);
  // The hood lies on the shoulders, below the head.
  shape('M-20 -80Q-22 -92 -8 -92Q8 -95 16 -86L14 -78Q0 -72 -14 -75Z','#8d2431',ink,2);
  shape('M-8 -80Q2 -62 11 -80',null,ink,4.2);shape('M-8 -80Q2 -62 11 -80',null,'#f0c75e',2.4);
  line(2,-71,2,-61,'#f0c75e',3);line(-2,-67,6,-67,'#f0c75e',3);
}
// The origin is the neck.
function heroHead(which){
  if(which>=OTTER){lookHead(which);return;}
  if(which===0){
    // Carved from one block, asleep, with somebody's blue light behind the cracks.
    shape('M-23 -6Q-31 -28 -19 -42Q-4 -54 13 -46Q25 -39 23 -22L27 -14L22 -11Q24 2 12 7Q-12 11 -23 -6Z',vertical(-50,58,'#b9c0c2','#858f95','#4e585f'),ink,2.8);
    for(const [x,y,r] of [[-18,-34,8],[-9,-44,8],[3,-47,7.5],[-23,-22,7.5],[-22,-9,7]]){circle(x,y,r,'#78838a',ink,1.8);shape('M'+(x-4)+' '+y+'a4 4 0 1 1 4 4',null,'#c3cbcd',1.6);}
    shape('M-3 -33Q4 -37 10 -32M13 -33Q18 -36 22 -31',null,'#3d464c',3);
    shape('M-1 -26Q4 -22 10 -26M14 -26Q18 -22 22 -26',null,ink,2.4);
    shape('M12 -29L17 -17L10 -16',null,'#59646b',2);
    for(const [x,y,r] of [[-9,-3,7],[2,2,7.4],[13,0,7],[20,-6,5]]){circle(x,y,r,'#78838a',ink,1.8);shape('M'+(x-3)+' '+y+'a3.4 3.4 0 1 1 3.4 3.4',null,'#c3cbcd',1.5);}
    line(5,-9,18,-10,ink,2.6);
    glow(-6,-25,20,'#58c6ff66');shape('M-13 -38L-8 -29L-12 -23L-5 -16',null,'#9be4ff',2.2);
  }else if(which===1){
    // A steel onion with a slit.
    shape('M-22 -4Q-34 -24 -17 -39Q-5 -47 -1 -60Q4 -48 15 -40Q32 -26 23 -4Q0 7 -22 -4Z',vertical(-58,60,'#dfe5e8','#93a0a9','#4b565f'),ink,2.8);
    shape('M-12 -2Q-24 -24 -4 -46M-2 0Q-8 -24 0 -52M9 0Q15 -24 4 -46',null,'#5d6a74',2);
    shape('M-17 -10Q-23 -24 -12 -34',null,'#ffffffb0',2.6);
    shape('M-5 -27Q10 -31 27 -25L27 -18Q10 -24 -5 -20Z','#080b10',ink,2);
    glow(15,-23,9,'#ffd77b90');line(12,-23.4,18,-22.8,'#ffe6a6',2);
    for(let i=0;i<4;i++)line(6+i*5,-13+i*.4,6+i*5,-7+i*.2,'#10151b',2.4);
    shape('M-23 -5Q0 7 24 -5L23 2Q0 12 -22 2Z','#b98f4b',ink,2);circle(-1,-60,3.4,'#b98f4b',ink,1.6);
  }else{
    // A golden sun that never blinks.
    for(let i=0;i<14;i++){
      const a=i/14*2*pi+.1,long=i%2?41:34,c=cos(a),n=sin(a);
      shape('M'+(c*20-n*5)+' '+(-22+n*20+c*5)+'L'+c*long+' '+(-22+n*long)+'L'+(c*20+n*5)+' '+(-22+n*20-c*5)+'Z',i%2?'#e3a93d':'#a8701f',ink,1.6);
    }
    circle(0,-22,24,vertical(-46,48,'#ffe9a0','#e6b04a','#95621d'),ink,2.6);circle(0,-22,20,null,'#fff0b880',1.4);
    shape('M-2 -30Q4 -35 9 -30M13 -30Q17 -34 21 -29',null,'#8a5a1c',2.6);
    for(const x of [4,16])shape('M'+(x-4)+' -25Q'+x+' -29 '+(x+4)+' -25Q'+x+' -22 '+(x-4)+' -25Z','#1c0f06');
    shape('M10 -27L14 -17L9 -15',null,'#8a5a1c',2);shape('M3 -9Q10 -12 17 -9Q10 -5 3 -9Z','#8a5a1c',ink,1.2);
    glow(6,-24,44,'#ffd25a40');line(-13,-35,-5,-41,'#fffbe0',2.6);
  }
}
// The same head from above, in the sunroof. It looks right.
function headTop(which){
  if(which>=OTTER){lookTop(which);return;}
  if(which===0){circle(0,0,11,'#858f95',ink,2);for(let i=0;i<7;i++){const a=.8+i*.78;circle(cos(a)*8,sin(a)*8,4,'#b3bbbe',ink,1);}line(-5,-3,2,2,'#9be4ff',1.8);}
  else if(which===1){circle(0,0,11,'#93a0a9',ink,2);for(let i=0;i<8;i++)line(0,0,cos(i*pi/4)*10,sin(i*pi/4)*10,'#5d6a74',1.5);circle(0,0,3.4,'#b98f4b',ink,1.3);line(9,-4,9,4,'#080b10',3);}
  else{for(let i=0;i<12;i++)line(0,0,cos(i*pi/6)*15,sin(i*pi/6)*15,'#e3a93d',3);circle(0,0,9.5,'#ffe08a',ink,2);circle(-1,-1,5,'#fff3c0');}
}
// The choice before a new run: four looks in a row, two rows.
function headMenu(mid){
  label('Válassz kinézetet',mid,70,40,ivory,3);ornament(mid,112,137);
  heads.forEach((name,i)=>{
    const {x,y}=lookSpot(i),lit=selected===i;
    box(x-146,y,292,236,lit?gold:'#635846');box(x-145,y+1,290,234,lit?'#23232a':'#0b111a');
    glow(x,y+110,120,lit?'#d58a3650':'#31465c40');
    const was=head;head=i;
    heroFigure({...hero,x,y:y+192,vx:0,vy:0,dir:1,walk:0,cut:0,dash:0,inv:0,scale:lit?1.12:1.02});
    head=was;
    label((touch.on?'':(i+1)+'  ')+name.toUpperCase(),x,y+216,touch.on?21:18,lit?ivory:gold,2);
  });
  label(touch.on?'Koppints arra, amelyiket kéred.':'Nyilak    Választás          ENTER    Indulás',mid,668,touch.on?22:16,'#eee1ce',1,'Arial');
  label('A kinézet csak külső, a játékon nem változtat.',mid,700,touch.on?19:15,gold);
}
