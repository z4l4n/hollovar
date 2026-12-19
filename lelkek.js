// How souls, graces and the resting menu look and sound. The rules are in game.js.
const graceLight='#ffdf8a';
// Strands of golden light rising from a small flame.
function graceSite(g){
  const t=scene==='rest'?elapsed:time,fresh=g.found!=null?Math.max(0,1-(time-g.found)/1.2):0,on=g.lit?1:.62;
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
// Souls left behind at the place of the last death.
function bloodstain(){
  const s=1+.08*sin(time*4);
  at(dropped.x,dropped.y);
  at(0,0,1,.16);glow(0,0,70,'#7dffb8b0');restore();
  glow(0,-34,58*s,'#6bffb060');
  for(let i=0;i<8;i++){
    const a=time*1.7+i*pi/4,f=(time*.5+i/8)%1;
    ctx.globalAlpha=1-f;jewel(cos(a)*(22-12*f),-18-f*58,3.2,i%2?'#eafff0':'#8affc0');
  }
  ctx.globalAlpha=1;jewel(0,-34+4*sin(time*2.4),9*s,'#d8ffe6');jewel(0,-34+4*sin(time*2.4),4.5,'#ffffff');
  restore();
}
// Everything lying on the ground of the current stage.
function sites(){
  for(const g of graces)if(g.x>camX-160&&g.x<camX+W+160)graceSite(g);
  if(dropped)bloodstain();
}
function soulCount(x,y){
  jewel(x+5,y,5,'#8affc0');label(String(souls),x+19,y,17,ivory,.5,'Georgia','left');
  if(hero.gain>0){
    save();ctx.globalAlpha=Math.min(1,hero.gain*1.6);label('+'+hero.gained,x+78+8*String(souls).length,y,16,'#8affc0',0,'Georgia','left');restore();
  }
}
function graceMessage(){
  const found=graces.find(g=>g.found!=null&&time-g.found<2.4),back=time-(hero.regained??-9);
  const text=found?'ELVESZETT KEGYHELY MEGTALÁLVA':back<2.2?'LELKEK VISSZASZEREZVE':'';
  if(text){
    const t=found?time-found.found:back;
    save();ctx.globalAlpha=clamp(Math.min(t*4,(2.3-t)*2),0,1);
    box(0,214,W,76,vertical(214,76,'transparent','#02050bc8','transparent'));
    label(text,640,252,34,graceLight,6);restore();
  }
  if(canRest())label(touch.on?'Pihenéshez koppints az italra':'E    Pihenés a kegyhelynél',640,touch.on?560:574,touch.on?23:20,graceLight,1);
}
function restMenu(){
  const price=levelPrice(),rich=souls>=price,big=touch.on;
  glow(640,120,330,'#ffc85a2e');
  label('KEGYHELY',640,78,42,graceLight,8);ornament(640,122,150);
  label('Szint   '+hero.level+'        Lelkek   '+souls+'        Következő szint   '+price,640,178,big?25:21,rich?ivory:'#b9a98c');
  stats.forEach((s,i)=>{
    const y=236+i*64,lit=selected===i;
    box(310,y,660,56,lit?gold:'#4c4436');box(311,y+1,658,54,lit?'#23232a':'#0b111a');
    if(lit)glow(640,y+28,220,'#d58a3622');
    if(!big)label(String(i+1),338,y+29,16,gold);
    label(s.name,364,y+29,big?27:24,lit?ivory:gold,1,'Georgia','left');
    label(String(s.value()).replace('.',','),690,y+29,big?25:22,ivory);
    label(s.step,944,y+29,big?21:18,rich?'#8affc0':'#7d776b',0,'Georgia','right');
  });
  label(rich?'Válaszd ki, mit erősítesz.':'Nincs elég lelked a következő szinthez.',640,505,big?21:17,rich?gold:'#b9a98c');
  box(440,528,400,58,'#635846');box(441,529,398,56,'#0b111a');label('TOVÁBB',640,557,big?24:18,ivory,4,'Arial');
  if(!big)label('↑  /  ↓    Választás          ENTER    Szintlépés          ESC    Tovább',640,626,16,'#eee1ce',1,'Arial');
  label('Pihenéskor megtelnek az italok és visszatérnek az ellenfelek. A legyőzött főellenfelek nem.',640,667,big?20:16,gold);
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
  level(t){for(let i=0;i<5;i++)note([523,659,784,1047,1319][i],.09,.5,.006,t+i*.055,'triangle');bell(1047,.08,t+.26);},
  soulsBack(t){for(let i=0;i<7;i++)note(392*2**(i*2/12),.07,.35,.01,t+i*.05,'sine');noise(2600,'bandpass',.14,.5,.1,t);},
  block(t){noise(1300,'bandpass',.5,.09,.001,t);note(150,.3,.12,.001,t,'triangle',90);}
}}));
