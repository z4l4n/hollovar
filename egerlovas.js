// The cellar boss: a mouse riding a cat. The mouse hangs from a boom just out of reach,
// hauls itself to one side of the cat, and the cat storms after it.
(()=>{
const reach=166;
const skidding=['turn','rest','rage'];
const progress=e=>e.wind?clamp(1-e.timer/e.wind,0,1):1;
const ease=k=>k*k*(3-2*k);
// Where the mouse is on its rope (1 front, -1 back) and which way the cat faces, seen from e.dir.
function rig(e){
  const u=progress(e);
  if(!e.active)return {tug:0,face:1};
  if(e.ai==='enter')return {tug:ease(clamp((u-.5)/.3,0,1)),face:1};
  if(e.ai==='turn'){
    const k=clamp(u/.6,0,1);
    return {tug:1-2*clamp(k+.028*Math.sin(k*Math.PI*8),0,1),face:Math.cos(Math.PI*ease(clamp((u-.56)/.18,0,1)))};
  }
  if(e.ai==='rage')return {tug:1-ease(clamp(u/.16,0,1))+ease(clamp((u-.76)/.2,0,1)),face:1};
  if(e.ai==='wind')return {tug:1-.16*ease(clamp(u/.4,0,1)),face:1};
  return {tug:1,face:1};
}
function run(e,v,dt){
  const to=e.x+v*dt;
  e.vx=v;e.x=clamp(to,gates[stage-1]+135,gates[stage]-135);
  return e.x===to;
}
function charge(e){
  e.hit=false;e.pace=0;setAi(e,'swing',2.4,'mouseYip');
}
function strike(e){
  const far=Math.abs(hero.x-e.x);
  if(e.fury&&e.passes%2===1&&far<640){
    e.hit=false;e.range=clamp(far,170,560);setAi(e,'wind',.68,'catCrouch');
  }else charge(e);
}
function decide(e){
  if(!e.fury&&e.hp<=e.max/2){
    e.fury=true;e.flop=false;e.passes=0;setAi(e,'rage',1.35,'catHiss');
  }else if(e.passes>=(e.fury?4:3)){
    e.passes=0;e.flop=true;setAi(e,'rest',e.fury?1.75:2.2,'catTired');
  }else if((hero.x-e.x)*e.dir<0){
    setAi(e,'turn',e.fury?.7:.94,'mouseHaul');
    if(e.skid>80)audio.fx('catSkid');
  }else strike(e);
}
function tick(e,dt){
  if(e.doom){lured(e,dt);return;}
  const dx=hero.x-e.x,ahead=dx*e.dir,u=progress(e);
  if(!e.started){
    Object.assign(e,{started:true,passes:0,skid:0,pace:0,dir:Math.sign(dx)||-1});
    setAi(e,'enter',2.2,'catMeow');return;
  }
  if(skidding.includes(e.ai)&&e.skid>4){
    e.skid*=Math.exp(-5.4*dt);run(e,e.dir*e.skid,dt);
    if(Math.random()<dt*e.skid*.11)burst(e.x+e.dir*rand(20,85),ground-3,'#cdbb9d',2,70);
  }
  if(e.ai==='enter'){
    if(e.timer<=0)decide(e);
  }else if(e.ai==='swing'){
    const top=e.fury?550:440;
    e.pace=Math.min(top,e.pace+top*dt/.3);e.walk+=dt*(e.fury?17.5:14.5)*(.35+.65*e.pace/top);
    const free=run(e,e.dir*e.pace,dt);
    // No sniping from a shelf: the cat knocks it down.
    if(e.pace>150)ram(e,90);
    if(Math.random()<dt*13)burst(e.x-e.dir*70,ground-3,'#b9a88d',2,60);
    if(!e.hit&&e.pace>220&&ahead>-60&&ahead<92&&ground-hero.y<74){
      e.hit=true;e.flop=false;damageHero(e,24);
      if(e.ai!=='swing'){e.passes++;e.skid=e.pace=0;return;}
    }
    if(free&&ahead>-185&&e.timer>0)return;
    e.passes++;e.skid=free?e.pace*.62:0;
    if(!free){shake=Math.max(shake,6);audio.fx('catBonk');burst(e.x+e.dir*105,ground-70,'#ffe9a8',14,170);}
    decide(e);
  }else if(e.ai==='turn'){
    if(e.timer<=0){e.dir*=-1;e.skid=0;strike(e);}
  }else if(e.ai==='rest'){
    if(e.timer<=0||e.flop&&!e.fury&&e.hp<=e.max/2)decide(e);
  }else if(e.ai==='rage'){
    if(u>.16&&!e.hissed){e.hissed=true;shake=7;burst(e.x,ground-95,'#ffb35e',26,220);}
    if(e.timer<=0)decide(e);
  }else if(e.ai==='wind'){
    if(e.timer<=0){
      e.from=e.x;
      e.to=clamp(e.x+e.dir*clamp(ahead,170,560),gates[stage-1]+135,gates[stage]-135);
      setAi(e,'leap',.64,'catLeap');
    }
  }else if(e.ai==='leap'){
    e.x=mix(e.from,e.to,u);e.y=ground-720*u*(1-u);e.vx=(e.to-e.from)/e.wind;
    if(!e.hit&&u>.5&&Math.abs(dx)<76&&hero.y>e.y-82&&hero.y-105<e.y){e.hit=true;damageHero(e,26);}
    if(e.timer<=0){
      e.y=ground;e.vx=0;setAi(e,'land',.46,'catLand');shake=10;
      for(const d of [-1,1])burst(e.x+d*70,ground-4,'#d9c7a6',18,190);
      if(!e.hit&&Math.abs(dx)<152&&ground-hero.y<24){e.hit=true;damageHero(e,26);}
    }
  }else if(e.ai==='land'){
    if(e.timer<=0){e.passes++;decide(e);}
  }else decide(e);
}

// The trap: a lever high above the floor drops a cheese. The mouse jumps off to eat it, the cat tears the mouse
// to pieces, the cheese rolls into a post, and the barrel that stood above falls on the cat.
const trapAt={lever:1295,cat:1560,cheese:215,post:330,high:318};
const jumpEnd=.5,clawStart=1.35,clawEnd=2.35,rollEnd=2.95,crushAt=3.3;
let trap=null;
const awake=()=>enemies.find(e=>e.kind==='rider'&&e.active&&e.started);
const atLever=()=>trap&&!trap.pulled&&hero.grounded&&Math.abs(hero.x-trap.x-trapAt.lever)<48&&Math.abs(hero.y-trap.y)<5;
function setTrap(left){
  trap={x:left,y:ground-276,pulled:false,roll:0};
  shelf(left+1230,left+1350,92,false,true);shelf(left+1372,left+1492,184,false,true);shelf(left+1235,left+1355,276,false,true);
}
function pull(){
  const e=atLever()&&awake();
  if(!e)return false;
  trap.pulled=true;trap.at=time;audio.fx('lever');
  Object.assign(e,{doom:true,hit:true,flop:false,skid:0,stun:0});
  setAi(e,'lured',9);return true;
}
function lured(e,dt){
  const goal=trap.x+trapAt.cat;
  if(!trap.landed&&time-trap.at>.55){
    trap.landed=true;shake=7;audio.fx('heavy');burst(goal+trapAt.cheese,ground-6,'#f3cf6a',24,190);
  }
  if(e.ai==='lured'){
    e.y=Math.min(ground,e.y+900*dt);e.walk+=dt*16;
    const step=520*dt,far=goal-e.x;
    if(Math.abs(far)>step){e.dir=Math.sign(far);e.vx=e.dir*520;e.x+=e.dir*step;return;}
    if(!trap.landed)return;
    Object.assign(e,{x:goal,y:ground,dir:1,clawed:0});setAi(e,'snack',crushAt,'mouseYip');return;
  }
  const t=crushAt-e.timer,mouse=e.x+165;
  const claws=Math.floor(clamp((t-clawStart)/(clawEnd-clawStart),0,1)*5);
  if(claws>e.clawed){
    e.clawed=claws;shake=5;audio.fx(claws===1?'catHiss':'clawing');
    burst(mouse,ground-40,'#b3121a',26,260);burst(mouse,ground-30,'#7d0d14',12,180);
  }
  // The last blow of the claws sets the cheese rolling.
  trap.roll=(trapAt.post-trapAt.cheese-40)*clamp((t-clawEnd+.2)/(rollEnd-clawEnd+.2),0,1)**1.4;
  if(t>rollEnd&&!trap.broken){trap.broken=true;shake=8;audio.fx('crack');burst(trap.x+trapAt.cat+trapAt.post,ground-40,'#987456',18,190);}
  if(e.timer>0)return;
  e.hp=0;e.crushed=true;shake=18;audio.fx('squash');
  burst(e.x,ground-20,'#b3121a',34,330);burst(e.x,ground-30,'#987456',30,300);
  defeat(e,1);
}
function onFall(e){
  if(e.crushed)return;
  // It may end in the middle of a turn. The last scene starts on the side the mouse is on.
  const last=fallen.at(-1),{tug,face}=rig(e);
  if(face<0||tug<0)last.dir*=-1;
  last.tug=Math.abs(tug);
  audio.fx('catCatch');
}

// --- Drawing. Everything faces right, the caller mirrors it. ---
const fur={top:'#f7a145',mid:'#e67a2b',low:'#b9501e',far:'#9c431b',stripe:'#8a3414',cream:'#ffe7c4',pink:'#e98a86'};
const angry={top:'#f58a35',mid:'#d95c1f',low:'#9d3a15',far:'#843412',stripe:'#6b210c',cream:'#ffdcb4',pink:'#e0706e'};
const halfway=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
function blob(points,c,stroke,width){
  const n=points.length;
  let d='M'+halfway(points[n-1],points[0]);
  points.forEach((p,i)=>{d+='Q'+p+' '+halfway(p,points[(i+1)%n]);});
  shape(d+'Z',c,stroke,width);return d+'Z';
}
function curve(a,b,c,d,n=16){
  return Array.from({length:n+1},(_,i)=>{
    const t=i/n,s=1-t;
    return [0,1].map(k=>s*s*s*a[k]+3*s*s*t*b[k]+3*s*t*t*c[k]+t*t*t*d[k]);
  });
}
function trail(points,c,width){
  ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.strokeStyle=c;ctx.lineWidth=width;ctx.stroke();
}
// Two bones that always reach the paw.
function leg(x,y,fx,fy,bend,size,c,paw,turn=0,claws=false){
  const l1=39,l2=37,dx=fx-x,dy=fy-9-y,d=Math.min(l1+l2-.5,Math.hypot(dx,dy)||1),a=Math.atan2(dy,dx);
  const b=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1))*bend;
  const kx=x+cos(a+b)*l1,ky=Math.min(y+sin(a+b)*l1,-size*.6-2),ex=x+cos(a)*d,ey=y+sin(a)*d;
  trail([[x,y],[kx,ky]],ink,size*1.3+5);trail([[kx,ky],[ex,ey]],ink,size+5);
  trail([[x,y],[kx,ky]],c,size*1.3);trail([[kx,ky],[ex,ey]],c,size);
  at(ex,ey+9);ctx.rotate(turn);
  if(claws)for(const i of [5,11,17])shape('M'+i+' -6L'+(i+9)+' 1L'+(i-1)+' -1Z',ivory,ink,1);
  shape('M-10 0Q-14 -14 1 -15Q19 -15 20 -5Q20 1 14 1H-8Z',paw,ink,2.4);
  line(8,-8,10,-1,ink,1.5);line(14,-8,16,-1,ink,1.5);
  restore();
}
// Pose: rump, chest, arch of the spine, head with tilt, paws [x, lift, turn] (near front, far front, near hind, far hind), tail.
const stand=()=>({rump:[-52,-70],chest:[40,-72],arch:0,head:[76,-98],tilt:0,
  paws:[[46,0,0],[66,0,0],[-50,0,0],[-30,0,0]],tail:[[-120,-72],[-150,-100],[-132,-150]],ears:0,eyes:'hunt',mouth:'open'});
