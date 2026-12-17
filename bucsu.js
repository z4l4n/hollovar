// Stage 6: the midnight village funfair with its goose, lángos seller and dodgem.
(()=>{
const N=5;
const left=()=>gates[N-1];
lands[N]={
  joint:1478,
  tune:'fairWaltz',
  hint:'Vigyázz, a lángos vissza is repül!',
  enter(x){
    shelf(x+700,x+880,92);
    shelf(x+1006,x+1204,180,true);
    shelf(x+1610,x+1790,94);
    return [['goose',640],['langos',950],['goose',1290],['dodgem',1600],['langos',1950],[pick(['smoker','crow']),2150]]
      .map(([kind,at],i)=>enemy(x+at+(i?rand(-25,25):0),kind));
  }
};

// Honks with spread wings, then runs in low and snaps. The turn afterwards is the opening.
foes.goose={
  name:'A LIBA',hp:55,body:[34,86],sight:470,
  tick(e,dt){
    const dx=hero.x-e.x,dist=Math.abs(dx);
    if(e.ai==='idle'){
      e.dir=Math.sign(dx)||1;
      if(dist>340){roam(e,e.dir*165,dt);e.walk+=dt*13;}
      else{e.hit=false;e.range=Math.min(450,dist+150);setAi(e,'wind',.68,'gooseHonk');}
    }else if(e.ai==='wind'){
      if(e.timer<=0)setAi(e,'rush',1.15,'gooseRun');
    }else if(e.ai==='rush'){
      const free=roam(e,e.dir*480,dt);e.walk+=dt*26;
      if(Math.random()<dt*9)feather(e);
      if(dx*e.dir<92&&dx*e.dir>-10)setAi(e,'swing',.26,'gooseBite');
      else if(!free||e.timer<=0||dx*e.dir<-70)setAi(e,'over',.1);
    }else if(e.ai==='swing'){
      roam(e,e.dir*455,dt);e.walk+=dt*26;
      if(!e.hit&&inReach(e,74,58,26)){e.hit=true;damageHero(e,15);}
      if(e.ai==='swing'&&e.timer<=0)setAi(e,'over',.3);
    }else if(e.ai==='over'){
      roam(e,e.dir*(120+900*Math.max(0,e.timer)),dt);e.walk+=dt*18;
      if(e.timer<=0){e.dir=Math.sign(dx)||-e.dir;setAi(e,'rest',.98);feather(e);}
    }else if(e.timer<=0)e.ai='idle';
  },
  draw:goose
};
function feather(e){burst(e.x-e.dir*20,e.y-46,'#f3efe4',3,90);}

// Keeps his distance and throws a lángos that comes back like a boomerang. Slaps when cornered.
foes.langos={
  name:'A LÁNGOSOS',hp:115,body:[38,140],sight:530,
  tick(e,dt){
    const dx=hero.x-e.x,dist=Math.abs(dx);
    if(e.ai==='idle'){
      e.dir=Math.sign(dx)||1;e.shy=(e.shy??1.1)-dt;
      if(dist<118){
        e.hit=false;e.slap=true;e.range=140;setAi(e,'wind',.66,'langosRaise');
      }else if(dist>455){roam(e,e.dir*112,dt);e.walk+=dt*6.4;}
      else if(dist<265&&e.shy>0&&roam(e,-e.dir*104,dt))e.walk-=dt*6.2;
      else{
        e.slap=false;e.shy=1.1;e.range=clamp(dist+140,330,520);
        setAi(e,'wind',.84,'langosSizzle');
      }
    }else if(e.ai==='wind'){
      if(e.timer<=0){
        if(e.slap)setAi(e,'swing',.26,'langosSlap');
        else{toss(e);setAi(e,'wait',4,'langosThrow');}
      }
    }else if(e.ai==='swing'){
      if(!e.hit&&e.timer<.2&&inReach(e,132,96)){e.hit=true;damageHero(e,20);}
      if(e.ai==='swing'&&e.timer<=0){e.snack=false;setAi(e,'rest',.95);}
    }else if(e.ai==='wait'){
      if(!shots.some(s=>s.owner===e)||e.timer<=0){e.snack=true;setAi(e,'rest',1.2,'langosCatch');}
    }else if(e.timer<=0)e.ai='idle';
  },
  draw:langos
};
const reach=48,hold=76;
function toss(e){
  const far=e.range,height=clamp(ground-hero.y,0,190);
  shots.push({kind:'langos',owner:e,x:e.x+e.dir*reach,y:e.y-hold,vx:e.dir,vy:0,age:0,life:9,dir:e.dir,
    from:e.x+e.dir*reach,reach:far-reach,time:far/245,low:ground-height-41,hit:-1,tick:fly,draw:discus});
}
function fly(s,dt){
  const u=s.age/s.time,e=s.owner,old=s.x;
  if(e.hp<=0||s.lost){
    // Nobody is left to catch it.
    s.lost=true;s.vy+=900*dt;s.x+=clamp(s.vx,-260,260)*dt;s.y+=s.vy*dt;
    if(s.y>ground-8){s.life=0;audio.fx('langosCatch');burst(s.x,ground-6,'#e7b65c',14,110);}
    return;
  }
  const hand=e.x+e.dir*reach,home=u<.5?s.from:mix(s.from,hand,(u-.5)*2);
  s.x=home+s.dir*s.reach*Math.sin(Math.PI*Math.min(1,u));
  s.vx=(s.x-old)/dt||s.vx;
  const rise=clamp(Math.min(u/.16,(1-u)/.13),0,1);
  s.y=mix(e.y-hold,s.low,rise)+Math.sin(s.age*9)*2;
  const pass=u<.5?0:1;
  if(s.hit<pass&&rise>.4&&Math.abs(hero.x-s.x)<36&&hero.y>s.y+5&&hero.y-112<s.y){
    s.hit=pass;damageHero(s,18);
  }
  if(u>=1)s.life=0;
}

// A bumper car that rebounds in mid-charge until its power is cut.
const legs=[[525,610],[430,520],[345,400]];
foes.dodgem={
  name:'A DODZSEM',hp:130,body:[70,118],sight:590,still:true,
  tick(e,dt){
    const dx=hero.x-e.x;
    e.flip=Math.max(0,(e.flip||0)-dt);
    if(e.ai==='idle'){
      e.dir=Math.sign(dx)||1;e.range=520;e.leg=0;setAi(e,'wind',1.02,'dodgemRev');
    }else if(e.ai==='wind'){
      if(Math.random()<dt*16)spark(e,3);
      if(e.timer<=0){e.phase++;e.run=0;e.hit=false;setAi(e,'rush',3);}
    }else if(e.ai==='rush'){
      const [v,length]=legs[e.leg],free=roam(e,e.dir*v,dt);
      e.run+=v*dt;e.walk+=v*dt/17;
      if(Math.random()<dt*24)spark(e,2);
      // The front and middle of the car hit; a hero landing behind it is safe.
      if(!e.hit&&dx*e.dir<86&&dx*e.dir>-48&&ground-hero.y<74){e.hit=true;damageHero(e,25);}
      if(free&&e.run<length)return;
      if(e.leg<1+e.phase%2){
        e.leg++;e.run=0;e.hit=false;e.dir*=-1;e.flip=.2;e.ai='rush';e.timer=3;
        audio.fx('dodgemBump');shake=Math.max(shake,5);
        burst(e.x-e.dir*70,ground-26,'#ffd76a',22,230);
      }else setAi(e,'rest',1.75,'dodgemOff');
    }else if(e.ai==='rest'){
      roam(e,e.dir*170*Math.max(0,e.timer/1.75-.6),dt);
      if(e.timer<=0)e.ai='idle';
    }
  },
  draw:dodgem
};
const wire=212;
function spark(e,n){burst(e.x-e.dir*54,ground-wire+2,Math.random()<.5?'#9fe8ff':'#ffe48a',n,130);}

audio.extend(({noise,note,bell,out,context})=>{
  // A nasal honk: a sawtooth squeezed through two moving resonances.
  function honk(t,pitch,d,level){
    const ac=context(),reed=ac.createOscillator(),amp=out(0);
    reed.type='sawtooth';
    reed.frequency.setValueAtTime(pitch*.82,t);reed.frequency.linearRampToValueAtTime(pitch*1.14,t+d*.3);
    reed.frequency.linearRampToValueAtTime(pitch*.72,t+d);
    amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(level,t+.018);
    amp.gain.setValueAtTime(level,t+d*.6);amp.gain.linearRampToValueAtTime(0,t+d);
    for(const [f,to,q] of [[860,1260,4],[2100,1700,6]]){
      const band=ac.createBiquadFilter();band.type='bandpass';band.Q.value=q;
      band.frequency.setValueAtTime(f,t);band.frequency.linearRampToValueAtTime(to,t+d*.5);
      reed.connect(band).connect(amp);
    }
    reed.start(t);reed.stop(t+d+.02);
  }
  // Barrel organ. Every pipe has a slightly sour twin.
  const step=.205;
  const names={C:261.63,D:293.66,E:329.63,F:349.23,G:392,A:440,B:466.16,c:277.18};
  const tone=s=>names[s[0]]*2**(+s[1]-4);
  const tune=('A4 . D5 . F5 . E5 . D5 . A4 . B4 . D5 . G5 . F5 . . E5 D5 . c5 . E5 . G5 . F5 . E5 . c5 . D5 E5 F5 E5 D5 c5 D5 . A4 . . . '+
    'C5 . F5 . A5 . G5 . F5 . C5 . D5 . F5 . B5 . A5 . . G5 F5 . G5 A5 G5 F5 E5 D5 E5 . c5 . A4 . D5 . F5 E5 D5 c5 D5 . . . . .').split(' ');
  const chords={d:['D3','F4','A4'],g:['G3','G4','B4'],a:['A2','E4','G4'],f:['F3','F4','A4'],b:['B2','D4','F4']};
  const bars='ddgdaadd'+'ffbfgadd';
  const pipe=(f,v,d,t)=>{
    const wobble=1+.0035*Math.sin(t*5.2);
    note(f*wobble,v,d,.022,t,'triangle');note(f*1.009*wobble,v*.55,d*.95,.03,t,'triangle');note(f*2*wobble,v*.22,d*.8,.02,t);
  };
  return {
    fx:{
      gooseHonk(t){for(let i=0;i<3;i++)honk(t+i*.19,395+i*26,.16,.5);},
      gooseRun(t){for(let i=0;i<6;i++)noise(900,'bandpass',.22,.06,.006,t+i*.085);honk(t+.03,470,.1,.22);},
      gooseBite(t){noise(1900,'bandpass',.4,.07,.002,t);note(330,.16,.08,.002,t,'triangle',120);honk(t+.02,520,.11,.42);},
      langosSizzle(t){
        noise(5400,'highpass',.13,.95,.2,t);noise(2600,'bandpass',.1,.9,.16,t);
        for(let i=0;i<9;i++)noise(3000+Math.random()*2500,'bandpass',.14,.03,.002,t+.1+i*.075);
      },
      langosThrow(t){
        noise(820,'bandpass',.42,.3,.07,t);
        for(let i=0;i<7;i++)noise(620+i*30,'bandpass',.17,.09,.03,t+.12+i*.12);
      },
      langosCatch(t){noise(700,'lowpass',.6,.12,.003,t);noise(2300,'bandpass',.22,.08,.002,t+.01);note(170,.22,.14,.003,t,'triangle',70);},
      langosRaise(t){note(150,.12,.5,.14,t,'triangle',236);noise(1200,'bandpass',.12,.4,.2,t);},
      langosSlap(t){noise(1500,'bandpass',.42,.12,.004,t+.03);bell(392,.075,t+.04);note(210,.25,.18,.003,t+.03,'triangle',70);},
      dodgemRev(t){
        note(48,.15,1.15,.3,t,'sawtooth',176);note(96,.1,1.1,.3,t,'triangle',350);
        for(let i=0;i<10;i++)noise(3400+Math.random()*3000,'bandpass',.22,.035,.002,t+.06+i*.1*Math.random()+i*.05);
        bell(784,.05,t+.04);bell(784,.05,t+.22);
      },
      dodgemBump(t){noise(300,'lowpass',.8,.26,.003,t);note(120,.34,.36,.004,t,'sine',310);note(420,.1,.2,.004,t,'triangle',180);noise(5000,'bandpass',.2,.1,.002,t+.03);},
      dodgemOff(t){note(190,.17,1.15,.02,t,'sawtooth',26);note(380,.08,1,.02,t,'triangle',40);noise(4200,'bandpass',.2,.07,.002,t);noise(380,'lowpass',.3,.8,.1,t+.1);}
    },
    tunes:{fairWaltz:{step,steps:96,play(n,t){
      const chord=chords[bars[Math.floor(n/6)]],beat=n%6;
      if(beat===0){note(tone(chord[0]),.1,.5,.02,t,'triangle');note(tone(chord[0])*1.007,.05,.5,.02,t,'triangle');}
      if(beat===2||beat===4)for(const c of chord.slice(1))pipe(tone(c),.016,.2,t);
      if(tune[n]!=='.'){
        let hold=1;while(tune[n+hold]==='.'&&hold<5)hold++;
        pipe(tone(tune[n]),.05,step*hold*1.5+.12,t);
      }
      // The crank squeaks once a turn and a few pipes leak air.
      if(n%24===23)note(1480,.008,.16,.04,t,'sine',1720);
      if(beat===0)noise(2600,'bandpass',.012,.09,.01,t);
    }}}
  };
});

// Scenery helpers. They draw on g, which is either the screen or a cached canvas.
let g=null;
const DENSITY=1.25,cache={};
const B=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
const S=(d,c,stroke,w=1)=>{
  const path=new Path2D(d);
  if(c){g.fillStyle=c;g.fill(path);}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(path);}
};
const L=(x,y,x2,y2,c,w=1)=>{g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.strokeStyle=c;g.lineWidth=w;g.stroke();};
const C=(x,y,r,c,stroke,w=1)=>{
  g.beginPath();g.arc(x,y,r,0,2*Math.PI);
  if(c){g.fillStyle=c;g.fill();}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke();}
};
const G=(x,y,r,c)=>{
  const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00');
  B(x-r,y-r,2*r,2*r,a);
};
const V=(y,h,...colors)=>{const a=g.createLinearGradient(0,y,0,y+h);colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));return a;};
const T=(text,x,y,size,c,font='bold',face='Georgia')=>{
  g.font=font+' '+size+'px '+face;g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(text,x,y);
};
const put=(x,y,f,sx=1,sy=sx,turn=0)=>{g.save();g.translate(x,y);g.rotate(turn);g.scale(sx,sy);f();g.restore();};
// Draws once into its own canvas. (x,y) is the top left corner of the picture.
function cached(name,x,y,w,h,paint){
  let c=cache[name];
  if(!c){
    c=cache[name]=document.createElement('canvas');
    c.width=Math.ceil(w*DENSITY);c.height=Math.ceil(h*DENSITY);
    g=c.getContext('2d');g.scale(DENSITY,DENSITY);g.translate(-x,-y);g.lineCap='round';g.lineJoin='round';
    paint();g=ctx;
  }
  ctx.drawImage(c,x,y,w,h);
}
const hues=['#ffb14a','#ff5a5f','#57d8ff','#8dff9a','#ffe36a','#d58bff'];
function bulb(x,y,i,size=1,power=1){
  const c=hues[(i%6+6)%6],name='bulb'+(i%6+6)%6;
  let b=cache[name];
  if(!b){
    b=cache[name]=document.createElement('canvas');b.width=b.height=64;
    g=b.getContext('2d');G(32,32,32,c+'b0');G(32,32,15,c);C(32,32,5,'#fff7dd');g=ctx;
  }
  const r=15*size;
  if(power<.15){C(x,y,2.3*size,'#2b2a33');return;}
  const a=ctx.globalAlpha;
  ctx.globalAlpha=a*power;ctx.drawImage(b,x-r,y-r,2*r,2*r);ctx.globalAlpha=a;
}
// Every seventh bulb is dead and some others have a loose contact.
function lit(i){
  if(i%7===3)return 0;
  if(i%5===1)return randomAt(i+Math.floor(time*9))<.3+.2*Math.sin(time*.7+i)?.2:1;
  return .82+.18*Math.sin(time*2.3+i*1.7);
}
function garland(x,y,x2,y2,sag,n,seed,size=1){
  const mx=(x+x2)/2,my=(y+y2)/2+sag*2;
  g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(mx,my,x2,y2);g.strokeStyle='#0a0d14';g.lineWidth=2*size;g.stroke();
  for(let i=1;i<n;i++){
    const u=i/n,v=1-u;
    bulb(v*v*x+2*u*v*mx+u*u*x2,v*v*y+2*u*v*my+u*u*y2+4*size,seed+i,size,lit(seed+i));
  }
}

