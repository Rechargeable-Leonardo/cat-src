// Gameplay

const arena=$('field'), ctx=arena.getContext('2d',{alpha:false});
const keys=new Set(), view={x:0,y:0,w:0,h:0}, stats={};
const dist=Math.hypot, rng=(min,max)=>min+(max-min)*Math.random();
let game=null,stick=null,nextDash=false,previous=performance.now(),lastPreview=0;
const road={w:2400,h:1800};
function resize(){
  const r=$('app').getBoundingClientRect();
  const ratio=Math.min(window.devicePixelRatio||1,2,2250/Math.max(r.width,r.height));
  arena.width=Math.round(r.width*ratio);arena.height=Math.round(r.height*ratio);
  const scale=Math.min(Math.max(r.width/1260,r.height/1010),r.width/480,r.height/595);
  view.w=r.width/scale;view.h=r.height/scale;
  if(game){camera(1);render()}
}
window.addEventListener('resize',resize);
resize();
function camera(blend){
  const a=game.cat;
  const x=clamp(a.x+24*a.dx,-Math.min(72,view.w*.14)+view.w/2,road.w+65-view.w/2);
  const y=clamp(a.y-22+24*a.dy,-104+view.h/2,road.h+120-view.h/2);
  view.x+=(x-view.w/2-view.x)*blend;
  view.y+=(y-view.h/2-view.y)*blend;
}
function blocked(x,y,r){
  for(const b of Street.blocks)if(x>b.x-r&&x<b.x+b.w+r&&y>b.y-r&&y<b.y+b.h+r)return b;
  return null;
}
function move(a,dx,dy,r){
  const x=clamp(a.x+dx,r,road.w-r),y=clamp(a.y+dy,r,road.h-r);
  if(!blocked(x,a.y,r))a.x=x;
  if(!blocked(a.x,y,r))a.y=y;
}
function freePoint(minDist=340,maxDist=4000){
  const a=game.cat;
  for(let i=0;i<160;i++){
    let x=rng(44,2356),y=rng(44,1756);
    if(maxDist<1800){
      const ang=rng(0,TAU),d=rng(minDist,maxDist);
      x=a.x+Math.cos(ang)*d;y=a.y+Math.sin(ang)*d;
    }
    const d=dist(a.x-x,a.y-y);
    if(x>=30&&x<2370&&y>=30&&y<1770&&d>minDist&&d<maxDist&&!blocked(x,y,31)&&
      (i>50||game.crowd.every(h=>(h.x-x)**2+(h.y-y)**2>44**2)))return {x,y};
  }
  return freePoint(420,4000);
}
function spawn(kind,x,y){
  const xy=x!=null?{x,y}:freePoint(kind==='cop'?490:330,game.elapsed>1?1150:4000);
  const ang=rng(0,TAU);
  game.crowd.push({...xy,kind,variant:Math.floor(rng(0,1000)),angle:ang,dx:Math.cos(ang),dy:Math.sin(ang),
    side:Math.random()<.5?-1:1,phase:rng(0,TAU),turn:rng(.25,3),panic:0,stun:0,v:rng(.83,1.18),bias:rng(-.54,.54)});
}
const evolutions=[
  ['暴风步','移动速度 +15%',3,1,0,a=>a.speed*=1.15],
  ['次元胃袋','吞噬范围 +20%',2,0,0,a=>a.range*=1.2],
  ['九命猫妖','生命上限 +1，回复 2 颗心',3,1,2,a=>{a.max++;a.hp=Math.min(a.max,a.hp+2)}],
  ['二段加速','冲刺冷却缩短 25%',3,1,1,a=>a.cool*=.75],
  ['摄魂铃','吸引路人的范围 +65',2,2,1,a=>a.pull+=65],
  ['暴食本能','暴食状态延长 2 秒',1,2,0,a=>a.rageTime+=2],
  ['雷霆落地','冲刺结束时震晕附近的人',1,2,2,a=>a.impact=true],
  ['黄金时刻','狩猎时间增加 5 秒',1,0,2,()=>game.time+=5],
  ['猫薄荷','立刻进入 4 秒暴食',0,2,0,a=>a.rage=4],
  ['紧急罐头','立刻回满生命',0,1,2,a=>a.hp=a.max],
  ['雷霆万钧','震晕整条街的行人和巡警',0,2,2,()=>shock(720)]
];
function start(){
  closeOverlay('play');$('home').hidden=true;$('hunt').hidden=false;
  const max=parts[1]===2?7:5;
  game={
    cat:{x:1200,y:900,hp:max,max,dx:1,dy:0,side:1,move:false,speed:parts[1]===0?325:260,
      range:parts[0]===0?1.35:1,pull:parts[2]===1?120:0,cool:parts[1]===1?1.32:2.4,
      dashCD:0,dash:0,inv:0,chew:0,phase:0,size:1,rage:0,rageTime:3,zap:parts[2]===2?5:Infinity},
    time:60,elapsed:0,crowd:[],waiting:[],cops:3,score:0,chain:0,peak:0,comboTime:0,
    level:1,xp:0,need:8,picks:[],bits:[],eaten:[],waves:[],words:[],ghosts:[],tip:0,shake:0,hurt:0,
    gold:0,police:0,acted:false
  };
  for(const [i,x,y] of [[0,120,16],[1,-135,-55],[2,170,130],[3,-90,165],[4,90,-220],[5,-150,-180],[6,210,-50],[7,-255,60],[8,52,275],[9,-330,-3]])spawn(i===4?'gold':i===8?'runner':'walker',1200+x,900+y);
  for(let i=0;i<136;i++)spawn(i<3?'cop':i<9?'gold':i<27?'runner':'walker');
  for(const k of Object.keys(stats))delete stats[k];
  resize();hud();announce('60 秒内，尽情吞噬！',2.1);fx('cat');previous=performance.now();
}
function announce(text,t=1.5){
  $('toast').textContent=text;$('toast').hidden=false;game.tip=t;
}
function release(){
  keys.clear();stick=null;nextDash=false;$('joy').style.display='none';
}
function vector(){
  const c=game.cat;
  let x=+keys.has('KeyD')+keys.has('ArrowRight')-keys.has('KeyA')-keys.has('ArrowLeft'),
      y=+keys.has('KeyS')+keys.has('ArrowDown')-keys.has('KeyW')-keys.has('ArrowUp'),force=1;
  if(!x&&!y&&stick){
    const s=stick;
    if(s.mouse){
      x=s.x-(c.x-view.x)*arena.clientWidth/view.w;
      y=s.y-(c.y-view.y-25*c.size)*arena.clientHeight/view.h;
      force=clamp((dist(x,y)-6)/24,0,1);
    }else{
      x=s.x-s.x0;y=s.y-s.y0;force=clamp((dist(x,y)-5)/25,0,1);
    }
  }
  const len=dist(x,y);
  return len&&force>0?[x/len,y/len,force]:[0,0,0];
}
function word(x,y,text,color='#fff6b4',size=22){
  game.words.push({x,y,text,color,size,life:.77});
}
function burst(x,y,color,num=10){
  for(let i=0;i<num;i++){
    const alpha=rng(0,TAU),v=rng(52,248);
    game.bits.push({x,y,vx:Math.cos(alpha)*v,vy:Math.sin(alpha)*v-70,life:rng(.18,.54),w:rng(3,8),color:i%3?color:'#fff8d2'});
  }
}
function wave(r,color,span=.42){
  game.waves.push({x:game.cat.x,y:game.cat.y,r,color,span,t:0});
}
function shock(r){
  const {cat:a,crowd}=game;
  for(const h of crowd)if(dist(h.x-a.x,h.y-a.y)<r){
    h.stun=2;burst(h.x,h.y-26,'#ffdc46',4);
  }
  wave(r,'#fff18a');wave(r*.86,'#77edff',.52);tone(890,100,.23,'sawtooth');
}
function consume(h){
  const g=game,a=g.cat;
  ++g.score;++g.chain;
  g.peak=Math.max(g.peak,g.chain);g.comboTime=2.45;
  const rich=h.kind==='gold',cop=h.kind==='cop',runner=h.kind==='runner';
  g.xp+=(cop?3:rich?2:1)*(parts[0]===2?1.6:1);
  a.chew=.33;
  if(cop){g.police++;g.shake=.1}
  if(rich){g.gold++;g.time+=2}
  if(runner)a.dashCD=0;
  const color=rich?'#ffe04c':cop?'#ff8095':runner?'#6cf1fd':'#fff6ae';
  word(h.x,h.y-61,rich?'+2 秒':runner?'冲刺就绪':cop?'巡警 +1':'+1',color,rich?27:21);
  burst(h.x,h.y-25,color);
  g.eaten.push({...h,life:.24});
  // Only the seven original gold pedestrians grant bonus time. The district
  // stays populated, but even the strongest build has a finite round.
  g.waiting.push({kind:rich?'walker':h.kind,t:cop?2.8:1.4});
  if(parts[0]===1&&g.score%8===0&&a.hp<a.max){
    a.hp++;word(a.x,a.y-100,'生命 +1','#ff85a9',24);
  }
  if(g.chain%8===0&&!a.rage){
    a.rage=a.rageTime;wave(180,'#ffcf36');announce('暴食！现在能吃巡警了',1.6);fx('level');
  }else fx('eat');
}
function evolve(){
  const g=game;
  g.xp-=g.need;g.level++;g.need+=8;
  g.cat.size=Math.min(1.7,g.cat.size+.105);
  const pool=evolutions.map((e,id)=>id).filter(i=>g.picks.filter(p=>p===i).length<evolutions[i][2]);
  if(pool.length<3)pool.push(8,9,10);
  const opts=[];
  while(opts.length<3)opts.push(pool.splice(Math.floor(rng(0,pool.length)),1)[0]);
  fx('level');hud();
  overlay('up','黑猫进化！','<p class="sub">LV.'+g.level+'　选择一项强化</p><div class="upgrades">'+opts.map((id,k)=>'<button class="upgrade" id="up'+k+'"><i class="partIcon"></i><span><b>'+evolutions[id][0]+'</b><small>'+evolutions[id][1]+'</small></span><kbd>'+(k+1)+'</kbd></button>').join('')+'</div>');
  opts.forEach((id,k)=>{
    const btn=$('up'+k),e=evolutions[id];
    btn.querySelector('i').append(Icons.part(e[3],e[4]));
    btn.onclick=()=>{
      if(mode!=='up')return;
      e[5](g.cat);g.picks.push(id);fx('swap');closeOverlay('play');wave(130,'#ffe894');hud();
    };
  });
}
function playerStep(dt){
  const g=game,a=g.cat;
  for(const key of ['dashCD','inv','chew','rage','zap'])a[key]=Math.max(0,a[key]-dt);
  const [dx,dy,force]=vector();
  if(force>0&&!a.dash){
    a.dx=dx;a.dy=dy;g.acted=true;
    if(Math.abs(dx)>.05)a.side=dx<0?-1:1;
  }
  if(nextDash&&!a.dash&&!a.dashCD){
    a.dash=.22;a.dashCD=a.cool;g.acted=true;
    wave(85,'#7ceefc',.23);fx('dash');
  }
  nextDash=false;
  a.move=force>0||a.dash>0;
  const speed=a.dash?(parts[2]===0?1510:1080):a.speed*force*(a.rage?1.14:1);
  if(a.move){
    const step=Math.min(dt,a.dash||dt)*speed;
    a.phase+=dt*1.22;
    if(a.dash>0&&(!g.ghosts.length||g.ghosts.at(-1).life<.115))g.ghosts.push({x:a.x,y:a.y,side:a.side,life:.14});
    move(a,a.dx*step,a.dy*step,24);
  }else a.phase=g.elapsed;
  if(!a.zap){shock(230);a.zap=5}
}
function crowdStep(dt){
  const g=game,a=g.cat,reach=(48+7*a.size)*a.range*(a.rage?1.27:1);
  const canEat=a.rage>0||a.dash>0;
  for(let i=g.crowd.length-1;i>=0;i--){
    const h=g.crowd[i],cop=h.kind==='cop',runner=h.kind==='runner';
    let dx=a.x-h.x,dy=a.y-h.y,d=dist(dx,dy)||.01;
    if(d<reach&&(!cop||canEat||h.stun>0)&&!blocked(h.x+dx*.5,h.y+dy*.5,1)){
      consume(h);g.crowd.splice(i,1);continue;
    }
    if(cop&&!a.inv&&!canEat&&!h.stun&&d<43){
      a.hp--;a.inv=2;g.shake=.25;g.hurt=.46;g.chain=0;g.comboTime=0;
      if(!g.police&&a.hp===a.max-1)announce('朝巡警冲刺，可以反吃！',2.5);
      burst(a.x,a.y-29,'#ff3259',19);word(a.x,a.y-84,'生命 -1','#ff7486',25);
      fx('hit');
      move(a,dx/d*24,dy/d*24,24);
      move(h,-dx/d*32,-dy/d*32,14);
      if(!a.hp)return;
    }
    h.stun=Math.max(0,h.stun-dt);if(h.stun>0)continue;
    h.turn-=dt;h.panic=Math.max(0,h.panic-dt);
    const close=d<(cop?345:171);
    if(close)h.panic=cop?2.8:.9;
    let speed=0;
    if(h.panic){
      const ang=Math.atan2(dy,dx)+(cop?0:Math.PI+h.bias);
      h.dx=Math.cos(ang);h.dy=Math.sin(ang);
      speed=cop?144+Math.min(g.elapsed*1.1,52):runner?178:105;
    }else{
      if(h.turn<=0){
        h.turn=rng(.85,3.6);h.angle+=rng(-1.6,1.6);
        h.dx=Math.cos(h.angle);h.dy=Math.sin(h.angle);
      }
      speed=cop?81:runner?72:38;
    }
    if(!cop&&a.pull&&d<a.pull){
      h.dx=dx/d;h.dy=dy/d;speed=175;
    }
    const ox=h.x,oy=h.y,s=speed*h.v*dt;
    move(h,h.dx*s,h.dy*s,14);
    let bx=Math.abs(h.x-ox)<.05,by=Math.abs(h.y-oy)<.05;
    if(h.panic){
      // Slip along corners when fleeing instead of oscillating against the wall.
      if(bx&&Math.abs(h.dx)>.7)move(h,0,(h.dy<0?-1:1)*s*.72,14);
      if(by&&Math.abs(h.dy)>.7)move(h,(h.dx<0?-1:1)*s*.72,0,14);
    }else if((bx&&Math.abs(h.dx)>.15)||(by&&Math.abs(h.dy)>.15)){
      h.angle+=Math.PI+rng(-.5,.5);h.dx=Math.cos(h.angle);h.dy=Math.sin(h.angle);
    }
    if(Math.abs(h.dx)>.1)h.side=h.dx<0?-1:1;
    h.phase+=dt*(h.panic?17:8)*h.v;
  }
  for(let i=g.waiting.length-1;i>=0;i--){
    const w=g.waiting[i];w.t-=dt;
    if(w.t<=0){spawn(w.kind);g.waiting.splice(i,1)}
  }
  if(g.cops<Math.min(13,3+Math.floor(g.elapsed/6))){spawn('cop');g.cops++}
}
function simulate(dt){
  const g=game,a=g.cat;
  g.elapsed+=dt;g.time=Math.max(0,g.time-dt);
  if(!g.time){finish();return}
  for(const k of ['tip','hurt','shake','comboTime'])g[k]=Math.max(0,g[k]-dt);
  if(!g.comboTime)g.chain=0;
  for(const item of g.bits){item.x+=item.vx*dt;item.y+=item.vy*dt;item.vy+=420*dt}
  for(const item of g.words)item.y-=dt*52;
  for(const k of ['ghosts','words','eaten','bits'])g[k]=g[k].filter(e=>(e.life-=dt)>0);
  g.waves=g.waves.filter(w=>(w.t+=dt)<w.span);
  playerStep(dt);crowdStep(dt);
  if(a.dash>0){
    a.dash=Math.max(0,a.dash-dt);
    if(!a.dash&&a.impact)shock(172);
  }
  camera(1-Math.exp(-12*dt));
  if(!a.hp)finish();
  else if(g.xp>=g.need)evolve();
}

