// The hero: street clothes of today, and one of three far too large heads from some older age.
// Everything looks right, figure() in art.js mirrors.
const coat=['#2b3443','#181e2a','#0c1018'],cargo='#39414a',cargoDark='#23292f',hoodie='#7c1d29';
// Baggy trouser leg with a side pocket, gathered over a fat trainer.
function trouser(hip,knee,foot,front){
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
    limb([[4,-76],[reach,-57],[reach+20,-62-reach*.45]],11,'#141a25');circle(reach+22,-63-reach*.45,5.6,'#22262c',ink,1.6);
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
  limb([[-9,-76],[x*.5-17+extend*14,y+3],[x,y]],11.5,coat[0]);
  at(x,y);
  if(fist){
    ctx.rotate(p.parry?-1:running?1.5:-.14);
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
    circle(0,0,6,'#22262c','#a89576',1.4);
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
  if(which===0){circle(0,0,11,'#858f95',ink,2);for(let i=0;i<7;i++){const a=.8+i*.78;circle(cos(a)*8,sin(a)*8,4,'#b3bbbe',ink,1);}line(-5,-3,2,2,'#9be4ff',1.8);}
  else if(which===1){circle(0,0,11,'#93a0a9',ink,2);for(let i=0;i<8;i++)line(0,0,cos(i*pi/4)*10,sin(i*pi/4)*10,'#5d6a74',1.5);circle(0,0,3.4,'#b98f4b',ink,1.3);line(9,-4,9,4,'#080b10',3);}
  else{for(let i=0;i<12;i++)line(0,0,cos(i*pi/6)*15,sin(i*pi/6)*15,'#e3a93d',3);circle(0,0,9.5,'#ffe08a',ink,2);circle(-1,-1,5,'#fff3c0');}
}
// The choice before a new run.
function headMenu(mid){
  label('Válassz fejet',mid,112,46,ivory,3);ornament(mid,166,137);
  heads.forEach((name,i)=>{
    const x=317+i*323,lit=selected===i;
    box(x-147,206,294,324,lit?gold:'#635846');box(x-146,207,292,322,lit?'#23232a':'#0b111a');
    glow(x,360,150,lit?'#d58a3650':'#31465c40');
    const was=head;head=i;
    heroFigure({...hero,x,y:478,vx:0,vy:0,dir:1,walk:0,cut:0,dash:0,inv:0,scale:lit?1.72:1.5});
    head=was;
    label(name.toUpperCase(),x,506,touch.on?23:20,lit?ivory:gold,3);
  });
  label(touch.on?'Koppints arra, amelyiket kéred.':'A  /  D    Választás          ENTER    Indulás',mid,590,touch.on?24:17,'#eee1ce',1,'Arial');
  label('A fej csak külső, a játékon nem változtat.',mid,632,touch.on?21:16,gold);
}
