// Hand-pixelled city plate. Furniture, light pools and paving are decorative.
const Street = (() => {
  const X=[52,230,458,636], Y=[48,184,348,484];
  const blocks=Y.flatMap(y=>X.map(x=>({x:x*3,y:y*3,w:336,h:204})));
  const lights=[];
  let plate;

  function paint(){
    plate=document.createElement('canvas');
    plate.width=840; plate.height=640;
    const c=plate.getContext('2d');
    c.translate(20,20);
    let seed=141;
    const r=n=>Math.floor((seed=(seed*16807)%2147483647)*n/2147483647);
    const ink='#100e2b', dark='#201b42', line='#494570', trim='#776eab';
    function b(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
    function box(x,y,w,h,f,s=1){
      b(x+s,y,w-2*s,h,f); b(x,y+s,w,h-2*s,f);
    }
    function pool(x,y,sz,f,strength=.26,ratio=1){
      c.save(); c.translate(x,y); c.scale(1,ratio);
      const g=c.createRadialGradient(0,0,0,0,0,sz);
      g.addColorStop(0,f); g.addColorStop(1,f+'00'); c.globalAlpha=strength;
      b(-sz,-sz,2*sz,2*sz,g); c.restore();
    }
    function light(x,y,f,sz=7){
      pool(x,y,sz,f,.4); b(x,y,2,1,'#fffbe5');
      lights.push([x*3,y*3,f,r(64)]);
    }
    function scatter(x,y,w,h,n,fs,k=3){
      for(let i=0;i<n;i++) b(x+r(w),y+r(h),1+r(k),1,fs[r(fs.length)]);
    }
    const glyphs={
      A:'699f99',B:'e9e99e',C:'798897',D:'e9999e',E:'f8e88f',F:'f8e888',
      G:'788b97',H:'999f99',I:'e4444e',J:'111196',K:'9aca99',L:'88888f',
      M:'9ff999',N:'99db99',O:'699996',P:'e99e88',R:'e99ea9',S:'78611e',
      T:'f66666',U:'999996',V:'999996',Y:'99f666',Z:'f1248f',2:'e1168f',4:'99f111'
    };
    function label(x,y,name,f){
      for(let i=0;i<name.length;i++){
        const g=glyphs[name[i]];
        for(let j=0;j<6;j++) for(let k=0;k<4;k++)
          if(parseInt(g[j],16)&8>>k) b(x+5*i+k,y+j,1,1,f);
      }
    }
    // Asphalt and worn paint
    b(0,0,800,600,'#29284a');
    for(let i=0;i<460;i++){
      let x=r(800),y=r(600),d=r(40)+3;
      b(x,y,d,1+r(9),'#302e542e');
      scatter(x,y,d,7,9,['#252344','#302d53']);
    }
    scatter(0,0,800,600,8800,['#2f2d51','#322e55','#242240','#242445'],2);
    for(let i=0;i<80;i++){
      let x=r(800),y=r(600);
      for(let j=0;j<6;j++){
        const s=1+r(4); b(x,y,s,1,'#201e3d');x+=s-1;y+=r(2)?1:-1;
      }
    }
    const roadX=[197,400,603],roadY=[150,300,450];
    for(const x of roadX) for(const y of Y){
      for(let t=-2;t<68;t+=16)b(x-1,y+t,2,8,'#595479');
      if(x===400){
        for(const d of [-21,21])b(x+d,y-8,1,85,'#43405e');
      }
    }
    for(const y of roadY) for(const x of X){
      if(y===300) {
        for(const t of [-2,1]) b(x-6,y+t,124,1,'#8c665f');
        for(const t of [-17,16]) for(let a=-4;a<118;a+=17)b(x+a,y+t,9,1,'#525071');
      }else for(let a=-5;a<118;a+=18)b(x+a,y-1,9,2,'#565276');
    }
    for(const x of roadX) for(const y of roadY){
      const w=x===400?45:20, h=y===300?35:21;
      for(const side of [-1,1]){
        for(let j=-h+6;j<h-3;j+=7){
          b(x+side*w-(side<0?9:1),y+j,10,4,'#655f81');
        }
        if((x===400)===(y===300)) for(let j=-w+6;j<w-3;j+=7){
          b(x+j,y+side*h-(side<0?9:1),4,10,'#615c82');
        }
      }
    }
    // One-way markings along the outer loop
    for(const k of [-1,1]){
      for(const axis of [0,1]){
        c.save();c.translate(400,300);c.scale(k,k);
        if(axis)c.rotate(Math.PI/2);
        const v=axis?-379:-282;
        for(let u=axis?-255:-350;u<=(axis?260:360);u+=84){
          b(u,v,12,2,'#484569');b(u+8,v-2,3,6,'#484569');
          b(u+6,v-3,3,8,'#484569');b(u+6,v-1,1,4,'#29284a');
          for(let i=0;i<3;i++)b(u+i*18,v-9,9,1,'#3b375b');
        }
        c.restore();
      }
    }
    scatter(0,0,800,600,7400,['#26254560'],2);
    for(const x of [183,420,591]) for(const y of [100,208,391,513]){
      box(x,y+1,10,9,'#444268',2); box(x,y,10,9,'#1a1a35',2);
      box(x+1,y+1,8,7,'#363252',2);
      for(let i=2;i<=6;i+=2)b(x+3,y+i,4,1,'#232042');
    }
    // Sidewalks
    function walk(x,y){
      box(x-13,y-12,138,95,'#161435',5);
      box(x-12,y-12,136,94,'#343052',4);
      box(x-12,y-12,136,92,'#726a91',4);
      box(x-11,y-11,134,90,'#3a375d',4);
      for(let j=-11;j<79;j+=6) for(let i=-10;i<121;i+=6){
        b(x+i,y+j,5,5,['#444169','#413c64','#443e67','#47416a'][r(4)]);
      }
      for(let i=-6;i<120;i+=7){
        b(x+i,y+79,1,3,'#272441');b(x+i,y-12,1,1,'#292743');
      }
      for(let i=-8;i<78;i+=7){
        b(x-12,y+i,1,1,'#222042');b(x+123,y+i,1,1,'#232143');
      }
      for(let t of [5,101]){
        b(x+t,y+82,7,4,'#1b1835');
        for(let i=1;i<7;i+=2)b(x+t+i,y+82,1,3,'#433f62');
      }
      box(x-2,y+3,117,70,'#0b092870',3);box(x-1,y+1,115,70,'#120e3270',2);
    }
    function lamp(x,y){
      box(x-2,y-1,6,3,ink);
      b(x-1,y-14,4,15,ink);b(x,y-12,1,12,trim);
      b(x-2,y-15,6,6,ink);b(x-1,y-16,4,1,ink);
      b(x-1,y-14,4,4,'#fcba8e');b(x,y-14,2,3,'#fff4ad');
      pool(x,y,16,'#ffbc86',.25,.66);light(x,y-13,'#ff976f',12);
    }

    function tree(x,y,spring=false){
      const p=spring?['#371839','#582750','#914568','#c26488','#e787ad']:
        ['#151833','#14294b','#214461','#32667a','#5b9190'];
      box(x-10,y-2,19,5,'#17143390',2);b(x-2,y-12,4,13,ink);b(x-1,y-11,1,10,'#594063');
      for(let i=0;i<3;i++){
        let d=i===0?-5:i===1?5:0,t=i===2?-10:-3;
        let u=x+d,v=y+t;
        box(u-7,v-13,14,13,p[0],3);box(u-6,v-13,12,11,p[1],2);box(u-5,v-13,10,8,p[2],2);
        box(u-4,v-13,7,5,p[3],1);
        scatter(u-6,v-10,10,8,15,[p[1],p[2],p[2],p[3]],2);
        scatter(u-4,v-13,7,5,9,[p[4],p[3],p[2]],2);
      }
    }
    function garden(x,y,rose){
      box(x,y,112,68,ink,3); box(x+1,y+1,110,65,trim,2);
      b(x+2,y+2,108,63,'#22203d'); b(x+3,y+3,106,61,'#183455');
      scatter(x+3,y+3,104,60,380,['#214660','#153052','#285066']);
      for(let i=0;i<37;i++){
        const a=x+4+r(101),d=y+6+r(57);
        b(a,d,3,1,'#234562');b(a+1,d-2,1,2,'#37687d');b(a+1,d-2,1,1,rose?'#d988aa':'#e1c276');
      }
      for(let t=0;t<2;t++)for(let u=0;u<8;u++){
        const a=x+44+t*12,d=y+2+8*u;
        b(a,d,11,7,['#615b7d','#4c496f','#5d557e'][r(3)]);
      }
      for(let a of [10,75]){
        box(x+a-1,y+36,29,10,'#181934');b(x+a,y+36,26,3,'#804263');b(x+a,y+36,26,1,'#cb7780');
        b(x+a,y+41,26,3,'#874468');b(x+a,y+41,26,1,'#c4737b');
        tree(x+a+15,y+31,rose); tree(x+a+27,y+34,!rose); tree(x+a+2,y+35,!rose);
      }
      for(let t of [6,22,78,94]){
        b(x+t,y+53,13,8,'#132642');b(x+t,y+53,13,4,'#35586b');
        scatter(x+t,y+52,11,6,18,['#477784','#35606f','#214764'],2);
      }
      lamp(x+38,y+58);lamp(x+72,y+58);
    }

    // Shop modules
    function condenser(x,y){
      b(x-2,y+3,22,11,'#191631');b(x,y,19,13,ink);b(x+1,y,17,11,'#49476c');
      b(x+1,y,17,1,'#8d80b0');b(x+1,y+8,17,1,'#343353');
      for(let k of [2,10]){
        box(x+k,y+1,7,6,'#191837');b(x+k+3,y+2,1,4,'#49476b');b(x+k+1,y+3,5,1,'#433e65');
      }
      b(x+2,y+10,7,1,'#272648');
    }
    function roof(x,y,t){
      b(x,y,112,36,ink);b(x+1,y+1,110,32,line);b(x+2,y+2,108,30,'#1d1c41');
      if(t===0){
        for(let j=0;j<7;j++){
          let u=x+2,a=y+2+j*4;
          b(u,a,108,3,'#383468'); b(u,a,108,1,'#524a83');
          for(let i=1;i<108;i+=5)b(u+i,a,1,3,'#26234e');
        }
        b(x+3,y+4,106,4,'#131532'); b(x+3,y+3,106,2,'#565589'); b(x+4,y+3,104,1,'#8172b1');
        return;
      }
      b(x+3,y+5,106,26,'#34315c');
      for(let i=9;i<110;i+=14)b(x+i,y+5,1,26,'#2f2c54');
      scatter(x+4,y+5,101,23,60,['#30294f','#3c3461']);
      b(x+19,y+10,80,2,dark); b(x+19,y+10,80,1,'#554a7f');
      condenser(x+7,y+7);
      if(t===1)condenser(x+28,y+7);
      else {
        b(x+38,y+5,1,22,ink);
        for(let i=0;i<3;i++)b(x+33,y+6+i*3,11,1,trim);
      }
      b(x+80,y+7,21,17,ink);b(x+81,y+8,19,12,'#454370');b(x+82,y+8,18,1,trim);
      for(let j=0;j<4;j++)b(x+84,y+10+2*j,13,1,'#272445');
      b(x+2,y+30,108,1,trim); b(x+2,y+31,108,2,'#474174');
    }
    function vending(x,y,f){
      b(x,y,12,20,ink);b(x+1,y+1,10,18,'#852c61'); b(x+1,y+1,10,1,'#d34974');
      b(x+2,y+3,8,9,dark);
      for(let d of [3,6,9]){
        b(x+2,y+d,8,2,f);for(let i=3;i<10;i+=2)b(x+i,y+d,1,2,r(2)?'#da676e':'#569caf');
      }
      b(x+3,y+15,6,2,dark);b(x+7,y+13,3,1,f);
      pool(x+6,y+6,10,f,.22);pool(x+6,y+21,10,'#e34879',.3,.65);
    }
    function sign(x,y,name,f,a,t){
      const w=5*name.length+24;
      b(x-1,y+1,w+2,15,ink); box(x,y,w,14,f,2); box(x+1,y+1,w-2,12,'#291c40');
      label(x+19,y+4,name,a);pool(x+w*.52,y+7,w*.7,f,.2,.5);
      if(t===0){
        b(x+7,y+4,8,1,a);b(x+4,y+6,11,1,a);b(x+7,y+8,8,1,a);
        b(x+4,y+4,1,5,a);b(x+8,y+3,1,7,a);b(x+11,y+3,1,7,a);
        b(x+14,y+5,2,3,a); b(x+13,y+5,1,1,'#352044');
      }else if(t===1){
        box(x+4,y+4,12,6,f);b(x+4,y+7,3,4,f);b(x+13,y+7,3,4,f);
        b(x+5,y+6,3,1,ink);b(x+6,y+5,1,3,ink);b(x+11,y+6,1,1,a);b(x+13,y+5,1,1,a);
      }else{
        b(x+4,y+5,11,4,a);b(x+6,y+9,8,2,a);b(x+5,y+6,2,2,ink);
        b(x+10,y+3,1,1,a); b(x+13,y+2,1,2,a);
      }
      light(x+3,y,f,8);
    }
    function shop(x,y,name,t,f,a,flip){
      const win=t===1?'#718bd2':'#ef946c', pale=t===1?'#89d4f1':'#ffd596';
      b(x,y,112,68,ink);b(x+2,y+31,108,35,'#2a2347');
      b(x+3,y+64,106,2,'#43365c');
      for(let j=0;j<8;j++){
        const u=x+j*13+5;
        b(u,y+38,12,25,ink);b(u+1,y+39,10,22,'#623459');
        b(u+1,y+44,10,15,win);b(u+1,y+49,10,10,pale);
        b(u+1,y+47,10,1,'#5a3554');
        if(t===2){
          for(let d of [51,56]){
            b(u+1,y+d,10,1,'#995158');
            for(let k=2;k<11;k+=2)b(u+k,y+d-2,1,2,['#d17164','#946276','#9ab099'][r(3)]);
          }
        }else{
          b(u+5,y+45,1,14,'#7c4570');
          for(let k=1;k<10;k+=2)b(u+k,y+58-r(3),2,3,'#ad5864');
          b(u+1,y+59,10,2,'#7b4057');
        }
        if(j===3||j===4){
          b(u+1,y+45,10,19,'#402a53'); b(u+2,y+47,8,12,win);b(u+2,y+50,8,8,pale);
          b(u+(j===3?9:1),y+54,2,5,ink);b(u+1,y+61,10,2,'#683c61');
        }
      }
      pool(x+54,y+58,70,win,.17,.43);
      for(let i of [14,55,93]){
        pool(x+i,y+70,32,win,.22,.83);
        scatter(x+i-9,y+76,13,15,11,[win+'47',f+'42'],7);
      }
      b(x+41,y+65,30,3,line);b(x+42,y+65,28,1,trim);b(x+43,y+67,26,1,'#635d8a');
      roof(x,y,t);
      if(t!==0&&(y===48||y===484)){
        const a=x+(flip?89:16);
        b(a-9,y+6,3,14,ink);b(a+6,y+6,3,14,ink);
        b(a-10,y+15,20,2,ink);box(a-11,y-6,22,19,ink,3);
        b(a-10,y-3,20,14,'#453758');b(a-8,y-3,8,14,'#62507c');
        b(a-7,y-3,2,14,'#786891');b(a-8,y-5,16,2,'#5f5584');
        for(let j of [-3,2,8])b(a-10,y+j,20,1,'#231d3e');
        light(a-1,y-6,'#ef5093');
      }
      b(x,y+33,112,11,ink); b(x+1,y+33,110,8,f);b(x+2,y+33,108,1,a);
      if(t===0){
        b(x+1,y+34,110,6,'#623046');
        for(let i=2;i<107;i+=10){
          b(x+i,y+37,9,10,'#982749');b(x+i,y+37,9,2,'#d74757');b(x+i+4,y+42,1,3,'#f2ab74');
        }
        for(let i of [4,24,82,102]){
          b(x+i+2,y+38,2,12,ink); box(x+i,y+40,6,8,'#f44b50',1);b(x+i+2,y+41,2,6,'#ffc077');
          pool(x+i+3,y+44,12,'#ff6042',.44);
        }
      }else if(t===1){
        b(x+1,y+35,110,6,'#342553');b(x+1,y+39,110,1,a);
        for(let i of [4,30,80,106]){
          b(x+i-1,y+42,4,23,ink);b(x+i,y+42,2,20,f);pool(x+i,y+51,8,f,.3,2);
        }
      }else{
        b(x+1,y+36,110,2,a);
        for(let i=2;i<110;i+=8)b(x+i,y+39,4,4,'#16233f');
      }
      pool(x+50,y+38,58,f,.18,.28);
      sign(x+(flip?12:64)-name.length*2,y+24,name,f,a,t);
      if(t!==0)vending(x+(flip?97:4),y+49,a);
      tree(x+(flip?3:108),y+69);
    }
    const rose='#ee4f95', apricot='#ffbb80', aqua='#3cd3de', gold='#ffe685';
    const shops=[
      ['BAR',1,rose,aqua],['CAFE',2,'#c74b78',apricot],null,['SUSHI',0,'#db415f',gold],
      null,['SUSHI',0,rose,'#ffc88d'],['GAME',1,aqua,'#ff8de7'],['BAKE',2,'#ce7449',gold],
      ['CLUB',1,'#bc60e9',aqua],['24H',2,'#298e89','#a9ffe3'],null,['FISH',0,rose,apricot],
      ['MART',2,'#4090ce',gold],['PLAY',1,rose,'#80ecff'],['CAFE',2,'#d54a6e',gold],null
    ];
    blocks.forEach(({x,y},i)=>{
      x/=3;y/=3;walk(x,y);const s=shops[i];
      if(s)shop(x,y,...s,(i%4)<2);else garden(x,y,i===10||i===4);
      lamp(x+(i%2?113:-4),y+74);
    });
    // Lit railings at the map limit
    for(const k of [-1,1]){
      for(let i=-10;i<810;i+=12){
        const d=k===1?600:3;
        b(i,d,12,5,'#413963');b(i,d,11,1,'#7973ab');b(i,d+4,12,2,ink);
        b(i,d-5,2,6,ink);b(i,d-4,12,1,'#736097');b(i,d-2,12,1,dark);
        b(i,d-k*4,5,1,'#a65274');
        if(i%60===2)light(i,d-5,'#ef5093');
      }
      for(let i=0;i<600;i+=12){
        const d=k===1?796:-2;
        b(d,i,6,12,ink);b(d+1,i,4,11,'#464268');b(d+2,i,2,11,trim);
        b(d+2-k*2,i,1,5,'#c05b82');
        if(i%60===0)light(d+2,i,'#ef5093');
      }
    }
  }
  function draw(ctx,view,time=0){
    if(!plate)paint();
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    const {x,y,w,h}=view;
    ctx.fillStyle='#100f28';
    ctx.fillRect(x-4,y-4,w+8,h+8);
    ctx.drawImage(plate,-60,-60,2520,1920);
    for(const [u,v,f,p] of lights){
      if(u<x-10||v<y-10||u>x+w+10||v>y+h+10)continue;
      const a=Math.sin(time*3+p);
      if(a<.1)continue;
      ctx.globalAlpha=.7*a;ctx.fillStyle=f;
      ctx.fillRect(u-3,v,12,3);ctx.fillRect(u,v-3,3,9);
      if(a>.67){ctx.fillStyle='#fffbee';ctx.fillRect(u,v,6,3)}
    }
    ctx.restore();
  }
  return {blocks,draw};
})();