function hud(){
  const g=game,a=g.cat;
  const stamp=a.hp+'-'+a.max;
  if(stamp!==stats.hp){
    $('hearts').replaceChildren(...Array.from({length:a.max},(_,i)=>iconElement(i<a.hp?'heart':'lost')));
    stats.hp=stamp;
  }
  if(g.level!==stats.lv){$('lv').textContent='LV.'+g.level;stats.lv=g.level}
  if(g.xp!==stats.xp){
    $('xp').style.width=Math.min(100,100*g.xp/g.need)+'%';stats.xp=g.xp;
  }
  if(g.score!==stats.score){$('count').textContent=g.score;stats.score=g.score}
  const s=Math.ceil(g.time);
  if(stats.s!==s){
    const pad=n=>String(n).padStart(2,'0');
    $('clock').textContent=pad(Math.floor(s/60))+':'+pad(s%60);
    $('timer').classList.toggle('urgent',s<=10);stats.s=s;
    if(s>0&&s<=5&&mode==='play')tone(910,720,.18,'triangle',.1);
  }
  if(!g.tip)$('toast').hidden=true;
  const label=a.rage?'暴食 '+a.rage.toFixed(1)+'s':g.chain>1?g.chain+' 连吞':'';
  if(stats.combo!==label){
    $('combo').textContent=label;$('combo').classList.toggle('hot',a.rage>0);
    $('combo').hidden=!label;stats.combo=label;
  }
  const cd=a.dashCD?a.dashCD.toFixed(1):'';
  if(cd!==stats.cd){
    $('dash').classList.toggle('cooling',!!cd);
    $('dash').lastElementChild.textContent=cd;
    $('dash').style.setProperty('--angle',(1-a.dashCD/a.cool)*360+'deg');
    stats.cd=cd;
  }
  const hint=g.elapsed>5||g.acted;
  $('controlsHint').hidden=hint;$('dragTip').hidden=hint;
}
function oval(x,y,w,h,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,TAU);ctx.fill();
}
function ring(x,y,r,color,width=2,seg=TAU){
  ctx.beginPath();ctx.arc(x,y,r,-Math.PI/2,-Math.PI/2+seg);
  ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
}
function label(text,x,y,size=20,color='#fff9e6'){
  ctx.save();ctx.font='900 '+size+'px "Microsoft YaHei",sans-serif';
  ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=5;ctx.strokeStyle='#180e2c';ctx.strokeText(text,x,y);
  ctx.fillStyle=color;ctx.fillText(text,x,y);ctx.restore();
}
function human(h,time,small=false){
  const cop=h.kind==='cop',charm=game.cat.pull>0&&!cop&&dist(h.x-game.cat.x,h.y-game.cat.y)<game.cat.pull;
  ctx.save();ctx.translate(Math.round(h.x),Math.round(h.y));
  if(!small){
    oval(0,0,15,5,'#0a062b99');
    if(cop){
      const ok=h.stun||game.cat.rage||game.cat.dash;
      oval(0,-3,27,11,ok?'#fff9625c':'#f6325759');
      ctx.lineWidth=2;ctx.strokeStyle=ok?'#ffed5a':'#ff4765';ctx.stroke();
      if(h.panic&&!h.stun){
        ctx.fillStyle='#ff597c30';ctx.beginPath();
        ctx.moveTo(h.side*18,-32);ctx.lineTo(h.side*58,-10);ctx.lineTo(h.side*65,-36);ctx.fill();
      }
    }
  }
  ctx.scale(h.side,1);
  Folks.draw(ctx,h.kind,h.variant,h.phase,!!h.panic,!!h.panic&&!cop);
  ctx.scale(h.side,1);
  if(!small){
    ctx.translate(0,Math.sin(time*5+h.variant)*2-60);
    if(h.stun){
      for(let j=-1;j<2;j++){
        let x=Math.cos(time*6+j*TAU/3)*13,y=5*Math.sin(time*6+j*TAU/3);
        ctx.fillStyle='#ffec75';ctx.fillRect(x-1,y-4,3,10);ctx.fillRect(x-4,y-1,10,3);
      }
    }else if(cop){
      ctx.fillStyle='#281227';ctx.fillRect(-13,-13,26,18);
      const b=Math.floor(time*5)%2===0;
      ctx.fillStyle=b?'#ff4462':'#a62359';ctx.fillRect(-10,-10,10,10);
      ctx.fillStyle=b?'#2353b6':'#54d4ff';ctx.fillRect(0,-10,10,10);
      ctx.fillStyle='#fff';ctx.fillRect(b?-8:2,-9,5,3);
    }else if(charm){
      ctx.drawImage(heartIcon,-9,-12);
    }else if(h.kind==='gold'){
      oval(0,-6,11,11,'#3e1d34');oval(0,-6,8,8,'#ffe85c');
      ctx.fillStyle='#582e47';ctx.fillRect(-1,-12,3,7);ctx.fillRect(-1,-7,6,3);
    }else if(h.kind==='runner'){
      ctx.drawImage(sparkIcon,-7,-13,15,20);
    }else if(h.panic&&h.panic>.55)label('!',0,3,20,'#ffeb99');
  }
  ctx.restore();
}
const sparkIcon=Icons.glyph('bolt','#63f8ff'),heartIcon=Icons.glyph('heart');
function render(){
  const g=game,a=g.cat,t=g.elapsed;
  const scale=arena.width/view.w;
  ctx.setTransform(scale,0,0,scale,Math.round(-view.x*scale),Math.round(-view.y*scale));
  ctx.imageSmoothingEnabled=false;
  if(g.shake)ctx.translate(rng(-12,12)*g.shake,rng(-12,12)*g.shake);
  Street.draw(ctx,view,t);
  const visible=g.crowd.filter(h=>h.x>=view.x-64&&h.x<=view.x+view.w+64&&h.y>=view.y-35&&h.y<=view.y+view.h+95);
  visible.sort((a,b)=>a.y-b.y);
  const sz=a.size*(a.rage?1.17:1);
  // Limit sprite redraws to the animation cadence. Movement and collisions
  // continue at the screen refresh rate even on high-DPI displays.
  const pose=Math.floor(a.phase*24)*4+(a.move?2:0)+(a.chew?1:0);
  if(g.pose!==pose){
    g.pose=pose;
    g.sprite=Art.sprite(parts,a.phase,a.move,!!a.chew,false,1);
  }
  const me=g.sprite;
  function drawCat(x,y,side){
    ctx.save();ctx.translate(Math.round(x),Math.round(y+3));ctx.scale(side,1);
    ctx.drawImage(me,-57*sz,-72*sz,96*sz,72*sz);ctx.restore();
  }
  const eatR=(48+7*a.size)*a.range*(a.rage?1.27:1);
  ctx.save();ctx.setLineDash([7,10]);
  ring(a.x,a.y-12,eatR,a.rage?'#ffdd5a':'#ffe89175',2);
  if(a.pull)ring(a.x,a.y-12,a.pull,'#ff68c885',2);
  ctx.restore();
  for(const w of g.waves){
    const f=w.t/w.span;ctx.globalAlpha=1-f;
    ring(w.x,w.y-14,w.r*(1-(1-f)**2),w.color,2+4*(1-f));
  }
  ctx.globalAlpha=1;
  if(a.rage||a.dash){
    const grd=ctx.createRadialGradient(a.x,a.y-24,10,a.x,a.y-24,100*sz);
    grd.addColorStop(0,a.rage?'#ffad28cb':'#29dafaad');grd.addColorStop(1,'#ffc73300');
    oval(a.x,a.y-24,100*sz,100*sz,grd);
  }
  for(const o of g.ghosts){ctx.globalAlpha=o.life*4;drawCat(o.x,o.y,o.side)}
  ctx.globalAlpha=1;
  for(const h of visible)human(h,t);
  oval(a.x,a.y,39*sz,12*sz,'#0f0b2e99');
  oval(a.x,a.y,40*sz,14*sz,a.rage?'#ffe65eae':'#bdb0ff42');
  ctx.lineWidth=2.5;ctx.strokeStyle=a.rage?'#ffdf5c':'#c4a7fc';ctx.stroke();
  ctx.save();
  if(a.inv&&Math.floor(t*14)%2)ctx.globalAlpha=.55;
  drawCat(a.x,a.y,a.side);
  ctx.restore();
  for(const h of g.eaten){
    const f=h.life/.24;
    ctx.save();ctx.translate(a.x+(h.x-a.x)*f+16*sz*a.side*(1-f),a.y-45*sz+(h.y-a.y+45*sz)*f-39*Math.sin(Math.PI*f));
    ctx.scale(f,f);ctx.rotate((1-f)*2.2);human({...h,x:0,y:0},t,true);ctx.restore();
  }
  if(t<3&&!g.acted){
    const y=a.y-sz*76+Math.sin(t*5)*4;
    for(let i=0;i<5;i++){
      ctx.fillStyle='#ffdf57';ctx.fillRect(a.x-10+i*2,y+i*2,20-i*4,2);
    }
  }
  for(const bit of g.bits){
    ctx.globalAlpha=Math.min(1,bit.life*6);ctx.fillStyle=bit.color;
    ctx.fillRect(Math.round(bit.x),Math.round(bit.y),bit.w,bit.w);
  }
  for(const w of g.words){
    ctx.globalAlpha=Math.min(1,w.life*4);
    label(w.text,w.x,w.y,w.size,w.color);
  }
  ctx.globalAlpha=1;
  if(g.hurt){
    ctx.setTransform(1,0,0,1,0,0);
    ctx.globalAlpha=g.hurt;
    ctx.strokeStyle='#ff3155';ctx.lineWidth=40;ctx.strokeRect(0,0,arena.width,arena.height);
    ctx.globalAlpha=1;
  }
}