function backdrop(){
  g=ctx;
  const cam=camX-left(),dy=(ground-528-camY)*.1;
  ctx.drawImage(sky,-26-cam*.045,-40+dy,1430,805);
  B(0,0,W,H,'#2a0d3a66');B(0,0,W,H,V(150,430,'#ff6a1f00','#d8531c3d','#3a102a70'));
  if(flash>0)B(0,0,W,H,'rgba(205,220,255,'+flash*(.6+.4*Math.sin(time*32))+')');
  ferris(905-cam*.12,292+dy);
  put(-cam*.3,dy,()=>cached('village',0,150,1760,420,village));
  carousel(1330-cam*.36,486+dy);
  // A lost balloon drifts by.
  const bx=((300-cam*.2+time*9)%1600+1600)%1600-120,by=250+dy+22*Math.sin(time*.5);
  L(bx,by+22,bx+6*Math.sin(time),by+78,'#d7c7b8a0',1.3);
  S('M'+bx+' '+(by+24)+'Q'+(bx-25)+' '+(by+4)+' '+(bx-19)+' '+(by-14)+'Q'+bx+' '+(by-36)+' '+(bx+19)+' '+(by-14)+'Q'+(bx+25)+' '+(by+4)+' '+bx+' '+(by+24)+'L'+(bx+4)+' '+(by+29)+'H'+(bx-4)+'Z','#a51f2b','#2a0a12',1.5);
  C(bx-7,by-12,4,'#ff9a94a0');
  for(let i=0;i<4;i++)put(((i*457+1900-time*11-cam*.4)%1900+1900)%1900-300,520+dy+30*Math.sin(i*31+time*.15),()=>G(0,0,400,'#d9a9c82c'),1,.23);
  for(let i=0;i<5;i++){
    const x=i*430-cam*.6-60;
    if(x>W||x<-430)continue;
    garland(x,236+dy*3+(i%2)*26,x+430,236+dy*3+((i+1)%2)*26,44,13,i*13,1.05);
  }
}
// Half of the big wheel has gone dark, but it still turns and nobody knows why.
function ferris(x,y){
  if(x<-260||x>W+260)return;
  const r=206,turn=time*.055;
  for(const i of [-1,1]){L(x,y,x+i*118,y+300,'#0d111c',15);L(x,y,x+i*118,y+300,'#1f2534',5);}
  L(x-62,y+158,x+62,y+158,'#141a28',7);
  for(const [a,w,c] of [[r,9,'#0e1320'],[r,3,'#3a3a52'],[r-26,4,'#1a2032'],[62,4,'#1f2538']])C(x,y,a,null,c,w);
  for(let i=0;i<16;i++){
    const a=turn+i*Math.PI/8-2.6,cx=x+r*Math.cos(a),cy=y+r*Math.sin(a),alive=i<9;
    L(x,y,cx,cy,'#161c2b',4);
    L(x+62*Math.cos(a+.2),y+62*Math.sin(a+.2),x+(r-26)*Math.cos(a+.39),y+(r-26)*Math.sin(a+.39),'#1d2335',2);
    for(let j=1;j<5;j++)bulb(x+(r*j/5+10)*Math.cos(a),y+(r*j/5+10)*Math.sin(a),i+j,.8,alive?lit(i*5+j)*.95:0);
    bulb(cx,cy,i*2,1.15,alive?lit(i*3):0);
    if(i%2)continue;
    // Gondolas hang straight down.
    const sway=.1*Math.sin(time*1.1+i);
    put(cx,cy,()=>{
      L(0,0,-13,17,'#0d111c',2);L(0,0,13,17,'#0d111c',2);
      S('M-19 14Q0 2 19 14Z',i%4?'#6d2533':'#2d4a60','#0a0d15',1.6);
      S('M-17 24H17L13 40H-13Z',i%4?'#8a2f3a':'#386079','#0a0d15',2);
      B(-14,15,2,10,'#0a0d15');B(12,15,2,10,'#0a0d15');
      if(i===4){C(-2,21,4.5,'#d9d3bd');C(-3.5,21,1.1,'#0a0d15');C(0,21,1.1,'#0a0d15');}
    },1,1,sway);
  }
  C(x,y,19,'#171d2c','#4a4358',3);C(x,y,8,'#b78a4c');bulb(x,y,0,1.5,.9);
}
function village(){
  // Roofs, a church tower, bare trees and tents on the edge of the village.
  const far='#171427',near='#0f0f1c';
  for(let i=0;i<15;i++){
    const x=i*124-30+randomAt(i+5)*40,w=76+randomAt(i+9)*56,h=54+randomAt(i+17)*44;
    S('M'+x+' 560V'+(500-h*.5)+'L'+(x+w/2)+' '+(500-h)+'L'+(x+w)+' '+(500-h*.5)+'V560Z',far);
    B(x+w*.7,500-h*1.02,9,26,far);
    if(i%3===0){B(x+w*.38,500-h*.36,11,14,'#d98b3a');L(x+w*.38+5.5,500-h*.36,x+w*.38+5.5,500-h*.36+14,far,2);}
  }
  S('M610 560V352H668V560Z',far);S('M600 354L639 236L678 354Z',far);L(639,238,639,212,far,4);L(629,221,649,221,far,4);
  C(639,384,14,'#c98f4b','#0c0c18',3);L(639,384,639,375,'#0c0c18',2.4);L(639,384,647,388,'#0c0c18',2.4);
  for(const [x,h] of [[70,150],[500,120],[840,168],[1290,132],[1660,160]]){
    L(x,560,x+5,560-h*.55,near,9);
    for(let k=0;k<9;k++){
      const a=-Math.PI/2+(k-4)*.3,l=h*(.34+.3*randomAt(k+x)),y=560-h*(.45+.12*randomAt(k*3+x));
      const ex=x+5+l*Math.cos(a),ey=y+l*Math.sin(a);
      L(x+5,y,ex,ey,near,3.6);
      for(let m=0;m<3;m++)L(mix(x+5,ex,.45+m*.2),mix(y,ey,.45+m*.2),mix(x+5,ex,.45+m*.2)+22*Math.cos(a+(m%2?.8:-.8)),mix(y,ey,.45+m*.2)+22*Math.sin(a+(m%2?.8:-.8)),near,1.7);
    }
  }
  const tent=(x,w,h,a,b)=>{
    const top=560-h,eave=560-h*.46,l=x-w/2;
    G(x,540,w*.75,'#ff9a3c4a');
    for(let i=0;i<8;i++){
      const u=i/8,v=(i+1)/8;
      S('M'+x+' '+top+'Q'+(l+w*u+(x-l-w*u)*.35)+' '+(eave-h*.2)+' '+(l+w*u)+' '+eave+'L'+(l+w*v)+' '+eave+'Q'+(l+w*v+(x-l-w*v)*.35)+' '+(eave-h*.2)+' '+x+' '+top+'Z',i%2?a:b);
      S('M'+(l+w*u)+' '+(eave-2)+'H'+(l+w*v)+'V'+(eave+6)+'Q'+(l+w*(u+v)/2)+' '+(eave+20)+' '+(l+w*u)+' '+(eave+6)+'Z',i%2?b:a);
      B(l+w*(.06+u*.88),eave+8,w*.11+1,560,i%2?'#221524':'#2c1a29');
    }
    S('M'+(x-w*.13)+' 570L'+x+' '+(eave+8)+'L'+(x+w*.13)+' 570Z','#e08a34');S('M'+(x-w*.06)+' 570L'+x+' '+(eave+22)+'L'+(x+w*.06)+' 570Z','#ffd27c');
    B(l,eave-h*.54,w,h*1.1,V(eave-h*.54,h*1.1,'#140d2000','#140d2099'));
    L(x,top+2,x,top-26,'#0d0c17',3);S('M'+x+' '+(top-26)+'L'+(x+25)+' '+(top-18)+'L'+x+' '+(top-11)+'Z',a);
  };
  tent(262,330,236,'#6f1f30','#9c8f86');tent(1010,250,178,'#23486a','#8f8794');tent(1520,360,250,'#7a4a1e','#8f8678');
  B(0,520,1760,50,V(520,50,'#150c1a00','#150c1add'));
}
function carousel(x,y){
  if(x<-230||x>W+230)return;
  G(x,y-40,215,'#ff9e3a3d');
  S('M'+(x-150)+' '+(y+26)+'H'+(x+150)+'L'+(x+138)+' '+(y+48)+'H'+(x-138)+'Z','#3a1a26','#0b0911',3);
  B(x-20,y-118,40,146,V(y-118,146,'#8a5426','#4b2a21'));
  for(let i=0;i<3;i++)C(x,y-92+i*38,9,i%2?'#e9d2a0':'#c14a3f','#1c1016',1.5);
  const turn=time*.34,horses=[...Array(8).keys()].map(i=>({a:turn+i*Math.PI/4,i})).sort((p,q)=>Math.sin(p.a)-Math.sin(q.a));
  for(const {a,i} of horses){
    const z=Math.sin(a),hx=x+126*Math.cos(a),hy=y-32+z*9+12*Math.sin(time*1.7+i*2.1),s=.74+.2*z,way=z>0?-1:1;
    L(hx,y-112,hx,y+30+z*4,z>0?'#c69a55':'#5f4730',3);
    put(hx,hy,()=>{
      const c=z>0?['#d9d0c0','#9c3d45','#57849a'][i%3]:'#4c3d4a';
      for(const [a,b,k] of [[-17,-25,16],[-11,-6,20],[13,22,15],[17,31,9]])L(a,10,b,12+k,'#120d16',7),L(a,10,b,12+k,c,4);
      S('M-24 -5Q-34 6 -31 20',null,'#120d16',6);
      S('M-25 -6Q-4 -13 12 -8L21 -29L27 -37L31 -30L42 -20L39 -14L29 -16L24 1Q20 14 2 13Q-22 14 -25 -6Z',c,'#120d16',2.4);
      S('M-9 -11Q0 -5 9 -11L7 2H-7Z','#c79238','#120d16',1.2);C(32,-24,1.8,z>0?'#ff4b30':'#120d16');
    },s*way,s);
  }
  for(let i=0;i<10;i++){
    const u=x-164+i*32.8;
    S('M'+x+' '+(y-206)+'L'+u+' '+(y-128)+'H'+(u+33)+'Z',i%2?'#8b2c38':'#cdb995');
    S('M'+u+' '+(y-129)+'H'+(u+33)+'V'+(y-115)+'Q'+(u+16.5)+' '+(y-98)+' '+u+' '+(y-115)+'Z',i%2?'#cdb995':'#8b2c38','#1a0f18',1.4);
  }
  B(x-166,y-208,332,112,V(y-208,112,'#180d2480','#180d2412'));
  S('M'+(x-165)+' '+(y-129)+'L'+x+' '+(y-206)+'L'+(x+165)+' '+(y-129),null,'#140c16',3);
  L(x,y-205,x,y-236,'#140c16',4);S('M'+x+' '+(y-236)+'L'+(x+30+3*Math.sin(time*4))+' '+(y-228)+'L'+x+' '+(y-219)+'Z','#c14a3f');
  for(let i=0;i<11;i++)bulb(x-160+i*32,y-129,i+Math.floor(time*3),.72,lit(i+40));
}

