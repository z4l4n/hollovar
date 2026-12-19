// How graces look and sound. The rules are in game.js.
const graceLight='#ffdf8a';
// Strands of golden light rising from a small flame.
function graceSite(g){
  const t=time,since=t-Math.max(g.found??-9,g===grace?hero.rested??-9:-9),fresh=Math.max(0,1-since/1.2),on=g.lit?1:.62;
  at(g.x,g.y);
  ctx.globalAlpha=on;
  at(0,0,1,.18);glow(0,0,90+60*fresh,'#ffcf6ab0');restore();
  glow(0,-26,(g.lit?74:38)+90*fresh,'#ffc85a70');
  save();ctx.globalCompositeOperation='screen';ctx.lineCap='round';
  for(let i=0;i<(g.lit?9:4);i++){
    const f=(t*.33+randomAt(i+3))%1,side=randomAt(i*7)-.5,x=side*34,high=70+randomAt(i+21)*70;
    ctx.globalAlpha=on*Math.sin(f*pi)*.9;
    ctx.beginPath();ctx.moveTo(x*.3,-4);
    ctx.bezierCurveTo(x+16*sin(t*1.4+i),-high*.35,x*1.6-18*sin(t*1.1+i*2),-high*.7,x*1.2+22*sin(t*.9+i),-high*(.6+.4*f));
    ctx.strokeStyle=i%3?graceLight:'#fff6d2';ctx.lineWidth=i%3?2:3;ctx.stroke();
  }
  restore();
  if(g.lit)for(let i=0;i<7;i++){
    const f=(t*.4+i/7)%1;ctx.globalAlpha=(1-f)*.9;jewel(26*sin(i*2.3+t*.6),-12-f*110,2,'#fff0b8');
  }
  ctx.globalAlpha=on;
  shape('M-9 -2Q-13 -16 -2 -28Q-1 -18 5 -22Q14 -11 8 -2Z',graceLight);shape('M-4 -2Q-6 -10 1 -17Q7 -9 4 -2Z','#fffbe4');
  for(let i=0;i<5;i++)circle(-18+i*9,-1,4.6+randomAt(i)*2,'#3a3a40',ink,1.4);
  restore();
}
// Everything lying on the ground of the current stage.
function sites(){
  for(const g of graces)if(g.x>camX-160&&g.x<camX+W+160)graceSite(g);
}
function graceMessage(){
  const found=graces.find(g=>g.found!=null&&time-g.found<2.4),rested=time-(hero.rested??-9);
  const text=found?'ELVESZETT KEGYHELY MEGTALÁLVA':rested<2.2?'MEGPIHENTÉL':'';
  if(text){
    const t=found?time-found.found:rested;
    save();ctx.globalAlpha=clamp(Math.min(t*4,(2.3-t)*2),0,1);
    box(0,214,W,76,vertical(214,76,'transparent','#02050bc8','transparent'));
    label(text,640,252,34,graceLight,6);restore();
  }
  else if(canRest())label(touch.on?'Pihenéshez koppints az italra':'E    Pihenés a kegyhelynél',640,touch.on?560:574,touch.on?23:20,graceLight,1);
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

audio.extend(({noise,note,bell})=>({fx:{
  grace(t){for(const [f,d] of [[523,0],[659,.12],[784,.24],[1047,.4]])bell(f,.1,t+d);note(262,.08,2,.3,t,'triangle');},
  rest(t){for(const [f,d] of [[392,0],[523,.16],[659,.34]])bell(f,.09,t+d);noise(700,'bandpass',.1,1.2,.4,t);},
  block(t){noise(1300,'bandpass',.5,.09,.001,t);note(150,.3,.12,.001,t,'triangle',90);}
}}));