function gallop(phase,fury){
  const s=sin(phase),k=cos(phase),p=stand();
  p.rump=[-54-7*s,-62+7*k];p.chest=[42+8*s,-60-6*k];p.arch=9-15*s;
  p.head=[86+9*s,-82-5*k];p.tilt=-.04-.07*k;
  p.paws=[[52+64*s,Math.max(0,k)*27,s>0?-.3*s:-.5*s],[60+64*sin(phase-.55),Math.max(0,cos(phase-.55))*27,-.25*sin(phase-.55)],
    [-52-62*s,Math.max(0,-k)*25,s>0?.75*s:0],[-44-62*sin(phase-.5),Math.max(0,-cos(phase-.5))*25,Math.max(0,sin(phase-.5))*.7]];
  p.tail=fury?[[-112,-80],[-140,-104+9*s],[-176,-100+13*k]]:[[-110,-72],[-142,-70+14*s],[-178,-92+18*k]];
  return p;
}
function crouch(p,k,wiggle=0){
  p.rump=[-54+wiggle,-70+6*k];p.chest=[46,-72+30*k];p.arch=-4*k;p.head=[88,-98+34*k];p.tilt=.06*k;
  p.paws=[[72,0,0],[88,0,0],[-44,0,0],[-24,0,0]];
  p.tail=[[-110,-84],[-136,-112],[-150+wiggle*4,-146]];
  return p;
}
function lie(p,breath=0){
  p.rump=[-54,-36-breath];p.chest=[34,-34-breath*1.6];p.arch=-2;p.head=[80,-34-breath];p.tilt=.16;
  p.paws=[[92,0,0],[70,0,0],[-84,0,.1],[-18,0,0]];p.flat=true;
  p.tail=[[-112,-22],[-140,-10],[-166,-12]];
  return p;
}
function pose(e,u){
  const ai=e.active?e.ai:'doze',p=stand(),fury=e.fury;
  if(ai==='doze'){
    lie(p,2*sin(time*1.8));
    p.head=[74,-44+1.6*sin(time*1.8)];p.tilt=.1;p.eyes='shut';p.mouth='calm';p.ears=.1;
  }else if(ai==='enter'){
    const up=ease(clamp(u/.22,0,1)),q=lie(stand());
    for(const k of ['rump','chest','head'])p[k]=p[k].map((v,i)=>mix(q[k][i],v,up));
    p.paws=p.paws.map((v,i)=>v.map((w,j)=>mix(q.paws[i][j],w,up)));
    p.tilt=-.12*clamp(u*4,0,1);p.eyes=u<.5?'bored':'hunt';p.mouth=u>.08&&u<.42?'meow':u>.62?'open':'calm';
    if(u>.72)crouch(p,ease(clamp((u-.72)/.12,0,1)),5*sin(time*27));
  }else if(ai==='swing'){
    Object.assign(p,gallop(e.walk,fury),{claws:fury});
  }else if(ai==='turn'){
    const brake=1-ease(clamp((u-.44)/.2,0,1)),ready=ease(clamp((u-.74)/.16,0,1));
    p.rump=[-56,-70+12*brake];p.chest=[36,-74+4*brake];p.arch=5*brake;
    p.head=[mix(76,62,brake),-100-4*brake];
    p.paws=[[46+34*brake,0,-.34*brake],[64+36*brake,0,-.34*brake],[-50+20*brake,0,-.2*brake],[-30+24*brake,0,-.2*brake]];
    p.tail=[[-112,-96],[-124,-134],[-100-24*(1-brake),-162]];
    p.claws=true;p.mouth=u<.5?'open':'calm';
    if(ready)crouch(p,ready,4*sin(time*30));
    p.tilt-=.62*(1-rig(e).tug)*brake*.5;
    p.skid=brake;
  }else if(ai==='rest'&&e.flop){
    lie(p,3.2*sin(time*9));p.eyes='tired';p.mouth='pant';p.ears=.35;
    const up=clamp(1-e.timer/.22,0,1);
    if(up){p.rump[1]-=26*up;p.chest[1]-=28*up;p.head[1]-=44*up;p.eyes='hunt';p.flat=false;}
  }else if(ai==='rest'){
    const s=sin(time*9);
    p.rump=[-54,-62];p.chest=[34,-66];p.head=[66+4*s,-88];p.tilt=.22*s;p.eyes='dizzy';p.mouth='calm';p.ears=.4;
    p.paws=[[58,0,0],[26,0,0],[-70,0,0],[-26,0,0]];
  }else if(ai==='rage'){
    const k=ease(clamp(u/.16,0,1)),tremble=sin(time*70)*1.6*k;
    p.rump=[-40+tremble,-76-8*k];p.chest=[30+tremble,-76-6*k];p.arch=38*k;p.head=[74+tremble,-78];p.tilt=.06;
    p.paws=[[42,0,0],[58,0,0],[-44,0,0],[-26,0,0]];p.tail=[[-92,-104],[-104,-150],[-84+3*sin(time*31),-196]];
    p.eyes='slit';p.mouth='hiss';p.ears=1;p.claws=true;
    if(u>.78)crouch(p,ease((u-.78)/.22));
  }else if(ai==='wind'){
    crouch(p,ease(clamp(u/.22,0,1)),6*sin(time*34));p.claws=true;p.mouth='calm';
  }else if(ai==='leap'){
    const far=sin(pi*Math.min(1,u*1.4));
    p.rump=[-56,-60];p.chest=[44,-64];p.arch=-6;p.head=[88,-80];p.tilt=-.16;p.pitch=mix(-.42,.5,u);p.claws=true;
    p.paws=[[108+16*far,36,-.35],[120+16*far,50,-.45],[-126,30,1.3],[-112,18,1.2]];
    p.tail=[[-110,-66],[-146,-62],[-182,-78]];
  }else if(ai==='land'){
    const k=1-ease(u);
    p.rump=[-54,-70+24*k];p.chest=[42,-72+30*k];p.head=[80,-98+36*k];
    p.paws=[[64+16*k,0,0],[84+16*k,0,0],[-58-14*k,0,0],[-38-12*k,0,0]];p.claws=true;
  }
  if(fury){p.puff=ai==='rage'?1.25:.75;if(p.eyes==='hunt')p.eyes='slit';p.ears=Math.max(p.ears,.55);}
  return p;
}
function drawHead(p,c,mx,my){
  const back=p.ears;
  at(p.head[0],p.head[1]);ctx.rotate(p.tilt);
  // The far ear goes first.
  at(14,-24);ctx.rotate(-back*.75);shape('M-12 4L2 -32L15 6Z',c.low,ink,2.8);restore();
  at(-17,-20);ctx.rotate(-.18-back*.85);
  shape('M-14 8L-9 -35L-1 -28L2 -34L17 0Z',c.mid,ink,2.8);shape('M-8 3L-5 -22L9 0Z',c.pink);restore();
  if(p.puff)for(let i=0;i<5;i++){at(-30+i*2,-12+i*11);ctx.rotate(-.2+i*.17);shape('M6 -7L-17 1L7 8Z',c.mid,ink,2.4);restore();}
  shape('M-35 -6Q-35 -33 -5 -35Q24 -36 33 -14Q40 -2 35 12Q26 30 0 30Q-22 30 -34 20L-45 22L-37 11L-47 7L-36 1Z',
    vertical(-35,66,c.top,c.mid,c.low),ink,3);
  for(const [x,y,ex,ey] of [[-8,-33,-5,-20],[3,-34,4,-19],[14,-32,12,-20],[-34,-3,-21,-1],[-34,8,-21,8]])line(x,y,ex,ey,c.stripe,4.5);
  shape(p.mouth==='full'?'M2 4Q14 -8 42 -1Q58 12 46 25Q26 36 4 26Q-8 14 2 4Z':'M8 5Q20 -5 40 1Q50 9 41 19Q26 26 9 21Q0 13 8 5Z',c.cream,ink,2);
  mouth(p);
  shape('M35 -4Q42 -7 49 -3Q47 5 42 6Q36 4 35 -4Z',c.pink,ink,2);
  for(const i of [-1,0,1]){
    line(20,12+i*4,-12,10+i*11+2*sin(time*5+i),'#fff6e2cc',1.4);line(43,11+i*3,66,8+i*10+2*sin(time*5+i),'#fff6e2cc',1.4);
  }
  eyes(p,mx,my);
  restore();
}
function mouth(p){
  const m=p.mouth;
  if(m==='calm'){shape('M42 6V11Q33 18 24 14',null,ink,2.4);return;}
  if(m==='full'){shape('M42 6V13Q28 20 14 14',null,ink,2.4);return;}
  if(m==='lick'){shape('M42 6V12Q32 19 20 15',null,ink,2.4);shape('M30 13Q44 4 47 -6Q55 2 46 13Q38 20 30 13Z','#f0737a',ink,1.8);return;}
  const deep=m==='hiss'?24:m==='meow'?22:m==='bite'?30:m==='pant'?15:14+3*sin(time*21);
  shape('M13 15Q28 22 43 11Q45 '+(18+deep)+' 28 '+(19+deep)+'Q13 '+(17+deep)+' 13 15Z','#5b1420',ink,2.4);
  if(m==='pant')shape('M22 22Q34 18 36 24Q41 37 31 '+(38+3*sin(time*9))+'Q20 36 22 22Z','#f0737a',ink,2);
  else shape('M19 '+(14+deep)+'Q28 '+(8+deep*.8)+' 37 '+(15+deep*.9)+'Q30 '+(19+deep)+' 19 '+(14+deep)+'Z','#ee6f78');
  for(const x of [18,37])shape('M'+(x-3.5)+' '+(x<30?16:14)+'h7l-3 '+(m==='hiss'||m==='bite'?14:9)+'Z',ivory,ink,1);
  if(m==='hiss')for(const x of [20,34])shape('M'+x+' 41l3 -9l3 9Z',ivory,ink,1);
}
function eyes(p,mx,my){
  const a=Math.atan2(my,mx),kind=p.eyes;
  for(const [x,y,r] of [[4,-8,11.5],[25,-10,9.5]]){
    if(kind==='shut'||kind==='happy'){
      const up=kind==='happy';
      shape('M'+(x-8)+' '+(y+(up?3:-1))+'Q'+x+' '+(y+(up?-9:8))+' '+(x+8)+' '+(y+(up?3:-1)),null,ink,3);continue;
    }
    circle(x,y,r,kind==='slit'?'#ffe34a':'#f3f7b4',ink,2.4);
    if(kind==='dizzy'){
      trail(Array.from({length:26},(_,i)=>{const f=i/25*r*.85,b=i*.55+time*9;return [x+cos(b)*f,y+sin(b)*f];}),ink,1.8);continue;
    }
    const off=kind==='slit'?.42:.36,px=x+cos(a)*r*off,py=y+sin(a)*r*off;
    if(kind==='slit'){
      glow(x,y,20,'#ff5a1c6b');
      shape('M'+px+' '+(py-r*.72)+'Q'+(px+4.5)+' '+py+' '+px+' '+(py+r*.72)+'Q'+(px-4.5)+' '+py+' '+px+' '+(py-r*.72)+'Z',ink);
    }else{circle(px,py,r*(kind==='hunt'?.62:.4),ink);circle(px+2.2,py-2.6,r*.2,'#ffffff');}
    if(kind==='bored'||kind==='tired'){
      const lid=y+r*(kind==='tired'?.35:.05);
      save();ctx.beginPath();ctx.arc(x,y,r+1,0,2*pi);ctx.clip();
      box(x-r-2,y-r-2,2*r+4,lid-y+r+2,'#e08534');line(x-r-2,lid,x+r+2,lid,ink,2.4);restore();
      circle(x,y,r,null,ink,2.4);
    }
  }
  if(kind==='slit'){line(-9,-24,12,-15,ink,5);line(19,-16,35,-24,ink,5);}
}
function drawCat(p,c,mx,my){
  const [rx,ry]=p.rump,[hx,hy]=p.chest,top=-40-p.arch,low=p.flat?30:34,cx=(rx+hx)/2,cy=(ry+hy)/2;
  ctx.lineCap='round';ctx.lineJoin='round';
  // The tail turns into a bottle brush when he is furious.
  const tail=curve([rx-26,ry-8],...p.tail,20),thick=i=>p.puff?9+p.puff*11*sin(pi*(.12+.8*i/20)):8.2;
  if(p.puff)for(let i=2;i<20;i++)for(const s of [-1,1]){
    const [x,y]=tail[i],[nx,ny]=tail[i+1],r=thick(i)+11+i%2*4;
    at(x,y);ctx.rotate(Math.atan2(ny-y,nx-x)+s*1.05);shape('M0 -7L'+r+' 0L0 7Z',c.mid,ink,2.4);restore();
  }
  for(const [grow,color] of [[2.6,ink],[0,c.mid]])tail.forEach(([x,y],i)=>circle(x,y,thick(i)+grow,color));
  ctx.lineCap='butt';
  for(const i of [4,8,12,16]){
    const [x,y]=tail[i],[nx,ny]=tail[i+1],a=Math.atan2(ny-y,nx-x)+pi/2,r=thick(i)-.6;
    line(x-cos(a)*r,y-sin(a)*r,x+cos(a)*r,y+sin(a)*r,c.stripe,p.puff?8:9);
  }
  ctx.lineCap='round';
  for(const i of [19,20])circle(...tail[i],thick(i)-.5,c.stripe);
  const paw=(i,x,y,bend,size,color)=>{const [fx,lift,turn]=p.paws[i];leg(x,y,fx,-lift,bend,size,color,i%2?'#d9b88d':c.cream,turn,p.claws);};
  paw(3,rx+14,ry+12,-1,17,c.far);paw(1,hx+10,hy+12,1,15,c.far);
  if(p.puff)for(let i=0;i<9;i++){
    // Fur standing on end along the spine.
    const k=i/8,x=mix(rx-22,hx+20,k),y=mix(ry,hy,k)-31-p.arch*.78*sin(pi*k);
    at(x,y);ctx.rotate(-.5+k*.5);shape('M-9 8L-4 '+(-15-9*p.puff)+'L9 8Z',c.top,ink,2.5);restore();
  }
  const body=blob([[rx-47,ry+4],[rx-40,ry-32],[rx-8,ry-42],[cx,cy+top],[hx+2,hy-41],[hx+38,hy-26],[hx+42,hy+12],
    [hx+14,hy+34],[cx,cy+low],[rx+6,ry+37],[rx-32,ry+30]],vertical(Math.min(ry,hy)+top,76-top*.2,c.top,c.mid,c.low),ink,3);
  save();ctx.clip(new Path2D(body));
  shape('M'+(rx-10)+' '+(ry+40)+'Q'+cx+' '+(cy+14)+' '+(hx+46)+' '+(hy+2)+'V'+(hy+50)+'H'+(rx-10)+'Z',c.cream+'d8');
  for(let i=0;i<7;i++){
    const k=i/6,x=mix(rx-30,hx+12,k),y=mix(ry,hy,k)+top*(.72+.28*sin(pi*k));
    shape('M'+(x-6)+' '+(y-10)+'Q'+(x+7)+' '+(y+14)+' '+(x-3)+' '+(y+36)+'Q'+(x+13)+' '+(y+16)+' '+(x+7)+' '+(y-10)+'Z',c.stripe);
  }
  restore();
  // Breast strap.
  for(const [color,width] of [[ink,9],['#7d1f2b',5.4]])shape('M'+cx+' '+(cy+top*.7)+'Q'+(hx+20)+' '+(hy-6)+' '+(hx+37)+' '+(hy+12),null,color,width);
  paw(2,rx+2,ry+14,-1,21,c.mid);
  circle(rx-2,ry+9,24,c.mid);ctx.beginPath();ctx.arc(rx-2,ry+9,25,-.35,1.15);ctx.strokeStyle=ink;ctx.lineWidth=2.6;ctx.stroke();
  for(const i of [0,1])shape('M'+(rx-20+i*13)+' '+(ry-4+i*2)+'q12 7 8 20',null,c.stripe,5);
  paw(0,hx+6,hy+14,1,18,c.mid);
  circle(hx+4,hy+8,17,c.mid);
  drawHead(p,c,mx-p.head[0],my-p.head[1]);
}
const boomAt=(x,tug)=>-72+34*(x/reach)**2+9*tug*x/reach;
function drawRig(tug,snapped){
  // Saddle, mast and the bent boom.
  shape('M-30 0Q-26 -13 -13 -11Q0 -5 13 -11Q26 -13 30 0L24 14Q0 22 -24 14Z','#a32936',ink,2.8);
  shape('M-25 1Q0 11 25 1',null,gold,2.6);circle(0,9,4,gold,ink,1.5);
  shape('M-5 -6L-3 -70H3L5 -6Z','#8a5a34',ink,2.6);line(-1.5,-10,-1,-64,'#c68f56',1.8);
  const boom=Array.from({length:21},(_,i)=>{const x=-reach-6+i*(2*reach+12)/20;return [x,boomAt(x,tug)];});
  trail(boom,ink,10.5);trail(boom,'#a56b38',6.4);trail(boom.map(([x,y])=>[x,y-1.6]),'#dca768',1.8);
  for(const i of [3,7,13,17]){const [x,y]=boom[i];line(x-1,y-4,x+1,y+4,'#6a4020',2.4);}
  circle(0,-70,7.5,gold,ink,2.4);circle(0,-70,2.4,ink);
  const rope=(points,width=1)=>{trail(points,ink,4.4*width);trail(points,'#ead9ae',2.3*width);};
  if(!snapped)rope(boom.map(([x,y],i)=>[x,y+10+3*sin(pi*i/20)]));
  else for(const s of [-1,1]){
    const swing=sin(time*8+s)*9,[x,y]=boom[s<0?0:20],end=[x-s*14+swing,y+62];
    rope(curve([x,y+8],[x-s*8,y+26],[x+swing,y+44],end,8));
    for(const k of [-1,0,1])line(end[0],end[1],end[0]+k*4,end[1]+7,'#ead9ae',1.4);
  }
  for(const s of [-1,1]){const [x,y]=boom[s<0?0:20];circle(x,y+6,7,gold,ink,2.2);circle(x,y+6,2.2,ink);}
}
function arm(x,y,[hx,hy],c){
  const bent=[[x,y],[(x+hx)/2+(hy<0?6:-4)*Math.sign(x),(y+hy)/2+4],[hx,hy]];
  trail(bent,ink,9);trail(bent,c,5.4);circle(hx,hy,4.4,'#f2a7a6',ink,1.8);
}
// The mouse hangs from its harness at 0,0. Hands are where the arms end, look is the way it faces.
function drawMouse({look=1,lean=0,hands=[[-7,-16],[9,-16]],kick=0,face='grin',wind=0,air=false}={}){
  const gray='#a9b4c4',dark='#76839a',pink='#f2a7a6',wag=sin(time*7);
  at(0,0,look*1.16,1.16);ctx.rotate(lean);ctx.lineCap='round';ctx.lineJoin='round';
  for(const [color,width] of [[ink,6],[pink,3.2]])
    shape('M-9 37Q-30 '+(40+wag*5)+' -36 '+(22-wag*7)+'Q-41 '+(8+wag*8)+' -54 '+(15+wag*6),null,color,width);
  for(const i of [0,1]){
    const a=kick*sin(time*19+i*pi),x=(i?6:-5)+a*9,y=49-Math.abs(a)*5,bone=[[i?5:-4,36],[x,y]];
    trail(bone,ink,10);trail(bone,i?gray:dark,6);
    shape('M'+(x-5)+' '+(y+4)+'Q'+(x-5)+' '+(y-4)+' '+(x+3)+' '+(y-3)+'Q'+(x+13)+' '+(y-2)+' '+(x+13)+' '+(y+4)+'Z',pink,ink,1.8);
  }
  arm(-6,15,hands[0],dark);
  shape('M-9 8Q-17 24 -12 35Q0 43 12 35Q16 22 9 8Z',vertical(8,32,gray,dark),ink,2.4);
  shape('M-4 22Q4 18 11 23Q12 33 7 37Q-1 38 -5 34Z','#e8e6e2');
  shape('M-13 25Q0 33 14 25L13 31Q0 38 -13 31Z','#b8232f',ink,1.6);shape('M-9 9L4 29M9 9L-4 29',null,'#b8232f',3);
  const f=8*sin(time*13),flow=wind?-34:-16;
  shape('M-6 10Q'+(flow*.6)+' '+(6+f*.4)+' '+flow+' '+(wind?4+f:22+f*.4)+'L'+(flow-3)+' '+(wind?14+f:31+f*.4)+'Q'+(flow*.5)+' '+(19+f*.3)+' -3 16Z','#f2c230',ink,1.8);
  at(3,-3);ctx.rotate(air?-.2:.05*wag);
  circle(8,-15,9.5,dark,ink,2.2);circle(8,-15,5.4,pink);
  shape('M-15 2Q-16 -17 3 -17Q15 -15 27 -1Q27 6 12 11Q-11 15 -15 2Z',vertical(-17,30,'#c3ccd8',gray),ink,2.4);
  // Leather cap and goggles.
  shape('M-16 1Q-17 -20 3 -20Q15 -19 17 -9Q4 -12 -3 -2L-6 12Q-15 10 -16 1Z','#7a4a26',ink,2.2);
  line(-14,-5,10,-10,ink,4.6);line(-14,-5,10,-10,gold,2);
  circle(-10,-17,12,gray,ink,2.4);circle(-10,-17,7.4,pink);
  const scared=face==='scared';
  circle(13,-6,7.4,scared?'#ffffff':'#bfefff',ink,2.6);
  if(scared)circle(14,-5,2,ink);else{circle(14.5,-5,2.6,ink);line(9.5,-9.5,12,-6.5,'#ffffff',1.8);}
  circle(27,-1,3.8,'#e0607a',ink,1.8);
  if(scared)circle(17,8,3.6,'#4b1218',ink,1.6);
  else{shape('M8 5Q16 10 24 4Q20 14 12 12Q8 10 8 5Z','#4b1218',ink,1.5);box(16,6,5,4.4,'#ffffff');line(18.5,6,18.5,10,ink,.9);}
  for(const i of [-1,1])line(21,1,36,1+i*5,'#eef2f6',1.1);
  restore();
  arm(8,14,hands[1],gray);
  circle(0,4,3.6,gold,ink,1.6);
  restore();
}
// Rope work, taunts and swinging, depending on what the cat is doing.
function rider(e,u){
  const ai=e.active?e.ai:'doze',fist=sin(time*23);
  if(ai==='doze')return {seat:true,hands:[[-12,26],[14,24]],kick:.3};
  if(ai==='enter'){
    if(u<.46)return {seat:true,hands:[[-12,24],[17,-24+7*fist]],lean:-.06};
    return {hands:[[-6,-14],[9,-14]],kick:u<.82?.8:.3,wind:u<.82};
  }
  if(ai==='turn'){
    const pull=sin(u/.6*pi*8)*9;
    return u<.6?{look:-1,lean:.5,hands:[[4+pull,-15],[18-pull,-13]],kick:1,wind:1,air:true}:{look:-1,hands:[[-8,-14],[24,-8+9*fist]],kick:.4};
  }
  if(ai==='rage')return u<.76?{seat:true,face:'scared',hands:[[-3,-18],[4,-26]],lean:.05*sin(time*60)}:{hands:[[-6,-14],[9,-14]],kick:.8};
  if(ai==='rest'&&e.flop){
    const heave=sin(time*8);
    return {look:-1,lean:-.5-.16*heave,hands:[[17+6*heave,2],[24+6*heave,-2]],kick:.9};
  }
  if(ai==='rest')return {face:'scared',hands:[[-9,-14],[10,-14]],lean:.4*sin(time*9),kick:1};
  if(ai==='wind')return {hands:[[-7,-14],[27,18+3*fist]],kick:.2};
  if(ai==='leap')return {face:'scared',hands:[[-7,-14],[9,-15]],lean:.9-1.5*u,kick:1,wind:1,air:true};
  if(ai==='land')return {hands:[[-7,-14],[9,-14]],lean:.3*sin(u*9)*(1-u),kick:.6};
  // Running: the legs pedal in the air and one fist is for the cat.
  return {lean:.3+.12*sin(e.walk),hands:sin(time*2.3)>.2?[[-8,-14],[25,-12+8*fist]]:[[-8,-14],[9,-15]],kick:1,wind:1,air:true};
}
function telegraph(length,k,side){
  at(0,0,side,1);box(0,-2,length,2,'#e65b3b91');box(0,-3,length*clamp(k,0,1),3,'#ffe091');restore();
}
// Readable from both sides. k runs from 1 to 0 and fades the text out.
function shout(e,text,x,y,size,k,colors=['#ffffff','#fff0b0','#ffc53a'],edge='#2b1503'){
  if(k<=0)return;
  const pop=1+.25*clamp((k-.8)*5,0,1);
  at(x,y,e.dir*pop,pop);ctx.rotate(-.08);ctx.globalAlpha*=clamp(k*4,0,1);
  inked(text,0,0,size,colors,edge);restore();
}
const saddleOf=p=>(p.rump[1]+p.chest[1])/2-31-p.arch*.74;
// Cat, rig and mouse in the local frame of the enemy.
function team(e,p,{tug,face},m,{snapped=false,drop=null,free=false}={}){
  const sy=saddleOf(p),turned=Math.abs(face)<.2?.2*(face<0?-1:1):face;
  const hook=[tug*reach+(drop?.[0]||0),boomAt(tug*reach,snapped?0:tug)+14+(drop?.[1]||0)];
  save();
  if(p.pitch){ctx.translate(0,-66);ctx.rotate(p.pitch);ctx.translate(0,66);}
  at(0,0,turned,1);drawCat(p,e.fury?angry:fur,hook[0]*Math.sign(turned),sy+hook[1]+22);restore();
  at(0,sy);ctx.rotate((p.chest[1]-p.rump[1])*.0035*(face<0?-1:1));
  if(m?.seat){at(13,-44);drawMouse(m);restore();}
  drawRig(tug,snapped);
  if(m&&!m.seat){
    const swing=drop?0:e.ai==='swing'?.16*sin(e.walk)+.12:.07*sin(time*4),top=boomAt(tug*reach,snapped?0:tug)+1;
    if(!free)for(const [color,width] of [[ink,4.6],[snapped?'#fff3c8':'#ead9ae',snapped?1.5:2.4]])line(tug*reach,top,hook[0],hook[1]+3,color,width);
    at(hook[0],hook[1]);ctx.rotate(swing);drawMouse(m);restore();
  }
  restore();restore();
  return sy;
}
function draw(e){
  if(e.doom){drawDoom(e);return;}
  const u=progress(e),r=rig(e),p=pose(e,u),ai=e.active?e.ai:'doze';
  ctx.lineCap='round';ctx.lineJoin='round';
  at(0,ground-e.y,1,.13);glow(0,0,150-40*clamp((ground-e.y)/180,0,1),'#000000d0');restore();
  if(ai==='turn'&&u>.5)telegraph(540,(u-.5)*2,-1);
  if(ai==='enter'&&u>.6)telegraph(540,(u-.6)*2.5,1);
  if(ai==='turn'&&p.skid>.1)for(let i=0;i<4;i++){
    // Claw marks behind the braking paws.
    const x=96-i*17;line(x-70-34*p.skid,-1-i%2*2,x-12,-1-i%2*2,'#f3e2bd'+(i%2?'55':'88'),2);
  }
  if(ai==='swing')for(let i=0;i<5;i++){
    const f=(time*3.1+i*.23)%1;line(-110-f*120,-26-i*23,-150-f*150,-26-i*23,'#fff2d0'+['50','38','2c','44','30'][i],2.4);
  }
  if(ai==='leap')for(let i=0;i<4;i++)line(-90,-40-i*18,-170+i*9,-40-i*18-30*(1-2*u),'#fff2d04d',2.6);
  const sy=team(e,p,r,rider(e,u));
  if(ai==='land'&&u<.75)for(const s of [-1,1])for(const k of [0,1]){
    const f=clamp(u/.75-k*.15,0,1),x=s*(60+96*f);
    save();ctx.globalAlpha=(1-f)*.85;shape('M'+(x-s*16)+' 0Q'+(x+s*4)+' '+(-34*(1-f*.6))+' '+(x+s*13)+' 0Z','#f3dcae',ink,1.6);restore();
  }
  if(ai==='rage'&&u>.12&&u<.8){
    for(let i=0;i<4;i++){
      const f=(time*1.9+i/4)%1;
      save();ctx.globalAlpha=(1-f)*.75;ctx.beginPath();ctx.arc(118,-62,14+f*96,-.75,.62);ctx.strokeStyle='#fff1c4';ctx.lineWidth=5-3*f;ctx.stroke();restore();
    }
    shout(e,'KHHHSSS!',150,-156,34,(.8-u)/.5,['#ffffff','#ffe3a0','#ff6a2a'],'#3a0c05');
  }
  if(ai==='swing')shout(e,'Gyí!',reach+26,sy-92,27,clamp((e.timer-1.75)/.65,0,1));
  if(ai==='enter'&&u>.1&&u<.46)shout(e,'Hajrá, cirmos!',0,-214,25,(.46-u)/.3);
  if(ai==='rest'&&e.flop){
    if(e.timer>.35)shout(e,'Gyí már!',reach-6,sy-92+2*sin(time*16),22,.6);
    for(let i=0;i<4;i++){const f=(time*1.1+i/4)%1;circle(58+i*13-f*9,p.head[1]-34-f*22,3.4*(1-f*.5),'#a9e2f7',ink,1.2);}
  }
  if(ai==='rest'&&!e.flop)for(let i=0;i<4;i++){const a=time*5+i*pi/2;jewel(66+cos(a)*36,-138+sin(a)*9,5,'#ffe48a');}
  if(ai==='doze')for(let i=0;i<3;i++){
    const f=(time*.42+i/3)%1,s=.6+f*.7;
    at(104+f*26,-84-f*54,e.dir*s,s);ctx.globalAlpha=Math.min(1,f*5)*(1-f);inked('Z',0,0,22,['#ffffff','#dbe9ff','#9fc0ea'],'#0a1526');restore();
  }
  if(e.fury&&['swing','turn'].includes(ai))for(let i=0;i<3;i++){
    const f=(time*1.6+i/3)%1;
    save();ctx.globalAlpha=(1-f)*.5;circle(p.head[0]*r.face-18-f*30,p.head[1]-34-f*26,5+f*9,'#fff3e6');restore();
  }
}
// --- The trap ---
function wheelOfCheese(x,y,r,turn){
  at(x,y-r);ctx.rotate(turn);circle(0,0,r,'#f2c64a',ink,3);circle(0,0,r*.82,null,'#c98f22',2);
  for(const [a,b,c] of [[-.4,-.3,.17],[.3,-.45,.11],[.42,.2,.19],[-.2,.42,.14],[-.02,-.02,.09]])circle(a*r,b*r,c*r,'#b97f1d',ink,1.2);
  restore();
}
function trapBack(){
  if(!trap)return;
  at(trap.x,ground);
  // The lever on its platform.
  const k=trap.pulled?clamp((time-trap.at)*6,0,1):0;
  at(trapAt.lever,-276);
  if(!trap.pulled)glow(0,-40,52,'#ff5a3a55');
  box(-13,-16,26,16,ink);box(-11,-14,22,14,'#5f6a72');
  at(0,-12);ctx.rotate(mix(-.6,.75,k));line(0,0,0,-46,ink,9);line(0,0,0,-46,'#9aa7ad',5);circle(0,-48,8,'#c8321f',ink,2.4);restore();restore();
  // Beam, ropes, post and the barrel waiting above.
  const x=trapAt.cat,high=-trapAt.high,broken=trap.broken;
  for(const a of [-70,60])for(const [c,w] of [[ink,5],['#8b7350',2.4]])line(x+a,high-190,x+a,high,c,w);
  at(x-84,high);if(broken)ctx.rotate(.16);box(0,0,trapAt.post+98,14,ink);box(2,2,trapAt.post+94,10,'#7a5536');restore();
  if(broken){at(x+trapAt.post+30,-9);ctx.rotate(1.5);box(-7,-150,14,150,ink);box(-5,-148,10,146,'#8a5f3c');restore();box(x+trapAt.post-7,-60,14,60,ink);box(x+trapAt.post-5,-58,10,58,'#8a5f3c');}
  else{box(x+trapAt.post-7,high+12,14,-high-12,ink);box(x+trapAt.post-5,high+12,10,-high-12,'#8a5f3c');}
  if(!broken)barrel(x,high,1.9);
  // The cheese hangs over the floor until the lever lets it go.
  const fall=trap.pulled?time-trap.at:0,cy=Math.min(0,-trapAt.high-95+1400*fall*fall);
  if(!trap.pulled)for(const [c,w] of [[ink,4],['#ead9ae',2]])line(x+trapAt.cheese,high-190,x+trapAt.cheese,high-150,c,w);
  wheelOfCheese(x+trapAt.cheese+trap.roll,cy,34,trap.roll/34);
  restore();
}
function trapFront(){
  if(!atLever())return;
  at(camX,camY);
  label(awake()?(touch.on?'Koppints az italra: meghúzod a kart':'E    Meghúzod a kart'):'A kar nem mozdul, amíg a macska alszik.',640,200,touch.on?26:21,'#ffe0a0',1);restore();
}
// What is left of the mouse.
function tornMouse(x,k){
  for(const [a,b,r] of [[-30,3,15],[12,5,24],[44,2,11],[-6,-2,10]]){at(x+a,b,1,.3);circle(0,0,r*k,'#8f0f16');restore();}
  at(x,-16);ctx.rotate(-1.45);drawMouse({face:'scared',hands:[[-16,-4],[18,2]]});
  for(const [a,b] of [[-12,-14],[-2,2],[4,18]]){line(a-9,b-7,a+12,b+6,'#8f0f16',4.5);line(a-7,b-6,a+10,b+5,'#e2333c',2);}
  circle(6,-6,5,'#a3121a');circle(-6,24,6,'#a3121a');restore();
}
function drawDoom(e){
  ctx.lineCap='round';ctx.lineJoin='round';
  at(0,0,1,.13);glow(0,0,150,'#000000d0');restore();
  const rigged={tug:1,face:1};
  if(e.ai==='lured'){
    const sy=team(e,gallop(e.walk,e.fury),rigged,{hands:[[-8,-14],[30,-6+8*sin(time*23)]],kick:1,lean:.4,wind:1,air:true});
    shout(e,'SAJT!',reach+20,sy-96,34,1);return;
  }
  const t=crushAt-e.timer,p=stand(),claw=t>clawStart&&t<clawEnd,beat=sin((t-clawStart)*pi*5);
  if(t<clawStart)crouch(p,ease(clamp((t-.7)/.5,0,1)),4*sin(t*34));
  else if(claw){
    p.head=[92,-84+8*beat];p.chest=[52,-70];p.claws=true;p.eyes='slit';p.mouth='hiss';p.ears=1;
    p.paws=[[128+30*beat,34+30*beat,-.6],[128-30*beat,34-30*beat,-.6],[-44,0,0],[-26,0,0]];
  }else if(t<crushAt-.28){p.eyes='happy';p.mouth='lick';p.head=[72,-112];p.tilt=-.15;}
  else{p.eyes='dizzy';p.mouth='meow';p.ears=1;p.head=[60,-118];p.tilt=-.7;}
  team(e,p,rigged,null,{snapped:true});
  if(t<jumpEnd){
    const k=t/jumpEnd;at(mix(reach,165,k),mix(-140,-60,k)-70*sin(k*pi));ctx.rotate(k*2*pi);drawMouse({kick:1,air:true});restore();
  }else if(t<clawStart){
    at(165,-60+2*Math.abs(sin(t*22)));drawMouse({lean:.22+.08*sin(t*26),hands:[[18,-4],[26,-2+5*sin(t*30)]]});restore();
    shout(e,'Nyam-nyam!',190,-170,24,.8);
    for(let i=0;i<4;i++){const f=(t*2.3+i/4)%1;save();ctx.globalAlpha=1-f;circle(196+i*5-f*12,-66-30*sin(f*pi),3,'#f2c64a',ink,1);restore();}
  }else{
    tornMouse(165,clamp((t-clawStart)/.7,0,1));
    if(claw)for(let i=0;i<3;i++)shape('M'+(128+i*17)+' '+(-92+i*5)+'Q'+(172+i*15)+' -52 '+(146+i*17)+' '+(-6+i*2),null,beat>0?'#fff3d8':'#ff5a4a',5-i);
  }
  if(t>rollEnd){const k=(t-rollEnd)/(crushAt-rollEnd);at(0,mix(-trapAt.high,-96,k*k));ctx.rotate(.5*k);barrel(0,0,1.9);restore();}
}
function drawCrushed(e,f){
  const t=f*foes.rider.fallTime,squash=1-.12*sin(Math.min(1,t*4)*pi);
  at(e.x,ground,e.dir,1);ctx.globalAlpha=clamp((foes.rider.fallTime-t)/.5,0,1);ctx.lineCap='round';ctx.lineJoin='round';
  at(0,0,1,.13);glow(0,0,170,'#000000d0');restore();
  at(0,4,1,.16);circle(0,0,150*clamp(t*2.5,.3,1),'#8f0f16');restore();
  tornMouse(165,1);
  const p=lie(stand());p.eyes='dizzy';p.mouth='pant';p.ears=.6;
  at(0,0,1.25,.36*squash);drawCat(p,e.fury?angry:fur,80,-30);restore();
  at(0,-26*squash-60*Math.max(0,sin(t*7))*Math.exp(-t*5));ctx.rotate(.09);barrel(0,0,1.9);restore();
  for(let i=0;i<5;i++){const a=t*4+i*1.26;jewel(104+cos(a)*40,-78+sin(a)*10,5,'#ffe48a');}
  shout(e,'PLACCS!',0,-225,46,clamp((1.3-t)/1.1,0,1),['#ffffff','#ffd9c0','#e2333c'],'#3a0505');
  restore();
}
// The rope gives way and the cat finally gets what it ran for.
function drawFall(e,f){
  if(e.crushed){drawCrushed(e,f);return;}
  const t=f*foes.rider.fallTime,settle=clamp(t/.18,0,1),bite=.98,trot=1.72,walk=Math.max(0,t-trot);
  at(e.x+e.dir*walk*285,ground-(ground-e.y)*(1-settle*settle),e.dir,1);
  ctx.globalAlpha=clamp((foes.rider.fallTime-t)/.35,0,1);ctx.lineCap='round';ctx.lineJoin='round';
  at(0,0,1,.13);glow(0,0,150,'#000000d0');restore();
  const p=stand(),tug=mix(e.tug??1,1,ease(settle)),loose={snapped:true};
  let m=null;
  if(t<bite){
    // Hanging by a thread, then not even that.
    const fall=clamp((t-.74)/(bite-.74),0,1),open=clamp((t-.66)/.1,0,1);
    p.head=[76+16*open,-98+10*open-6*fall];p.tilt=-.22+.06*sin(t*9);p.mouth=open?'bite':t>.22?'lick':'calm';p.chest[0]+=6*open;
    m={look:-1,face:'scared',hands:fall?[[-20,-12+6*sin(t*70)],[20,-12-6*sin(t*70)]]:[[-5,-13],[7,-14]],kick:1,lean:.12*sin(t*13)};
    loose.drop=[-24*fall,6*Math.max(0,sin(t*26))*(1-fall)+26*fall*fall];loose.free=fall>0;
  }else{
    p.eyes='happy';p.mouth='full';p.ears=.1;
    if(walk){
      const a=walk*11;
      p.rump[1]+=2.5*sin(2*a);p.chest[1]-=2.5*sin(2*a);p.head=[78,-106+2*sin(2*a)];p.tilt=-.14;
      p.paws=[0,pi,pi,0].map((o,i)=>[[42,58,-50,-34][i]+23*sin(a+o),Math.max(0,cos(a+o))*13,0]);
    }else{
      const k=ease(clamp((t-bite)/.2,0,1));
      p.rump=[-46,mix(-70,-52,k)];p.chest=[34,mix(-72,-82,k)];p.head=[68,mix(-98,-116,k)+2*sin(t*15)];p.tilt=-.2*k;
      p.paws=[[44,0,0],[58,0,0],[-26,0,0],[-8,0,0]];
    }
    p.tail=[[-106,-96],[-118,-150],[-84+5*sin(t*7),-158]];
    // The cap and the goggles are all that is left.
    at(136-walk*285,-3);ctx.rotate(.12);
    shape('M-17 0Q-18 -17 0 -18Q17 -17 17 0Z','#7a4a26',ink,2.2);line(-16,-5,16,-6,gold,3);
    for(const x of [-6,8])circle(x,-7,6,'#bfefff',ink,2.2);restore();
  }
  const sy=team({...e,ai:'fall'},p,{tug,face:1},m,loose);
  if(t>bite){
    const w=sin(t*(walk?9:24))*(walk?5:9),[hx,hy]=p.head;
    const rest=curve([hx+35,hy+9],[hx+52,hy+20],[hx+38+w,hy+40],[hx+54+w*1.6,hy+56],10);
    trail(rest,ink,6.4);trail(rest,'#f2a7a6',3.6);
    if(t<bite+.32)for(let i=0;i<9;i++){
      const a=i*.7+.2,r=34+90*(t-bite);
      line(hx+30+cos(a)*r,hy+8+sin(a)*r,hx+30+cos(a)*(r+15),hy+8+sin(a)*(r+15),'#ffe48a',4);
    }
    shout(e,'HAMM!',hx+62,hy-112,42,clamp((bite+.85-t)/.85,0,1),['#ffffff','#ffe9a0','#ff8a2e'],'#3a1003');
    if(walk)for(let i=0;i<2;i++){
      const g=(t*.9+i/2)%1;
      at(hx-34-g*40,hy-44-g*34,.7+g*.4);ctx.globalAlpha*=1-g;shape('M0 8C-16 -6 -8 -16 0 -7C8 -16 16 -6 0 8Z','#ff6f7d',ink,2);restore();
    }
  }else if(t<.3)for(let i=0;i<7;i++){
    const a=i*.9,r=12+110*t,x=tug*reach,y=sy-40;
    line(x+cos(a)*r,y+sin(a)*r,x+cos(a)*(r+11),y+sin(a)*(r+11),'#ffe9b0',3);
  }
  restore();
}
foes.rider={name:'CINCI, AZ EGÉRLOVAS',boss:true,hp:520,scale:1,body:[92,118],sight:760,waits:true,steady:true,still:true,tune:'chase',fallTime:3.3,
  blocks:e=>!!e.doom,
  trap:{set:setTrap,usable:()=>atLever()&&!!awake(),use:pull,back:trapBack,front:trapFront},
  tick,draw,drawFall,onFall};