const tile=600;
function soil(kind){
  B(0,0,tile,236,V(0,236,'#3b2f33','#231d25','#14121b','#08090f','#040509'));
  const wrap=(x,f)=>{for(const o of [-tile,0,tile])put(x+o,0,f);};
  for(let i=0;i<46;i++){
    const x=randomAt(i+kind*50)*tile,y=22+randomAt(i*3+kind)*130,r=4+randomAt(i*7)*13;
    wrap(x,()=>S('M'+-r+' '+y+'Q'+-r*.7+' '+(y-r*.7)+' 0 '+(y-r*.66)+'Q'+r+' '+(y-r*.5)+' '+r*.9+' '+(y+r*.1)+'Q'+r*.3+' '+(y+r*.62)+' '+-r+' '+y+'Z',i%3?'#2e2a35':'#3d3439','#100e16',1.4));
  }
  for(let i=0;i<9;i++){
    const x=randomAt(i*11+kind)*tile,l=40+randomAt(i+3)*80;
    wrap(x,()=>S('M0 16Q'+(10-i*3)+' '+l*.5+' '+(i%2?14:-16)+' '+l+'M2 34Q18 '+l*.6+' 24 '+l*.8,null,'#16111a',3.4));
  }
  // Trampled top with hoof marks, straw and paper scraps.
  let lip='M0 2';
  for(let x=0;x<=tile;x+=20)lip+='L'+x+' '+(x%tile?-1-2*randomAt(x+kind):-1);
  S(lip+'V20Q300 34 0 18Z',V(-3,32,'#7d6866','#4b3c40','#2a2229'));S(lip.replace('M0 2','M0 -1'),null,'#c2a6a0',2);
  for(let i=0;i<44;i++){
    const x=randomAt(i*5+kind*9)*tile,y=5+randomAt(i*9)*13;
    L(x,y,x+5+randomAt(i)*15,y+randomAt(i*2)*3-1,i%2?'#8d7a7a66':'#17111788',1.6);
  }
  for(let i=0;i<26;i++){const x=randomAt(i*13+kind)*tile,y=1+randomAt(i+60)*13;L(x,y,x+9-18*randomAt(i+4),y-3,'#c7a55a9c',1.3);}
  for(let i=0;i<15;i++)put(randomAt(i*17+kind*3)*tile,4+randomAt(i+31)*13,()=>B(-3,-1.5,6,3,['#d8d0bd','#c14a3f','#57849a','#d9a441'][i%4]),1,1,randomAt(i)*3);
  if(kind)for(let i=0;i<9;i++){
    // Duckboards over the worst of the mud.
    const x=34+i*59,c=randomAt(i+70);
    B(x,-2,55,12,V(-2,12,'#a98761','#6c4f3a','#332520'));
    L(x,-1.5,x+55,-1.5,'#d0b48d',1.6);
    for(let k=0;k<4;k++)L(x+3+k*9,2+k*2,x+24+k*8+c*9,2+k*2,'#3d2a2199',1.2);
    C(x+5,4,1.5,'#17121a');C(x+50,4,1.5,'#17121a');B(x+8,10,9,8,'#2c1f1f');
  }
  B(0,60,tile,176,V(60,176,'#05060c00','#05060ce0'));
}
function floor(){
  g=ctx;
  const from=Math.floor((camX-90)/tile),to=Math.floor((camX+W+60)/tile);
  for(let i=from;i<=to;i++){
    const kind=i%2?1:0;
    put(i*tile,ground,()=>cached('soil'+kind,0,-5,tile,236,()=>soil(kind)));
  }
  // Puddles mirror the bulbs.
  for(let i=Math.floor(camX/370)-1;i<=(camX+W)/370;i++){
    const x=i*370+140*randomAt(i),w=46+34*randomAt(i+8);
    if(x<left()-60||i*370%600>420)continue;
    put(x,ground+9,()=>{
      C(0,0,w,'#191520','#4d4048',4);C(4,0,w*.84,'#222639');S('M'+-w*.62+' -8Q0 '+-w*.5+' '+w*.6+' -10',null,'#8d93ad66',5);
      for(let k=0;k<4;k++)bulb((k-1.5)*w*.36+3*Math.sin(time*2+k),0,i+k,w*.017,.42);
      const f=(time*.9+randomAt(i))%1;C((randomAt(i+Math.floor(time*.9+randomAt(i)))-.5)*w,0,4+f*w*.4,null,'rgba(190,220,240,'+.5*(1-f)+')',2);
    },1,.13);
  }
}

