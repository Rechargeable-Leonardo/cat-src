// Deliberately low-resolution sprites. All geometry snaps to the same square grid.
const Art=(()=>{
  const ink='#0c081d', coal='#141124', black='#090817', face='#19162e',
        plum='#352756',shade='#241e40', lilac='#6551a4',rim='#a794f3', light='#fff9de',
        red='#f63054',ruby='#a8134a', wine='#550f3f', pink='#ff7387', gold='#ffb12c',sun='#ffe855',cyan='#53edee';
  function surface(w=128,h=96){
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;
    return cv;
  }
  function pen(cv){
    const c=cv.getContext('2d'), r=Math.round;
    const b=(color,x,y,w=1,h=1)=>{c.fillStyle=color;c.fillRect(r(x),r(y),r(w),r(h))};
    function oval(col,x,y,a,d=a){
      x=r(x);y=r(y);
      for(let i=-Math.floor(d);i<=d;i++){
        let l=r(a*Math.sqrt(Math.max(0,1-i*i/((d+.33)**2))));
        b(col,x-l,y+i,l*2+1,1);
      }
    }
    function line(col,size,...pts){
      for(let i=0;i+3<pts.length;i+=2){
        const x=pts[i],y=pts[i+1],dx=pts[i+2]-x,dy=pts[i+3]-y,n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy),1));
        for(let j=0;j<=n;j++) {
          let cx=x+j/n*dx,cy=y+j/n*dy;
          if(size<=2)b(col,cx,cy,size,size);
          else oval(col,cx,cy,Math.floor(size/2));
        }
      }
    }
    function p(col,...a){
      let ymin=1e4,ymax=-1e4;
      for(let i=1;i<a.length;i+=2){ymin=Math.min(ymin,a[i]);ymax=Math.max(ymax,a[i])}
      for(let y=Math.floor(ymin);y<=ymax;y++){
        const xs=[];
        for(let i=0;i<a.length;i+=2){
          const j=(i+2)%a.length,ya=a[i+1],yb=a[j+1];
          if((ya<=y && yb>y)||(ya>y && yb<=y))xs.push(r(a[i]+(y-ya)/(yb-ya)*(a[j]-a[i])));
        }
        xs.sort((a,b)=>a-b);
        for(let i=0;i<xs.length-1;i+=2)b(col,xs[i],y,xs[i+1]-xs[i]+1);
      }
    }
    function star(x,y,col=light,size=2){
      b(col,x,y-size,1,2*size+1);b(col,x-size,y,2*size+1);
      if(size>2)b(col,x-1,y-1,3,3);
    }
    return {b,oval,line,p,star,c};
  }
  function heart(g,x,y,a=red,d=ruby){
    const {p,b}=g;
    p(ink,x-8,y-4,x-5,y-7,x-2,y-7,x,y-5,x+2,y-7,x+5,y-7,x+8,y-4,x+8,y,x,y+9,x-8,y);
    p(d,x-6,y-4,x-4,y-5,x-2,y-5,x,y-3,x+2,y-5,x+5,y-5,x+6,y-4,x+6,y,x,y+7,x-6,y);
    p(a,x-6,y-4,x-4,y-5,x-1,y-4,x,y-2,x+2,y-5,x+4,y-5,x+5,y-2,x+4,y+1,x-1,y+5,x-6,y);
    b('#ffdaf0',x-4,y-4,2,2);
  }
  function tip(g,kind,x,y) {
    const {c,b,p,line,star}=g;
    c.save();c.translate(x,y);
    if(kind===0){
      p(ink,-8,-12,3,-9,14,-1,6,1,5,8,0,5,-9,11,-8,0);
      p(wine,-6,-10,2,-7,10,-2,4,-1,3,5,-1,3,-7,7,-6,-1);
      p(ruby,-6,-10,2,-7,10,-2,3,-2,-2,2,-7,7,-5,-2);
      p(red,-6,-10,1,-7,9,-2,1,-3,-7,5,-5,-3);
      line(pink,1,-5,-8,-1,-7,4,-5);b(light,-5,-9,2,1);
    }else if(kind===1){
      heart(g,-1,0,'#ff60b1','#dc2874');
      star(-8,-6,'#fffaba');star(6,-2);
    }else{
      p(ink,-4,-11,9,-11,3,-4,10,-4,-6,13,-3,3,-10,3);
      p('#ff862d',-3,-9,6,-9,-1,-2,6,-2,-3,8,0,1,-7,1);
      p(sun,-3,-9,5,-9,-2,-1,4,-1,-2,5,0,0,-7,0);
      b(light,-3,-9,5,2);star(8,-6);
    }
    c.restore();
  }
  function tail(g,kind,t,run){
    const {line}=g;
    const pts=[],dx=Math.round(Math.sin(t*2)*3),dy=Math.round(Math.sin(t*2.9)*3)+(run?6:0);
    for(let j=0;j<=22;j++){
      let u=j/22,v=1-u;
      pts.push(48*v**3+3*12*v*v*u+3*(34+dx)*v*u*u+(13+dx)*u**3,
         75*v**3+3*81*v*v*u+3*(56+dy)*v*u*u+(41+dy)*u**3);
    }
    line(ink,13,...pts);
    const offset=(x,y)=>pts.map((v,i)=>v+(i%2?y:x));
    line(lilac,9,...pts);
    line(shade,9,...offset(0,1.5));
    line(coal,7,...offset(0,2));
    line(ink,3,...offset(0,3));
    line([ruby,'#fd71b6','#fa962d'][kind],2,15+dx,53+dy,21+dx,50+dy);
    line([red,'#ffb6d6',sun][kind],2,14+dx,50+dy,20+dx,47+dy);
    tip(g,kind,12+dx,38+dy);
  }
  function paw(g,x,y,kind,back=false){
    const {c,b,p,line,oval}=g;
    c.save();c.translate(x,y);
    p(ink,-9,-16,7,-17,7,-8,11,-6,12,-2,10,1,-8,1,-10,-2);
    p(back?coal:face,-7,-15,5,-14,5,-7,9,-5,10,-2,7,-1,-7,-1,-8,-3);
    if(kind===0){
      p(plum,-7,-9,-5,-5,4,-8,9,-5,3,-6,-6,-2);
      line(lilac,1,-6,-6,1,-8,5,-8);
      for(let i=0;i<3;i++){
        let a=-1+i*4;
        p(ink,a,-3,a+2,-5,a+5,1,a,1);
        p(back?'#4585bd':cyan,a,-3,a+2,-4,a+3,0,a,-1);
        if(!back)b(light,a+1,-4,2,1);
      }
      if(!back){
        p('#3697c7',-7,-7,-13,-14,-8,-12,-10,-16,-3,-12,-2,-9);
        p('#b2feff',-7,-8,-12,-13,-5,-10,-9,-15,-3,-12,-3,-10);
      }
    }else if(kind===1){
      p(wine,-8,-9,5,-9,8,-5,10,-4,10,-1,-8,-1);
      p('#f55098',-8,-8,6,-9,5,-5,9,-4,8,-2,-7,-2);
      line('#ff9ec1',2,-7,-9,-2,-8,6,-10);b(light,2,-5,3,1);
      for(let i=0;i<2;i++)b(wine,i*4,-3,1,3);
      b('#ffc5da',-7,-3,5,2);
    }else{
      p('#514a80',-8,-12,6,-12,6,-7,10,-5,10,-1,-8,-1);
      p('#9d9fe0',-8,-11,6,-11,6,-7,10,-5,9,-4,-5,-4);
      b('#e0eeff',-8,-11,15,2);b(gold,-6,-8,3,3);
      b(light,-6,-8,2,1);b(ink,-7,-4,17,1);
    }
    c.restore();
  }
  function head(g,kind,blink,bite,happy,look){
    const {p,line,b,c,oval}=g;
    // Tufted ears, contrasting inner rims, cheek tufts
    p(ink,39,31,38,10,40,4,44,2,51,5,65,14,73,13,71,10,80,12,87,10,86,13,91,13,
      104,4,110,3,113,8,112,31,116,39,116,45,120,49,116,50,119,55,111,55,107,59,98,63,85,66,
      65,66,52,63,43,58,34,58,38,53,31,51,36,46,36,39);
    p(lilac,41,32,40,9,42,5,45,5,51,8,64,17,76,15,74,13,80,15,84,13,83,15,92,16,104,7,109,6,111,9,110,32,114,39,114,47,117,48,110,51,42,53,36,50,38,46,38,38);
    p(rim,40,10,42,5,45,5,51,8,59,14,49,10,43,9,41,22);
    p(rim,92,16,104,7,109,6,110,10,106,9,99,15);
    p(face,42,32,41,11,44,8,49,9,62,19,80,16,94,18,106,10,109,10,109,33,114,40,114,47,
      116,48,112,49,115,53,109,53,106,57,95,62,80,64,65,63,53,61,45,56,38,56,41,52,35,51,39,46,39,39);
    p(shade,41,27,41,11,44,8,49,9,62,19,74,17,81,16,88,18,99,19,108,12,108,26,93,22,87,24,77,21,67,26,68,23,55,32,45,40,46,35,39,41,40,35);
    p(plum,63,20,71,17,82,16,92,18,80,18,84,20,74,19,69,21,70,19);
    b(lilac,64,17,5);b(rim,70,16,6);b(lilac,82,16,4);
    p(ink,44,32,43,12,45,10,51,13,60,21,50,27);
    p(wine,45,28,45,13,51,16,57,22,49,25);
    p(red,46,25,45,13,51,16,55,21,51,20,49,23);
    p(pink,46,20,45,13,51,17,48,16);
    p(ink,95,20,106,11,108,11,108,31,104,26);
    p(wine,98,20,106,13,106,26);
    p(red,100,19,106,13,105,23);
    b(pink,105,15,1,4);
    p(plum,42,27,43,35,49,29,49,32,59,26,52,28,54,24,47,29);
    p(coal,40,48,44,38,49,41,57,33,59,39,74,29,89,33,104,27,111,35,113,42,113,47,
      116,48,111,49,114,52,107,53,105,57,94,61,82,64,66,63,55,61,46,56,39,56,43,53,37,51,44,51);
    p(shade,42,48,49,50,47,47,55,50,54,52,60,56,49,54,51,57,44,54);
    line(plum,2,48,56,58,60,65,61);
    p(plum,40,38,45,31,43,37,50,33,45,40);
    p(face,69,25,76,23,75,27,82,23,85,28,90,24,96,25,88,36,82,30,78,33);
    // Eyes
    for(const side of [-1,1]){
      c.save();c.translate(side===-1?65:101,39);c.scale(-side,1);
      if(blink||happy){
        line(black,5,-7,1,-3,happy?-3:2,3,happy?-3:2,7,0);
        line(sun,2,-6,0,-3,happy?-3:1,2,happy?-3:1,6,0);
      }else{
        const rx=side===-1?10:8;
        oval(black,0,0,rx+2,10);
        oval('#ff9736',0,0,rx,8);
        oval('#ffdf44',0,-1,rx,7);
        oval('#fff57e',0,-2,rx-1,5);
        const xx=(side===-1?2:0)+Math.round(look*-side);
        oval(ink,xx,-1,3,7);
        b('#fff',xx+side*3-1,-6,3,3);b(light,xx+side*3-1,-3,2,1);
        b('#fffad8',xx-side*4,3,2,2);
        p(coal,-rx-2,-12,rx+2,-11,rx+3,-3,0,-7,-rx-1,-9);
        line(black,2,-rx,-9,-3,-9,rx-2,-6,rx+1,-4);
      }
      c.restore();
    }
    for(let i=0;i<3;i++){
      line('#e35c81',1,53+i*3,48,52+i*3,50);
      line('#e35c81',1,105+i*3,47,104+i*3,49);
    }
    line(ink,2,47,45,36,43,29,43);line(ink,2,46,49,32,50,26,52);line(ink,2,48,52,37,57,33,61);
    line(ink,2,111,45,124,42);line(ink,2,111,49,125,51);line(ink,2,111,52,120,57);
    const end=bite?67:61;
    p(black,68,47,78,49,84,46,91,48,99,45,97,51,93,end-3,87,end+1,81,end+1,74,end-3);
    p('#6e193b',71,49,79,51,84,49,90,50,96,48,93,54,89,end-2,82,end,77,end-3);
    if(bite)oval(black,84,55,10,9);
    oval('#f44a71',84,end-4,6,3);
    b('#ff98a1',81,end-6,5,1);
    const fang=kind===2?gold:kind===1?'#ffe5ed':light;
    p(fang,71,49,78,50,75,kind===1?61:56,73,54);
    p(fang,90,49,96,48,93,55,92,kind===1?60:55);
    b(kind===2?'#fff698':'#fffcf9',72,50,4);b(light,92,49,3);
    if(kind===2){b(gold,79,51,4,3);b(gold,85,51,4,3);b(sun,80,51,3);b(sun,86,51,3);g.star(96,52)}
    if(kind===1){b(red,74,57,2,3);b(red,92,56,2,3);b(red,74,61,1)}
    b('#ff90a4',81,44,6,2);b('#e84e72',82,46,4);b('#ffe1cb',82,44,2);
  }
  // Crouch with a bristling, high arched back and a low, round head.
  function crouch(g,parts,t,blink,look,run) {
    const {c,b,oval,p,line,star}=g;
    const leg=run?Math.round(Math.sin(t*19)*7):0;
    const lift=run?-Math.round(Math.abs(leg)*.5):Math.round(1.4*Math.sin(t*2.8));
    const kind=parts[0];
    c.save();c.translate(1,-11);
    tail(g,parts[2],t,run);
    c.restore();
    paw(g,54+leg,80-Math.max(leg,0),parts[1],true);
    paw(g,106-leg,91-Math.max(-leg,0),parts[1]);
    c.save();c.translate(0,lift);
    oval(black,60,46,41,40);
    p(ink,19,61,17,40,14,44,18,30,15,32,25,21,22,20,35,15,32,13,45,10,40,9,54,6,54,3,60,5,66,4,73,7,72,4,84,11,92,18,98,29,104,48,95,62);
    oval(lilac,59,45,39,37);
    p(lilac,18,40,21,32,19,32,27,23,26,21,40,16,38,14,52,11,49,10,58,7,56,6,63,7,66,6,78,10,76,8,87,15,97,29);
    oval(shade,60,47,39,36);
    oval(face,61,50,38,34);
    oval(coal,64,53,36,30);
    p(shade,23,57,20,43,24,36,20,37,27,29,23,30,33,22,32,19,49,14,61,13,73,14,81,18,76,18,81,20,66,18,71,21,56,20,59,22,47,23,51,24,36,30,39,31,32,34,34,34,26,41);
    p(plum,20,39,22,31,25,27,23,30,31,22,31,20,45,15,40,15,57,10,68,11,79,14,69,13,61,14,64,15,52,14,54,16,41,18,43,19,32,25,35,25,28,29,31,29,24,35,23,33);
    p(rim,21,29,31,20,29,20,40,16,38,14,52,11,49,10,58,7,67,8,57,9,46,14,36,18,33,21,26,26);
    line(lilac,1,23,30,30,26,28,26,39,21);
    b(rim,63,7,3);b(plum,62,22,6);b(plum,43,26,3);b(lilac,37,19,4);
    p(plum,20,48,26,40,24,44,31,40,25,50,25,47,23,56);
    p(shade,24,60,30,51,28,58,34,54,37,63,29,69,33,61,25,66);
    // Scarf visible on the raised shoulder and chest
    p(ink,48,35,52,29,71,21,89,22,99,35,83,79,66,77,40,58);
    p(wine,47,40,52,30,69,23,85,23,96,30,81,78,62,73,42,56);
    p(red,46,42,53,30,66,24,82,24,62,30,49,47,48,58,67,72,46,61,43,55);
    line(pink,1,48,39,54,31,65,26,73,24);
    let u=Math.round(Math.sin(t*4)*2);
    p(ink,49,45,39,41,27,43+u,13,40+u,18,48+u,12,55+u,29,55+u,41,51,34,63,43,59,49,64,54,50);
    p(ruby,47,45,39,43,27,45+u,17,43+u,21,48+u,16,53+u,29,53+u,43,48,38,60,44,57,48,61,52,50);
    p(red,48,46,38,43,27,45+u,17,43+u,22,50+u,29,51+u,41,47,47,48,39,58,45,55,48,59);
    line(pink,1,20,45+u,25,47+u,38,44,43,46);
    oval(ink,47,47,5,4);oval(red,47,47,4,3);b(pink,45,45,3,1);
    c.restore();
    paw(g,32-leg,83-Math.max(0,-leg),parts[1],true);
    paw(g,56+leg,93-Math.max(0,leg),parts[1]);
    c.save();c.translate(0,lift+Math.round(Math.sin(t*2.8-1)));
    oval(ink,63,75,7);oval('#cf5b2d',63,75,5);oval(gold,62,74,5,4);oval(sun,62,73,4,3);
    b(light,60,72,3,2);b('#692544',63,76,3,2);b('#692544',64,77,1,3);
    // Compact swept-back ears merge into the round silhouette
    p(black,55,54,42,36,40,24,43,22,52,23,70,33,98,39,113,26,117,26,119,31,116,48,111,60);
    p(lilac,55,52,44,35,42,25,44,24,51,25,68,34,99,41,114,28,116,28,117,32,114,47,109,58);
    p(face,55,52,45,35,44,27,51,28,68,36,99,43,115,30,114,43,109,58);
    p(wine,53,46,46,30,51,31,64,38);
    p(red,51,40,46,30,51,31,60,36,54,35);
    p(pink,48,34,46,30,54,33);
    p(ruby,103,45,114,33,111,48);
    p(red,105,42,114,33,111,40);
    oval(black,83,56,35,28);oval(plum,82,55,33,26);
    oval(face,83,57,33,26);oval(coal,85,60,30,22);
    p(shade,50,59,51,48,62,36,77,31,91,33,103,39,109,47,101,42,103,45,92,39,94,43,83,38,87,42,74,39,77,42,65,41,69,43,56,52,57,49);
    p(plum,53,49,60,38,72,32,70,30,83,31,81,29,93,33,100,38,89,34,91,36,79,34,82,36,74,35,64,39,66,40);
    line(lilac,1,60,38,67,33,76,30,89,31);
    b(rim,69,32,4,1);b(rim,75,30,4);
    p(black,49,53,46,62,43,64,48,66,45,70,57,70,65,76,109,72,118,69,116,66,119,64,115,58);
    p(coal,51,50,48,63,46,64,51,65,49,68,58,68,68,75,99,78,115,67,113,65,116,64,111,55);
    p(shade,52,54,51,61,56,59,53,63,63,66,57,66,61,69,50,66,52,64,48,63);
    p(shade,62,71,75,77,84,78,80,80,94,80,87,82,76,81,69,78);
    for(const side of [-1,1]){
      c.save();c.translate(side===-1?72:103,58);c.scale(-side,1);
      if(blink){
        line(gold,2,-6,-1,-1,1,6,1);
      }else{
        const x=(side===-1?2:0)+Math.round(look*-side);
        const r=side===-1?9:8;
        oval(black,0,0,r+2,9);oval('#fa9929',0,0,r,7);oval(sun,0,-1,r,6);oval('#fff69a',0,-3,r-1,4);
        oval(black,x,0,4,6);b('#fff',x+side*3-1,-3,3,3);b('#fffacb',x-side*5,3,2,2);
        p(coal,-13,-11,13,-12,13,1,5,-2,-4,-6,-12,-6);
        line(black,2,-10,-6,-5,-6,7,-2,10,0);
      }
      c.restore();
    }
    line(ink,2,59,61,44,58,38,58);line(ink,2,58,65,39,66);line(ink,2,61,68,45,75);
    line(ink,2,112,61,124,58);line(ink,2,112,65,125,66);line(ink,2,110,68,121,73);
    for(let i=0;i<3;i++){line('#d55883',1,61+i*3,66,60+i*3,68);line('#d55883',1,105+i*3,66,104+i*3,68)}
    p(black,76,67,84,68,88,66,92,68,101,66,96,73,92,77,85,77,80,74);
    p('#921939',79,69,85,70,88,68,92,70,98,68,93,75,85,76);
    oval('#f25277',88,74,4,1);b('#ffb1b0',87,73,3);
    const fang=kind===2?sun:light;
    p(fang,78,68,84,69,82,kind===1?80:75);
    p(fang,92,69,98,68,94,kind===1?79:75);
    if(kind===1){b(red,81,76,2,3);b(red,94,75,2,3)}
    if(kind===2){b(gold,85,69,3,3);b(gold,89,69,3,3);star(96,72)}
    b('#ff889e',85,64,6,2);b('#ffcade',86,64,2);b(ruby,87,66,2);
    c.restore();
  }
  // The jaws open diagonally upward. The muzzle, lower teeth and tongue are
  // drawn separately so the swallow reads even on the small street sprite.
  function gulp(g,kind,t){
    const {b,c,oval,p,line,star}=g;
    const fang=kind===2?sun:light;
    p(ink,43,49,30,42,28,37,43,33,33,19,36,15,59,20,72,13,98,25,109,48,112,54,101,65,87,69,65,66,45,58,35,58);
    p(plum,48,48,33,41,31,38,46,35,36,18,59,22,80,19,104,33,110,53,99,63,87,67,66,64,45,56,40,56);
    p(red,46,46,35,39,49,37,42,23,63,26);
    p(pink,37,39,47,38,42,41);
    oval(ink,74,36,33,30);oval(lilac,74,35,31,28);
    oval(shade,75,37,31,28);oval(face,77,38,30,26);
    p(ink,51,24,67,9,72,5,84,1,90,1,95,6,95,15,103,35,118,40,120,47,114,56,98,65,81,67,60,62);
    p(face,49,30,63,15,75,6,85,3,89,3,92,6,94,22,109,40,117,41,118,46,112,55,98,63,81,65,60,60);
    p(coal,60,39,69,20,78,9,90,4,92,8,91,17,109,39,118,43,112,52,100,58,84,65,74,63,68,58);
    p(lilac,49,24,61,12,76,5,85,3,65,14,60,21,61,17,53,25);
    line(rim,1,46,25,53,17,60,13,71,8);
    p(plum,46,28,52,20,52,25,63,21,57,28,60,27,55,33,52,31,49,37);
    p(shade,47,39,53,39,53,44,62,46,56,47,66,51,58,50,66,56,56,54);
    p(ink,77,22,84,12,94,9,109,21,119,41,116,47,105,55,86,54,76,46,73,34);
    p('#c92a51',78,26,85,14,93,10,108,23,118,41,114,46,105,52,90,53,78,46,75,35);
    p('#7e173d',79,26,87,14,93,11,108,23,116,41,113,46,98,48,84,45,77,37);
    p('#340e28',78,31,87,15,94,12,113,38,99,44,84,41,78,37);
    oval('#130b20',91,32,11,10);
    // curved tongue
    const l=Math.round(Math.sin(t*14)*2);
    p('#ff4e77',82,44,87,37,97,33,104,26+l,109,26+l,112,36,106,45,96,49,88,48);
    p('#ff93a7',84,42,88,37,97,33,104,26+l,108,26+l,111,30,102,38,94,41);
    line('#c72c56',2,94,42,101,38,105,32+l);
    b('#ffd2bc',103,28+l,4,2);
    // Fangs
    p(fang,85,14,93,10,kind===1?106:99,kind===1?28:22,91,19);
    p(fang,80,20,83,16,91,24);
    p(fang,110,44,117,40,kind===1?111:113,kind===1?28:33);
    p(fang,103,47,108,45,105,39);
    p(fang,95,48,100,48,97,43);
    if(kind===2){star(99,18);star(110,40)}
    if(kind===1){b(red,102,23,3,3);b(red,111,29,2,3)}
    p('#df3a6b',84,6,89,3,94,6,94,10,90,10);
    b('#ff90a2',87,5,4,2);
    line(black,5,55,31,66,29,61,39);
    line(sun,2,54,30,66,28,60,39);
    line(ink,2,70,22,55,9,47,6);line(ink,2,72,19,63,5);line(ink,2,69,25,44,15);
    for(let i=0;i<3;i++)line('#f37794',1,64+i*3,43-i,66+i*3,45-i);
    b('#ff9f99',88,51,6);b('#c7617b',95,52,7);star(110,14,sun,4);star(121,25,light,2);
  }
  const cat=surface(), brush=pen(cat);
  function sprite(parts,t,run=false,bite=false,happy=false,look=0){
    const g=brush,{c,b,p,line,oval}=g;
    c.clearRect(0,0,128,96);
    if(!bite&&!happy){crouch(g,parts,t,t%3.9>3.74,look,run);return cat}
    const step=run?Math.sin(t*19):0,dy=run?-Math.round(Math.abs(step)*4):Math.round(Math.sin(t*2.8));
    const leg=Math.round(step*7);
    tail(g,parts[2],t,run);
    paw(g,58+leg,89-Math.max(0,-leg),parts[1],true);
    paw(g,91-leg,89-Math.max(0,leg),parts[1],true);
    c.save();c.translate(0,dy);
    oval(ink,64,67,33,19);oval(lilac,57,66,24,17);
    oval(face,62,68,28,17);oval(coal,67,69,28,16);
    p(shade,32,70,38,60,47,59,42,65,55,62,49,69,53,69,44,78,37,80);
    p(plum,35,65,39,60,46,58,41,62,46,62,39,68,39,65);
    p(shade,65,65,96,62,95,72,99,74,92,75,91,79,86,85,79,84,73,75);
    p(plum,67,66,91,64,96,74,92,72,88,77,85,74,81,80);
    p(lilac,88,70,93,68,95,73,92,71,89,74);
    c.restore();
    paw(g,42-leg,92-Math.max(0,leg),parts[1]);
    paw(g,72+leg,93-Math.max(0,-leg),parts[1]);
    c.save();c.translate(0,dy);
    // The scarf streams to the left
    let f=Math.round(Math.sin(t*4)*2);
    p(ink,57,59,41,54,29,55+f,17,50+f,20,61+f,15,65+f,28,68+f,45,64,57,70);
    p(ruby,57,61,41,56,28,57+f,20,54+f,23,61+f,19,64+f,27,66+f,45,62,57,68);
    p(red,57,61,41,56,28,57+f,20,54+f,23,60+f,33,62+f,42,60);
    line(pink,1,21,55+f,28,58+f,39,57);
    p(ink,45,53,99,51,97,66,86,73,68,71,51,67,43,63);
    p(ruby,46,54,98,54,94,65,84,71,67,69,51,65,45,62);
    p(red,46,58,64,62,92,62,83,69,67,68,51,64);
    line(pink,1,49,61,58,64,70,66,82,66);
    p(red,46,59,40,65,31,71,40,71,42,75,50,64);
    line(ruby,2,36,70,43,70,47,65);
    let j=run?Math.round(step*2):0;
    oval(ink,83+j,71,7,7);oval('#be5635',83+j,71,5,5);oval(gold,83+j,70,5,4);
    oval(sun,82+j,69,4,3);b(light,80+j,68,3,2);b('#702841',82+j,72,3,2);b('#702841',83+j,74,1,3);
    c.translate(bite?2:0,Math.round(Math.sin(t*2.8-1)*.6));
    if(bite)gulp(g,parts[0],t);
    else head(g,parts[0],false,false,happy,look);
    c.restore();
    return cat;
  }
  return {sprite,surface,pen,tip,heart};
})();
