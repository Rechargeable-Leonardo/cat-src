// Street characters. Paint one tiny indexed sprite per pose, then reuse it.
const Folks = (() => {
  const ink='#16102d', white='#fff7e5', ice='#c2e7ff', gold='#ffbf30', lemon='#fff893';
  const skins=[
    ['#ffe1b0','#f69e70','#fe7862'], ['#cb7953','#914341','#ed6954'],
    ['#ffca95','#dc805e','#f87158'], ['#ffa974','#b85e46','#f16851']
  ];
  // hair, shadow, edge, clothing, shadow, light
  const looks=[
    ['#613855','#38203b','#ae6266','#e94452','#912451','#ff905b'], // cap
    ['#fda43a','#ad4c42','#ffe278','#589ffe','#434db0','#85eafa'], // ponytail
    ['#343658','#231e3b','#716693','#fffce5','#7192c9','#ffffff'], // clerk
    ['#ae4f45','#673143','#ee9665','#47c6ca','#326794','#87ffe2'], // knit hat
    ['#3e2037','#281a34','#753648','#9cde51','#388575','#fff587'], // headphones
    ['#7048aa','#422764','#d899ff','#fb8fc9','#ac477f','#ffc8bd'], // braids
    ['#e6efff','#827eaf','#ffffff','#ff952d','#c43c39','#ffde64'], // grandpa
    ['#df3972','#8f235b','#ff9f92','#a684f7','#574398','#f4c2f7'], // bob
    ['#673250','#3a2046','#b66661','#ff593a','#b91d41','#ffbe42'], // athlete
    ['#282245','#171431','#4d4774','#3f74d2','#232464','#80cfff'], // patrol
    ['#ac5930','#792b30','#ffad38','#533460','#291f43','#ffbc35']  // tycoon
  ];
  const styles=[0,2,0,2,1,3,2,0,3,0,2];

  function paint(style,frame,fast,scared) {
    const c=document.createElement('canvas'), W=c.width=30,H=c.height=30;
    const ctx=c.getContext('2d'), map=[];
    const [hair,hd,hl,cloth,cd,cl]=looks[style];
    const [skin,shade,cheek]=skins[styles[style]];
    const cop=style===9, rich=style===10, sport=style===8;
    const step=frame&3, bob=step===0?-(fast?2:1):step===1&&fast?-1:0;
    const lean=fast?1:0;
    let ox=14,oy=6;
    function r(x,y,w,h,color){
      for(let j=0;j<h;j++)for(let i=0;i<w;i++)map[(y+j+oy)*W+x+i+ox]=color;
    }
    const dot=(x,y,col)=>r(x,y,1,1,col);
    // Coarse limbs are posed with two joints. Shoes plant on the floor on contact.
    function leg(f,near) {
      const [kneex,kneey,footx,footy]=(fast?[
        [3,-1,5,-2],[2,0,3,-1],[0,0,0,0],[-1,0,-2,0],
        [-2,-1,-5,-2],[-1,0,-4,-2],[1,0,-2,-1],[3,-1,1,-1]
      ]:[
        [1,0,2,-1],[1,0,2,0],[0,0,1,0],[0,0,0,0],
        [-1,0,-2,-1],[-1,0,-2,0],[0,0,-1,0],[1,0,0,-1]
      ])[f];
      const dx=near?-2:0, kx=dx+kneex, ky=18+kneey+bob, fx=dx+footx, fy=21+footy;
      const pants=near?(cop?'#343780':style===0||style===1?'#5d65ab':'#50406d'):'#302447';
      const calf=sport?(near?skin:shade):pants;
      r(dx,16+bob,3,3,pants);
      r(Math.min(dx,kx),ky,Math.abs(dx-kx)+3,2,pants);
      r(kx,ky,2,2,calf);
      r(Math.min(kx,fx),Math.max(ky,fy-2),Math.abs(kx-fx)+2,2,calf);
      r(fx,fy-1,3,1,sport?white:calf);
      r(fx,fy,4,1,near?(rich?gold:cop?'#686196':white):'#938bb9');
      if(near)dot(fx+2,fy-1,sport?cloth:ink);
    }
    leg((frame+4)&7,false);leg(frame,true);
    oy+=bob;
    function arm(f,near) {
      let swing=[-2,-1,0,1,2,1,0,-1][f];
      const sx=near?-3:3,sy=13;
      let ex=sx+swing,ey=sy+2,hx=ex+(fast?swing:Math.sign(swing)),hy=ey+(fast?(swing>0?-2:1):1);
      if(scared&&!cop){ex=sx+(near?-2:2);ey=13+(swing>>1);hx=ex+(near?-2:2);hy=ey-2;}
      if(!near&&cop){ex=5;ey=14;hx=6;hy=13;}
      const sleeve=near?cloth:cd;
      r(sx,sy,2,2,sleeve);
      r((sx+ex)>>1,(sy+ey)>>1,2,2,sleeve);
      r(ex,ey,2,2,sleeve);
      r((ex+hx)>>1,(ey+hy)>>1,2,2,sport?shade:sleeve);
      if(near){r(sx,sy,2,1,cl);dot(ex,ey,cl);}
      r(hx,hy,2,2,near?skin:shade);
      if(!near&&cop){
        r(5,12,5,2,ink);r(7,12,2,1,'#7c88ad');r(9,11,2,4,ink);
        r(10,11,1,3,gold);r(10,12,1,2,lemon);
      }
    }
    arm((frame+4)&7,false);
    r(-3,11,7,6,cd);r(-2,12,6,4,cloth);r(-1,12,5,1,cl);
    r(1,11,2,2,shade);
    if(style===0||style===3){
      r(-3,11,5,3,cd);r(-3,12,6,1,cl);r(3,13,1,2,white);
    }else if(style===2){
      r(1,12,3,1,'#d53749');r(2,13,1,3,'#b72841');
    }else if(style===1||style===7){
      r(-3,16,8,2,cd);r(-1,16,4,2,cloth);
      r(-3,11,7,2,style===7?gold:'#ff584f');r(-4,12,2,3,style===7?lemon:'#ff6b64');
    }else if(cop){
      r(-3,16,7,1,ink);dot(2,16,gold);r(0,13,2,2,gold);dot(0,13,lemon);
    }else if(rich){
      r(1,12,3,4,white);r(2,14,1,3,white);r(0,12,2,2,gold);r(3,12,2,2,gold);dot(2,13,'#ec4a30');
    }else if(sport){
      r(-1,13,5,3,white);r(1,13,1,3,cd);
    }else{r(0,13,3,2,cl);dot(1,14,cloth);}
    if(style===0||style===5){r(-5,12,3,5,'#493963');r(-5,13,2,2,'#766599');}
    arm(frame,true);
    ox+=lean;
    // Head, ear and bangs.
    r(-4,3,10,7,shade);r(-2,9,7,3,shade);r(-1,5,7,5,skin);
    r(-3,6,4,3,skin);r(-1,9,6,2,skin);r(-5,7,2,2,shade);dot(-5,7,skin);
    r(-5,3,10,3,hd);r(-4,2,9,3,hair);r(-3,1,7,2,hair);r(-5,4,3,4,hair);
    r(-4,3,10,2,hair);r(-3,2,4,1,hl);r(-5,6,2,2,hd);
    if(style===0){
      r(-5,2,10,3,cloth);r(-4,1,8,1,cloth);r(-5,4,13,1,cd);r(0,4,8,1,cloth);
      r(-4,2,5,1,cl);r(2,2,2,2,white);r(-5,5,3,1,hair);
    }else if(style===1){
      r(-7,2,4,4,hair);r(-8,3,2,5,hd);r(-8,4,2,3,hair);
      r(-7,3,2,1,hl);r(-5,2,2,3,'#f0365c');
      r(-2,5,3,2,hair);r(1,5,1,1,hair);r(4,4,2,2,hair);
    }else if(style===2){
      r(-3,1,6,2,hair);r(-4,4,6,2,hair);r(3,4,3,2,hair);
    }else if(style===3){
      r(-5,2,10,3,'#5161d2');r(-4,1,8,1,'#707df5');r(-2,-1,3,2,cl);
      r(-6,4,12,2,cloth);r(-4,4,6,1,cl);r(2,4,2,2,white);
    }else if(style===4){
      r(-5,2,3,3,hair);r(-3,0,4,4,hair);r(2,0,2,4,hair);r(4,2,2,4,hair);
      r(-6,4,3,3,hair);r(-4,3,1,4,cl);r(-3,1,1,2,cloth);
      r(-6,6,4,4,cd);r(-5,6,3,3,cloth);r(-5,6,2,1,cl);dot(-4,7,ink);
    }else if(style===5){
      r(-5,5,3,7,hair);r(-6,10,3,4,hd);r(-6,10,2,3,hair);r(-6,12,3,1,gold);
      r(-2,4,4,2,hair);r(-2,6,2,1,hair);r(0,3,4,1,hl);dot(-3,8,gold);
    }else if(style===6){
      r(-3,2,7,3,skin);r(-2,1,5,2,skin);r(-1,2,2,1,white);r(-3,5,8,2,skin);
      r(-4,6,2,2,hd);r(-1,6,2,1,white);r(4,6,2,1,white);
    }else if(style===7){
      r(-5,5,3,6,hd);r(-5,5,2,5,hair);r(-2,4,8,2,hair);r(-1,3,4,1,hl);r(-3,5,1,2,white);
    }else if(sport){
      r(-4,1,2,3,hair);r(0,0,3,2,hair);r(-5,4,11,2,white);r(2,4,2,2,cloth);
      r(-8,4,3,1,ice);r(-9,3+(frame%2),2,1,white);r(-7,6,3,1,white);
    }else if(cop){
      r(-6,1,12,3,cd);r(-5,0,10,2,cloth);r(-3,0,6,1,cl);
      r(-5,3,10,1,gold);r(-1,4,9,1,ink);r(3,4,4,1,cl);r(1,1,3,2,gold);dot(2,1,lemon);
    }else{
      r(-4,-2,9,6,'#c05b28');r(-3,-2,7,5,gold);r(-4,-2,9,1,lemon);
      r(-2,-1,1,3,lemon);r(-4,2,9,2,cd);r(-6,4,13,1,gold);r(-4,4,7,1,lemon);
    }
    if(style===2&&!scared){
      r(-3,7,9,1,ink);r(-1,7,3,3,ink);r(3,7,3,3,ink);dot(0,8,ice);dot(4,8,ice);
    }else if(scared){
      r(-1,7,3,2,white);r(3,7,2,2,white);dot(1,7,ink);dot(4,7,ink);
      r(2,9,2,2,'#782237');dot(2,10,cheek);r(-2,8,1,2,'#86e8ff');
    }else{
      if(rich){r(-1,6,3,4,gold);r(0,7,1,2,white);dot(1,6,lemon);}
      else r(0,7,1,2,ink);
      r(4,7,1,2,ink);r(-2,9,2,1,cheek);dot(2,10,shade);
      if(cop){r(-1,6,2,1,ink);r(4,6,1,1,ink);}
      if(style===6||rich){r(1,9,5,1,hair);r(0,10,2,1,hair);dot(5,10,hair);}
    }
    if(rich){
      const x=frame<4?-7:7,y=frame<4?1:-1;
      if(frame&1){r(x-1,y,3,1,gold);r(x,y-1,1,3,lemon);}
      dot(x,y,white);
    }
    const img=ctx.createImageData(W,H), buf=new Uint32Array(img.data.buffer), colors={};
    for(let n=0;n<W*H;n++){
      let col=map[n];
      if(!col&&(map[n-1]||map[n+1]||map[n-W]||map[n+W]))col=ink;
      if(col)buf[n]=colors[col]||(colors[col]=0xff000000|parseInt(col.slice(5),16)<<16|parseInt(col.slice(3,5),16)<<8|parseInt(col.slice(1,3),16));
    }
    ctx.putImageData(img,0,0);
    return c;
  }
  const sprites=[];
  function draw(ctx,kind,variant,phase,run,scared) {
    const style=kind==='cop'?9:kind==='gold'?10:kind==='runner'?8:variant&7;
    const frame=(Math.floor(phase*4/Math.PI)&7),id=style*32+(run?16:0)+(scared?8:0)+frame;
    const sprite=sprites[id]||(sprites[id]=paint(style,frame,run,scared));
    const smooth=ctx.imageSmoothingEnabled;
    if(smooth)ctx.imageSmoothingEnabled=false;
    ctx.drawImage(sprite,-28,-58,60,60);
    if(smooth)ctx.imageSmoothingEnabled=true;
  }
  return {draw};
})();
