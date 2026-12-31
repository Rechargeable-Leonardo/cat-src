// Exercise each procedural drawing path, even the short transitional frames.
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const assert=require('node:assert/strict');
(async()=>{
  const b=await chromium.launch({channel:'chrome',headless:true});
  try{
    const p=await b.newPage({offline:true,viewport:{width:1280,height:720}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(pathToFileURL(path.resolve(__dirname,'docs/index.html')).href);
    const result=await p.evaluate(()=>{
      const dynamic=new Set(), modes=[{t:0},{t:3.8},{t:1,run:true},{t:2,run:true,bite:true},{t:3,bite:true},{t:1,happy:true}];
      let images=0;
      for(let mouth=0;mouth<3;mouth++)for(let foot=0;foot<3;foot++)for(let tail=0;tail<3;tail++){
        const state=[mouth,foot,tail];
        for(const {t,run,bite,happy} of modes){
          const image=Art.sprite(state,t,run,bite,happy);
          const pixels=image.getContext('2d').getImageData(0,0,128,96).data;
          let count=0;
          for(let i=3;i<pixels.length;i+=4)if(pixels[i])count++;
          if(count<3000)throw new Error('Empty sprite '+state+' '+t);
          dynamic.add(image.toDataURL());images++;
        }
      }
      return {images,unique:dynamic.size};
    });
    assert.equal(result.images,162);assert.equal(result.unique,162);console.log(result);
    await p.click('#start');
    await p.mouse.move(1100,370);await p.mouse.down();
    await p.waitForFunction(()=>game.cat.x>1280);
    await p.mouse.up();
    await p.evaluate(()=>{game.xp=game.need});
    await p.waitForFunction(()=>mode==='up');
    await p.click('#up1');
    await p.waitForFunction(()=>mode==='play');
    assert.equal(await p.evaluate(()=>game.picks.length),1);
    await p.keyboard.press('Escape');
    await p.click('#homeBtn');
    await p.click('#kitty');
    await p.waitForTimeout(400);
    assert.ok(await p.evaluate(()=>performance.now()/1000-jumped<gape));
    assert.deepEqual(errors,[]);
    console.log('PASS sprites, hold-to-move, upgrade, and preview');
  }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
