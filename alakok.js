// Shared pieces of the hand drawn people and their fights. Everybody faces right, the caller mirrors.
const progress=e=>e.wind?clamp(1-e.timer/e.wind,0,1):1;
const smooth=k=>k*k*(3-2*k);
const faceHero=e=>{e.dir=Math.sign(hero.x-e.x)||1;};
// Nothing gets through while somebody shows off. For use in blocks().
function shield(e,dir){burst(e.x-dir*20,e.y-90,'#ffe9b0',12,140);audio.fx('holy');return true;}
function barrel(x,y,s=1){
  at(x,y,s);
  shape('M-29 0Q-41 -42 -29 -84H29Q41 -42 29 0Z',vertical(-84,84,'#7d5a3c','#553a2a','#2a1d1a'),ink,3);
  for(const i of [-16,-2,13])shape('M'+i+' -83Q'+i*1.34+' -42 '+i+' -1',null,'#1f1513',2);
  for(const b of [-71,-20])shape('M-33 '+b+'Q0 '+(b+7)+' 33 '+b,null,'#626b75',7);
  shape('M-26 -78Q-35 -42 -27 -8',null,'#c8976640',3);
  at(0,-84,1,.2);circle(0,0,29,'#3a281f',ink,4);circle(0,0,22,null,'#8a654670',3);restore();restore();
}
// Draws something in the colour of a wandering soul: pale blue and half transparent.
let soulPage=null;
function tinted(draw){
  const page=ctx,w=420,h=340,x=210,y=270,s=2;
  if(!soulPage){const c=document.createElement('canvas');c.width=w*s;c.height=h*s;soulPage=c.getContext('2d');}
  ctx=soulPage;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w*s,h*s);ctx.setTransform(s,0,0,s,x*s,y*s);
  try{
    draw();
    ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='source-atop';ctx.fillStyle='rgba(112,178,255,.62)';ctx.fillRect(0,0,w*s,h*s);
    ctx.globalCompositeOperation='source-over';
  }finally{ctx=page;}
  save();ctx.globalAlpha*=.66+.08*sin(time*2.4);ctx.drawImage(soulPage.canvas,-x,-y,w,h);restore();
}
function topple(e,f,paint){
  const k=Math.min(1,f*2.6)**2;
  at(e.x-e.dir*45*k,mix(e.y,ground,k)-10*k,e.dir,1);ctx.globalAlpha=clamp((1-f)*4,0,1);ctx.rotate(-1.48*k);
  paint({...e,y:ground,ai:'fall',active:true,vx:0},0,0);restore();
}
function limb(points,w,c,w2=w*.84){
  save();ctx.lineCap=ctx.lineJoin='round';
  for(const grow of [4.6,0])for(let i=1;i<points.length;i++)
    line(...points[i-1],...points[i],grow?ink:c,(i===1?w:w2)+grow);
  restore();
}
const groundShadow=r=>{at(0,0,1,.14);glow(0,0,r,'#000000cc');restore();};
function shoe(x,y,c,turn=0){
  at(x,y);ctx.rotate(turn);shape('M-9 0V-9Q-2 -13 4 -9L16 -4Q18 0 15 1H-9Z',c,ink,2);line(-8,-1,15,-1,ivory,2.4);restore();
}
// Two legs running or standing.
function legs(e,hip,w,c,sole,run=0,spread=13){
  for(const i of [-1,1]){
    const a=e.walk+(i>0?pi:0),x=run?sin(a)*run:i*spread,lift=run?Math.max(0,cos(a))*run*.55:0;
    limb([[i*5,hip],[x*.55+(run?11:3),hip*.48-lift*.55],[x,-lift-8]],w,c);shoe(x,-lift,sole,run&&lift>4?.5:0);
  }
}
// Dust and cracks of a heavy blow running along the floor.
function drawWave(s){
  const k=clamp(s.life*3,0,1),dir=Math.sign(s.vx);
  at(s.x,ground,dir,1);ctx.globalAlpha=k;
  glow(0,-10,46,'#ff9a4a70');
  shape('M-46 2Q-22 -6 -12 -24Q4 -44 22 -34Q10 -30 12 -18Q22 -22 26 -12Q18 2 30 2Z',vertical(-44,46,'#ffe3ae','#d98a4a','#6b3a1c'),ink,2);
  for(let i=0;i<4;i++)circle(-18-i*13,-8-10*Math.abs(sin(s.age*14+i)),5-i,'#b98a5c');
  restore();
}
audio.extend(({noise,note})=>({fx:{
  block(t){noise(1300,'bandpass',.5,.09,.001,t);note(150,.3,.12,.001,t,'triangle',90);}
}}));