// Stalls. Each is painted once, the bulbs and moving parts are drawn on top.
function awning(x,y,w,drop,a,b,n=8){
  const s=w/n;
  for(let i=0;i<n;i++){
    const u=x+i*s,c=i%2?a:b;
    S('M'+(u+(n/2-i)*2.2)+' '+(y-34)+'H'+(u+s+(n/2-i-1)*2.2)+'L'+(u+s)+' '+y+'H'+u+'Z',c);
    S('M'+u+' '+(y-1)+'H'+(u+s)+'V'+(y+drop*.5)+'Q'+(u+s/2)+' '+(y+drop*1.3)+' '+u+' '+(y+drop*.5)+'Z',c,'#140e17',1.5);
  }
  B(x,y-35,w,36+drop*.5,V(y-35,36+drop*.5,'#0d0a1a33','#0d0a1a00','#0d0a1a88'));
  L(x,y-35,x+w,y-35,'#140e17',4);L(x,y,x+w,y,'#140e1788',2);
}
function booth(x,w,inside,wood='#4b3029'){
  G(x+w/2,-95,w*.86,'#ff9a3c5c');
  B(x+6,-156,w-12,156,V(-156,156,'#1a1220','#3b2026','#5b3226'));
  inside();
  B(x,-60,w,60,V(-60,60,wood,'#332121','#1a131a'));
  for(let i=0;i<w/18-1;i++)L(x+9+i*18,-54,x+9+i*18,-2,'#150e14',2);
  B(x-7,-69,w+14,11,'#140e17');B(x-5,-68,w+10,7,V(-68,7,'#b58456','#74503a'));
  for(const px of [x-3,x+w-7]){B(px,-190,10,190,'#140e17');B(px+2,-190,5,190,'#6c4b39');}
}
function langosStand(){
  booth(0,168,()=>{
    // Fryer, steam hood and shelves of grease-stained boxes.
    B(14,-132,60,5,'#7c5740');B(92,-132,60,5,'#7c5740');
    for(let i=0;i<4;i++)B(17+i*14,-147,11,15,['#b9a88a','#8f3b35','#c79a4d','#58717c'][i]);
    for(let i=0;i<3;i++){S('M'+(100+i*17)+' -133V-145L'+(103+i*17)+' -150H'+(107+i*17)+'L'+(110+i*17)+' -145V-133Z',['#e8dfc6','#c14a3f','#d8b24b'][i],'#140e17',1.2);}
    B(50,-92,86,26,'#140e17');B(52,-90,82,22,V(-90,22,'#8d979c','#4c5860'));B(56,-86,74,7,'#e6a93d');
    for(let i=0;i<5;i++)C(63+i*15,-84+i%2*2,4.5,'#ffd67a','#a86a22',1);
    T('OLAJ',93,-73,9,'#1a1418','bold','Arial');
  });
  S('M-4 -69Q18 -83 40 -69Z','#e3a64c','#6e4117',1.6);S('M2 -71Q18 -80 34 -71Z','#f6e6bf');
  for(let i=0;i<5;i++)S('M'+(126-i)+' '+(-69-i*4)+'h30q4 -5 -4 -6h-22q-8 1 -4 6Z',i%2?'#e3a64c':'#d08f38','#6e4117',1);
  awning(-8,-160,184,17,'#8d2531','#d9cba8');
  T('FORRÓ LÁNGOS',84,-27,15,'#f2d9a0');L(18,-14,150,-14,'#a87d45',1.4);L(18,-41,150,-41,'#a87d45',1.4);
}
function priceBoard(){
  put(0,0,()=>{
    L(-34,-2,-25,-112,'#140e17',8);L(34,-2,25,-112,'#140e17',8);L(-34,-2,-25,-112,'#7a543b',4);L(34,-2,25,-112,'#7a543b',4);
    B(-56,-126,112,104,'#140e17');B(-53,-123,106,98,'#6f4b35');B(-48,-118,96,88,V(-118,88,'#1d2a27','#142020'));
    T('LÁNGOS',0,-107,13,'#f3ead0');L(-27,-98,27,-98,'#d8cfb8',1);
    [['sima','900'],['sajtos','1300'],['fokhagymás','1500'],['ezüst','elfogyott']].forEach(([a,b],i)=>{
      g.font='11px Georgia';g.textBaseline='middle';g.fillStyle=i===3?'#8fb4a6':'#e8dfc6';
      g.textAlign='left';g.fillText(a,-42,-87+i*13.5);g.textAlign='right';g.fillText(b,43,-87+i*13.5);
    });
    L(-20,-39,22,-39,'#e8dfc655',1);
  },1.08);
}
function heartStand(){
  booth(0,190,()=>{
    for(let i=0;i<3;i++)L(8,-146+i*28,182,-146+i*28,'#140e17',2);
  },'#553225');
  // Gingerbread hearts with the usual messages, and a few unusual ones.
  const heart=(x,y,s,text,c)=>put(x,y,()=>{
    L(0,-20,-5,-34,'#c9b48a',1.4);L(0,-20,5,-34,'#c9b48a',1.4);
    S('M0 24Q-34 2 -27 -14Q-16 -29 0 -12Q16 -29 27 -14Q34 2 0 24Z',c,'#2a0d10',2);
    S('M0 18Q-27 1 -21 -11Q-13 -22 0 -7Q13 -22 21 -11Q27 1 0 18Z',null,'#f7ead2',1.8);
    for(let i=0;i<7;i++)C(-21+i*7,-15-5*Math.sin(i*1.05),1.5,'#ffe08a');
    T(text,0,-1,9.5,'#fff3d8');
  },s,s,.08*Math.sin(x));
  heart(32,-112,1.02,'Puszi','#a5252f');heart(83,-104,1.16,'Szeretlek','#8e1f2b');heart(138,-113,1.02,'Maradj','#a5252f');
  heart(166,-84,.72,'Anyu','#7b2a1e');heart(54,-80,.6,'Bú','#7b2a1e');heart(116,-79,.62,'Örökre','#7b2a1e');
  for(let i=0;i<6;i++){C(16+i*13,-75,6,'#b5793a','#3a1c10',1.4);C(16+i*13,-77,2,'#f7ead2');}
  awning(-8,-160,206,17,'#23536a','#d9cba8',9);
  T('MÉZESKALÁCS',95,-27,16,'#f2d9a0');L(20,-14,170,-14,'#a87d45',1.4);L(20,-41,170,-41,'#a87d45',1.4);
}
function bear(x,y,s,c,odd){
  put(x,y,()=>{
    for(const i of [-1,1]){C(i*11,-41,6.5,c,'#140e17',1.8);C(i*11,-41,3,'#e2b98e');}
    S('M-14 -20Q-20 0 -9 2H9Q20 0 14 -20Z',c,'#140e17',2);C(0,-8,7.5,'#e2b98e');
    for(const i of [-1,1]){C(i*13,0,6.5,c,'#140e17',1.8);C(i*13,0,3,'#e2b98e');L(i*13,-18,i*19,-9,'#140e17',9);L(i*13,-18,i*19,-9,c,6);}
    C(0,-31,14.5,c,'#140e17',2);C(0,-26,6,'#e2b98e');C(0,-29,2.2,'#140e17');
    S('M-5 -24Q0 -19 5 -24',null,'#140e17',1.5);
    C(-6,-34,2.2,'#140e17');
    if(odd){L(3,-37,9,-31,'#140e17',1.8);L(9,-37,3,-31,'#140e17',1.8);}else C(6,-34,2.2,'#140e17');
    S('M0 -18L-8 -22V-13ZM0 -18L8 -22V-13Z',odd?'#57849a':'#c14a3f','#140e17',1);
  },s);
}
function gallery(){
  booth(0,262,()=>{
    B(8,-110,246,4,'#140e17');B(8,-112,246,4,'#8a5d40');
    for(let i=0;i<5;i++)S('M'+(8+i*49.2)+' -66Q'+(32+i*49.2)+' -82 '+(57+i*49.2)+' -66Z','#23536a');
  },'#3d2a3a');
  bear(34,-114,.8,'#9a6238',0);bear(74,-114,.72,'#6f7d94',1);bear(186,-114,.72,'#b58a4c',1);bear(228,-114,.8,'#8c4350',0);
  for(const [x,r] of [[130,19]]){C(x,-131,r,'#e9dfc4','#140e17',2);C(x,-131,r*.7,'#b8313a');C(x,-131,r*.42,'#e9dfc4');C(x,-131,r*.17,'#b8313a');}
  // Two rifles on chains.
  for(const x of [60,176])put(x,-74,()=>{
    S('M-34 4L-14 -4H30V0H-8L-26 12Z','#7a4b2e','#140e17',1.6);L(-6,-3,40,-3,'#8c98a3',3);L(0,4,4,14,'#8d8064',1.5);
  },1,1,-.05);
  awning(-8,-160,278,17,'#5a2a5c','#d9cba8',12);
  T('CÉLLÖVÖLDE',131,-28,19,'#f2d9a0');L(30,-13,232,-13,'#a87d45',1.4);L(30,-43,232,-43,'#a87d45',1.4);
}
function arch(){
  for(const x of [0,300]){
    B(x-13,-262,26,262,'#140e17');B(x-9,-262,18,262,V(-262,262,'#6b2c38','#4a2130','#2a1722'));
    for(let i=0;i<9;i++)S('M'+(x-9)+' '+(-18-i*28)+'L'+(x+9)+' '+(-32-i*28)+'V'+(-22-i*28)+'L'+(x-9)+' '+(-8-i*28)+'Z','#cdb995');
    B(x-9,-262,18,262,V(-262,262,'#0d0a1a11','#0d0a1a99'));B(x-19,-13,38,13,'#1c151d');
  }
  S('M-34 -246Q150 -330 334 -246L322 -196Q150 -272 -22 -196Z',V(-310,120,'#8b2c38','#5c1f2e'),'#140e17',4);
  S('M-24 -240Q150 -318 324 -240M-15 -205Q150 -279 315 -205',null,'#d8a94f',2.4);
  const text='ÉJFÉLI BÚCSÚ';
  for(let i=0;i<text.length;i++){
    const u=(i-5.5)/5.5,x=150+u*136;
    put(x,-254+26*u*u,()=>{T(text[i],1.5,2.5,27,'#1c0d14');T(text[i],0,0,27,'#ffe3a1');},1,1,u*.2);
  }
  // A jester watches everybody who comes in.
  put(150,-296,()=>{
    S('M-20 -6Q-46 -34 -50 -8M20 -6Q46 -34 50 -8M0 -14Q4 -46 -10 -52',null,'#140e17',17);
    S('M-20 -6Q-46 -34 -50 -8',null,'#5a2a5c',12);S('M20 -6Q46 -34 50 -8',null,'#23536a',12);S('M0 -14Q4 -46 -10 -52',null,'#b8313a',12);
    for(const [x,y] of [[-50,-4],[50,-4],[-11,-55]])C(x,y,5,'#e6c05c','#140e17',1.6);
    S('M-21 -8Q0 -22 21 -8Q22 14 0 26Q-22 14 -21 -8Z','#e9dfc9','#140e17',2.4);
    S('M-13 -1L-3 2L-12 6ZM13 -1L3 2L12 6Z','#140e17');C(-8,2.5,1.5,'#ffb33b');C(8,2.5,1.5,'#ffb33b');
    S('M-13 10Q0 24 13 10Q0 16 -13 10Z','#8e1f2b','#140e17',1.3);C(0,7,3,'#b8313a');
    C(-14,10,3,'#d98a7c88');C(14,10,3,'#d98a7c88');
  },1.05);
}
function striker(){
  // The strength tester keeps its own ranking.
  B(-30,-12,60,12,'#140e17');B(-26,-20,52,10,V(-20,10,'#9a6a45','#5a3a2d'));C(0,-20,10,'#140e17');C(0,-21,7,'#8f959c');
  B(-21,-262,42,246,'#140e17');B(-18,-259,36,240,V(-259,240,'#b8313a','#c9833a','#3f6f5e','#2b4257'));
  B(-3,-244,6,224,'#140e17');
  [['FINGÓS TATA',-232],['BIKA',-190],['LEGÉNY',-146],['GYENGE',-102],['NYÁPIC',-58]].forEach(([s,y],i)=>{
    const w=i?58:92;B(-w/2-2,y-9,w+4,18,'#140e17');B(-w/2,y-7,w,14,'#e9dfc4');T(s,0,y+.5,i?10.5:11,'#2a1418','bold','Arial');
  });
  C(0,-270,15,'#140e17');C(0,-270,12.5,'#d8a94f');C(-4,-274,4,'#fbe6ac');
  L(38,-6,60,-58,'#140e17',7);L(38,-6,60,-58,'#8a5d40',4);put(62,-62,()=>{B(-15,-9,30,18,'#140e17');B(-13,-7,26,14,'#7a5138');B(-13,-7,5,14,'#a9a295');B(8,-7,5,14,'#a9a295');},1,1,-.4);
}
function ghostTrain(){
  // The whole front is a mouth.
  S('M-2 0V-188Q14 -262 128 -268Q242 -262 258 -188V0Z',V(-268,268,'#4b2a55','#2f1c3c','#1a1226'),'#140e17',4);
  for(let i=0;i<7;i++)S('M'+(8+i*36)+' -4Q'+(16+i*34)+' -120 '+(70+i*18)+' -252',null,'#1a102566',3);
  S('M34 0V-86Q40 -134 128 -136Q216 -134 222 -86V0Z','#05060b','#8e1f2b',9);
  for(let i=0;i<8;i++){
    const x=46+i*22,y=-131+Math.abs(i-3.5)**2*1.5;
    S('M'+x+' '+(y-2)+'L'+(x+5)+' '+(y+26+(i%2)*7)+'L'+(x+18)+' '+(y-1+Math.abs(i-3)*.6)+'Z','#e2d7bb','#140e17',1.4);
    if(i>0&&i<7)S('M'+(x-2)+' 0L'+(x+8)+' '+(-18-(i%2)*7)+'L'+(x+17)+' 0Z','#cfc3a6','#140e17',1.4);
  }
  for(const i of [-1,1])put(128+i*52,-170,()=>{
    C(0,0,24,'#140e17');C(0,0,21,'#e9dfc4');S('M-21 -3Q0 -20 21 -9V-24H-21Z','#4b2a55');
    S('M-21 -3Q0 -20 21 -9',null,'#140e17',3);
  },i,1);
  S('M112 -150L128 -166L144 -150Q128 -144 112 -150Z','#2a1833','#140e17',2);
  S('M6 -226Q128 -292 250 -226L244 -198Q128 -260 12 -198Z','#d9a441','#140e17',3);
  const text='SZELLEMVASÚT';
  for(let i=0;i<text.length;i++){const u=(i-5.5)/5.5;put(128+u*102,-243+26*u*u,()=>T(text[i],0,0,20,'#3a1020'),1,1,u*.28);}
  S('M34 -4H222M34 -10H222',null,'#6d6f78',2.4);
  for(let i=0;i<10;i++)B(38+i*19,-5,7,5,'#3b2a28');
}
function fence(){
  for(let i=0;i<9;i++){
    const h=78+randomAt(i)*12;
    S('M'+i*21+' 0V'+-h+'L'+(i*21+9)+' '+(-h-9)+'L'+(i*21+18)+' '+-h+'V0Z',V(-h,h,'#4d3a3c','#2a2026'),'#140e17',2);
  }
  B(-4,-64,196,8,'#2a1f24');B(-4,-26,196,8,'#2a1f24');
}
function notices(){
  for(const x of [-44,44]){B(x-5,-112,10,112,'#140e17');B(x-2.5,-112,5,112,'#6c4b39');}
  S('M-62 -112L0 -132L62 -112Z','#5a3429','#140e17',2.6);B(-54,-110,108,78,'#140e17');B(-51,-107,102,72,'#6a4836');
  for(let i=1;i<4;i++)L(-51,-107+i*18,51,-107+i*18,'#3a2622',1.6);
  const poster=(x,y,w,h,c,turn,f)=>put(x,y,()=>{B(-w/2,-h/2,w,h,'#140e1799');B(-w/2-1,-h/2-2,w,h,c);f();C(0,-h/2+3,1.6,'#8f959c');},1,1,turn);
  poster(-25,-70,50,62,'#d9cba8',-.05,()=>{
    T('ELTŰNT',0,-22,11,'#8e1f2b');S('M-14 12Q-20 0 -6 -2L4 -2Q4 -12 10 -13L17 -9L11 -7Q12 6 4 12Z','#f6f0e0','#2a1418',1.5);T('Gizi, liba',0,22,9,'#2a1418');
  });
  poster(27,-72,50,60,'#c98a3f',.06,()=>{
    T('MA BÁL',0,-18,12,'#2a1418');T('éjfél után',0,-4,9,'#2a1418');T('A zenekar',0,10,8.5,'#5c1f2e');T('halott jó!',0,20,8.5,'#5c1f2e');
  });
}
function barrels(){
  for(const [x,h] of [[0,58],[48,52],[104,60]]){
    S('M'+x+' 0Q'+(x-7)+' '+-h/2+' '+x+' '+-h+'H'+(x+40)+'Q'+(x+47)+' '+-h/2+' '+(x+40)+' 0Z',V(-h,h,'#6e4c38','#3b2a27'),'#140e17',2.4);
    for(const y of [-h*.2,-h*.8])S('M'+(x-4)+' '+y+'Q'+(x+20)+' '+(y+6)+' '+(x+44)+' '+y,null,'#8b8a86',3);
    for(let i=1;i<4;i++)L(x+i*10,-h+3,x+i*10,-3,'#1d151888',1.4);
  }
  T('SÖR',68,-27,13,'#e8d5a3');
}
// [name, x in the stage, left margin, width, height, painter]
const stalls=[['arch',150,-60,420,370,arch],['hearts',486,-60,310,260,heartStand],['barrels',716,-20,190,90,barrels],
  ['stand',1021,-60,290,250,langosStand],['notices',943,-70,140,140,notices],['board',1252,-70,140,150,priceBoard],['gallery',1330,-60,390,270,gallery],
  ['fence',1608,-20,230,110,fence],['striker',1842,-70,160,300,striker],['ghosts',1944,-40,340,310,ghostTrain]];
