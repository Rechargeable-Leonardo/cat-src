// Defaults to the offline build. Use --url https://.../ to verify a deployed copy.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const entry=path.resolve(__dirname,'docs/index.html');
const online=process.argv.includes('--url');
const url=online?new URL(process.argv[process.argv.indexOf('--url')+1]).href:pathToFileURL(entry).href;
if(online)assert.equal(new URL(url).protocol,'https:');
const homeOnly=process.argv.includes('--home');
const errors=[];

async function open(browser,mobile){
  const viewport=mobile?{width:390,height:844}:{width:1366,height:768};
  const p=await browser.newPage({viewport,hasTouch:mobile,isMobile:mobile,offline:!online});
  p.setDefaultTimeout(4500);
  if(online)p.setDefaultNavigationTimeout(45000);
  p.on('pageerror',e=>errors.push(String(e)));
  p.on('request',r=>{if(/^https?:/.test(r.url())&&r.url()!==url)errors.push('External request: '+r.url())});
  const response=await p.goto(url);
  if(online){
    assert.equal(response.status(),200);
    assert.ok((await response.body()).equals(readFileSync(entry)),'Published HTML differs from docs/index.html');
    console.log('PASS HTTPS 200, byte-identical HTML',url);
  }
  await p.locator('#pick2').waitFor();
  return p;
}

async function layout(p,sizes){
  for(const [width,height] of sizes){
    await p.setViewportSize({width,height});
    const warnings=await p.evaluate(async()=>{
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      const nodes=document.querySelectorAll('#logo,#kitty,#bench,.tools,.homeTips');
      const rect=node=>node.getBoundingClientRect();
      const warnings=[];
      for(const el of [...nodes,...document.querySelectorAll('#home button:not([hidden])')]){
        const r=rect(el),label=el.id||el.ariaLabel||el.className;
        if(!r.width||!r.height||r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5)
          warnings.push(label+' clipped');
        if(el.matches('button')&&!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))
          warnings.push(label+' center obstructed');
      }
      for(const [i,a] of nodes.entries())for(const b of [...nodes].slice(i+1)){
        const r=rect(a),s=rect(b);
        const w=Math.min(r.right,s.right)-Math.max(r.left,s.left);
        const h=Math.min(r.bottom,s.bottom)-Math.max(r.top,s.top);
        if(w>1&&h>1)warnings.push((a.id||a.className)+' overlaps '+(b.id||b.className)+' by '+Math.round(h)+'px');
      }
      return warnings;
    });
    for(const warning of warnings)errors.push(width+'x'+height+': '+warning);
  }
  console.log('Checked '+sizes.length+' viewports');
}

async function partsTest(p){
  await p.click('#home .sound');
  const combos=new Set();
  // Traverse the three selectors with both arrow buttons and the central icon.
  for(let mouth=0;mouth<3;mouth++){
    for(let paws=0;paws<3;paws++){
      for(let tail=0;tail<3;tail++){
        const [partState,dots,names]=await p.evaluate(()=>[
          parts,[...document.querySelectorAll('.index')].map(el=>[...el.children].indexOf(el.querySelector('.on'))),
          [...document.querySelectorAll('.partTitle')].map(el=>el.textContent)
        ]);
        assert.deepEqual(partState,[mouth,paws,(3-tail)%3]);
        assert.deepEqual(dots,partState);
        combos.add(names.join('/'));
        await p.click('.slot:nth-child(3) .arrow:first-child');
      }
      await p.click('#pick1');
    }
    await p.click('.slot:first-child .arrow:last-child');
  }
  assert.equal(combos.size,27);
  await p.click('#shuffle');
  const shuffled=await p.evaluate(()=>parts);
  assert.notDeepEqual(shuffled,[0,0,0]);
  await p.reload();
  assert.deepEqual(await p.evaluate(()=>[parts,sound]),[shuffled,false]);
  console.log('PASS 27 combinations, selectors, shuffle, reload, audio preference');
}

