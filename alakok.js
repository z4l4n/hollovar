// Shared pieces of the hand drawn people and their fights. Everybody faces right, the caller mirrors.
const progress=e=>e.wind?clamp(1-e.timer/e.wind,0,1):1;
const smooth=k=>k*k*(3-2*k);
const faceHero=e=>{e.dir=Math.sign(hero.x-e.x)||1;};
// Nothing gets through while somebody shows off. For use in blocks().
function shield(e,dir){burst(e.x-dir*20,e.y-90,'#ffe9b0',12,140);audio.fx('holy');return true;}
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
