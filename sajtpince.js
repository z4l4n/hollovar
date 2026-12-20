// Stage 7: the cheese cellar. The holy priest with his tub and candle, then the mouse and its cat.
(()=>{
const land=6,begin=()=>gates[land-1];
lands[land]={
  rain:false,joint:1160,hint:'Csitt! Valaki imádkozik a sajtok között.',
  enter(left,right){
    foes.rider?.trap.set(left);
    return [enemy(left+720,'novice'),enemy(right-330,'rider')];
  },
  // The cat sleeps until the priest is dead and has said his last words.
  waiting:e=>e.kind==='rider'&&(farewell?.kind==='novice'||enemies.some(o=>o.kind==='novice')),
  usable:()=>foes.rider?.trap.usable()?'Kar':'',use:()=>foes.rider?.trap.use(),
  sky,floor,back(){back();foes.rider?.trap.back();},front(){front();foes.rider?.trap.front();}
};

// The scenery is heavy, so it is painted once on the still empty frame and kept as pictures.
let wall=null,slab=null;
function bake(w,h,paint){
  const store=document.createElement('canvas'),s=canvas.width/W,to=store.getContext('2d');
  store.width=w*s;store.height=h*s;
  for(let x=0;x<w;x+=W){
    save();ctx.setTransform(s,0,0,s,-x*s,0);ctx.globalAlpha=1;
    paint();restore();
    to.drawImage(canvas,0,0,canvas.width,h*s,x*s,0,canvas.width,h*s);
  }
  return store;
}
const deep=1700;
function sky(){
  wall||=bake(deep,H,paintWall);
  slab||=bake(480,260,paintSlab);
  const shift=clamp((camX-begin()+406)*.262,0,deep-W),y=(ground-528-camY)*.15-11;
  ctx.drawImage(wall,-shift,y,deep,H);
  // Candle and torch light breathes, dust floats in the moonlight.
  for(const x of [60,470,880,1290,1700])if(x-shift>-170&&x-shift<W+170)fire(x-shift,290+y);
  glow(675-shift,236+y,96+6*sin(time*9),'#ffae4c40');
  for(let i=0;i<26;i++){
    const u=(time*.016+randomAt(i))%1,x=880+randomAt(i*3)*250+u*60-shift,h=180+u*330;
    circle(x+sin(time*.5+i)*14,h,.7+randomAt(i*5),'rgba(190,220,245,'+.5*sin(u*pi)+')');
  }
  for(let i=0;i<3;i++){
    at(((i*620+300-time*9-camX*.3)%1900+1900)%1900-310,500+12*sin(i*9+time*.2),1,.16);glow(0,0,400,'#8fb2c726');restore();
  }
  if(flash>0)box(0,0,W,H,'rgba(150,180,220,'+flash*.16+')');
}
function stone(x,y,w,h,k){
  const [a,b]=[[402,560],[560,900],[300,930]][k%3];
  ctx.drawImage(tower,a,b,170,330,x,y,w,h);
}
function bricks(x,y,w,h,seed,tones){
  for(let j=0;j*21<h;j++)for(let i=-1;i*47<w;i++){
    const k=seed+j*61+i*7,a=x+i*47+(j%2?24:0)+randomAt(k)*3;
    box(a,y+j*21+1,44-randomAt(k+1)*3,19,tones[Math.floor(randomAt(k+3)*tones.length)]);
    line(a+1,y+j*21+2,a+42,y+j*21+2,'#9fb4cc1c',1);
    if(randomAt(k+9)>.8)line(a+8,y+j*21+5+randomAt(k)*8,a+30,y+j*21+8,'#05070b70',1.3);
  }
}
const wax=[['#c9933a','#7d4f1c'],['#b97a2c','#68401a'],['#9c3b2a','#541c19'],['#d3a952','#86602a'],['#7c7460','#3f3a34']];
// A wheel lying flat, and one standing on its edge.
function flatWheel(x,y,w,h,k,edge=1.6){
  const [a,b]=wax[k],l=x-w/2,r=x+w/2;
  shape('M'+l+' '+(y-h+5)+'Q'+(l-3)+' '+(y-h/2)+' '+l+' '+(y-3)+'Q'+x+' '+(y+4)+' '+r+' '+(y-3)+'Q'+(r+3)+' '+(y-h/2)+' '+r+' '+(y-h+5)+'Z',vertical(y-h,h,a,b),ink,edge);
  at(x,y-h+5,1,.16);circle(0,0,w/2,a,ink,edge*2);circle(0,0,w/2-6,null,'#ffe9a845',4);restore();
}
function tallWheel(x,y,r,k,edge=1.8,tilt=0){
  const [a,b]=wax[k];
  at(x,y-r);ctx.rotate(tilt);
  circle(-r*.2,1,r,b,ink,edge);circle(0,0,r,a,ink,edge);circle(0,0,r*.78,null,b,edge*.8);
  if(r>24)for(let i=0;i<4;i++)circle(cos(i*1.9+k)*r*.45,sin(i*1.9+k)*r*.45,r*(.08+.04*(i%3)),b);
  shape('M'+(-r*.6)+' '+(-r*.55)+'Q0 '+(-r*1.05)+' '+r*.6+' '+(-r*.55),null,'#ffe7a24d',edge*1.3);restore();
}
const some=k=>Math.floor(randomAt(k)*5);
function rack(x,w,k){
  for(const a of [x,x+w-12])box(a,214,12,330,vertical(214,330,'#3e2c20','#231a17','#0d0b0d'));
  for(let j=0;j<5;j++){
    const y=268+j*62;
    for(let i=0,a=x+40;a<x+w-30;i++){
      const n=k+j*17+i*5,s=randomAt(n);
      if(s<.24){tallWheel(a+3,y,20+randomAt(n+2)*5,some(n+7));a+=52;}
      else if(s<.9){
        const layers=1+Math.floor(randomAt(n+4)*2.3);
        for(let q=0;q<layers;q++)flatWheel(a+3+randomAt(n+q)*4,y-q*17,54,20,some(n+q*31));
        a+=62;
      }else a+=40;
    }
    box(x-6,y,w+12,9,vertical(y,9,'#6d5038','#2a1d17'));line(x-6,y,x+w+6,y,'#c69a644d',1.3);
    box(x-4,y+9,w+8,12,'#04060a66');
  }
}
function cask(x,y,r){
  circle(x-r*.09,y,r*1.03,'#140f10');circle(x,y,r,'#231915','#07080b',3);
  save();ctx.beginPath();ctx.arc(x,y,r*.88,0,2*pi);ctx.clip();
  for(let i=0;i<9;i++){
    const a=x-r+i*r*.225;
    box(a,y-r,r*.215,2*r,vertical(y-r,2*r,['#70503380','#5c402d','#7a593a80'][i%3],'#2c1f1a'));line(a,y-r,a,y+r,'#0b090b',2);
  }
  box(x-r,y-r*.13,2*r,r*.26,'#3d2a20');line(x-r,y-r*.13,x+r,y-r*.13,'#a37c5040',1.5);restore();
  for(const q of [.93,.8])circle(x,y,r*q,null,q>.9?'#59616b':'#2d2422',q>.9?r*.07:2);
  ctx.beginPath();ctx.arc(x,y,r*.95,3.5,5.4);ctx.strokeStyle='#a9b9c84d';ctx.lineWidth=2;ctx.stroke();
  box(x-4,y+r*.46,8,18,'#0a0a0d');box(x-7,y+r*.46,14,5,'#9a7c4c');
}
function sconce(x,y){
  shape('M'+(x-7)+' '+(y+14)+'H'+(x+7)+'L'+(x+3)+' '+(y+52)+'H'+(x-3)+'Z','#1d1512','#07080b',1.5);
  box(x-11,y+9,22,8,'#5d5344');line(x-11,y+9,x+11,y+9,'#d1a76b',1.5);
  line(x,y+46,x-1,y+64,'#39404a',4);
}
function fire(x,y){
  const a=sin(time*11+x)*5,b=sin(time*17+x)*3;
  at(x,y,1.12);
  glow(0,-12,150*(1+.07*sin(time*7+x)+.04*sin(time*13+x)),'#ff8a2a4d');
  shape('M-9 8Q-16 -13 '+a+' -42Q4 -25 '+(8+b)+' -24Q15 -6 9 8Z','#ee6a1e');
  shape('M-6 8Q-9 -8 '+a*.6+' -26Q8 -8 6 8Z','#ffb541');shape('M-3 8Q-4 -2 '+a*.3+' -12Q5 -2 3 8Z','#fff0b4');
  restore();
}
function paintWall(){
  const bays=[[60,'rack'],[470,'tunnel'],[880,'window'],[1290,'rack'],[1700,'cask'],[-350,'cask']],span=410,pier=64;
  box(0,0,deep,H,'#0c1017');
  bricks(0,0,deep,H,5,['#242a35','#2b2f39','#31302f','#272326','#1f2631']);
  for(const [x,kind] of bays){
    const l=x+pier/2,r=x+span-pier/2,m=(l+r)/2;
    const arch='M'+l+' 640V262Q'+(l+4)+' 128 '+m+' 62Q'+(r-4)+' 128 '+r+' 262V640Z';
    save();ctx.clip(new Path2D(arch));
    box(l,0,r-l,H,vertical(40,540,'#05070c','#0d1119','#15151a'));
    ctx.globalAlpha=.62;bricks(l,40,r-l,560,x+900,['#1c2029','#24252b','#2b2624','#1a1d26']);ctx.globalAlpha=1;
    if(kind==='rack')rack(l+26,r-l-52,x+3);
    if(kind==='cask'){
      box(l,500,r-l,20,'#1b1412');
      cask(m-87,420,84);cask(m+87,420,84);cask(m,280,78);
    }
    if(kind==='tunnel'){
      // Arches behind arches, with a lantern at the far end.
      for(let i=0;i<6;i++){
        const f=1-i*.14,w=(r-l)/2*f*.94,t=205-110*f,b=545-i*9,q=150*f;
        const ring='M'+(m-w)+' '+b+'V'+(t+q)+'Q'+(m-w)+' '+(t+q*.3)+' '+m+' '+t+'Q'+(m+w)+' '+(t+q*.3)+' '+(m+w)+' '+(t+q)+'V'+b+'Z';
        shape(ring,['#252b37','#1c1f28','#332c2b','#241d1b','#5a3c28','#7a4a26'][i],'#0b0e14',3);
        shape(ring,null,['#4a5464','#2a303b','#5b4a40','#37291f','#8a5a35','#a8672f'][i],i%2?3:9*f);
      }
      // Lit steps lead up and away.
      const w=(r-l)/2*.3*.94,top=172;
      save();ctx.clip(new Path2D('M'+(m-w)+' 500V'+(top+45)+'Q'+(m-w)+' '+(top+13)+' '+m+' '+top+'Q'+(m+w)+' '+(top+13)+' '+(m+w)+' '+(top+45)+'V500Z'));
      box(m-w,top,2*w,330,vertical(top,330,'#a3602c','#ffc475','#c9762f','#4a2a1c'));
      for(let i=0;i<13;i++){
        const y=500-i*17,q=w*(1.02-i*.034);
        box(m-q,y-17,2*q,18,vertical(y-17,18,['#7a5138','#8a5c3d','#9b6842'][Math.min(2,i/5|0)],'#24171a'));line(m-q,y-17,m+q,y-17,'#ffcf8ea6',2);
      }
      restore();
      line(m,top+2,m,top+42,'#120c0a',2.5);shape('M'+(m-9)+' '+(top+42)+'H'+(m+9)+'L'+(m+12)+' '+(top+66)+'H'+(m-12)+'Z','#ffe9b0','#120c0a',3);
      shape('M'+(m-170)+' 640L'+(m-36)+' 500H'+(m+36)+'L'+(m+170)+' 640Z',vertical(500,60,'#c9763a80','#3a2a2480'));
      for(let i=0;i<4;i++)line(m-40-i*i*9,504+i*i*5,m+40+i*i*9,504+i*i*5,'#0b0c1199',2);
      for(const [x,y,q] of [[m-128,545,1],[m-96,528,.74],[m+120,545,1.05]]){
        shape('M'+(x-21*q)+' '+y+'Q'+(x-30*q)+' '+(y-32*q)+' '+(x-21*q)+' '+(y-64*q)+'H'+(x+21*q)+'Q'+(x+30*q)+' '+(y-32*q)+' '+(x+21*q)+' '+y+'Z','#33241c','#0a0a0e',2.5);
        for(const b of [-50,-14])line(x-25*q,y+b*q,x+25*q,y+b*q,'#4c525c',4*q);
        line(x+(m-x>0?20:-20)*q,y-56*q,x+(m-x>0?24:-24)*q,y-20*q,'#d08a4c8c',2.5);
      }
    }
    if(kind==='window'){
      const opening='M'+(m-74)+' 312V214Q'+(m-72)+' 152 '+m+' 118Q'+(m+72)+' 152 '+(m+74)+' 214V312Z';
      shape(opening,null,'#39424f',22);shape(opening,null,'#5d6b7d',3);
      save();ctx.clip(new Path2D(opening));ctx.drawImage(kitchen,100,150,300,360,m-92,108,190,212);box(m-92,108,190,212,'#4f86b03a');restore();
      for(let i=-2;i<=2;i++)line(m+i*27,118,m+i*27,312,'#0a0e15',6);
      for(const y of [196,258])line(m-74,y,m+74,y,'#0a0e15',6);
      box(m-96,310,192,15,vertical(310,15,'#6c7a8b','#272e39'));
      cask(m-98,478,62);cask(m+34,478,62);
      flatWheel(m+128,540,66,24,0);flatWheel(m+130,518,60,22,2);
    }
    box(l,0,r-l,H,vertical(60,480,'#02040a8c','#02040a00','#02040a70'));
    restore();
    // Voussoirs of the pointed arch.
    shape(arch,null,'#0a0e14',40);shape(arch,null,'#333b48',32);
    for(const s of [-1,1])for(let i=0;i<=13;i++){
      const u=i/13,q=1-u,ex=s<0?l:r,cx=s<0?l+4:r-4;
      const px=q*q*ex+2*q*u*cx+u*u*m,py=q*q*262+2*q*u*128+u*u*62,tx=2*q*(cx-ex)+2*u*(m-cx),ty=2*q*(128-262)+2*u*(62-128),n=Math.hypot(tx,ty);
      line(px-ty/n*16,py+tx/n*16,px+ty/n*16,py-tx/n*16,'#12161e',2.4);
      if(i%3===1)line(px+tx/n*9-ty/n*13,py+ty/n*9+tx/n*13,px+tx/n*9+ty/n*13,py+ty/n*9-tx/n*13,'#8ea3ba24',9);
    }
    shape(arch,null,'#7d90a63d',2);
  }
  for(const [x] of bays){
    // Clustered pier with capital and base.
    stone(x-pier/2-6,232,pier+12,330,Math.abs(x/10)|0);
    box(x-pier/2-6,232,pier+12,330,'#0d131c66');
    for(const [a,w] of [[-31,14],[-10,20],[17,14]]){
      const g=ctx.createLinearGradient(x+a,0,x+a+w,0);
      g.addColorStop(0,'#05080d');g.addColorStop(.4,'#7d8fa352');g.addColorStop(1,'#05080dcc');box(x+a,256,w,290,g);
    }
    shape('M'+(x-48)+' 226H'+(x+48)+'L'+(x+40)+' 243L'+(x+30)+' 262H'+(x-30)+'L'+(x-40)+' 243Z',vertical(226,36,'#6a7787','#29303b'),'#07090e',2.5);
    line(x-47,228,x+47,228,'#a9bccf8c',2);
    shape('M'+(x-36)+' 512H'+(x+36)+'L'+(x+46)+' 548H'+(x-46)+'Z',vertical(512,36,'#4d5765','#1b2029'),'#07090e',2.5);
    // Ribs spread from the capital into the vault.
    for(const [c,w] of [['#0a0e14',17],['#3d4654',11],['#8fa3b940',2]]){
      for(const s of [-1,1])shape('M'+(x+s*8)+' 228Q'+(x+s*30)+' 96 '+(x+s*118)+' -10',null,c,w);
      shape('M'+x+' 228V-10',null,c,w);
    }
    sconce(x,290);
  }
  // Painted texture, then the light: cold from the window, warm from the fire.
  save();
  ctx.globalCompositeOperation='overlay';ctx.globalAlpha=.55;
  for(let i=0;i<4;i++){
    at(i*440+(i%2?440:0),0,i%2?-1:1,1);
    ctx.drawImage(tower,390,860,400,420,0,0,442,470);ctx.drawImage(tower,390,560,400,290,0,460,442,320);restore();
  }
  ctx.globalCompositeOperation='multiply';ctx.globalAlpha=1;
  box(0,0,deep,H,vertical(0,H,'#68758d','#bcbfcc','#d6c7bc','#6c6a78'));
  ctx.globalCompositeOperation='screen';
  for(const [x] of bays){glow(x,286,235,'#b4541678');glow(x,280,92,'#ffac4f8f');}
  shape('M1010 196L1160 196L1040 640H720Z','#3f6e9c2e');shape('M1046 196L1092 196L930 640H812Z','#5d92c42b');
  shape('M1112 196L1150 196L1030 640H950Z','#5d92c424');glow(1085,215,190,'#3c6c9c66');glow(675,250,150,'#e8862f8c');glow(675,236,48,'#ffd08ab0');glow(675,470,150,'#8a4a1e66');
  ctx.globalCompositeOperation='source-over';
  box(0,470,deep,250,vertical(470,130,'#05080e00','#05080ea6'));restore();
}
// Floor stones, with wine and more cheese stored in the arches below.
function paintSlab(){
  box(0,0,480,260,vertical(0,260,'#10141c','#0a0d13','#040508'));
  for(let i=0;i<2;i++){
    const x=i*240;
    ctx.drawImage(tower,400,i?930:590,400,240,x,18,240,220);box(x,18,240,242,vertical(18,220,'#080d1580','#05070cd9','#030407'));
    const nook='M'+(x+30)+' 260V116Q'+(x+32)+' 62 '+(x+120)+' 58Q'+(x+208)+' 62 '+(x+210)+' 116V260Z';
    save();ctx.clip(new Path2D(nook));box(x,50,240,210,'#05060a');
    if(i)for(let j=0;j<6;j++)for(let k=0;k<9;k++){
      const a=x+24+k*24+(j%2?12:0),b=82+j*21;
      circle(a,b,10,['#16211d','#221517','#1b1d17'][(j*3+k*5)%3],'#2f3338',1.4);circle(a,b,3.4,'#4b382b');circle(a-3,b-4,1.6,'#8ca0a84d');
    }else for(let j=0;j<3;j++){
      box(x+26,108+j*46,190,6,'#2a1d17');
      for(let k=0;k<3;k++)flatWheel(x+60+k*60,108+j*46,52,22,some(j*7+k+20));
    }
    box(x,50,240,210,vertical(50,190,'#020306a3','#020306ee'));restore();
    shape(nook,null,'#05070b',13);shape(nook,null,'#262d38',8);shape(nook,null,'#5c6a7a38',1.6);
  }
  for(let i=0;i<5;i++){
    const l=i*96;
    box(l+1,0,94,21,vertical(0,21,['#4f5d6d','#5a6776','#47535f','#566372','#4c5865'][i],'#232b36','#0d1118'));
    for(let k=0;k<8;k++){const a=l+4+randomAt(k*41+i)*62;line(a,3+k*2,a+8+randomAt(k+i*9)*20,3+k*2,k%3?'#05080c5c':'#c0d6e826',1.2);}
    line(l+2,1,l+93,1,'#a9c0d1a8',2);line(l+1,1,l+1,20,'#8ba0b23d',1);
  }
  box(0,22,480,4,'#04060a');box(0,27,480,9,vertical(27,9,'#39434f','#161c25'));box(0,37,480,3,'#04060a');
  save();ctx.globalCompositeOperation='screen';glow(300,4,120,'#8a451c40');restore();
}
function floor(){
  for(let x=Math.floor(camX/480)*480;x<camX+W;x+=480)ctx.drawImage(slab,x,ground,480,260);
}
const seen=(x,w)=>x+w>camX-20&&x-w<camX+W+20;
// Garlic, ham and sausages hang on ropes.
function larder(x,y,k){
  if(!seen(x,90))return;
  at(x,y);ctx.rotate(.025*sin(time*1.1+k));
  line(0,-300,0,0,ink,5);line(0,-300,0,0,'#8b7350',2);
  if(k%3===0)for(let i=0;i<7;i++){
    const a=(i%2?1:-1)*9;circle(a,12+i*10,9.5,'#b5ab94',ink,2);line(a,4+i*10,a,16+i*10,'#746756',1.2);
  }else if(k%3===1){
    shape('M-9 4Q-34 30 -25 70Q-8 98 16 84Q38 62 14 22L8 2Z',vertical(0,92,'#8a4632','#51211c'),ink,3);
    shape('M-4 14Q-20 38 -15 64',null,'#d9957059',4);circle(0,2,7,'#bfb49a',ink,2);
  }else for(let i=0;i<3;i++){
    const a=(i-1)*17,link='M'+a*.3+' 0Q'+(a-6)+' 30 '+(a+3)+' 66';
    ctx.lineCap='round';shape(link,null,ink,15);shape(link,null,'#7d3126',10);
    shape('M'+(a*.3-2)+' 8Q'+(a-8)+' 30 '+a+' 58',null,'#d47d6444',2.5);line(a-5,33,a+4,33,ink,2);
  }
  restore();
}
function back(){
  const left=begin(),on=(x,w)=>seen(left+x,w);
  at(left,ground);
  if(on(165,90)){
    box(158,-150,12,150,ink);box(160,-148,8,148,'#5d4330');
    at(166,-128);ctx.rotate(-.045);
    shape('M-72 -24H66L82 -2L66 20H-72L-66 -2Z',vertical(-24,44,'#8a6241','#4c3426'),ink,3);
    line(-62,-13,60,-13,'#2c1d16',1.5);line(-60,10,62,10,'#2c1d16',1.5);
    label('SAJTPINCE',1,-1,18,'#f3dda8',1.5);restore();
  }
  if(on(300,90)){barrel(268,0);barrel(334,0,.86);tallWheel(270,-88,22,0,2.6,.2);}
  // Wheels ripen on the boards under every shelf.
  ledges.forEach((l,i)=>{
    if(l.firm)return;
    const a=l.left-left,w=l.right-l.left,h=ground-l.y;
    if(!on(a+w/2,w))return;
    for(let j=0;j*62<h-40;j++){
      const y=-j*62;
      box(a+16,y-9,w-32,9,ink);box(a+17,y-8,w-34,6,'#6b4c34');
      for(const s of [.32,.68])flatWheel(a+w*s,y-9,56,25,(i+j+(s>.5?1:0))%4,2.6);
      if(h+y>84&&(i+j)%2===0)flatWheel(a+w*.5,y-32,54,22,(i+2)%4,2.6);
    }
  });
  // Harmless wheels stand beside the two that are not.
  for(const x of [835,1345])if(on(x,170)){
    tallWheel(x-92,0,27,1,2.6,-.12);tallWheel(x+84,0,33,x>1000?2:3,2.6,.16);flatWheel(x+138,0,60,24,0,2.6);
  }
  if(on(660,60)){
    // A set mousetrap, with bait nobody here falls for.
    at(625,0);box(0,-9,74,9,ink);box(1,-8,72,7,'#8d6641');box(1,-8,72,2,'#d2a36a');
    for(const [c,w] of [[ink,6],['#aab4ba',3]]){line(37,-9,5,-25,c,w);line(5,-25,7,-9,c,w);}
    shape('M43 -9L70 -9L70 -25Z','#f0c04e',ink,2);circle(62,-14,2.4,'#b37a26');restore();
  }
  if(on(1225,60)){barrel(1225,0,1.12);flatWheel(1225,-94,58,24,2,2.6);flatWheel(1226,-115,52,21,0,2.6);}
  if(on(1530,130)){
    // The cat lives here.
    at(1466,0);
    shape('M-36 0V-11H36V0Z','#4c3527',ink,3);box(-15,-160,30,150,ink);box(-12,-158,24,148,'#b59a6b');
    for(let i=0;i<19;i++)line(-12,-155+i*7.8,12,-151+i*7.8,'#6f5a3c',2);
    for(let i=0;i<3;i++){line(-8+i*7,-128,-11+i*7,-62,ink,5);line(-8+i*7,-128,-11+i*7,-62,'#e4cf9d',1.6);}
    // Shredded rope where the cat sharpens its claws, a few loose strands hanging down.
    for(const y of [-116,-99,-82])for(let k=0;k<4;k++)line(-10+k*6,y,-7+k*6,y+9,'#ead8ab',1.4);
    for(const [x,y,d] of [[12,-108,1],[-12,-92,-1],[12,-76,1]])shape('M'+x+' '+y+'q'+(d*5)+' 8 '+(d*2)+' 20',null,'#d8bf8c',1.6);
    shape('M-34 -160Q0 -174 34 -160V-150H-34Z','#7b3434',ink,3);restore();
    shape('M1522 -24H1584L1596 0H1510Z','#a5342b',ink,3);at(1553,-24,1,.2);circle(0,0,31,'#5c1b1b',ink,5);circle(2,4,23,'#8a5a36');restore();
    label('CICA',1553,-10,14,'#f7e6c0',1,'Arial');
    line(1606,-4,1628,-7,ivory,4);for(const [x,y] of [[1606,-6],[1607,-2],[1628,-9],[1629,-5]])circle(x,y,3.3,ivory);
  }
  if(on(1880,140)){
    barrel(1945,0,1.05);
    circle(1866,-25,25,'#7b3f8c',ink,3);for(let i=0;i<5;i++)shape('M'+(1844+i*5)+' '+(-38+i*7)+'Q1866 '+(-50+i*15)+' '+(1889-i*3)+' '+(-36+i*8),null,i%2?'#b77cc4':'#572a66',2);
    shape('M1846 -6Q1810 4 1796 -5Q1780 -14 1762 -3',null,'#b77cc4',2.6);
  }
  restore();
  [[240,-330],[372,-352],[930,-382],[1420,-352],[1560,-330],[1850,-350]].forEach(([x,y],i)=>larder(left+x,ground+y,i));
}
function front(){
  for(let i=0;i<5;i++){
    at(camX+((i*331+time*(13+i*3)-camX*.2)%1640+1640)%1640-180,ground-5,1,.1);glow(0,0,210,'#a8c2d129');restore();
  }
}

})();
