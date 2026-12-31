// Deterministic browser playthroughs. No game state edits, enemy placement or clock overrides.
// Accelerate only by feeding the real simulation 75 fixed steps per second between inputs.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');

async function test(){
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const p=await browser.newPage({offline:true,viewport:{width:1366,height:768}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(pathToFileURL(path.resolve(__dirname,'docs/index.html')).href);
    await p.click('#home .sound');
    const results=await p.evaluate(()=>{
      const runs=[],realRandom=Math.random,dt=1/75;
      function key(code,down=true){
        window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
      }
      function press(code){key(code);key(code,false)}
      function steer(x,y){
        const target=[x>0?'KeyD':x<0?'KeyA':'',y>0?'KeyS':y<0?'KeyW':''];
        for(const k of ['KeyD','KeyA','KeyS','KeyW'])if(target.includes(k)!==keys.has(k))key(k,target.includes(k));
      }
      function seed(n){
        return ()=>{n=(n*16807)%2147483647;return n/2147483647};
      }
      function play(style,kit,round){
        const ai=seed(23550+round*1147);
        Math.random=seed(11118+round*31877);
        if(mode==='end')$('homeBtn').click();
        for(let i=0;i<3;i++)for(let j=0;j<3&&parts[i]!==+kit[i];j++)$('pick'+i).click();
        $('start').click();
        const g=game,c=g.cat;
        let blockedFrames=0,longest=0,hits=0,dashes=0,
          firstLevel=null,step=0,next=0,lastHP=c.hp,upgrade=0;
        const dirs=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
        function decide(){
          const chase=style!=='casual';
          let i=Math.floor(ai()*8),shouldDash=false;
          const open=(dx,dy)=>{
            let x=c.x+dx*24,y=c.y+dy*24;
            return x>=24&&x<=2376&&y>=24&&y<=1776&&!blocked(x,y,24);
          };
          // Casual turns every ~0.6 s, mostly random with occasional local targeting.
          // Skilled steers toward a nearby reachable target every 0.16 to 0.25 seconds.
          // For the capture test, approach the nearest officer without dashing.
          if(chase||ai()<.30){
            let target=null,bestDist=Infinity;
            for(const h of g.crowd){
              const cop=h.kind==='cop';
              if(style==='capture'?!cop:cop&&!h.stun&&!c.rage&&(c.dashCD||!chase))continue;
              const x=h.x-c.x,y=h.y-c.y,d=Math.hypot(x,y);
              if(d>=bestDist)continue;
              if(style!=='capture'&&(d>480||[.25,.5,.75].some(f=>blocked(c.x+x*f,c.y+y*f,15))))continue;
              bestDist=d;target={x,y,cop};
            }
            if(target){
              i=(Math.round(Math.atan2(target.y,target.x)*4/Math.PI)+8)%8;
              shouldDash=target.cop||bestDist>155;
            }
          }
          if(!open(...dirs[i])){
            for(const offset of [1,-1,2,-2,3,-3,4]){
              const k=(i+offset+8)%8;
              if(open(...dirs[k])){i=k;break}
            }
          }
          steer(...dirs[i]);
          if(style!=='capture'&&!c.dash&&!c.dashCD&&(chase?shouldDash:ai()<.17)){
            dashes++;press('Space');
          }
          next=step+Math.floor(chase?12+ai()*7:28+ai()*38);
        }
        while(mode!=='end'&&step<75*180){
          if(mode==='up'){
            if(!firstLevel)firstLevel=g.elapsed;
            const upgrades=[...document.querySelectorAll('.upgrade')];
            if(upgrades.length!==3)throw new Error('Missing upgrades');
            let pick=Math.floor(ai()*3);
            if(style==='skilled'){
              const index=upgrades.findIndex(el=>/次元胃袋|摄魂铃/.test(el.textContent));
              if(index>=0)pick=index;
            }
            press('Digit'+(pick+1));upgrade++;
            next=step;
          }
          if(mode!=='play')throw new Error('Unexpected '+mode);
          if(step>=next)decide();
          const ox=c.x,oy=c.y;
          simulate(dt);step++;
          if(!Number.isFinite(c.x+c.y)||blocked(c.x,c.y,24)||c.x<24||c.x>2376||c.y<24||c.y>1776)
            throw new Error('Invalid cat position '+c.x+','+c.y);
          if(step%75===0){
            for(const h of g.crowd){
              if(!Number.isFinite(h.x+h.y)||blocked(h.x,h.y,14))throw new Error('Invalid NPC position');
            }
            hud();
          }
          if(c.hp<lastHP)hits++;
          lastHP=c.hp;
          if(c.move&&c.x===ox&&c.y===oy){
            blockedFrames++;
            longest=Math.max(longest,blockedFrames);
            if(blockedFrames>22)next=step;
          }else blockedFrames=0;
        }
        const overrun=mode!=='end';
        if(!overrun&&c.hp>0&&g.time>0)throw new Error('Premature end');
        if(g.level!==upgrade+1||g.picks.length!==upgrade)throw new Error('Missing upgrade');
        if(longest>75)throw new Error('Immobile for over 1s '+longest);
        if(g.time===0&&(g.elapsed<60||g.elapsed>60+2*g.gold+5*g.picks.filter(id=>id===7).length+.02))
          throw new Error('Clock mismatch');
        const n=x=>Number(x.toFixed(2));
        runs.push({style,kit,round,reason:overrun?'overrun':c.hp?'time':'hp',s:n(g.elapsed),hp:c.hp,score:g.score,
          lv:g.level,firstUp:n(firstLevel||0),peak:g.peak,police:g.police,gold:g.gold,hits,dashes,
          wallSeconds:n(longest*dt)});
        if(overrun)home();
      }
      try{
        const kits=['000','000','000','000','000','000','111','222','021','012','102','200'];
        for(const style of ['casual','skilled'])kits.forEach((kit,i)=>play(style,kit,i+1));
        for(let i=1;i<=3;i++)play('capture','000',i);
      }finally{Math.random=realRandom}
      return runs;
    });
    console.table(results);
    for(const style of ['casual','skilled','capture']){
      const set=results.filter(r=>r.style===style);
      const mean=k=>(set.reduce((a,r)=>a+r[k],0)/set.length).toFixed(1);
      console.log(style,'n',set.length,'timeouts',set.filter(r=>r.reason==='time').length,
        'avg score',mean('score'),'avg level',mean('lv'),'avg duration',mean('s'),
        'longest wall stop',Math.max(...set.map(r=>r.wallSeconds)));
    }
    assert.ok(results.some(r=>r.reason==='hp'));
    assert.ok(results.some(r=>r.reason==='time'));
    assert.ok(results.some(r=>r.lv>1));
    assert.ok(!results.some(r=>r.reason==='overrun'),'Round exceeded three minutes');
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1});