audio.extend(({noise,note,bell,out,context})=>{
  // Two moving vowels over a buzzing pitch curve make a cat of it.
  function voice(t,length,level,pitch,vowels){
    const ac=context(),wave=ac.createOscillator(),amp=out(0);
    wave.type='sawtooth';
    for(let i=0;i<=30;i++){
      const u=i/30,at=t+u*length,k=u*(pitch.length-1),j=Math.min(pitch.length-2,Math.floor(k));
      wave.frequency.linearRampToValueAtTime(mix(pitch[j],pitch[j+1],k-j)*(1+.022*Math.sin(i*2.4)),at);
      amp.gain.linearRampToValueAtTime(level*Math.min(1,u*9)*Math.pow(1-u,.7),at);
    }
    for(const [a,b,volume] of vowels){
      const filter=ac.createBiquadFilter(),part=ac.createGain();
      filter.type='bandpass';filter.Q.value=4;part.gain.value=volume;
      filter.frequency.setValueAtTime(a,t);filter.frequency.linearRampToValueAtTime(b,t+length*.45);filter.frequency.linearRampToValueAtTime(a*.9,t+length);
      wave.connect(filter).connect(part).connect(amp);
    }
    wave.start(t);wave.stop(t+length+.02);
  }
  const chirp=(t,f,v=.1,d=.07)=>{note(f,v,d,.008,t,'triangle',f*1.45);note(f*2,v*.3,d*.8,.008,t,'sine',f*2.7);};
  const fx={
    catMeow(t){voice(t,.82,1.1,[390,610,680,560,370],[[900,1900,1],[2500,2900,.5],[600,950,.8]]);chirp(t+.95,1900);chirp(t+1.06,2300,.11,.1);},
    catHiss(t){noise(4200,'highpass',.42,1.05,.05,t);noise(2600,'bandpass',.4,.95,.04,t);voice(t,.8,.35,[170,230,160],[[700,1100,1],[1900,2300,.6]]);},
    catSkid(t){
      noise(3100,'bandpass',.42,.5,.02,t);
      for(let i=0;i<6;i++){const f=2300-i*170+Math.random()*120;note(f,.035,.09,.01,t+i*.065,'sawtooth',f*.72);}
    },
    catBonk(t){note(310,.4,.2,.002,t,'triangle',96);noise(420,'lowpass',.7,.2,.003,t);bell(930,.05,t+.03);},
    catCrouch(t){for(let i=0;i<9;i++){note(92+i*5,.1,.075,.012,t+i*.062,'sawtooth',120+i*5);noise(700,'bandpass',.08,.05,.01,t+i*.062);}},
    catLeap(t){voice(t,.5,1,[430,760,820,610],[[1000,2100,1],[2600,3000,.5]]);noise(900,'lowpass',.35,.42,.08,t);},
    catLand(t){noise(210,'lowpass',1,.42,.004,t);note(118,.42,.4,.003,t,'sine',34);noise(2300,'bandpass',.12,.2,.004,t);},
    catTired(t){for(let i=0;i<7;i++)noise(i%2?1500:950,'bandpass',i%2?.17:.26,.2,.05,t+.12+i*.23);voice(t,.45,.4,[420,360,270],[[800,1000,1],[2200,2000,.4]]);},
    lever(t){noise(1800,'bandpass',.5,.08,.001,t);note(210,.3,.18,.002,t,'square',90);note(1300,.1,.12,.001,t+.14);bell(620,.08,t+.16);},
    clawing(t){for(let i=0;i<3;i++)noise(3600-i*500,'bandpass',.45,.09,.003,t+i*.03);noise(520,'lowpass',.5,.12,.004,t+.03);},
    squash(t){noise(230,'lowpass',1.4,.7,.002,t);note(90,.8,.5,.002,t,'sine',28);noise(1500,'bandpass',.5,.3,.004,t+.02);voice(t+.02,.35,.9,[760,900,300],[[1000,2100,1],[2600,3000,.5]]);},
    mouseYip(t){chirp(t,2050,.12);chirp(t+.085,2650,.13,.12);noise(1900,'bandpass',.16,.07,.003,t+.06);},
    mouseHaul(t){for(let i=0;i<4;i++){chirp(t+i*.13,1600+i*190,.08,.06);noise(640+i*90,'bandpass',.24,.1,.02,t+i*.13);}},
    catCatch(t){
      // Snap, a desperate thread, gulp, and a very content cat.
      noise(2600,'bandpass',.5,.09,.002,t);note(740,.2,.16,.002,t,'triangle',180);
      for(let i=0;i<4;i++)chirp(t+.28+i*.11,2500-i*60,.07,.06);
      note(2900,.12,.24,.01,t+.74,'triangle',1150);
      noise(700,'lowpass',.9,.13,.003,t+.98);note(230,.4,.16,.003,t+.98,'triangle',70);
      note(300,.16,.2,.01,t+1.24,'sine',120);
      voice(t+1.5,.6,.5,[470,640,520],[[900,1600,1],[2400,2700,.4]]);
      for(let i=0;i<16;i++)noise(i%8<4?190:150,'lowpass',.3,.07,.02,t+1.95+i*.075);
    }
  };
  // A csárdás at full gallop: bass on the beat, strings off it, cimbalom and fiddle on top.
  const pitches={A4:440,B4:493.88,C5:523.25,D5:587.33,Ds5:622.25,E5:659.26,F5:698.46,G5:783.99,Gs5:830.61,A5:880,B5:987.77,C6:1046.5,D6:1174.66};
  const tune=('A4 C5 E5 A5 Gs5 A5 E5 . C5 E5 A5 C6 B5 A5 E5 . Gs5 F5 E5 Ds5 E5 . B4 . Gs5 F5 E5 Ds5 E5 . E5 . '+
    'A4 C5 E5 A5 Gs5 A5 C6 . D6 C6 B5 A5 F5 . A5 . Gs5 A5 B5 Gs5 F5 E5 Ds5 E5 A5 . E5 . A5 . . . '+
    'G5 . G5 E5 C6 . G5 . G5 A5 G5 E5 C5 . E5 . F5 . F5 D5 B5 . F5 . E5 F5 E5 D5 C5 . . . '+
    'D5 F5 A5 D6 C6 A5 F5 . C5 E5 A5 C6 B5 A5 E5 . Gs5 B5 A5 Gs5 F5 E5 Ds5 B4 A4 . E5 . A5 . A5 .').split(' ');
  const triad={a:[110,82.41,220,261.63,329.63],e:[82.41,123.47,207.65,246.94,293.66],d:[73.42,110,220,293.66,349.23],c:[65.41,98,196,261.63,329.63],g:[98,73.42,196,246.94,349.23]};
  const bars='aaeeadeaccgcdaea';
  const play=(n,t)=>{
    const c=triad[bars[n>>3]],f=pitches[tune[n]];
    if(n%4===0){note(c[n%8?1:0],.46,.24,.006,t,'triangle');noise(130,'lowpass',.3,.1,.003,t);}
    if(n%4===2){for(const x of c.slice(2)){note(x,.075,.1,.004,t,'sawtooth');note(x*2,.05,.1,.004,t,'triangle');}noise(5200,'highpass',.07,.05,.002,t);}
    if(n%2)noise(7600,'highpass',.028,.03,.002,t);
    if(!f)return;
    const long=tune[(n+1)%128]==='.'?.3:.13,loud=n%4===0?1.2:1;
    note(f,.17*loud,long,.003,t,'triangle');note(f*2.004,.05*loud,long*.7,.002,t);
    note(f/2,.05*loud,long*.9,.014,t,'sawtooth');
  };
  return {fx,tunes:{chase:{step:60/164/4,steps:128,play}}};
});
})();