function scenery(){
  g=ctx;
  const o=left();
  // The overhead wire feeds the bumper cars.
  for(let x=Math.max(0,Math.floor((camX-o-60)/300));x<=Math.min(7,(camX+W-o)/300);x++){
    const px=o+90+x*300;
    if(x!==1)L(px,ground,px,ground-wire-20,'#0c0c15',7),L(px-1,ground,px-1,ground-wire-20,'#2c2833',2);
  }
  for(const [name,x,l,w,h,paint] of stalls)
    if(o+x+l<camX+W&&o+x+l+w>camX)put(o+x,ground,()=>cached(name,l,-h,w,h+2,paint));
  L(Math.max(o,camX-5),ground-wire,Math.min(gates[N]-60,camX+W+5),ground-wire,'#07080e',3.4);
  L(Math.max(o,camX-5),ground-wire-1,Math.min(gates[N]-60,camX+W+5),ground-wire-1,'#8a7f86',1);
  for(let i=Math.floor((camX-o)/46);i<=(camX+W-o)/46;i++)if(i>0&&i<50){
    const x=o+i*46;L(x,ground-wire,x,ground-wire+7,'#07080e',2);bulb(x,ground-wire+11,i,.72,lit(i+200));
  }
  const on=x=>x>camX-160&&x<camX+W+160;
  if(on(o+300))for(let i=0;i<13;i++)if(i!==6){const u=(i-6)/6;bulb(o+300+u*178,ground-285+44*u*u-4,i+Math.floor(time*2.4),1,lit(i+90));}
  for(const [x,w,n] of [[486,190,9],[1021,168,8],[1330,262,12]])
    if(on(o+x+w/2))for(let i=0;i<=n;i++)bulb(o+x+w*i/n,ground-141+3*Math.sin(i*2),i,.7,lit(i+x));
  if(on(o+1105)){
    // Steam above the fryer.
    for(let i=0;i<6;i++){const f=(time*.4+i/6)%1;g.globalAlpha=.5*(1-f)*Math.min(1,f*6);G(o+1115+Math.sin(f*6+i)*9,ground-88-f*52,9+f*17,'#efe3cf');}
    g.globalAlpha=1;
  }
  if(on(o+1461)){
    // Tin ducks run along the rail. One of them is a raven.
    g.save();g.beginPath();g.rect(o+1342,ground-110,238,44);g.clip();
    for(let i=0;i<6;i++){
      const x=o+1330+((time*36+i*50)%300)-18,y=ground-76+3*Math.sin(time*5+i);
      put(x,y,()=>{
        const c=i===4?'#171923':'#d9a441';
        S('M-15 -2Q-18 -9 -8 -8L3 -9Q1 -20 9 -20Q16 -19 15 -12L21 -10L14 -8Q14 4 2 5H-8Z',c,'#140e17',1.7);C(10,-15,1.4,i===4?'#ff5a3a':'#140e17');
        if(i!==4)C(-1,-2,3.4,'#b8313a');
      });
    }
    g.restore();
  }
  if(on(o+2072)){
    // Somebody is at home in the tunnel.
    const blink=Math.sin(time*.8)>.96?.1:1,look=clamp((hero.x-o-2072)/60,-8,8);
    for(const i of [-1,1]){
      const x=o+2072+i*52+look,y=ground-167;
      put(x,y,()=>{C(0,0,6.5,'#8e1f2b');C(0,0,3.2,'#140e17');},1,blink);
      put(o+2072+i*13+look*.5,ground-46+2*Math.sin(time*1.3),()=>{G(0,0,15,'#ff3a1c90');C(0,0,2.6,'#ffd08a');},1,blink);
    }
    for(let i=0;i<9;i++){const u=(i-4)/4;bulb(o+2072+u*122,ground-279+38*u*u,i+Math.floor(time*3),.8,lit(i+300));}
  }
  if(on(o+1842)){
    // The puck climbs a little by itself, then drops.
    const f=(time*.23)%1,y=f<.12?f/.12:Math.max(0,1-(f-.12)/.1);
    B(o+1835,ground-34-170*y*(.5+.5*randomAt(Math.floor(time*.23))),14,9,'#f0d48c');
  }
}

