const $=id=>document.getElementById(id), TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const partsDB=[
  [['吞天巨口','吞噬范围 |+35%|'],['吸血尖牙','每吞噬 |8| 人回复 |1| 颗心'],['饕餮金牙','成长经验 |+60%|']],
  [['疾风利爪','移动速度 |+25%|'],['弹簧肉垫','冲刺冷却 |-45%|'],['钢铁猫爪','生命上限 |+2| 颗心']],
  [['恶魔尖尾','冲刺距离 |+40%|'],['魅惑心尾','吸引半径 |120| 内的路人'],['闪电尾巴','每 |5| 秒放电眩晕敌人']]
];
const dataPrefix='nightCat.v1.';
function load(key,def){try{return JSON.parse(localStorage.getItem(dataPrefix+key))??def}catch{return def}}
function store(key,val){try{localStorage.setItem(dataPrefix+key,JSON.stringify(val))}catch{}}
let parts=load('parts',[0,0,0]),best=load('best',0),sound=load('audio',true),mode='home',ctxAudio;
if(!Array.isArray(parts)||parts.length!==3||parts.some(x=>![0,1,2].includes(x)))parts=[0,0,0];
// Short synthesized effects only. Audio is unlocked on the first interaction.
function unlock(){
  if(!sound)return;
  try{
    if(!ctxAudio)ctxAudio=new (window.AudioContext||window.webkitAudioContext)();
    if(ctxAudio.state==='suspended')ctxAudio.resume().catch(()=>{});
  }catch{}
}
document.addEventListener('pointerdown',unlock,{passive:true});
document.addEventListener('keydown',unlock);
function tone(hz,to,duration,type='square',gain=.04,delay=0){
  if(!sound||!ctxAudio)return;
  const a=ctxAudio,o=a.createOscillator(),g=a.createGain(),t=a.currentTime+delay;
  o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(to,t+duration);
  g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(gain,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
  o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+duration+.01);
}
function fx(key){
  if(key==='swap')tone(470,860,.115,'square',.04);
  if(key==='tap')tone(770,440,.1,'triangle',.12);
  if(key==='cat'){tone(510,955,.12,'triangle',.14);tone(940,480,.34,'triangle',.15,.09)}
  if(key==='dash'){tone(320,70,.23,'sawtooth',.06);tone(440,84,.19,'sine',.1)}
  if(key==='eat'){tone(340+Math.random()*90,70,.16,'square',.055);tone(120,790,.13,'sine',.16,.04)}
  if(key==='hit'){tone(149,32,.45,'sawtooth',.12);tone(161,67,.24,'square',.1)}
  if(key==='level'){tone(470,1350,.26,'square',.055);tone(1200,2550,.29,'triangle',.1,.14)}
  if(key==='over')tone(280,54,.8,'triangle',.14);
}
function icons(el=document){
  el.querySelectorAll('i[data-i]').forEach(i=>i.replaceChildren(Icons.glyph(i.dataset.i,i.dataset.color)));
  el.querySelectorAll('button.sound').forEach(b=>{
    b.replaceChildren(iconElement(sound?'speaker':'mute'));b.title=sound?'关闭音效 (M)':'开启音效 (M)';b.ariaLabel=b.title;
    b.onclick=()=>{sound=!sound;store('audio',sound);unlock();fx('tap');icons(document)};
  });
  el.querySelectorAll('button.full').forEach(b=>{
    b.hidden=!document.fullscreenEnabled;
    b.replaceChildren(iconElement(document.fullscreenElement?'restore':'full'));
    b.onclick=toggleFull;
  });
}
function iconElement(id,color){
  const i=document.createElement('i');i.append(Icons.glyph(id,color));return i;
}
function toggleFull(){
  if(!document.fullscreenEnabled)return;
  const promise=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
  promise.catch(()=>{});
}
document.addEventListener('fullscreenchange',()=>icons());
icons();$('best').textContent=best;
$('logo').append(Icons.title());
for(let i=0;i<36;i++){
  const s=document.createElement('i');
  s.style.cssText='left:'+((i*59.1)%98+1)+'%;top:'+((i*21.3)%55+2)+'%;animation-delay:-'+i*.36+'s';
  $('sparkles').append(s);
}
const bubble=Art.surface(34,28),gp=Art.pen(bubble);
gp.p('#0d0827',0,5,5,0,29,0,33,4,33,18,28,23,14,23,6,28,7,23,4,23,0,19);
gp.p('#fff9e8',2,6,6,2,28,2,31,5,31,17,27,21,13,21,9,24,10,21,5,21,2,18);
Art.heart(gp,17,11);
$('thought').append(bubble);
let jumped=-2,look=0,gape=.28;
function hop(long=false){
  gape=long?.88:.28;
  jumped=performance.now()/1000;
  $('kitty').classList.remove('hop');void $('kitty').offsetWidth;$('kitty').classList.add('hop');
}
$('kitty').onclick=()=>{hop(true);fx('cat')};
document.addEventListener('pointermove',e=>look=clamp((e.clientX/innerWidth-.33)*5,-1,1));
function preview(t){
  const cv=$('model'),g=cv.getContext('2d');g.clearRect(0,0,128,96);
  const time=t-jumped;
  g.drawImage(Art.sprite(parts,t,false,time<gape,time<gape+.33,look),0,0);
}
function paintSlot(slot){
  const btn=$('pick'+slot),n=parts[slot],[title,desc]=partsDB[slot][n];
  btn.querySelector('i').replaceChildren(Icons.part(slot,n));
  btn.querySelector('.partTitle').innerHTML=title+'<i class="index">'+[0,1,2].map(k=>'<s class="'+(k===n?'on':'')+'"></s>').join('')+'</i>';
  btn.querySelector('.desc').innerHTML=desc.replace(/\|([^|]+)\|/g,'<b>$1</b>');
  btn.ariaLabel=title+'，'+desc.replaceAll('|','')+'，点击更换';
}
function updateParts(){
  [0,1,2].forEach(paintSlot);store('parts',parts);hop();fx('swap');
}
function cycle(i,d){
  parts[i]=(parts[i]+d+3)%3;updateParts();
}
['嘴巴','爪子','尾巴'].forEach((name,i)=>{
  const slot=document.createElement('div');slot.className='slot';
  slot.innerHTML='<button class="arrow" aria-label="上一个'+name+'"><i data-i="left" data-color="#ada1d5"></i></button><button class="pick" id="pick'+i+'"><i class="partIcon"></i><span><span class="partTitle"></span><span class="desc"></span></span></button><button class="arrow" aria-label="下一个'+name+'"><i data-i="right" data-color="#ada1d5"></i></button>';
  $('parts').append(slot);icons(slot);paintSlot(i);
  [...slot.children].forEach((e,k)=>e.onclick=()=>cycle(i,k===0?-1:1));
});
$('shuffle').onclick=()=>{
  let next;do{next=parts.map(()=>Math.floor(Math.random()*3))}while(parts.join()===next.join());
  parts=next;updateParts();
};
preview(0);
