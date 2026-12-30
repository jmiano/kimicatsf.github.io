// The track is 360 by 450 logical units, rendered at double resolution.
const byId = id => document.getElementById(id);
const canvas = document.querySelector('canvas');
const pen = canvas.getContext('2d');
pen.scale(2,2);
const curtain=document.querySelector('.curtain');
const start=byId('start'), pause=byId('pause'), left=byId('left'), right=byId('right');
const score=byId('score'), clock=byId('time'), bestLabel=byId('best');
// Share the guide palette with the surrounding controls.
const palette = getComputedStyle(document.documentElement);
const color = name => palette.getPropertyValue('--' + name).trim();
const ink = color('sable'), road = color('milk'), pink = color('ear'), gold = color('honey');
const grass = color('iris'), fawn = color('fawn'), stripe = color('chestnut');
const car=new Image();
const lanes=[80,180,280];
let statusRace='ready', lane=1, x=180, elapsed=0, points=0, distance=0, nextDrop=0;
let frame=0, lastTick=0, effects=[], items=[], best=0, lastLane=1;
try{best=Number(localStorage.getItem('kimi-sprint-best'))||0}catch{}
bestLabel.textContent=best;

function shape(coords,fill,stroke=ink,width=2.5){
  pen.beginPath();
  coords.forEach(([px,py],i)=>i?pen.lineTo(px,py):pen.moveTo(px,py));
  pen.closePath();
  pen.lineJoin='round';pen.fillStyle=fill;pen.fill();
  if(stroke){pen.strokeStyle=stroke;pen.lineWidth=width;pen.stroke()}
}
function star(cx,cy,size){
  const outline=Array.from({length:10},(_,i)=>{
    const angle=i*Math.PI/5-Math.PI/2, r=i%2?size*.53:size;
    return [cx+Math.cos(angle)*r,cy+Math.sin(angle)*r];
  });
  shape(outline,gold);
}
function cone(cx,cy){
  pen.save();pen.translate(cx,cy);
  shape([[-13,11],[-2,-18],[2,-18],[13,11]],pink);
  shape([[-6,-5],[6,-5],[8,1],[-8,1]],road,null);
  shape([[-16,10],[16,10],[18,16],[-18,16]],fawn);
  pen.restore();
}
function draw(){
  const offset=reduceMotion.matches?0:distance;
  pen.fillStyle=grass;pen.fillRect(0,0,360,450);
  pen.fillStyle=road;pen.fillRect(22,0,316,450);
  for(const edge of [18,330]){
    for(let y=(offset%48)-48;y<450;y+=48){
      pen.fillStyle=pink;pen.fillRect(edge,y,12,24);
      pen.fillStyle=road;pen.fillRect(edge,y+24,12,24);
    }
    pen.fillStyle=ink;pen.fillRect(edge,0,2,450);pen.fillRect(edge+12,0,2,450);
  }
  pen.fillStyle=stripe;
  for(let y=(offset%52)-52;y<450;y+=52){
    pen.fillRect(128,y,4,27);pen.fillRect(228,y,4,27);
  }
  if(elapsed>=19.35){
    const y=(elapsed-19.35)*570;
    for(let i=0;i<30;i++)for(let j=0;j<2;j++){
      pen.fillStyle=(i+j)%2?ink:road;pen.fillRect(31+i*10,y+j*10,10,10);
    }
  }
  for(const item of items){
    if(item.star)star(lanes[item.lane],item.y,20);
    else cone(lanes[item.lane],item.y);
  }
  pen.save();
  pen.translate(x,367);
  pen.rotate(Math.PI/2+(reduceMotion.matches?0:(lanes[lane]-x)*.002));
  if(car.naturalWidth)pen.drawImage(car,-53,-20,106,40);
  else {pen.fillStyle=ink;pen.fillRect(-45,-15,90,30)}
  pen.restore();
  for(const f of effects){
    pen.save();
    pen.globalAlpha=Math.max(0,1-f.age/.55);
    pen.fillStyle=ink;pen.textAlign='center';pen.font='bold 25px sans-serif';
    pen.fillText(f.label,f.x,303-(reduceMotion.matches?0:f.age*80));pen.restore();
  }
  if(statusRace==='running' && elapsed<0){
    pen.fillStyle=ink;pen.textAlign='center';pen.font='bold 72px sans-serif';
    pen.fillText(Math.ceil(-elapsed*2),180,233);
  }
}
car.onload=draw;
car.src='assets/kimi-single-seater.svg';
function drop(){
  // Every row has one star, one cone and an empty lane.
  lastLane=(lastLane+1+Math.floor(Math.random()*2))%3;
  const obstacle=(lastLane+1+Math.floor(Math.random()*2))%3;
  items.push({lane:lastLane,y:-24,star:true},{lane:obstacle,y:-24,star:false});
  nextDrop=elapsed+1.19-elapsed*.019;
}
function tick(now){
  if(statusRace!=='running')return;
  const dt=Math.min((now-lastTick)/1000,.1);
  lastTick=now;
  elapsed=Math.min(20,elapsed+dt);
  x=reduceMotion.matches?lanes[lane]:x+(lanes[lane]-x)*(1-Math.exp(-20*dt));
  if(elapsed>=0){
    const shift=(200+elapsed*7.5)*dt;
    distance+=shift;
    if(elapsed>=nextDrop && elapsed<18.65)drop();
    effects=effects.filter(f=>(f.age+=dt)<.55);
    for(const item of items){
      item.y+=shift;
      if(Math.abs(lanes[item.lane]-x)<32 && item.y>=320 && item.y<413){
        const delta=item.star?1:points>0?-1:0;
        points+=delta;
        item.hit=true;
        score.textContent=points;
        effects.push({x,age:0,label:item.star?'+1':delta?'−1':'Oops!'});
      }
    }
    items=items.filter(t=>!t.hit && t.y<480);
    clock.textContent=Math.ceil(20-elapsed)+'s';
  }
  draw();
  if(elapsed>=20){
    const record=points>best;
    if(record){
      best=points;bestLabel.textContent=best;
      try{localStorage.setItem('kimi-sprint-best',String(best))}catch{}
    }
    overlay('finished',record?'New best!':'Finish line!',points+(points===1?' point':' points')+' in 20 seconds','Race again');
  }else frame=requestAnimationFrame(tick);
}
function controls(canDrive){
  left.disabled=right.disabled=pause.disabled=!canDrive;
  curtain.hidden=canDrive;
}
function overlay(state,message,description,label){
  cancelAnimationFrame(frame);statusRace=state;
  controls(false);
  byId('message').textContent=message;
  document.querySelector('.rules').textContent=description;
  start.textContent=label;
  start.focus({preventScroll:true});
}
function launch(){
  if(statusRace==='running')return;
  if(statusRace!=='paused'){
    elapsed=-1.5;points=distance=nextDrop=0;items=[];effects=[];
    lane=lastLane=1;x=180;clock.textContent='20s';score.textContent='0';
  }
  statusRace='running';controls(true);lastTick=performance.now();
  frame=requestAnimationFrame(tick);
}
function stopRace(){
  if(statusRace==='running')overlay('paused','Pit stop',points+' pts · '+clock.textContent+' left','Resume');
}
function steer(to){
  if(statusRace==='running')lane=Math.max(0,Math.min(2,to));
}
start.addEventListener('click',launch);
pause.addEventListener('click',stopRace);
left.addEventListener('click',()=>steer(lane-1));
right.addEventListener('click',()=>steer(lane+1));
canvas.addEventListener('pointerdown',e=>{
  const rect=canvas.getBoundingClientRect();
  steer(Math.floor(3*(e.clientX-rect.left)/rect.width));
});
document.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
  if(['ArrowLeft','ArrowRight'].includes(e.key)&&statusRace==='running'){
    e.preventDefault();steer(lane+(e.key==='ArrowRight'?1:-1));
  }else if(e.key.toLowerCase()==='p'){
    if(statusRace==='running')stopRace();else if(statusRace==='paused')launch();
  }
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopRace()});
window.addEventListener('blur',stopRace);
draw();