// Thick outlined curve, used for necks and sleeves.
function tube(d,c,w){shape(d,null,ink,w+4.5);shape(d,null,c,w);}
function cry(e,text,y,size,colors,edge){at(0,y,e.dir,1);ctx.rotate(-.05);inked(text,0,0,size,colors,edge);restore();}
const goosePose={
  idle:[27,-82,15,-58],wind:[10,-90,13,-60],rush:[66,-31,38,-50],swing:[75,-27,44,-46],over:[54,-44,36,-58],rest:[36,-66,24,-62]
};
function goose(e,h,lunge){
  ctx.lineCap='round';ctx.lineJoin='round';
  const ai=e.ai,run=ai==='rush'||ai==='swing'||ai==='over',calm=!e.active||ai==='idle'||ai==='rest';
  const walk=e.vx?sin(e.walk):0,bob=run?Math.abs(sin(e.walk))*5:Math.abs(walk)*3,spread=Math.min(1,h*4);
  let [hx,hy,kx,ky]=goosePose[ai]||goosePose.idle;
  if(ai==='wind'){hx+=3*sin(time*46);hy+=4*Math.abs(sin(time*17));}
  else if(ai==='rest'){hx+=3*sin(time*7);hy+=5*sin(time*7)+6;}
  else if(calm){hx+=5*walk+2*sin(time*1.7);hy+=2*sin(time*2.1);}
  save();
  at(0,0,1,.15);glow(0,0,52,'#000000b8');restore();
  for(const i of [-1,1]){
    const a=e.walk+(i>0?pi:0),x=-2+i*5+(e.vx?sin(a)*(run?22:10):0),y=e.vx?-Math.max(0,cos(a))*(run?13:6):0;
    line(i*5-3,-17-bob,x,y-3,ink,7.5);line(i*5-3,-17-bob,x,y-3,'#e07a26',4);
    shape('M'+(x-5)+' '+(y-4)+'L'+(x+14)+' '+(y-3)+'L'+(x+16)+' '+y+'L'+(x-4)+' '+y+'Z','#ef8d30',ink,1.8);
  }
  at(0,-bob);ctx.rotate(run?.07:ai==='wind'?-.12*spread:0);
  const wing=(back)=>{
    // Raised like a fan while it threatens, swept back in a run.
    const c=back?'#b9bcc4':'#f7f3ea',edge=back?'#8b90a0':'#cfcdd0';
    at(back?2:-6,-46);
    if(spread||ai==='wind'){
      ctx.rotate((back?.5:-.62)*spread+.09*sin(time*38));ctx.scale(1,.35+.65*spread);
      shape('M-11 6Q-38 -10 -46 -46L-34 -40L-35 -63L-21 -50L-17 -74L-5 -53L6 -70L9 -46L21 -56Q24 -22 12 6Z',c,ink,2.5);
      shape('M-28 -34Q-20 -20 -8 -8M-16 -44Q-12 -24 -3 -10M1 -46Q2 -26 3 -10',null,edge,2.2);
    }else if(run){
      const flap=sin(e.walk*1.15)*(back?-1:1)*13;
      shape('M12 -4Q-14 -22 -44 '+(-25+flap)+'L-38 '+(-17+flap)+'L-57 '+(-12+flap)+'L-42 '+(-6+flap*.6)+'L-53 '+(3+flap*.5)+'Q-18 16 10 8Z',c,ink,2.4);
      shape('M-32 '+(-14+flap*.7)+'Q-14 -6 4 0M-34 '+(-3+flap*.4)+'Q-16 4 2 4',null,edge,2);
    }else if(!back){
      const puff=ai==='rest'?3*sin(time*9):0;
      shape('M14 -5Q-6 -20 -30 '+(-10-puff)+'L-49 -10L-38 -2L-46 4L-32 8Q-8 20 12 8Z',c,ink,2.3);
      shape('M-30 -2Q-12 -6 4 -3M-25 6Q-10 7 6 3',null,edge,2);
    }
    restore();
  };
  wing(true);
  const neck='M14 -40Q'+kx+' '+ky+' '+hx+' '+(hy+4);
  shape(neck,null,ink,20);
  // Tail up, belly low, always ready for a quarrel.
  shape('M27 -46Q37 -30 20 -17Q-4 -6 -30 -18Q-44 -28 -47 -42L-63 -60L-50 -58L-52 -67L-34 -55Q-8 -64 14 -58Q22 -56 27 -46Z',
    vertical(-64,58,'#ffffff','#e9e6e2','#9da2b4'),ink,2.8);
  shape(neck,null,'#f4f1ea',15);shape('M17 -37Q'+(kx-3)+' '+(ky+4)+' '+(hx-3)+' '+(hy+6),null,'#c3c6d2',3);
  shape('M-36 -26Q-14 -12 14 -20',null,'#7e8499',2.4);
  wing(false);
  // A red kerchief, won at last year's fair.
  const u=.42,nx=(1-u)**2*14+2*u*(1-u)*kx+u*u*hx,ny=(1-u)**2*-40+2*u*(1-u)*ky+u*u*(hy+4);
  at(nx,ny);ctx.rotate(Math.atan2(hy+4+40,hx-14)+pi/2);
  shape('M-12 -5Q0 3 12 -5L12 4Q0 12 -12 4Z','#c32f33',ink,1.8);
  shape('M-10 2L-25 '+(3+4*sin(time*8))+'L-21 13L-7 8Z','#a32229',ink,1.6);
  for(const x of [-6,1,7])circle(x,3.4,1.3,'#fff3d8');restore();
  at(hx,hy);
  const gape=ai==='wind'?.34+.3*Math.abs(sin(time*17)):ai==='swing'?.12+.5*lunge:ai==='rush'?.26:ai==='rest'?.2:0;
  ctx.rotate(ai==='wind'?-.35:run?.1:ai==='rest'?.28:.04);
  shape('M-2 3L22 '+(5+gape*25)+'L4 10Z','#cf6a1e',ink,1.8);
  if(gape)shape('M2 2L19 '+(3+gape*17)+'L6 6Z','#8e1f2b');
  if(ai==='rest')shape('M9 6Q18 11 15 21Q9 22 8 12Z','#e0606c',ink,1.2);
  circle(-3,0,11.5,'#faf7f0',ink,2.5);
  at(5,0);ctx.rotate(-gape*.55);
  shape('M-2 -8Q12 -8 27 0L25 4L-1 4Z','#f39a36',ink,2);shape('M3 -4Q12 -4 20 0',null,'#ffd08a',1.6);circle(8,-3,1.2,ink);restore();
  if(!calm)glow(-1,-4,15,'#ff4a22b0');
  circle(-1,-4,3.6,calm?'#ffe9a8':'#ffca57',ink,1.3);circle(.2,-3.8,1.6,ink);
  line(-8,-11,5,-6.5,ink,3.4);
  if(ai==='rest')for(let i=0;i<3;i++){const a=time*5+i*2.1;jewel(-2+17*cos(a),-20+5*sin(a),2.4,'#ffe08a');}
  restore();restore();
  if(run)for(let i=0;i<4;i++)line(-58-i*9-10*sin(time*31+i*2),-12-i*13,-88-i*13,-12-i*13,'#dfe9f070',2);
  if(ai==='wind'){
    const n=Math.min(3,1+Math.floor(h*3.4)),pop=Math.exp(-((h*3.4)%1)*5);
    cry(e,['GÁ','GÁGÁ','GÁGÁGÁ!'][n-1],-139,24+3*n+5*pop,['#ffffff','#ffe9b0','#ff9b3c'],'#3a1206');
  }
  restore();
}