const state=(p,expected)=>p.waitForFunction(m=>mode===m,expected);
async function keyboard(browser){
  const p=await open(browser,false);
  await p.click('#help');
  await state(p,'help');
  await p.keyboard.press('Escape');
  await state(p,'home');
  await p.click('#start');
  await state(p,'play');
  assert.ok(await p.isVisible('#hunt'));
  // The first walker is directly to the right. Dash before it flees.
  await p.keyboard.press('Space');
  await p.waitForFunction(()=>game.cat.dashCD>0&&game.score>0);
  await p.click('#pause');
  await state(p,'pause');
  const paused=await p.evaluate(()=>[game.cat.x,game.cat.y,game.time]);
  await p.waitForTimeout(180);
  assert.deepEqual(await p.evaluate(()=>[game.cat.x,game.cat.y,game.time]),paused);
  await p.keyboard.press('Escape');
  await state(p,'play');
  await p.waitForFunction(t=>game.time<t,paused[2]);
  // Shorten only the countdown to exercise the actual end-of-round record writer.
  await p.evaluate(()=>{game.time=.04});
  await state(p,'end');
  const score=await p.evaluate(()=>game.score);
  await p.reload();
  assert.equal(Number(await p.textContent('#best')),score);
  await p.click('#start');
  for(const [key,axis,sign] of [['d','x',1],['ArrowLeft','x',-1],['w','y',-1],['ArrowDown','y',1]]){
    const pos=await p.evaluate(axis=>game.cat[axis],axis);
    await p.keyboard.down(key);
    await p.waitForFunction(([axis,sign,pos])=>(game.cat[axis]-pos)*sign>5,[axis,sign,pos]);
    await p.keyboard.up(key);
  }
  await p.keyboard.press('Escape');
  await state(p,'pause');
  await p.click('#restart');
  await state(p,'play');
  assert.deepEqual(await p.evaluate(()=>[game.cat.x,game.cat.y,game.score]),[1200,900,0]);
  await p.click('#pause');
  await p.click('#homeBtn');
  await state(p,'home');
  assert.ok(await p.isVisible('#home'));
  await p.close();
  console.log('PASS help, movement, dash, eating, pause/resume, timeout record, restart and home');
}

async function multitouch(p){
  const cdp=await p.context().newCDPSession(p);
  const send=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
  await p.tap('#start');
  await state(p,'play');
  const rect=await p.locator('#dash').boundingBox();
  const move={x:140,y:620,id:1},dash={x:rect.x+rect.width/2,y:rect.y+rect.height/2,id:2};
  const x=await p.evaluate(()=>game.cat.x);
  await send('touchStart',{...move,x:65});
  await send('touchMove',move);
  await p.waitForFunction(x=>game.cat.x>x+3,x);
  await send('touchStart',move,dash);
  await p.waitForFunction(()=>game.cat.dashCD>0||game.cat.dash>0);
  await send('touchEnd');
  await p.waitForFunction(()=>!game.cat.move&&!stick);
  await p.tap('#pause');
  await state(p,'pause');
  await p.tap('#homeBtn');
  await state(p,'home');
  console.log('PASS touch movement, simultaneous second finger dash, release and pause');
}

(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const pc=await open(browser,false);
    await layout(pc,[[1920,1080],[1440,900],[1024,768],[960,540],[1280,720],[1366,768]]);
    await partsTest(pc);
    await pc.close();
    if(!homeOnly)await keyboard(browser);
    const phone=await open(browser,true);
    await layout(phone,[[320,568],[375,667],[360,740],[384,784],[390,800],[412,846],[412,915],[768,1024],[844,390],[390,844]]);
    await phone.tap('#pick0');
    assert.deepEqual(await phone.evaluate(()=>parts),[1,0,0]);
    if(!homeOnly)await multitouch(phone);
    await phone.close();
    assert.deepEqual(errors,[]);
    console.log('PASS',online?'deployed site':'offline file','without layout or page errors');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
