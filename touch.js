// Touch controls. Phones get them at once, other devices after the first touch, and a key or the mouse puts them away.
const touch=(()=>{
  const main=canvas.parentNode,page=document.documentElement;
  const upright=matchMedia('(orientation:portrait)');
  const sizes=[1280,1024,800];
  let on=false,seen='',since=0,tapped=null;

  const icons={
    sword:'M20.5 3.5L10 14M20.5 3.5L19 8 11.5 15.5M20.5 3.5L16 5 8.5 12.5M6.5 11.5L12.5 17.5M8.5 15.5L4 20',
    fist:'M4 13V6Q6 3 8 6V4Q10 1 12 4Q15 2 16 6Q20 4 20 8V14L17 20H7L3 14Q2 9 10 11L13 14',
    axe:'M3 21L18 3M10 6L17 3Q18 8 22 10L16 16Q15 10 10 6Z',
    jump:'M6 12L12 6L18 12M6 18L12 12L18 18',
    dodge:'M3 8H8M2 12H9M3 16H8M13 5L20 12L13 19',
    shield:'M12 3L19 6V11C19 16 16 19 12 21C8 19 5 16 5 11V6ZM12 7V16M9 10.5H15',
    flask:'M9.5 3H14.5M10.5 3V8L6 16C5 19 6.5 21 9 21H15C17.5 21 19 19 18 16L13.5 8V3M7.5 14H16.5',
    pause:'M8.5 5V19M15.5 5V19',
    sound:'M4 9V15H8L13 19V5L8 9ZM16.5 9C18 11 18 13 16.5 15M19 6.5C22 10 22 14 19 17.5',
    mute:'M4 9V15H8L13 19V5L8 9ZM17 9.5L22 14.5M22 9.5L17 14.5',
    full:'M4 9V4H9M20 9V4H15M4 15V20H9M20 15V20H15'
  };
  const icon=id=>'<svg viewBox="0 0 24 24"><path d="'+icons[id]+'"/></svg>';
  function add(parent,tag,name,html=''){
    const node=document.createElement(tag);
    node.className=name;node.innerHTML=html;parent.append(node);
    return node;
  }
  const pad=add(main,'div','pad');
  const zone=add(pad,'div','zone'),ring=add(pad,'div','ring','<span>Futás</span>'),knob=add(ring,'div','knob');

  // Fighting buttons send the same key codes as the keyboard.
  const held=new Map();
  function button(name,code,id,caption){
    const node=add(pad,'button','act '+name,icon(id)+'<span>'+caption+'</span>');
    node.type='button';node.ariaLabel=caption;
    node.addEventListener('pointerdown',e=>{
      e.preventDefault();
      node.setPointerCapture?.(e.pointerId);
      node.classList.add('down');held.set(node,code);keyDown(code);
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture'])node.addEventListener(type,()=>drop(node));
    return node;
  }
  function drop(node){
    if(!held.has(node))return;
    const code=held.get(node);
    held.delete(node);node.classList.remove('down');keyUp(code);
  }
  const attack=button('attack','KeyJ','sword','Vágás');
  const jump=button('jump','ArrowUp','jump','Ugrás');
  const dodge=button('dodge','ShiftLeft','dodge','Kitérés');
  button('parry','KeyQ','shield','Hárítás');
  const potion=button('potion','KeyE','flask','Ital'),count=add(potion,'b','');
  function corner(name,id,caption,run){
    const node=add(pad,'button','top '+name,icon(id));
    node.type='button';node.ariaLabel=caption;node.addEventListener('click',run);
    return node;
  }
  corner('pause','pause','Szünet',()=>action('Escape'));
  const sound=corner('sound','sound','Hang',()=>action('KeyM'));
  if(page.requestFullscreen)corner('full','full','Teljes képernyő',()=>action('KeyF'));

  // Screen position in the coordinates of the game, which may lie on its side.
  const point=e=>on&&upright.matches?{x:e.clientY,y:innerWidth-e.clientX}:{x:e.clientX,y:e.clientY};

  // The running stick appears under the thumb and follows it when it slides too far.
  let stick=null;
  const reach=()=>ring.offsetWidth*.25;
  zone.addEventListener('pointerdown',e=>{
    if(stick)return;
    e.preventDefault();zone.setPointerCapture?.(e.pointerId);
    const p=point(e);
    stick={id:e.pointerId,x:p.x,y:p.y,dx:0,dy:0};place();
  });
  zone.addEventListener('pointermove',e=>{
    if(e.pointerId!==stick?.id)return;
    const p=point(e),far=reach();
    stick.x=clamp(stick.x,p.x-far,p.x+far);stick.y=clamp(stick.y,p.y-far,p.y+far);
    stick.dx=p.x-stick.x;stick.dy=p.y-stick.y;place();
  });
  function letGo(e){
    if(stick&&e&&e.pointerId!==stick.id)return;
    stick=null;place();steer();
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])zone.addEventListener(type,letGo);
  function place(){
    ring.style.left=stick?stick.x+'px':'';ring.style.top=stick?stick.y+'px':'';
    knob.style.transform=stick?'translate('+stick.dx+'px,'+stick.dy+'px)':'';
  }
  function steer(){
    const x=stick?.dx||0,y=stick?.dy||0,far=reach();
    const set=(code,down)=>down?keys.add(code):keys.delete(code);
    set('ArrowRight',x>far*.3);set('ArrowLeft',x<-far*.3);
    set('ArrowDown',y>far*.7&&y>Math.abs(x)*1.3);
  }

  function goFull(){
    if(document.fullscreenElement)return;
    page.requestFullscreen?.({navigationUI:'hide'})?.then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{});
  }
  // Menus answer to a finished tap that also began in the same menu, so a thumb still fighting picks nothing.
  canvas.addEventListener('pointerdown',e=>{
    if(!finger(e))return;
    const wait=scene==='dead'||scene==='won'?1100:scene==='gift'?giftLock*1000+50:scene==='heads'?350:250;
    tapped=performance.now()-since>wait&&{...point(e),scene};
  });
  canvas.addEventListener('click',()=>{
    const at=tapped;tapped=null;
    if(!at||at.scene!==scene)return;
    const x=(at.x-canvas.offsetLeft)*W/canvas.offsetWidth,y=(at.y-canvas.offsetTop)*H/canvas.offsetHeight;
    if(scene==='gift'||scene==='heads'){
      const i=scene==='heads'?heads.map((_,i)=>i).find(i=>{const s=lookSpot(i);return Math.abs(x-s.x)<=152&&y>=s.y-8&&y<=s.y+244;}):[0,1,2].find(i=>Math.abs(x-(317+i*323))<=158&&y>=225&&y<=550);
      if(i!=null)scene==='gift'?choose(i):wear(i);
    }else if(['title','dead','won'].includes(scene)&&y>572&&y<654&&Math.abs(x-640)<360)selectWeapon(x);
    else if(scene==='dead'){const c=deathCard(x,y);if(c)action(c.key==='KeyR'?'KeyR':'Enter');}
    else if(scene!=='play'){
      if(scene==='title')goFull();
      action(scene==='pause'?'Escape':'Enter');
    }
  });

  function use(finger){
    if(on===finger)return;
    on=finger;page.classList.toggle('touch',on);
    letGo();for(const node of [...held.keys()])drop(node);
    resize(on?sizes[0]:1600);pace.step=0;pace.done=!on;pace.rest();
  }
  function resize(width){canvas.width=width;canvas.height=width*9/16;}

  // Slower phones get fewer pixels, unless that does not make the game any faster.
  const pace={step:0,done:false,skip:0,sum:0,n:0,before:0,
    rest(){this.skip=40;this.sum=this.n=0;},
    add(dt){
      if(this.done||scene!=='play'||!dt)return;
      if(this.skip>0){this.skip--;return;}
      this.sum+=dt;
      if(++this.n<100)return;
      const mean=this.sum/this.n;
      if(this.before&&mean>this.before*.9){this.step--;this.done=true;resize(sizes[this.step]);}
      else if(mean>1/45&&this.step<sizes.length-1){this.before=mean;this.step++;resize(sizes[this.step]);}
      else this.before=0;
      this.rest();
    }
  };

  // Called before every frame. Touches the page only when something changed.
  const shown={};
  function show(id,value,apply){if(shown[id]!==value){shown[id]=value;apply(value);}}
  function sync(dt){
    if(scene!==seen){
      seen=scene;since=performance.now();main.dataset.scene=scene;
      if(scene!=='play'){letGo();for(const node of [...held.keys()])drop(node);}
    }
    if(!on)return;
    if(scene==='play')steer();
    pace.add(dt);
    show('learn',scene==='pause'||scene==='play',v=>pad.classList.toggle('learn',v));
    // Behind the wheel the same buttons drive the car.
    const driving=!!lands[stage]?.drive;
    show('weapon',driving?'car':weapon.id,v=>{
      pad.classList.toggle('driving',driving);
      attack.firstChild.outerHTML=icon(driving?'sound':v);
      attack.lastChild.textContent=attack.ariaLabel={car:'Duda',axe:'Csapás',fist:'Ütés',sword:'Vágás'}[v];
      jump.lastChild.textContent=jump.ariaLabel=driving?'Gáz':'Ugrás';
      dodge.lastChild.textContent=dodge.ariaLabel=driving?'Kézifék':'Kitérés';
      ring.firstChild.textContent=driving?'Kormány':'Futás';
    });
    show('muted',audio.muted,v=>{sound.innerHTML=icon(v?'mute':'sound');});
    show('sit',lands[stage]?.usable?.()||(lands[stage]?.drive?'Szerelés':'Ital'),v=>{potion.children[1].textContent=potion.ariaLabel=v;});
    show('potions',hero.potions,v=>{count.textContent=v;potion.classList.toggle('low',!v);});
    show('tired',hero.stamina<(driving?30:weapon.cost),v=>attack.classList.toggle('low',v));
    show('slow',hero.stamina<hero.cost,v=>dodge.classList.toggle('low',v));
  }

  window.addEventListener('pointerdown',e=>use(finger(e)),true);
  window.addEventListener('keydown',e=>{if(/^(Key|Digit|Arrow|Space|Enter|Escape|Shift)/.test(e.code))use(false);},true);
  // Phones only let sound begin, or return after a call, when a finger is lifted.
  window.addEventListener('touchend',()=>audio.start());
  use(matchMedia('(hover:none) and (pointer:coarse)').matches);
  return {get on(){return on;},sync};
})();