function dough(r,bite){
  // Golden, blistered and dripping with cheese and sour cream.
  ctx.beginPath();
  for(let i=0;i<=18;i++){const a=i/18*2*pi,q=r*(1+.07*sin(i*3.7));ctx.lineTo(q*cos(a),q*sin(a));}
  ctx.closePath();ctx.fillStyle='#d9912f';ctx.fill();ctx.strokeStyle='#3a1a0a';ctx.lineWidth=3;ctx.stroke();
  circle(0,0,r*.84,'#f0b850','#b06a1e',1.6);
  for(let i=0;i<6;i++)circle(r*.82*cos(i*1.05+.3),r*.82*sin(i*1.05+.3),r*.13,'#f7cd74','#b06a1e',1);
  shape('M'+-r*.56+' '+-r*.1+'Q'+-r*.5+' '+-r*.6+' '+r*.05+' '+-r*.5+'Q'+r*.62+' '+-r*.46+' '+r*.55+' '+r*.06+'Q'+r*.44+' '+r*.56+' '+-r*.04+' '+r*.46+'Q'+-r*.6+' '+r*.5+' '+-r*.56+' '+-r*.1+'Z','#fffaf0','#e0d3b8',1);
  for(let i=0;i<11;i++){const a=i*2.4,q=r*.14*Math.sqrt(i);line(q*cos(a)*1.3,q*sin(a)*1.3,q*cos(a)*1.3+r*.2*cos(a*3),q*sin(a)*1.3+r*.2*sin(a*3),i%3?'#ffd447':'#f2a92c',2.2);}
  if(bite){ctx.beginPath();for(const [x,y,q] of [[r,-r*.1,r*.4],[r*.8,r*.42,r*.3]]){ctx.moveTo(x+q,y);ctx.arc(x,y,q,0,2*pi);}ctx.fillStyle='#8b5520';ctx.fill();}
}
function discus(s){
  const v=Math.sign(s.vx)||1;
  for(let i=3;i>0;i--){save();ctx.globalAlpha*=.2*(1-i/5);at(s.x-v*i*17,s.y,1,.36);circle(0,0,25-i*3,'#ffc04d');restore();restore();}
  at(s.x,s.y);glow(0,0,52,'#ffae3a70');ctx.rotate(v*.1+.1*sin(s.age*11));ctx.scale(1,.46);
  at(0,9);circle(0,0,27,'#8b4d16',ink,3);restore();
  ctx.rotate(s.age*13*s.dir);dough(27);restore();
  for(let i=0;i<4;i++){const f=(s.age*2.2+i/4)%1;circle(s.x-v*(14+f*48),s.y+6+f*f*30,2.6*(1-f)+.5,i%2?'#fff6e0':'#ffd447');}
}

function langos(e,h,lunge){
  // Drawn 184 tall, shown 156 tall.
  at(0,0,.85);seller(e,h,lunge);restore();
}
function seller(e,h,lunge){
  ctx.lineCap='round';ctx.lineJoin='round';
  const ai=e.ai,slap=e.slap&&(ai==='wind'||ai==='swing'),cast=ai==='wind'&&!e.slap,wait=ai==='wait',rest=ai==='rest';
  const step=e.vx?sin(e.walk):0,air=e.vx?Math.abs(cos(e.walk))*4:0,breath=sin(time*(rest?7:2.6));
  const u=wait?clamp((4-e.timer)/.22,0,1):0,swing=ai==='swing'?clamp(1-e.timer/.26,0,1):0;
  const ease=t=>t*t*(3-2*t),w=ease(Math.min(1,h*1.5));
  at(0,0,1,.14);glow(0,0,70,'#000000c8');restore();
  for(const i of [-1,1]){
    const x=i*18+(e.vx?step*i*15:0)+(slap&&i>0?12*swing:0),y=e.vx?-Math.max(0,i*cos(e.walk))*9:0;
    line(i*15,-46,x,y-12,ink,25);line(i*15,-46,x,y-12,i<0?'#343c4c':'#414b5e',20);
    if(i>0)line(i*15+4,-44,x+4,y-16,'#5d6a80',2);
    shape('M'+(x-13)+' '+y+'V'+(y-11)+'Q'+(x-4)+' '+(y-18)+' '+(x+8)+' '+(y-14)+'Q'+(x+25)+' '+(y-9)+' '+(x+24)+' '+y+'Z',i<0?'#8f8b80':'#d7d2c2',ink,2.2);
    line(x-12,y-3,x+23,y-3,'#57606b',2.4);circle(x+10,y-9,1.4,'#57606b');circle(x+5,y-11,1.4,'#57606b');
  }
  at(0,-46-air);
  ctx.rotate(cast?-.2*w:wait?.2*(1-u*.8):slap?(ai==='wind'?-.17*w:.24*Math.sin(Math.min(1,swing*1.5)*pi/2)):rest?.05:.02*sin(time*2));
  // Back arm. It carries the long paddle for turning the dough.
  let bx=-45,by=-28,pa=.35;
  if(slap){
    const raise=ai==='wind'?w:1-Math.min(1,swing*1.9);
    bx=mix(42,-26,raise);by=mix(-38,-104,raise);pa=mix(1.62,-.5,raise);
  }else if(cast){bx=-38;by=-34+8*w;pa=.55;}
  const paddle=()=>{
    at(bx,by);ctx.rotate(pa);
    line(0,20,0,-58,ink,8);line(0,19,0,-57,'#a9743f',4.4);line(-1,14,-1,-50,'#d7a566',1.3);
    shape('M-7 -54L-19 -66V-97Q0 -107 19 -97V-66L7 -54Z','#9aa5ad',ink,2.8);
    shape('M-13 -68V-92Q-6 -97 2 -98',null,'#dfe8ec',2.4);
    for(const [x,y] of [[-7,-76],[3,-83],[9,-72],[-2,-66]])circle(x,y,2.3,'#4b5860');
    shape('M14 -94Q20 -84 15 -78Q10 -84 14 -94Z','#e7b04a');restore();
  };
  const arm=(x,y,ex,ey,hx,hy,back)=>{
    line(x,y,ex,ey,ink,22);line(ex,ey,hx,hy,ink,18);
    line(x,y,ex,ey,back?'#c58462':'#e2a27c',17);line(ex,ey,hx,hy,back?'#b97757':'#dc9871',13);
    if(!back)for(let i=0;i<4;i++)line(mix(ex,hx,.2+i*.18),mix(ey,hy,.2+i*.18)+2,mix(ex,hx,.24+i*.18)+2,mix(ey,hy,.24+i*.18)+6,'#7a432f',1.2);
    circle(hx,hy,8.6,back?'#c58462':'#e8ab86',ink,2);
  };
  if(!slap){paddle();arm(-29,-62,(-29+bx)/2-9,(-62+by)/2+4,bx,by,true);}
  // Vest, belly and an apron that has seen every fair since 1987.
  shape('M-33 -72Q-50 -50 -47 -14Q-46 12 -24 15H27Q53 10 53 -15Q52 -46 33 -72Q0 -86 -33 -72Z',vertical(-80,96,'#e7e2d4','#c9c3b6','#8d8a88'),ink,3);
  shape('M-36 -62Q-42 -40 -41 -18',null,'#fffaf0a0',3);
  shape('M-18 -74L-13 -50Q10 -42 29 -51L27 -74',null,ink,7);shape('M-18 -74L-13 -50Q10 -42 29 -51L27 -74',null,'#a8323a',3.6);
  const sag=3*breath+(e.vx?3*step:0);
  shape('M-14 -52Q10 -45 30 -53Q52 -30 50 '+(2+sag*.4)+'L45 33Q10 41 -22 32Q-30 -14 -14 -52Z',vertical(-52,90,'#b8383f','#8e2730','#5c1a26'),ink,2.8);
  for(const x of [-6,10,26,41])shape('M'+(x*.75+3)+' -49Q'+(x*1.08+1)+' -12 '+x+' 34',null,'#e9dcc088',4);
  shape('M-2 -3H34V15Q16 23 -2 15Z','#7c212b',ink,1.8);
  for(const [x,y,r] of [[19,-27,6],[29,-18,3.6],[3,-22,3],[38,3,4.4],[-9,20,4]])circle(x,y,r,'#e3b04d8c');
  // Head: triple chin, moustache and a paper boat.
  at(7,-82+breath);ctx.rotate(cast?.1*w:rest?-.06:0);
  shape('M-25 -2Q-29 18 -10 25Q12 32 28 22Q39 10 29 -4Z','#d08a66',ink,2.6);
  shape('M-22 -12Q-25 -36 2 -37Q27 -36 28 -12Q33 8 18 16Q2 22 -14 15Q-25 8 -22 -12Z','#eba886',ink,2.6);
  circle(-21,-6,6,'#d98f6d',ink,2);circle(-21,-6,2.4,'#b56a50');
  circle(-5,3,6.5,'#e0745f88');circle(25,2,5,'#e0745f88');
  for(const x of [5,20]){circle(x,-12,5.4,'#fffaf0',ink,1.6);circle(x+(wait?2.4:1.4),-12+(rest?1:0),2.2,ink);}
  const mad=e.active&&!rest;
  line(-3,mad?-22:-20,10,mad?-17:-21,'#3a231a',4.4);line(16,mad?-17:-21,27,mad?-22:-20,'#3a231a',4.4);
  shape('M11 -10Q23 -9 23 -1Q16 5 8 0Z','#dd8668',ink,1.8);
  const chew=rest&&e.snack?Math.abs(sin(time*13))*4:0;
  if(chew||ai==='swing'||cast&&h>.5)shape('M4 9Q14 6 24 9Q23 '+(14+(chew||7))+' 14 '+(15+(chew||7))+'Q5 '+(14+(chew||7))+' 4 9Z','#5a1a1e',ink,1.5);
  shape('M14 1Q6 -2 -2 4Q-9 11 -16 5Q-12 18 2 13Q10 10 14 7Q18 11 25 12Q35 15 38 3Q31 9 26 3Q20 -2 14 1Z','#4a2c1e',ink,1.8);
  shape('M-2 7Q5 4 11 3M18 4Q24 5 28 8',null,'#7d5236',1.6);
  // Hat. The grease has soaked through.
  shape('M-28 -22Q-12 -30 4 -27Q20 -29 33 -23L27 -50Q10 -43 3 -56Q-6 -43 -22 -48Z','#f1ead8',ink,2.6);
  shape('M-27 -25L4 -54L31 -26',null,'#b9b09c',1.6);shape('M-17 -40Q-12 -47 -7 -40Q-9 -32 -15 -33Z','#d9a94f77');
  at(4,-34,e.dir,1);label('LÁNGOS',0,1,10,'#a52a30',.3,'bold Arial');restore();
  // He sweats harder when he works.
  const work=rest?4:cast||slap||wait?3:2;
  for(let i=0;i<work;i++){
    const f=(time*1.15+i*.37)%1,x=[-17,27,-9,19][i]+f*[-9,8,-5,6][i];
    shape('M'+x+' '+(-25+f*38)+'q-4.5 7 0 9.5q4.5 -2.5 0 -9.5Z','rgba(170,226,248,'+(1-f)+')','rgba(20,50,80,'+.6*(1-f)+')',1);
  }
  restore();
  // Front arm with the lángos.
  let hx=52,hy=-35+2*sin(time*2.6),tilt=-.06,plate=true,bite=false;
  if(cast){hx=mix(52,-46,w);hy=mix(-35,-72,w);tilt=-.7*w;}
  else if(wait){hx=mix(-46,64,u);hy=mix(-72,-44,u)+(u===1?3*sin(time*6):0);plate=false;}
  else if(slap){hx=mix(50,34,w||1);hy=-22;plate=ai==='wind'&&h<.2;}
  else if(rest&&e.snack){hx=47;hy=-58-2*sin(time*13);tilt=-.5;bite=true;}
  else if(rest){hx=34;hy=-100+4*sin(time*8);plate=false;}
  const ex=(33+hx)/2+(hx<0?4:1),ey=(-50+hy)/2+(hy<-80?8:15);
  if(slap){arm(33,-50,ex-6,ey,hx,hy);paddle();arm(-27,-64,(-27+bx)/2-(ai==='wind'?16:0),(-64+by)/2+(ai==='wind'?-4:16),bx,by,false);}
  else{
    arm(33,-50,ex,ey,hx,hy);
    if(plate){at(hx+(cast?-8*w:6),hy-7);ctx.rotate(tilt);ctx.scale(1,mix(.36,.8,cast?w:bite?.8:0));dough(25,bite);restore();circle(hx,hy+1,8,'#e8ab86',ink,1.8);}
    else if(wait){for(const a of [-.9,-.45,0])line(hx,hy,hx+14*cos(a),hy+14*sin(a),ink,7.5);for(const a of [-.9,-.45,0])line(hx,hy,hx+14*cos(a),hy+14*sin(a),'#e8ab86',4.6);circle(hx,hy,7,'#e8ab86');}
    else{shape('M'+(hx-11)+' '+(hy-5)+'Q'+hx+' '+(hy-11)+' '+(hx+11)+' '+(hy-4)+'L'+(hx+9)+' '+(hy+15)+'Q'+hx+' '+(hy+9)+' '+(hx-9)+' '+(hy+14)+'Z','#dfe6ea',ink,1.6);}
  }
  restore();
  if(ai==='swing'&&swing<.75){save();ctx.globalAlpha*=1-swing;arcSlash(-1.5,.5,122,'#ffe0a0b0');restore();}
  if(rest&&e.snack)cry(e,'NYAMM',-212-6*Math.abs(sin(time*6)),17,['#fff8e4','#ffd98a','#e39a35'],'#3a1a08');
}