// Input and overlays. Only play advances the simulation.
function overlay(name,title,html){
  release();mode=name;
  $('home').inert=$('hunt').inert=true;
  $('veil').hidden=false;
  $('modal').className='frame '+name;
  $('modal').innerHTML='<h2 id="modalTitle"><i data-i="'+(name==='end'?'trophy':'paw')+'" data-color="#ffda5a"></i>'+title+'</h2>'+html;
  icons($('modal'));
  document.activeElement?.blur();
  $('modal').scrollTop=0;
}
function closeOverlay(name){
  $('home').inert=$('hunt').inert=false;
  release();mode=name;$('veil').hidden=true;$('modal').replaceChildren();previous=performance.now();document.activeElement?.blur();
}
function home(){
  closeOverlay('home');$('home').hidden=false;$('hunt').hidden=true;
  $('best').textContent=best;game=null;fx('tap');preview(performance.now()/1000);
}
function help(){
  if(mode!=='home')return;
  fx('tap');
  overlay('help','狩猎指南',
    '<button class="close square" aria-label="关闭"><i data-i="cross"></i></button>'+
    '<p class="objective">让圆头耄耋在 <b>60 秒</b>内吃掉更多人！</p>'+
    '<p class="guide">用 <b>WASD</b>、<b>方向键</b> 或按住鼠标移动。手机在街道上拖动。靠近人类自动吞噬。</p>'+
    '<p class="guide">按 <b>空格</b> 或点 <b>闪电</b> 冲刺。碰到巡警损失一颗心，<b>冲刺、暴食或巡警被电晕时</b> 可以反吃他。</p>'+
    '<div id="targets"></div>'+
    '<p class="guide">连续吞噬 <b>8 人</b> 进入暴食状态。经验条充满后，选择一项强化，黑猫也会变大。</p>'+
    '<button class="gold" id="ok">知道了</button>');
  for(const [k,t] of [['walker','路人'],['runner','恢复冲刺'],['gold','加时 2 秒'],['cop','危险巡警']]){
    const el=document.createElement('span'),cv=Art.surface(60,60),c=cv.getContext('2d');
    c.translate(28,56);Folks.draw(c,k,4,0,false,false);el.append(cv,t);$('targets').append(el);
  }
  $('ok').onclick=$('modal').querySelector('.close').onclick=home;
}
const menuButtons='<div class="options"><button id="homeBtn" class="soft">重新组装</button><button class="soft" id="restart">再来一局</button></div>';
function bindMenu(){
  $('restart').onclick=start;$('homeBtn').onclick=home;
}
function pause(){
  if(mode!=='play')return;
  overlay('pause','暂停狩猎','<p class="sub">已经吞噬 '+game.score+' 人　·　剩余 '+Math.ceil(game.time)+' 秒</p>'+
    '<div class="middle"><button class="square sound"></button><button class="square full" aria-label="切换全屏"></button></div>'+
    '<p class="guide center">靠近路人自动吞噬<br>冲刺时可以吃掉巡警</p><button id="resume" class="gold"><i data-i="play" data-color="#2a1634"></i>继续狩猎</button>'+menuButtons);
  $('resume').onclick=resume;bindMenu();
}
function resume(){if(mode==='pause'){closeOverlay('play');fx('tap')}}
function finish(){
  const g=game,record=g.score>best;
  if(record){best=g.score;store('best',best)}
  hud();fx(record?'level':'over');
  overlay('end',g.cat.hp?'夜宵结束！':'被巡警抓住了',
    '<div class="total">'+(record?'<b>新纪录！</b>':'本局吞噬')+' <strong>'+g.score+'</strong> 人</div>'+
    '<div class="report"><span>最高纪录<b>'+best+' 人</b></span><span>最高连吞<b>'+g.peak+' 人</b></span><span>成长等级<b>LV.'+g.level+'</b></span></div>'+
    '<p class="sub">吃掉了 '+g.police+' 名巡警，抓到 '+g.gold+' 名富豪</p>'+
    '<button id="restart" class="gold"><i data-i="play" data-color="#291638"></i>再来一局</button>'+
    '<button id="homeBtn" class="soft wide">重新组装</button>');
  bindMenu();
}
$('pause').onclick=pause;$('start').onclick=start;$('help').onclick=help;
$('dash').addEventListener('pointerdown',e=>{if(mode==='play'){e.preventDefault();nextDash=true}});
$('dash').onclick=e=>{if(!e.detail&&mode==='play')nextDash=true};
arena.addEventListener('pointerdown',e=>{
  if(mode!=='play')return;
  e.preventDefault();
  if(e.button===2){nextDash=true;return}
  if(stick)return;
  arena.setPointerCapture(e.pointerId);
  stick={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,id:e.pointerId,mouse:e.pointerType==='mouse'};
  if(!stick.mouse){
    $('joy').style.cssText='display:block;left:'+e.clientX+'px;top:'+e.clientY+'px';
    $('joy').firstElementChild.style.transform='';
  }
});
arena.addEventListener('pointermove',e=>{
  const s=stick;if(!s||e.pointerId!==s.id)return;
  s.x=e.clientX;s.y=e.clientY;
  if(s.mouse)return;
  const dx=s.x-s.x0,dy=s.y-s.y0,k=Math.min(1,33/(dist(dx,dy)||1));
  $('joy').firstElementChild.style.transform='translate('+dx*k+'px,'+dy*k+'px)';
});
for(const evt of ['pointerup','pointercancel','lostpointercapture'])arena.addEventListener(evt,e=>{
  if(stick&&e.pointerId===stick.id){stick=null;$('joy').style.display='none'}
});
arena.oncontextmenu=e=>e.preventDefault();
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  const k=e.code;
  if((k==='Enter'||k==='Space')&&document.activeElement?.tagName==='BUTTON'&&mode!=='play')return;
  if(['ArrowUp','ArrowLeft','ArrowRight','ArrowDown','Space'].includes(k))e.preventDefault();
  if(e.repeat)return;
  if(k==='KeyM'){document.querySelector('#home .sound').click();return}
  if(k==='KeyF'){toggleFull();return}
  if(mode==='play'){
    if(k==='Escape'||k==='KeyP')pause();
    else if(k==='Space'||k.startsWith('Shift'))nextDash=true;
    else keys.add(k);
  }else if(mode==='pause'&&['KeyP','Escape','Space','Enter'].includes(k))resume();
  else if(mode==='home'){
    if(['Enter','Space'].includes(k))start();
    else if(k==='KeyR')$('shuffle').click();
    else if(k==='KeyH')help();
  }else if(mode==='help'&&['Escape','KeyH','Enter'].includes(k))home();
  else if(mode==='up'&&/^Digit[123]$/.test(k))$('up'+(Number(k.slice(-1))-1)).click();
  else if(mode==='end'){
    if(k==='Enter')start();
    if(k==='Escape')home();
  }
});
window.addEventListener('keyup',e=>keys.delete(e.code));
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('blur',pause);
function frame(now){
  let dt=clamp((now-previous)/1000,0,.12);previous=now;
  if(mode==='home'&&now-lastPreview>52){preview(now/1000);lastPreview=now}
  if(mode==='play'){
    while(dt>0&&mode==='play'){
      let step=Math.min(1/75,dt);simulate(step);dt-=step;
    }
    hud();render();
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
