// Render a compact comparison of the two in-game poses for the project notes.
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
  const b=await chromium.launch({channel:'chrome',headless:true});
  try{
    const p=await b.newPage({offline:true,viewport:{width:720,height:405}});
    await p.goto(pathToFileURL(path.resolve(__dirname,'docs/index.html')).href);
    await p.evaluate(()=>{
      mode='photo';
      for(const id of ['logo','kit','thought'])$(id).hidden=true;
      const a=$('kitty'),b=a.cloneNode(true);
      a.after(b);
      for(const [node,x,bite] of [[a,'28%',false],[b,'73%',true]]){
        node.style.width='296px';node.style.left=x;
        const c=node.querySelector('canvas').getContext('2d');
        c.clearRect(0,0,128,96);c.drawImage(Art.sprite(parts,1.3,false,bite,false,0),0,0);
      }
      const arrow=Icons.glyph('skip','#ffdf6c');
      arrow.style='position:absolute;width:30px;top:54%;left:calc(50% - 15px);filter:drop-shadow(0 3px #30103a) drop-shadow(0 0 5px #150c35)';
      document.querySelector('.studio').append(arrow);
    });
    await p.screenshot({path:path.resolve(__dirname,'poses.png'),clip:{x:0,y:88,width:720,height:280}});
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