function dodgem(e,h){
  ctx.lineCap='round';ctx.lineJoin='round';
  const rush=e.ai==='rush',off=e.ai==='rest',power=off?0:rush?1:.35+.65*h,shiver=rush?1.6*sin(time*61):h*2.2*sin(time*70);
  at(0,0,1,.13);glow(0,0,104,'#000000d0');restore();
  if(power>.3)glow(0,-8,92,['#ff3fa4','#39e1ff'][Math.floor(time*5)%2]+(rush?'66':'40'));
  at(0,shiver*.5);
  if(e.flip>0)ctx.scale(1-2*(e.flip/.2),1);
  // Contact pole up to the wire.
  const bend=rush?-9:off?5*sin(time*2):0;
  shape('M-50 -58Q'+(-58+bend)+' -130 -54 '+(-wire+4-shiver*.5),null,ink,7);shape('M-50 -58Q'+(-58+bend)+' -130 -54 '+(-wire+4-shiver*.5),null,'#8c96a0',3.2);
  shape('M-66 '+(-wire+6)+'Q-54 '+(-wire-4)+' -42 '+(-wire+6),null,ink,6);shape('M-66 '+(-wire+6)+'Q-54 '+(-wire-4)+' -42 '+(-wire+6),null,'#c9a45c',2.8);
  if(power>.5||off&&sin(time*23)>.8){
    glow(-54,-wire+1,off?22:34+14*sin(time*57),'#8fe4ffb8');
    for(let i=0;i<(off?3:7);i++){
      const a=randomAt(i+Math.floor(time*28))*2*pi,l=9+20*randomAt(i*3+Math.floor(time*28));
      shape('M-54 '+(-wire+2)+'l'+l*.5*cos(a)+' '+(l*.5*sin(a)+3)+'l'+l*.6*cos(a+.5)+' '+l*.6*sin(a+.5),null,i%2?'#e8fbff':'#ffe48a',1.8);
    }
  }
  shape('M-55 -150L'+(-88-8*sin(time*7))+' '+(-143+4*sin(time*9))+'L-56 -130Z','#c32f33',ink,1.8);
  // Skeleton with a party hat and a paper blower.
  const lean=rush?.2:off?-.1+.16*Math.abs(sin(time*9)):-.15*h;
  at(-13,-52,.86);ctx.rotate(lean);
  line(0,4,0,-30,ink,11);line(0,4,0,-30,'#d9d0b6',6);
  for(let i=0;i<4;i++){shape('M-13 '+(-26+i*7)+'Q0 '+(-20+i*7)+' 14 '+(-27+i*7),null,ink,6);shape('M-13 '+(-26+i*7)+'Q0 '+(-20+i*7)+' 14 '+(-27+i*7),null,'#e6ddc4',3);}
  at(3,-45);ctx.rotate(rush?-.1:.05*sin(time*5));
  shape('M-16 -6Q-17 -23 1 -23Q19 -22 19 -5L15 4V13Q5 19 -5 13L-7 4Q-15 2 -16 -6Z','#efe6cd',ink,2.5);
  for(const x of [0,12]){circle(x,-5,4.8,ink);if(!off){glow(x+1,-5,10,'#ff5a2890');circle(x+1,-5,1.9,'#ffb04a');}else line(x-2,-7,x+2,-3,'#efe6cd',1.4);}
  shape('M5 1L8 5L11 1Z',ink);
  shape('M-4 7Q5 11 16 6V11Q6 17 -4 12Z','#fffaf0',ink,1.6);for(let i=0;i<5;i++)line(-1+i*3.6,8,-1+i*3.6,13,ink,1.1);
  shape('M-13 -20L2 -53L16 -20Q2 -14 -13 -20Z','#7a3f96',ink,2.3);
  shape('M-9 -28L12 -24M-5 -38L8 -35',null,'#ffd447',3);circle(2,-54,5,'#ffd447',ink,1.5);
  if(h>.15||rush){const l=rush?30+5*sin(time*30):30*h;shape('M16 9Q'+(16+l*.5)+' 6 '+(16+l)+' 9',null,ink,8);shape('M16 9Q'+(16+l*.5)+' 6 '+(16+l)+' 9',null,'#57d8ff',4.6);}
  restore();
  const grip=off?-34+16*Math.abs(sin(time*9)):-18;
  for(const c of [[ink,9],['#e6ddc4',4.6]]){line(10,-24,25,off?-34:-6,c[0],c[1]);line(25,off?-34:-6,40,grip,c[0],c[1]);}
  circle(40,grip,4.6,'#efe6cd',ink,1.6);
  restore();
  line(24,-46,34,-68,ink,7);line(24,-46,34,-68,'#57606b',3.4);at(35,-69,.45,1);ctx.rotate(.15);circle(0,0,14,null,ink,8);circle(0,0,14,null,'#b7bec4',3.6);restore();
  // Shell. The stars are older than the driver.
  shape('M-72 -24Q-80 -60 -60 -70Q-44 -76 -36 -58Q-30 -44 -10 -44H12Q20 -46 26 -54Q48 -62 66 -46Q80 -34 76 -22Z',
    vertical(-72,52,off?'#8f3a4a':'#ff6a6a',off?'#6c2537':'#c9273f',off?'#3f1826':'#5f1330'),ink,3.2);
  shape('M-67 -30Q-70 -60 -54 -64Q-46 -62 -42 -50M30 -51Q50 -56 64 -42',null,off?'#b8707a':'#ffc2b0',2.8);
  shape('M-70 -34Q0 -24 75 -32L75 -27Q0 -19 -71 -28Z',off?'#9c8550':'#ffd447');
  for(const [x,y,s] of [[-55,-46,8],[53,-41,6.5]]){
    ctx.beginPath();for(let i=0;i<10;i++){const a=-pi/2+i*pi/5,q=i%2?s*.45:s;ctx.lineTo(x+q*cos(a),y+q*sin(a));}ctx.closePath();
    ctx.fillStyle=off?'#c7b58a':'#fff0b0';ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=1.4;ctx.stroke();
  }
  circle(2,-31,12,'#f3ead0',ink,2.2);at(2,-31,e.dir*(e.flip>0?1-2*(e.flip/.2)<0?-1:1:1),1);label('13',0,1,15,'#8e1f2b',0,'bold Georgia');restore();
  // Thick rubber bumper with a row of bulbs.
  shape('M-80 -25H80Q90 -25 90 -15Q90 -4 78 -4H-78Q-90 -4 -90 -15Q-90 -25 -80 -25Z',vertical(-25,21,'#4a505c','#22262f','#0c0e14'),ink,3);
  line(-80,-21,80,-21,'#7c8494',2);
  for(let i=0;i<9;i++){
    const on=!off&&(Math.floor(time*(rush?14:6))+i)%3;
    circle(-72+i*18,-13,3.6,on?'#ffe9a0':'#3b3440',ink,1);if(on)glow(-72+i*18,-13,11,['#ff3fa4','#ffd447','#39e1ff'][i%3]+'c0');
  }
  for(const x of [-52,52]){circle(x,-3,6,'#15171e',ink,2);circle(x,-3,2.4,'#6b7280');}
  shape('M66 -44Q80 -42 78 -32L69 -31Z',off?'#6d6a5a':'#fff3c0',ink,1.8);
  if(power>.5){shape('M76 -40L230 -62V4L77 -32Z','#ffe29a22');glow(75,-37,26+12*h,'#ffd47ab0');}
  restore();
  if(rush)for(let i=0;i<5;i++)line(-98-12*sin(time*37+i*2),-14-i*13,-142-i*9,-14-i*13,['#ff8ac8','#8fe9ff','#ffe48a'][i%3]+'8a',2.4);
  if(off){
    for(let i=0;i<7;i++){const f=(time*.55+i/7)%1;save();ctx.globalAlpha*=.55*(1-f)*Math.min(1,f*6);softPuff(-44+sin(f*5+i)*9-f*12,-64-f*74,8+f*17,'#b9b6bb');restore();}
    cry(e,'ZSETON?',-162,16,['#fff8e4','#ffd98a','#e39a35'],'#3a1a08');
  }
}
Object.assign(lands[N],{sky:backdrop,floor,back:scenery});
})();
