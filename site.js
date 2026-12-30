const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const photo = document.querySelector('.polaroid');
if (photo) {
  const portrait = photo.parentElement;
  const status = portrait.querySelector('.purr');
  const reactions = ['Prrrr…', 'Mrrp!', 'More, please!', 'Purrrr!'];
  let turn = 0, clearPurr;
  let audio, hoverTimer, hovered = false;

  function playPurr() {
    if (document.hidden || !window.Audio) return;
    audio ??= new Audio('assets/kimi-purr.mp3');
    if (!audio.paused) return;
    audio.currentTime = 0;
    // A browser may block sound before the first click. Petting Kimi retries it.
    audio.play().catch(() => {});
  }
  function endHover() {
    clearTimeout(hoverTimer);
    hovered = false;
  }
  function stopPurr() {
    endHover();
    audio?.pause();
  }
  window.addEventListener('pagehide', stopPurr);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopPurr(); });
  photo.addEventListener('pointercancel', endHover);
  photo.addEventListener('pointerdown', () => clearTimeout(hoverTimer));
  photo.addEventListener('pointermove', e => {
    // Wait for actual movement so loading under a parked cursor stays quiet.
    if (!hovered && !e.buttons && (e.pointerType === 'mouse' || e.pointerType === 'pen')) {
      hovered = true;
      hoverTimer = setTimeout(playPurr, 220);
    }
    if (e.pointerType !== 'mouse' || reduceMotion.matches) return;
    const box = portrait.getBoundingClientRect();
    photo.style.setProperty('--ry', ((e.clientX-box.left)/box.width-.5)*12+'deg');
    photo.style.setProperty('--rx', (.5-(e.clientY-box.top)/box.height)*12+'deg');
  });
  photo.addEventListener('pointerleave', () => {
    endHover();
    photo.style.removeProperty('--rx');
    photo.style.removeProperty('--ry');
  });
  photo.addEventListener('click', event => {
    clearTimeout(hoverTimer);
    playPurr();
    status.textContent = reactions[turn++ % reactions.length];
    clearTimeout(clearPurr);
    clearPurr = setTimeout(() => status.textContent = '', 1650);
    if (reduceMotion.matches || !photo.animate) return;
    const box = portrait.getBoundingClientRect();
    const x = event.detail ? event.clientX - box.left : box.width/2;
    const y = event.detail ? event.clientY - box.top : box.height*.4;
    portrait.querySelector('.love').animate([{scale:1},{scale:1.45,rotate:'15deg'},{scale:1}],{duration:440});
    if (portrait.querySelectorAll('.burst').length>=28) return;
    for (let i=-2; i<=2; i++) {
      const heart = document.createElement('span');
      heart.className='burst';
      heart.textContent='♥';
      heart.setAttribute('aria-hidden','true');
      heart.style.left=x+'px';
      heart.style.top=y+'px';
      portrait.append(heart);
      const dx=i*22, dy=-82-Math.random()*42;
      const animation=heart.animate([
        {opacity:0,translate:'0 0',scale:.4},
        {opacity:1,offset:.24},
        {opacity:0,translate:dx+'px '+dy+'px',rotate:i*20+'deg',scale:1.15}
      ], {duration:740+Math.random()*260,easing:'ease-out',fill:'both'});
      animation.onfinish=()=>heart.remove();
    }
  });
}
document.querySelectorAll('details').forEach(item=>{
  item.addEventListener('toggle',()=>{
    if(item.open && !reduceMotion.matches) item.querySelector('p')?.animate?.(
      [{opacity:0,transform:'translateY(-5px)'},{opacity:1,transform:'none'}],{duration:230});
  });
});

const album=document.querySelector('.album');
if(album){
  const pictures=Array.from(album.querySelectorAll('figure'));
  let current=0, start;
  function moveBy(direction){
    pictures[current].hidden=true;
    current=(current+direction+pictures.length)%pictures.length;
    const next=pictures[current];
    next.hidden=false;
    album.querySelector('span').textContent=(current+1)+' / '+pictures.length;
    if(!reduceMotion.matches) next.animate?.([
      {opacity:0,translate:direction*26+'px 0',rotate:direction*4+'deg'},
      {opacity:1,translate:'0 0',rotate:'0deg'}
    ],{duration:290,easing:'ease-out'});
  }
  album.querySelectorAll('button').forEach((control,i)=>control.addEventListener('click',()=>moveBy(i?1:-1)));
  album.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();moveBy(e.key==='ArrowRight'?1:-1)}
  });
  album.addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true});
  album.addEventListener('touchend',e=>{
    if(!start)return;
    const end=e.changedTouches[0], dx=end.clientX-start.clientX;
    if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(end.clientY-start.clientY)) moveBy(dx<0?1:-1);
    start=null;
  });
}
